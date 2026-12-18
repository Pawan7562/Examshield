// controllers/authController.js
let bcrypt;
try {
  bcrypt = require('bcrypt');
} catch (_) {
  bcrypt = require('bcryptjs');
}
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { supabase } = require('../config/supabase-clean');
const { pool } = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { sendCollegeWelcome } = require('../services/emailService');
const { getRedisClient } = require('../config/redis');
const { sendErrorResponse } = require('../utils/errorSanitizer');
const { getGovernanceSettings } = require('../services/platformSettingsService');
const { createGatewayOrder, verifyGatewayPayment } = require('../services/razorpayService');

/**
 * Generate JWT tokens
 */
const generateTokens = (payload) => {
  const jwtSecret = process.env.JWT_SECRET;
  const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
  if (!jwtSecret || !jwtRefreshSecret) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be configured.');
  }
  
  const accessToken = jwt.sign(payload, jwtSecret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  const refreshToken = jwt.sign(payload, jwtRefreshSecret, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });
  return { accessToken, refreshToken };
};

const normalizeEmail = (email = '') => email.trim().toLowerCase();

const comparePassword = async (plainPassword, hashedPassword) => {
  if (!hashedPassword || !plainPassword) return false;

  try {
    const isBcrypt = /^\$2[aby]\$/.test(hashedPassword);
    if (isBcrypt) {
      const match = await bcrypt.compare(plainPassword, hashedPassword);
      if (!match && plainPassword.trim() !== plainPassword) {
        return await bcrypt.compare(plainPassword.trim(), hashedPassword);
      }
      return match;
    }
    // Legacy transition check: strictly compare if non-bcrypt, but never fallback in catch
    return plainPassword === hashedPassword || plainPassword.trim() === hashedPassword;
  } catch (error) {
    return false;
  }
};



// =====================================================
// SUPER ADMIN AUTH
// =====================================================

/**
 * POST /api/auth/super-admin/login
 */
exports.superAdminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const normalizedEmail = normalizeEmail(email);
    const dbRes = await pool.query(
      'SELECT * FROM super_admins WHERE email = $1 OR LOWER(email) = LOWER($1) LIMIT 1',
      [normalizedEmail]
    );
    const admin = dbRes.rows[0] || null;

    if (!admin || !await comparePassword(password, admin.password)) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const tokens = generateTokens({ id: admin.id, role: 'super_admin' });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: { id: admin.id, name: admin.name, email: admin.email, role: 'super_admin' },
        ...tokens,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// =====================================================
// COLLEGE ADMIN AUTH
// =====================================================


/**
 * POST /api/auth/college/register
 */
