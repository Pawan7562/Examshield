// middleware/auth.js
const jwt = require('jsonwebtoken');
const { supabase } = require('../config/supabase-clean');
const { getGovernanceSettings } = require('../services/platformSettingsService');
const { publishCacheInvalidation } = require('../config/redis');

// High-performance In-Memory Session Cache for 50k-100k Concurrent Users
// Prevents connection pool starvation by caching verified profiles for 60 seconds
const userCache = new Map();
const CACHE_TTL_MS = 60 * 1000; // 60 seconds

// Periodic sweeper to avoid memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of userCache.entries()) {
    if (v.expiry < now) userCache.delete(k);
  }
}, 5 * 60 * 1000).unref();

const DEFAULT_MAINTENANCE_SAFE_ROUTES = /\/(save-answer|save-answers-bulk|submit|run-code|submit-code|violations|code\/(run|submit|execute)|execute-code)(\/|\?|$)/i;

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return res.status(500).json({ success: false, message: 'Server authentication configuration error.' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, jwtSecret);

    if (decoded.role !== 'super_admin') {
      const reqUrl = req.originalUrl || req.url || '';
      const isOngoingExamAction =
        decoded.role === 'student' && DEFAULT_MAINTENANCE_SAFE_ROUTES.test(reqUrl);

      if (!isOngoingExamAction) {
        const governance = await getGovernanceSettings();
        if (governance.maintenance_mode) {
          return res.status(403).json({
            success: false,
            code: 'MAINTENANCE_MODE',
            maintenance: true,
            message: governance.system_notice || 'Platform is currently under maintenance. Only Super Administrators can access the console.',
          });
        }
      }
    }

    const cacheKey = `${decoded.role}:${decoded.id}`;
    const cached = userCache.get(cacheKey);
    const now = Date.now();

    if (cached && cached.expiry > now) {
      req.user = cached.user;
      return next();
    }

    // Fetch user based on role using Supabase / Postgres
    let user = null;
    
    if (decoded.role === 'super_admin') {
      const { data } = await supabase
        .from('super_admins')
        .select('id, name, email')
        .eq('id', decoded.id)
        .limit(1);
      user = data?.[0];
    } else if (decoded.role === 'college_admin') {
      const { data } = await supabase
        .from('colleges')
        .select('id, name, email, subscription_plan, subscription_expiry, is_active, status')
        .eq('id', decoded.id)
        .limit(1);
      user = data?.[0];
      if (user && (user.is_active === false || user.status !== 'approved')) {
        userCache.delete(cacheKey);
        const msg = user.status === 'rejected'
          ? 'Your registration request was declined. Please contact support.'
          : (user.status !== 'approved'
            ? 'Your registration request is pending approval by the Super Admin. You will be able to access the dashboard once approved.'
            : 'Account has been deactivated.');
        return res.status(403).json({
          success: false,
          code: user.status === 'rejected' ? 'ACCOUNT_REJECTED' : (user.status !== 'approved' ? 'ACCOUNT_PENDING_APPROVAL' : 'ACCOUNT_SUSPENDED'),
          message: msg,
        });
      }
    } else if (decoded.role === 'student') {
      const { data } = await supabase
        .from('students')
        .select('id, student_id, name, email, college_id, is_active')
        .eq('id', decoded.id)
        .limit(1);
      user = data?.[0];
      if (user && user.is_active === false) {
        userCache.delete(cacheKey);
        return res.status(403).json({ success: false, message: 'Your account has been deactivated.' });
      }
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    const fullUser = { ...user, role: decoded.role };
    userCache.set(cacheKey, { user: fullUser, expiry: now + CACHE_TTL_MS });

    req.user = fullUser;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please log in again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

/**
 * Role-based access control middleware
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.',
      });
    }
    next();
  };
};

/**
 * Check active subscription for college admins
 */
const checkSubscription = async (req, res, next) => {
  if (req.user.role !== 'college_admin') return next();
  
  const { subscription_expiry } = req.user;
  // Allow access if no subscription expiry is set (trial or lifetime)
  if (!subscription_expiry) {
    return next();
  }
  
  // Check if subscription is expired
  if (new Date(subscription_expiry) < new Date()) {
    return res.status(403).json({
      success: false,
      message: 'Your subscription has expired. Please renew to continue.',
      code: 'SUBSCRIPTION_EXPIRED',
    });
  }
  next();
};

/**
 * Log audit trail using Supabase
 */
const auditLog = (action, resourceType) => async (req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = (data) => {
    if (data.success !== false && req.user) {
      supabase
        .from('audit_logs')
        .insert([{
          actor_id: req.user.id,
          actor_type: req.user.role,
          action: action,
          resource_type: resourceType,
          resource_id: data.data?.id || req.params.id || null,
          details: { method: req.method, path: req.path },
          ip_address: req.ip,
          user_agent: req.get('User-Agent'),
          created_at: new Date().toISOString()
        }])
        .catch(() => {}); // Non-blocking
    }
    return originalJson(data);
  };
  next();
};

const evictLocalUserCache = (role, id) => {
  if (role && id) {
    userCache.delete(`${role}:${id}`);
  }
};

const invalidateUserCache = (role, id) => {
  evictLocalUserCache(role, id);
  publishCacheInvalidation(role, id).catch(() => {});
};

module.exports = { authenticate, authorize, checkSubscription, auditLog, invalidateUserCache, evictLocalUserCache };