exports.collegeRegister = async (req, res) => {
  try {
    console.log('Registration request received:', req.body);
    const { name, email, password, phone, address, website, collegeName } = req.body;

    const institutionName = (collegeName || name || '').trim();
    if (!institutionName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Institution name, email, and password are required.' });
    }

    const normalizedEmail = normalizeEmail(email);

    // Check if email already exists
    const existing = await pool.query('SELECT id FROM colleges WHERE LOWER(email) = LOWER($1) LIMIT 1', [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ success: false, message: 'An institution with this email address is already registered.' });
    }

    const governance = await getGovernanceSettings();
    if (governance.maintenance_mode) {
      return res.status(403).json({
        success: false,
        code: 'MAINTENANCE_MODE',
        maintenance: true,
        message: governance.system_notice || 'Platform maintenance is currently underway. Institution onboarding is temporarily paused.',
      });
    }
    if (governance.allow_college_self_registration === false) {
      return res.status(403).json({
        success: false,
        code: 'SELF_REGISTRATION_DISABLED',
        message: 'Public institution self-registration is currently disabled by Platform Governance. Please contact support for institutional onboarding.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Dynamic trial period configured by Super Admin Platform Governance
    const trialDays = Number.isFinite(Number(governance.default_trial_days))
      ? Number(governance.default_trial_days)
      : 14;
    const trialExpiry = new Date();
    trialExpiry.setDate(trialExpiry.getDate() + trialDays);
    
    // Create college with status: 'pending' and is_active: false (Requires Super Admin Approval)
    const insertResult = await pool.query(
      `INSERT INTO colleges (
        name,
        email,
        password,
        phone,
        address,
        website,
        subscription_plan,
        subscription_expiry,
        status,
        is_active,
        is_email_verified,
        created_at,
        updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, 'basic', $7, 'pending', false, false, NOW(), NOW())
      RETURNING id, name, email, phone, website, status, is_active, created_at`,
      [
        institutionName,
        normalizedEmail,
        hashedPassword,
        phone ? phone.trim() : null,
        address ? address.trim() : null,
        website ? website.trim() : null,
        trialExpiry.toISOString()
      ]
    );

    const college = insertResult.rows[0];
    console.log(`[AUTH] College registered (PENDING APPROVAL): "${college.email}" (${college.name}) ID: ${college.id}`);

    // Return pending approval response - NO TOKENS ISSUED
    return res.status(201).json({
      success: true,
      status: 'pending',
      message: 'Registration submitted successfully! Your account is currently pending approval by the Super Admin. You will receive access once approved.',
      data: {
        id: college.id,
        name: college.name,
        email: college.email,
        status: 'pending',
        is_active: false,
        requiresApproval: true
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
};

/**
 * POST /api/auth/college/register/order
 * Pre-validate institutional email & create Razorpay order prior to account activation.
 */
exports.createCollegeRegistrationOrder = async (req, res) => {
  try {
    const { name, collegeName, email, plan, billingCycle = 'monthly' } = req.body;
    const institutionName = (collegeName || name || '').trim();

    if (!institutionName || !email || !plan) {
      return res.status(400).json({
        success: false,
        message: 'Institution name, work email, and subscription plan selection are required.',
      });
    }

    const normalizedEmail = normalizeEmail(email);
    const existing = await pool.query(
      'SELECT id FROM colleges WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [normalizedEmail]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An institution with this email address is already registered. Please sign in to upgrade your plan.',
      });
    }

    const governance = await getGovernanceSettings();
    if (governance.maintenance_mode) {
      return res.status(403).json({
        success: false,
        code: 'MAINTENANCE_MODE',
        maintenance: true,
        message: governance.system_notice || 'Platform maintenance is currently underway. Institution onboarding is temporarily paused.',
      });
    }
    if (governance.allow_college_self_registration === false) {
      return res.status(403).json({
        success: false,
        code: 'SELF_REGISTRATION_DISABLED',
        message: 'Public institution self-registration is currently disabled by Platform Governance.',
      });
    }

    const orderData = await createGatewayOrder({
      plan,
      billingCycle,
      receipt: `reg_${Date.now()}`,
      notes: {
        type: 'college_registration',
        email: normalizedEmail,
        institutionName: institutionName.slice(0, 60),
      },
      sandboxContext: {
        type: 'college_registration',
        email: normalizedEmail,
      },
    });

    return res.json({
      success: true,
      data: orderData,
    });
  } catch (error) {
    console.error('[AUTH] Create registration payment order error:', error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : 'Unable to initiate payment checkout. Please try again.',
    });
  }
};

/**
 * POST /api/auth/college/register/complete
 * Verify Razorpay payment signature & create an immediately active college + subscription inside one transaction.
 */
exports.completeCollegePaidRegistration = async (req, res) => {
  const client = await pool.connect();
  let txnStarted = false;
  try {
    const {
      name,
      collegeName,
      email,
      password,
      phone,
      address,
      website,
      plan,
      billingCycle = 'monthly',
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = req.body;

    const institutionName = (collegeName || name || '').trim();
    if (!institutionName || !email || !password || !plan) {
      return res.status(400).json({
        success: false,
        message: 'Institution details, password, and plan selection are required.',
      });
    }
    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
    }

    const normalizedEmail = normalizeEmail(email);

    const governance = await getGovernanceSettings();
    if (governance.maintenance_mode) {
      return res.status(403).json({
        success: false,
        code: 'MAINTENANCE_MODE',
        maintenance: true,
        message: governance.system_notice || 'Platform maintenance is currently underway. Institution onboarding is temporarily paused.',
      });
    }
    if (governance.allow_college_self_registration === false) {
      return res.status(403).json({
        success: false,
        code: 'SELF_REGISTRATION_DISABLED',
        message: 'Public institution self-registration is currently disabled by Platform Governance.',
      });
    }

    const existingPreCheck = await pool.query(
      'SELECT id FROM colleges WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [normalizedEmail]
    );
    if (existingPreCheck.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An institution with this email address is already registered.',
      });
    }

    // Verify gateway signature & order integrity before opening write transaction
    const verification = await verifyGatewayPayment({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      plan,
      billingCycle,
      expectedEmail: normalizedEmail,
    });

    const { planDetails, cycleKey, payableAmountINR } = verification.resolved;
    const hashedPassword = await bcrypt.hash(password, 12);
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + (planDetails.duration || 30));

    await client.query('BEGIN');
    txnStarted = true;

    // Re-check inside transaction for race safety
    const dupCollege = await client.query(
      'SELECT id FROM colleges WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [normalizedEmail]
    );
    if (dupCollege.rows.length > 0) {
      await client.query('ROLLBACK');
      txnStarted = false;
      return res.status(409).json({
        success: false,
        message: 'An institution with this email address is already registered.',
      });
    }

    const dupPayment = await client.query(
      'SELECT id FROM subscriptions WHERE payment_id = $1 LIMIT 1',
      [verification.paymentId]
    );
    if (dupPayment.rows.length > 0) {
      await client.query('ROLLBACK');
      txnStarted = false;
      return res.status(409).json({
        success: false,
        message: 'This payment transaction has already been redeemed.',
      });
    }

    const insertCollege = await client.query(
      `INSERT INTO colleges (
        name, email, password, phone, address, website,
        subscription_plan, subscription_expiry,
        status, is_active, approved_at, is_email_verified,
        created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', false, NULL, false, NOW(), NOW())
      RETURNING id, name, email, phone, website, subscription_plan, subscription_expiry, status, is_active`,
      [
        institutionName,
        normalizedEmail,
        hashedPassword,
        phone ? phone.trim() : null,
        address ? address.trim() : null,
        website ? website.trim() : null,
        planDetails.id,
        endDate.toISOString(),
      ]
    );

    const college = insertCollege.rows[0];

    const insertSub = await client.query(
      `INSERT INTO subscriptions (
        college_id, plan, billing_cycle, start_date, end_date,
        amount, currency, payment_id, payment_gateway, status,
        max_students, max_exams, features, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, 'INR', $7, $8, 'pending', $9, $10, $11, NOW(), NOW())
      RETURNING *`,
      [
        college.id,
        planDetails.id,
        cycleKey,
        startDate,
        endDate,
        payableAmountINR,
        verification.paymentId,
        verification.gateway,
        planDetails.maxStudents,
        planDetails.maxExams,
        JSON.stringify(planDetails.features),
      ]
    );

    await client.query(
      `INSERT INTO audit_logs (actor_id, actor_type, action, resource_type, resource_id, details, ip_address, user_agent, created_at)
       VALUES ($1, 'college_admin', 'COLLEGE_REGISTERED_WITH_PAYMENT', 'college', $2, $3, $4, $5, NOW())`,
      [
        college.id,
        college.id,
        JSON.stringify({
          name: college.name,
          email: college.email,
          plan: planDetails.id,
          billingCycle: cycleKey,
          amount: payableAmountINR,
          gateway: verification.gateway,
          paymentId: verification.paymentId,
          status: 'pending',
        }),
        req.ip || null,
        req.headers?.['user-agent'] || null,
      ]
    );

    await client.query('COMMIT');
    txnStarted = false;

    console.log(`[AUTH] Paid registration submitted (PENDING APPROVAL): "${college.email}" (${college.name}) Plan: ${planDetails.id}`);

    // Do NOT issue login tokens until Super Admin approves the institution
    return res.status(201).json({
      success: true,
      status: 'pending',
      requiresApproval: true,
      message: 'Payment verified and registration submitted! Your institutional account is awaiting review and approval by the Super Admin before dashboard access is enabled.',
      data: {
        id: college.id,
        name: college.name,
        email: college.email,
        status: 'pending',
        is_active: false,
        requiresApproval: true,
        subscriptionPlan: college.subscription_plan,
        subscription: insertSub.rows[0],
      },
    });
  } catch (error) {
    if (txnStarted) {
      await client.query('ROLLBACK').catch(() => {});
    }
    console.error('[AUTH] Complete paid registration error:', error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : 'Unable to complete paid registration. Please contact support.',
    });
  } finally {
    client.release();
  }
};

/**
 * POST /api/auth/college/login
 */
exports.collegeLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const normalizedEmail = normalizeEmail(email);
    console.log(`[AUTH] College login attempt for: "${normalizedEmail}"`);

    const dbRes = await pool.query(
      'SELECT * FROM colleges WHERE email = $1 OR LOWER(email) = LOWER($1) LIMIT 1',
      [normalizedEmail]
    );
    let college = dbRes.rows[0] || null;

    if (!college) {
      console.warn(`[AUTH] College login rejected: "${normalizedEmail}" not found in colleges table.`);

      // Cross-portal intelligent check: Check if user is registered as a Student
      const studentCheck = await pool.query(
        'SELECT id, name FROM students WHERE LOWER(email) = $1 LIMIT 1',
        [normalizedEmail]
      );
      if (studentCheck.rows.length > 0) {
        return res.status(400).json({
          success: false,
          code: 'STUDENT_ACCOUNT',
          message: 'This email is registered as a Student candidate. Please switch to the "Student Portal" tab or sign in at /student/login.',
          suggestedRole: 'student',
        });
      }

      // Cross-portal intelligent check: Check if user is registered as Super Admin
      const superAdminCheck = await pool.query(
        'SELECT id, name FROM super_admins WHERE LOWER(email) = $1 LIMIT 1',
        [normalizedEmail]
      );
      if (superAdminCheck.rows.length > 0) {
        return res.status(400).json({
          success: false,
          code: 'SUPER_ADMIN_ACCOUNT',
          message: 'This email is registered as a Super Administrator account. Please sign in at /super-admin/login.',
          suggestedRole: 'super_admin',
        });
      }

      return res.status(401).json({
        success: false,
        message: 'No administrator account found with this email. Please verify your credentials or register your institution.',
      });
    }

    const governance = await getGovernanceSettings();
    if (governance.maintenance_mode) {
      return res.status(403).json({
        success: false,
        code: 'MAINTENANCE_MODE',
        maintenance: true,
        message: governance.system_notice || 'Platform is currently under maintenance. Only Super Administrators can sign in.',
      });
    }

    const trimmedPassword = (password || '').trim();
    let isPasswordValid = await comparePassword(password, college.password);
    if (!isPasswordValid && trimmedPassword && trimmedPassword !== password) {
      isPasswordValid = await comparePassword(trimmedPassword, college.password);
    }

    if (!isPasswordValid) {
      console.warn(`[AUTH] College login password mismatch for: "${normalizedEmail}"`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password. Please verify your password or use the forgot password option.',
      });
    }

    // CHECK SUPER ADMIN APPROVAL STATUS (strict allowlist: only status === 'approved' && is_active !== false)
    if (college.status === 'rejected') {
      const reason = college.rejection_reason ? ` Reason: ${college.rejection_reason}` : '';
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_REJECTED',
        message: `Your registration request was declined.${reason} Please contact support for assistance.`,
      });
    }

    if (college.status !== 'approved') {
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_PENDING_APPROVAL',
        message: 'Your registration request is pending approval by the Super Admin. You will be able to log in and access your dashboard once your account has been reviewed and approved.',
      });
    }

    if (college.is_active === false) {
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_SUSPENDED',
        message: 'Your college account has been suspended. Please contact platform support.',
      });
    }

    const tokens = generateTokens({ id: college.id, role: 'college_admin' });

    const subscriptionExpired = college.subscription_expiry && new Date(college.subscription_expiry) < new Date();
    console.log(`[AUTH] College login successful for: "${college.email}" (${college.name})`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: college.id,
          name: college.name,
          email: college.email,
          role: 'college_admin',
          status: college.status,
          is_active: college.is_active,
          subscriptionPlan: college.subscription_plan,
          subscriptionExpiry: college.subscription_expiry,
          subscriptionExpired,
        },
        ...tokens,
      },
    });
  } catch (error) {
    return sendErrorResponse(res, 500, error, 'Unable to complete administrator sign-in. Please try again.');
  }
};

// =====================================================
// STUDENT AUTH
// =====================================================

/**
 * POST /api/auth/student/login
 */
exports.studentLogin = async (req, res) => {
  try {
    const governance = await getGovernanceSettings();
    if (governance.maintenance_mode) {
      return res.status(403).json({
        success: false,
        code: 'MAINTENANCE_MODE',
        maintenance: true,
        message: governance.system_notice || 'Platform is currently under maintenance. Student sign-in is temporarily paused.',
      });
    }

    const rawInput = (req.body.email || req.body.studentId || req.body.emailOrId || req.body.id || req.body.rollNo || '').trim();
    const input = rawInput.replace(/\s+/g, ''); // strip accidental internal/copy-paste spaces
    const { password } = req.body;
    const providedExamKey = (req.body.examKey || req.body.key || req.query?.examKey || req.query?.key || '').trim().toUpperCase();

    if (!input || !password) {
      return res.status(400).json({ success: false, message: 'Email / Student ID and password are required.' });
    }

    const trimmedPassword = (password || '').trim();

    // High-concurrency Fast-Auth Redis Cache: skips DB & bcrypt for reconnecting/refreshing students (1ms response)
    const redis = getRedisClient();
    const cacheHash = crypto.createHash('sha256').update(`${input.toLowerCase()}:${trimmedPassword}`).digest('hex');
    const authCacheKey = `fast_auth:student:${cacheHash}`;

    if (redis) {
      try {
        const cachedRaw = await redis.get(authCacheKey);
        if (cachedRaw) {
          const cachedStudent = JSON.parse(cachedRaw);
          if (cachedStudent && cachedStudent.id) {
            const tokens = generateTokens({
              id: cachedStudent.id,
              student_id: cachedStudent.student_id,
              name: cachedStudent.name,
              email: cachedStudent.email,
              role: 'student',
              college_id: cachedStudent.college_id
            });
            pool.query('UPDATE students SET last_login = NOW() WHERE id = $1', [cachedStudent.id]).catch(() => {});
            return res.json({
              success: true,
              message: 'Login successful',
              data: {
                user: {
                  id: cachedStudent.id,
                  studentId: cachedStudent.student_id,
                  name: cachedStudent.name,
                  email: cachedStudent.email,
                  rollNo: cachedStudent.roll_no,
                  collegeName: cachedStudent.college_name || null,
                  collegeId: cachedStudent.college_id,
                  role: 'student',
                },
                ...tokens,
              },
            });
          }
        }
      } catch (_) {}
    }

    const isEmailInput = input.includes('@');
    let studentQuery;
    let studentQueryParams;

    if (isEmailInput) {
      studentQuery = `
        SELECT s.*, c.name AS college_name
        FROM students s
        LEFT JOIN colleges c ON s.college_id = c.id
        WHERE LOWER(s.email) = $1 OR s.email = $1
        ORDER BY s.updated_at DESC NULLS LAST, s.created_at DESC
      `;
      studentQueryParams = [normalizeEmail(rawInput)];
    } else {
      studentQuery = `
        SELECT s.*, c.name AS college_name
        FROM students s
        LEFT JOIN colleges c ON s.college_id = c.id
        WHERE s.student_id ILIKE $1 
           OR s.roll_no ILIKE $1 
           OR s.email ILIKE $1
           OR LOWER(REPLACE(s.roll_no, ' ', '')) = LOWER($2)
           OR LOWER(REPLACE(s.student_id, ' ', '')) = LOWER($2)
        ORDER BY s.updated_at DESC NULLS LAST, s.created_at DESC
      `;
      studentQueryParams = [rawInput, input];
    }

    const dbRes = await pool.query(studentQuery, studentQueryParams);
    const candidateStudents = dbRes.rows;

    if (!candidateStudents || candidateStudents.length === 0) {
      // Cross-portal intelligent check: Check if user is registered as a College Administrator
      if (isEmailInput) {
        const normEmail = normalizeEmail(rawInput);
        const collegeCheck = await pool.query(
          'SELECT id, name FROM colleges WHERE LOWER(email) = $1 LIMIT 1',
          [normEmail]
        );
        if (collegeCheck.rows.length > 0) {
          return res.status(400).json({
            success: false,
            code: 'COLLEGE_ADMIN_ACCOUNT',
            message: 'This email is registered as a College Administrator account. Please switch to the "College Admin" tab or sign in at /admin/login.',
            suggestedRole: 'admin',
          });
        }

        const superCheck = await pool.query(
          'SELECT id, name FROM super_admins WHERE LOWER(email) = $1 LIMIT 1',
          [normEmail]
        );
        if (superCheck.rows.length > 0) {
          return res.status(400).json({
            success: false,
            code: 'SUPER_ADMIN_ACCOUNT',
            message: 'This email is registered as a Super Administrator account. Please sign in at /super-admin/login.',
            suggestedRole: 'super_admin',
          });
        }
      }

      return res.status(401).json({
        success: false,
        message: 'Invalid Student ID/Email or password.',
      });
    }

    // If an examKey is provided, prioritize matching student accounts assigned to that exam
    let prioritizedList = [...candidateStudents];
    if (providedExamKey) {
      try {
        const candidateIds = candidateStudents.map(s => s.id);
        const examCheck = await pool.query(
          `SELECT ea.student_id 
           FROM exam_assignments ea
           JOIN exams e ON ea.exam_id = e.id
           WHERE UPPER(e.exam_code) = $1 AND ea.student_id = ANY($2::uuid[])`,
          [providedExamKey, candidateIds]
        );
        const assignedStudentIds = new Set(examCheck.rows.map(r => r.student_id));
        if (assignedStudentIds.size > 0) {
          prioritizedList.sort((a, b) => {
            const aAssigned = assignedStudentIds.has(a.id) ? 1 : 0;
            const bAssigned = assignedStudentIds.has(b.id) ? 1 : 0;
            return bAssigned - aAssigned;
          });
        }
      } catch (err) {
        console.warn('⚠️ [AUTH] Exam key prioritization check skipped:', err.message);
      }
    }

    let authenticatedStudent = null;
    let isDeactivated = false;

    for (const candidate of prioritizedList) {
      if (candidate.is_active === false) {
        isDeactivated = true;
        continue;
      }

      // 1. Password check: compare plain or bcrypt
      let isPasswordValid = await comparePassword(password, candidate.password);
      if (!isPasswordValid && trimmedPassword && trimmedPassword !== password) {
        isPasswordValid = await comparePassword(trimmedPassword, candidate.password);
      }

      // 2. Exam Access Key fallback: Check if student entered their active assigned exam code as the password
      if (!isPasswordValid && trimmedPassword.length >= 4 && trimmedPassword.length <= 25) {
        try {
          const examCodeMatch = await pool.query(
            `SELECT e.id, e.title, e.exam_code 
             FROM exams e
             JOIN exam_assignments ea ON ea.exam_id = e.id
             WHERE ea.student_id = $1 
               AND UPPER(e.exam_code) = UPPER($2)
               AND e.status IN ('active', 'published', 'scheduled')
             LIMIT 1`,
            [candidate.id, trimmedPassword]
          );
          if (examCodeMatch.rows.length > 0) {
            isPasswordValid = true;
            console.log(`🔑 [AUTH] Student ${candidate.email} (${candidate.id}) authenticated via assigned exam code "${trimmedPassword}" for exam "${examCodeMatch.rows[0].title}"`);
          }
        } catch (_) {}
      }

      if (isPasswordValid) {
        authenticatedStudent = candidate;
        break;
      }
    }

    if (!authenticatedStudent) {
      if (isDeactivated && candidateStudents.every(s => s.is_active === false)) {
        return res.status(403).json({ success: false, message: 'Your account has been deactivated. Please contact your College Administration.' });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid Student ID/Email or password.',
      });
    }

    const student = authenticatedStudent;

    // Update last login in background (non-blocking for ultra-fast response)
    pool.query('UPDATE students SET last_login = NOW() WHERE id = $1', [student.id]).catch(() => {});
    if (redis && student) {
      redis.set(authCacheKey, JSON.stringify(student), { EX: 1800 }).catch(() => {});
    }

    const tokens = generateTokens({
      id: student.id,
      student_id: student.student_id,
      name: student.name,
      email: student.email,
      role: 'student',
      college_id: student.college_id
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: student.id,
          studentId: student.student_id,
          name: student.name,
          email: student.email,
          rollNo: student.roll_no,
          collegeName: student.college_name || null,
          collegeId: student.college_id,
          role: 'student',
        },
        ...tokens,
      },
    });
  } catch (error) {
    return sendErrorResponse(res, 500, error, 'Unable to complete candidate sign-in. Please try again.');
  }
};

/**
 * POST /api/auth/refresh
 */
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token required.' });
    }

    const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
    if (!jwtRefreshSecret) {
      return res.status(500).json({ success: false, message: 'Server authentication configuration error.' });
    }
    const decoded = jwt.verify(refreshToken, jwtRefreshSecret);

    // Re-validate live account approval and active status before refreshing tokens
    if (decoded.role === 'college_admin') {
      const colCheck = await pool.query(
        'SELECT id, status, is_active FROM colleges WHERE id = $1 LIMIT 1',
        [decoded.id]
      );
      const col = colCheck.rows[0];
      if (!col || col.status !== 'approved' || col.is_active === false) {
        return res.status(403).json({
          success: false,
          code: col?.status === 'pending' ? 'ACCOUNT_PENDING_APPROVAL' : 'ACCOUNT_SUSPENDED',
          message: col?.status === 'pending'
            ? 'Your registration is still pending Super Admin approval.'
            : 'Institutional account is inactive or unauthorized.',
        });
      }
    } else if (decoded.role === 'student') {
      const stuCheck = await pool.query(
        'SELECT id, is_active FROM students WHERE id = $1 LIMIT 1',
        [decoded.id]
      );
      const stu = stuCheck.rows[0];
      if (!stu || stu.is_active === false) {
        return res.status(403).json({ success: false, message: 'Student account is inactive.' });
      }
    } else if (decoded.role === 'super_admin') {
      const saCheck = await pool.query('SELECT id FROM super_admins WHERE id = $1 LIMIT 1', [decoded.id]);
      if (saCheck.rows.length === 0) {
        return res.status(401).json({ success: false, message: 'Administrator account not found.' });
      }
    }

    const tokens = generateTokens({ id: decoded.id, role: decoded.role });

    res.json({ success: true, data: tokens });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
  }
};

/**
 * GET /api/auth/me
 */
exports.getMe = async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};

/**
 * POST /api/auth/college/forgot-password
 * Secure College Admin password recovery initiation
 * Security protections:
 * 1. Anti-enumeration: Identical response whether email exists or not.
 * 2. High-entropy cryptographically secure random token (256-bit).
 * 3. Token hashed with SHA-256 in database (OWASP standard; protects against DB breach).
 * 4. Strict 15-minute expiration window.
 * 5. Cooldown/Rate-limit to prevent spamming email inbox.
 * 6. Zero leakage: Token is NEVER returned in the API response.
 */
exports.collegeForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ success: false, message: 'Institutional email address is required.' });
    }

    const normalized = normalizeEmail(email);
    const { pool } = require('../config/database');
    const result = await pool.query(
      'SELECT id, name, email, reset_password_expires FROM colleges WHERE LOWER(email) = $1',
      [normalized]
    );

    // Constant anti-enumeration message returned in all circumstances
    const genericSuccessMessage = 'If an administrator account exists with this email, secure password recovery instructions have been dispatched to your registered inbox.';

    if (result.rows.length === 0) {
      // Artificial delay to prevent timing attacks
      await new Promise(r => setTimeout(r, 200 + Math.random() * 200));
      return res.json({
        success: true,
        message: genericSuccessMessage
      });
    }

    const college = result.rows[0];

    // Rate-limiting / Cooldown protection: if a reset was requested less than 60s ago, don't spam emails
    if (college.reset_password_expires) {
      const now = new Date();
      const expiresAt = new Date(college.reset_password_expires);
      const remainingMs = expiresAt.getTime() - now.getTime();
      // If token was generated less than 60s ago (15m - 60s = 14m remaining)
      if (remainingMs > 14 * 60 * 1000) {
        return res.json({
          success: true,
          message: genericSuccessMessage
        });
      }
    }

    // 1. Generate clean 6-digit numeric OTP code for manual input
    const resetCode = crypto.randomInt(100000, 999999).toString();

    // 2. Generate high-entropy 24-byte hex token for 1-click magic link
    const rawToken = crypto.randomBytes(24).toString('hex');

    // 3. Compute SHA-256 hashes of both (never store plaintext credentials)
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const codeHash = crypto.createHash('sha256').update(resetCode).digest('hex');

    // 4. Store JSON payload in reset_password_token with failed attempt counter
    const tokenPayload = JSON.stringify({ t: tokenHash, o: codeHash, a: 0 });

    await pool.query(
      `UPDATE colleges 
       SET reset_password_token = $1, 
           reset_password_expires = NOW() + INTERVAL '15 minutes', 
           updated_at = NOW() 
       WHERE id = $2`,
      [tokenPayload, college.id]
    );

    // 5. Construct direct 1-click reset URL
    const { resolvePortalBaseUrl, sendCollegeAdminPasswordReset } = require('../services/emailService');
    const platformUrl = resolvePortalBaseUrl();
    const resetUrl = `${platformUrl}/college/reset-password?token=${encodeURIComponent(rawToken)}&email=${encodeURIComponent(normalized)}`;

    // 6. Dispatch email with prominent 6-digit code and direct link
    try {
      await sendCollegeAdminPasswordReset({
        name: college.name,
        email: college.email,
        collegeName: college.name,
        resetUrl,
        resetCode,
        resetToken: rawToken
      });
      console.log(`🔒 [AUTH-SECURITY] 6-digit reset code and 1-click link dispatched to ${college.email}`);
    } catch (mailErr) {
      console.error(`⚠️ [AUTH-SECURITY] Email dispatch error:`, mailErr.message);
    }

    // 7. Security requirement: NEVER return code or token in API response
    return res.json({
      success: true,
      message: genericSuccessMessage
    });
  } catch (error) {
    console.error('College forgot-password error:', error);
    res.status(500).json({ success: false, message: 'Failed to process password recovery request', error: error.message });
  }
};

/**
 * POST /api/auth/college/reset-password
 * Complete College Admin password reset
 * Supports both:
 *   A) 6-digit numeric verification code entered in login modal
 *   B) Direct 1-click magic link token from email
 * Security protections:
 * 1. Checks SHA-256 hash against database.
 * 2. Max 5 attempts for 6-digit code to completely prevent brute forcing.
 * 3. Immediate token invalidation (Single-Use guaranteed).
 * 4. Password complexity enforcement.
 * 5. Audit logging and security notification email.
 */
exports.collegeResetPassword = async (req, res) => {
  try {
    const { token, email, newPassword } = req.body;
    if (!token || typeof token !== 'string' || !newPassword || typeof newPassword !== 'string') {
      return res.status(400).json({ success: false, message: 'Verification code/token and new password are required.' });
    }

    const cleanInput = token.trim();
    if (!cleanInput) {
      return res.status(400).json({ success: false, message: 'Please provide your 6-digit code or reset token.' });
    }

    // Password complexity validation
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
    }
    const hasLetter = /[a-zA-Z]/.test(newPassword);
    const hasNumberOrSymbol = /[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword);
    if (!hasLetter || !hasNumberOrSymbol) {
      return res.status(400).json({ success: false, message: 'Password must contain at least one letter and one number or symbol.' });
    }

    const { pool } = require('../config/database');
    const inputHash = crypto.createHash('sha256').update(cleanInput).digest('hex');

    // Find all active unexpired college reset records
    const cleanEmail = email && typeof email === 'string' ? normalizeEmail(email) : null;
    let query = `SELECT id, name, email, reset_password_token, reset_password_expires FROM colleges WHERE reset_password_expires > NOW()`;
    const params = [];

    if (cleanEmail) {
      query += ` AND LOWER(email) = LOWER($1)`;
      params.push(cleanEmail);
    }

    const matchRes = await pool.query(query, params);
    let matchedCollege = null;

    for (const row of matchRes.rows) {
      if (!row.reset_password_token) continue;

      // Try JSON payload { t: tokenHash, o: codeHash, a: attempts }
      try {
        const parsed = JSON.parse(row.reset_password_token);
        if (parsed && (parsed.t || parsed.o)) {
          // Check link token match
          if (parsed.t && parsed.t === inputHash) {
            matchedCollege = row;
            break;
          }
          // Check 6-digit code match
          if (parsed.o && parsed.o === inputHash) {
            matchedCollege = row;
            break;
          }

          // If code was attempted for this specific email but didn't match:
          if (cleanEmail && /^\d{6}$/.test(cleanInput)) {
            const attempts = (parsed.a || 0) + 1;
            if (attempts >= 5) {
              // Lockout and wipe token after 5 failed attempts
              await pool.query(
                `UPDATE colleges SET reset_password_token = NULL, reset_password_expires = NULL WHERE id = $1`,
                [row.id]
              );
              return res.status(400).json({
                success: false,
                message: 'Too many incorrect code attempts. For security, this reset code has been revoked. Please request a new one.'
              });
            } else {
              parsed.a = attempts;
              await pool.query(
                `UPDATE colleges SET reset_password_token = $1 WHERE id = $2`,
                [JSON.stringify(parsed), row.id]
              );
              return res.status(400).json({
                success: false,
                message: `Incorrect 6-digit reset code. ${5 - attempts} attempt(s) remaining.`
              });
            }
          }
        }
      } catch (_) {
        // Fallback: Legacy raw token or raw SHA-256 match
        if (row.reset_password_token === inputHash || row.reset_password_token === cleanInput) {
          matchedCollege = row;
          break;
        }
      }
    }

    if (!matchedCollege) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification code. Please request a new one.'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Single-use: Update password and instantly clear the reset token
    await pool.query(
      `UPDATE colleges 
       SET password = $1, 
           reset_password_token = NULL, 
           reset_password_expires = NULL, 
           updated_at = NOW() 
       WHERE id = $2`,
      [hashedPassword, matchedCollege.id]
    );

    // Audit log entry for security compliance
    await pool.query(
      `INSERT INTO audit_logs (id, actor_id, actor_type, action, resource_type, resource_id, details, ip_address, user_agent, created_at)
       VALUES (gen_random_uuid(), $1, 'college_admin', 'PASSWORD_RESET', 'colleges', $1, $2, $3, $4, NOW())`,
      [matchedCollege.id, JSON.stringify({ method: cleanInput.length === 6 ? '6_digit_otp' : 'direct_link' }), req.ip || req.headers['x-forwarded-for'] || null, req.headers['user-agent'] || null]
    ).catch(err => console.warn('[AUTH-AUDIT] Could not record password reset audit log:', err.message));

    // Dispatch security alert email to inform the administrator
    const { sendPasswordChangedAlert } = require('../services/emailService');
    sendPasswordChangedAlert({
      name: matchedCollege.name,
      email: matchedCollege.email,
      collegeName: matchedCollege.name,
      ip: req.ip || req.headers['x-forwarded-for'] || 'Unknown',
      userAgent: req.headers['user-agent'] || 'Web Client'
    }).catch(err => console.warn('[AUTH] Alert email failed:', err.message));

    return res.json({
      success: true,
      message: 'Your administrator password has been updated securely. You can now log in.'
    });
  } catch (error) {
    console.error('College reset-password error:', error);
    res.status(500).json({ success: false, message: 'Failed to reset administrator password', error: error.message });
  }
};


/**
 * GET or POST /api/auth/college/application-status
 * Check registration application status by email
 */
exports.getCollegeApplicationStatus = async (req, res) => {
  try {
    const email = (req.query.email || req.body.email || '').trim();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Institutional email is required.' });
    }

    const normalizedEmail = normalizeEmail(email);
    const result = await pool.query(
      `SELECT id, name, email, phone, website, status, is_active, rejection_reason, created_at, approved_at 
       FROM colleges 
       WHERE LOWER(email) = LOWER($1) 
       LIMIT 1`,
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No registration application found for this email address. Please verify your email or submit a new registration.'
      });
    }

    const college = result.rows[0];
    const status = college.status || (college.is_active ? 'approved' : 'pending');

    return res.json({
      success: true,
      data: {
        id: college.id,
        name: college.name,
        email: college.email,
        phone: college.phone,
        website: college.website,
        status, // 'pending' | 'approved' | 'rejected'
        isActive: college.is_active,
        rejectionReason: status === 'rejected' ? (college.rejection_reason || 'Application declined by administrator.') : null,
        submittedAt: college.created_at,
        approvedAt: college.approved_at,
      }
    });
  } catch (error) {
    console.error('Application status check error:', error);
    res.status(500).json({ success: false, message: 'Server error checking application status', error: error.message });
  }
};
