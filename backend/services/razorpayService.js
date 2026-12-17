// services/razorpayService.js
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { pool } = require('../config/database');
const { getRedisClient } = require('../config/redis');
const { getRazorpayRuntimeCredentials } = require('./platformSettingsService');

const SANDBOX_ORDER_PREFIX = 'order_sim_';
const SANDBOX_TTL_SECONDS = 1800; // 30 minutes
const localSandboxOrders = new Map();

const PLANS = {
  monthly: {
    basic: {
      id: 'basic',
      name: 'Basic Quota',
      tier: 'Departmental',
      tagline: 'Ideal for single departments & basic classroom proctoring',
      price: 999,
      annualTotal: 999,
      billingCycle: 'monthly',
      periodLabel: '/ month',
      originalPrice: null,
      savingsLabel: null,
      maxStudents: 50,
      maxExams: 10,
      duration: 30,
      popular: false,
      features: [
        '50 Candidate Seats Quota',
        '10 Assessment Slots / Month',
        'Standard MCQ & Subjective Formats',
        'Proctor Lockdown (Anti-Tab Switch & Fullscreen)',
        'Basic Result Card & Gradebook Export',
        'Standard Helpdesk Email Support',
      ],
      quotas: { students: 50, exams: 10, proctoring: 'Standard Tab-Lock', support: 'Email' },
    },
    standard: {
      id: 'standard',
      name: 'Standard Quota',
      tier: 'Institutional Growth',
      tagline: 'Best for growing faculties, mid-size institutions & tech colleges',
      price: 2999,
      annualTotal: 2999,
      billingCycle: 'monthly',
      periodLabel: '/ month',
      originalPrice: null,
      savingsLabel: null,
      maxStudents: 200,
      maxExams: 50,
      duration: 30,
      popular: true,
      features: [
        '200 Candidate Seats Quota',
        '50 Assessment Slots / Month',
        'All Exam Types: MCQ, Coding & Subjective',
        'Interactive Python/Java/C++ Code Sandbox',
        'AI Proctoring Lite (Audio + Tab + Device Telemetry)',
        'Live Active Proctor Room & Monitor Grid',
        'Priority Technical Hotline Support (4h SLA)',
      ],
      quotas: { students: 200, exams: 50, proctoring: 'AI Audio & Tab Monitor', support: 'Priority Hotline' },
    },
    premium: {
      id: 'premium',
      name: 'Premium Enterprise',
      tier: 'University Accreditation',
      tagline: 'For full university campuses, multi-department certifications & autonomous institutions',
      price: 7999,
      annualTotal: 7999,
      billingCycle: 'monthly',
      periodLabel: '/ month',
      originalPrice: null,
      savingsLabel: null,
      maxStudents: null,
      maxExams: null,
      duration: 30,
      popular: false,
      features: [
        'Unlimited Candidate Enrollment Seats',
        'Unlimited Monthly Assessment Slots',
        'Deep AI Proctoring: Multi-face, Gaze, Voice & Secondary Cam',
        'Real-time Plagiarism & Code Diff Detection',
        'Custom College Subdomain & Institutional White-Labeling',
        'Dedicated Technical Account Manager & 24/7 Priority Emergency Support',
        'Direct REST API & LMS Webhook Integrations',
      ],
      quotas: { students: 'Unlimited', exams: 'Unlimited', proctoring: 'Full Multi-Modal AI', support: '24/7 Dedicated SLA' },
    },
  },
  annually: {
    basic: {
      id: 'basic',
      name: 'Basic Quota',
      tier: 'Departmental',
      tagline: 'Ideal for single departments & basic classroom proctoring',
      price: 799,
      annualTotal: 9588,
      billingCycle: 'annually',
      periodLabel: '/ mo',
      originalPrice: 999,
      savingsLabel: 'Save 20%',
      maxStudents: 50,
      maxExams: 10,
      duration: 365,
      popular: false,
      features: [
        '50 Candidate Seats Quota',
        '10 Assessment Slots / Month',
        'Standard MCQ & Subjective Formats',
        'Proctor Lockdown (Anti-Tab Switch & Fullscreen)',
        'Basic Result Card & Gradebook Export',
        'Standard Helpdesk Email Support',
        '2 Months Free Included (Annual License)',
      ],
      quotas: { students: 50, exams: 10, proctoring: 'Standard Tab-Lock', support: 'Email' },
    },
    standard: {
      id: 'standard',
      name: 'Standard Quota',
      tier: 'Institutional Growth',
      tagline: 'Best for growing faculties, mid-size institutions & tech colleges',
      price: 2399,
      annualTotal: 28788,
      billingCycle: 'annually',
      periodLabel: '/ mo',
      originalPrice: 2999,
      savingsLabel: 'Save 20%',
      maxStudents: 200,
      maxExams: 50,
      duration: 365,
      popular: true,
      features: [
        '200 Candidate Seats Quota',
        '50 Assessment Slots / Month',
        'All Exam Types: MCQ, Coding & Subjective',
        'Interactive Python/Java/C++ Code Sandbox',
        'AI Proctoring Lite (Audio + Tab + Device Telemetry)',
        'Live Active Proctor Room & Monitor Grid',
        'Priority Technical Hotline Support (4h SLA)',
        '2 Months Free Included (Annual License)',
      ],
      quotas: { students: 200, exams: 50, proctoring: 'AI Audio & Tab Monitor', support: 'Priority Hotline' },
    },
    premium: {
      id: 'premium',
      name: 'Premium Enterprise',
      tier: 'University Accreditation',
      tagline: 'For full university campuses, multi-department certifications & autonomous institutions',
      price: 6399,
      annualTotal: 76788,
      billingCycle: 'annually',
      periodLabel: '/ mo',
      originalPrice: 7999,
      savingsLabel: 'Save 20%',
      maxStudents: null,
      maxExams: null,
      duration: 365,
      popular: false,
      features: [
        'Unlimited Candidate Enrollment Seats',
        'Unlimited Monthly Assessment Slots',
        'Deep AI Proctoring: Multi-face, Gaze, Voice & Secondary Cam',
        'Real-time Plagiarism & Code Diff Detection',
        'Custom College Subdomain & Institutional White-Labeling',
        'Dedicated Technical Account Manager & 24/7 Priority Emergency Support',
        'Direct REST API & LMS Webhook Integrations',
        '2 Months Free Included (Annual License)',
      ],
      quotas: { students: 'Unlimited', exams: 'Unlimited', proctoring: 'Full Multi-Modal AI', support: '24/7 Dedicated SLA' },
    },
  },
};

const resolvePlanSelection = (planKey, billingCycle = 'monthly') => {
  const cycleKey = String(billingCycle || '').toLowerCase() === 'annually' ? 'annually' : 'monthly';
  const normalizedPlan = String(planKey || '').toLowerCase().trim();
  const planDetails = PLANS[cycleKey]?.[normalizedPlan] || null;
  if (!planDetails) return null;
  const payableAmountINR = cycleKey === 'annually' ? planDetails.annualTotal : planDetails.price;
  return {
    plan: normalizedPlan,
    cycleKey,
    planDetails,
    payableAmountINR,
    amountInPaise: payableAmountINR * 100,
  };
};

const getPlanDetails = (planKey) => {
  const normalized = String(planKey || 'basic').toLowerCase().trim();
  return PLANS.monthly[normalized] || PLANS.annually[normalized] || PLANS.monthly.basic;
};

const saveSandboxOrder = async (orderId, payload) => {
  const serialized = JSON.stringify(payload);
  const redis = getRedisClient();
  if (redis) {
    try {
      await redis.set(`rzp:sim:${orderId}`, serialized, { EX: SANDBOX_TTL_SECONDS });
      return;
    } catch (_) {}
  }
  localSandboxOrders.set(orderId, {
    payload,
    expiresAt: Date.now() + SANDBOX_TTL_SECONDS * 1000,
  });
};

const consumeSandboxOrder = async (orderId) => {
  const redis = getRedisClient();
  if (redis) {
    try {
      const key = `rzp:sim:${orderId}`;
      const raw = await redis.get(key);
      if (raw) {
        await redis.del(key).catch(() => {});
        return JSON.parse(raw);
      }
    } catch (_) {}
  }
  const entry = localSandboxOrders.get(orderId);
  if (entry) {
    localSandboxOrders.delete(orderId);
    if (entry.expiresAt > Date.now()) return entry.payload;
  }
  return null;
};

/**
 * Create either a genuine Razorpay Order (Test/Live keys) or a server-tracked Sandbox order.
 */
const createGatewayOrder = async ({ plan, billingCycle = 'monthly', receipt, notes = {}, sandboxContext = {} }) => {
  const resolved = resolvePlanSelection(plan, billingCycle);
  if (!resolved) {
    const err = new Error('Invalid subscription plan selection.');
    err.statusCode = 400;
    throw err;
  }

  const creds = await getRazorpayRuntimeCredentials();
  if (creds.enabled === false) {
    const err = new Error('Online payment checkout is currently paused by Platform Governance.');
    err.statusCode = 403;
    throw err;
  }

  const hasLiveOrTestKeys = Boolean(creds.keyId && creds.keySecret);

  if (!hasLiveOrTestKeys) {
    const mockOrderId = `${SANDBOX_ORDER_PREFIX}${crypto.randomUUID().replace(/-/g, '').slice(0, 18)}`;
    await saveSandboxOrder(mockOrderId, {
      ...sandboxContext,
      plan: resolved.plan,
      billingCycle: resolved.cycleKey,
      amountInPaise: resolved.amountInPaise,
      createdAt: Date.now(),
    });

    return {
      orderId: mockOrderId,
      amount: resolved.amountInPaise,
      amountInr: resolved.payableAmountINR,
      currency: 'INR',
      keyId: 'rzp_test_mock_sandbox',
      plan: resolved.plan,
      billingCycle: resolved.cycleKey,
      planDetails: resolved.planDetails,
      isSandbox: true,
      mode: 'sandbox',
    };
  }

  const razorpay = new Razorpay({
    key_id: creds.keyId,
    key_secret: creds.keySecret,
  });

  const order = await razorpay.orders.create({
    amount: resolved.amountInPaise,
    currency: 'INR',
    receipt: String(receipt || `nx_${Date.now()}`).slice(0, 40),
    notes: {
      ...notes,
      plan: resolved.plan,
      billingCycle: resolved.cycleKey,
    },
  });

  return {
    orderId: order.id,
    amount: resolved.amountInPaise,
    amountInr: resolved.payableAmountINR,
    currency: 'INR',
    keyId: creds.keyId,
    plan: resolved.plan,
    billingCycle: resolved.cycleKey,
    planDetails: resolved.planDetails,
    isSandbox: false,
    mode: creds.mode,
  };
};

/**
 * Cryptographically verify Razorpay payment signature + order amount/metadata + idempotency.
 */
const verifyGatewayPayment = async ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  plan,
  billingCycle = 'monthly',
  expectedEmail = null,
}) => {
  const resolved = resolvePlanSelection(plan, billingCycle);
  if (!resolved) {
    const err = new Error('Invalid subscription plan.');
    err.statusCode = 400;
    throw err;
  }

  if (!razorpayOrderId || !razorpayPaymentId) {
    const err = new Error('Missing payment order or transaction reference.');
    err.statusCode = 400;
    throw err;
  }

  // Prevent replay attacks with the same transaction ID
  const dupCheck = await pool.query(
    'SELECT id FROM subscriptions WHERE payment_id = $1 LIMIT 1',
    [String(razorpayPaymentId)]
  );
  if (dupCheck.rows.length > 0) {
    const err = new Error('This payment transaction has already been processed.');
    err.statusCode = 409;
    throw err;
  }

  const creds = await getRazorpayRuntimeCredentials();
  const hasRealKeys = Boolean(creds.keyId && creds.keySecret);
  const isSimOrder = String(razorpayOrderId).startsWith(SANDBOX_ORDER_PREFIX);

  if (hasRealKeys) {
    if (isSimOrder) {
      const err = new Error('Sandbox test order rejected while Razorpay gateway keys are configured.');
      err.statusCode = 400;
      throw err;
    }

    if (!razorpaySignature) {
      const err = new Error('Missing Razorpay payment signature.');
      err.statusCode = 400;
      throw err;
    }

    const expectedSig = crypto
      .createHmac('sha256', creds.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const providedBuf = Buffer.from(String(razorpaySignature), 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      const err = new Error('Payment signature verification failed.');
      err.statusCode = 400;
      throw err;
    }

    // Server-side order amount & currency verification against Razorpay API
    const razorpay = new Razorpay({ key_id: creds.keyId, key_secret: creds.keySecret });
    const [remoteOrder, remotePayment] = await Promise.all([
      razorpay.orders.fetch(razorpayOrderId),
      razorpay.payments.fetch(razorpayPaymentId),
    ]);

    if (!remoteOrder || Number(remoteOrder.amount) !== resolved.amountInPaise || remoteOrder.currency !== 'INR') {
      const err = new Error('Payment order amount or currency mismatch.');
      err.statusCode = 400;
      throw err;
    }

    if (
      remoteOrder.notes?.plan &&
      (remoteOrder.notes.plan !== resolved.plan || remoteOrder.notes.billingCycle !== resolved.cycleKey)
    ) {
      const err = new Error('Payment order plan details do not match registration selection.');
      err.statusCode = 400;
      throw err;
    }

    if (!remotePayment || remotePayment.order_id !== razorpayOrderId || !['captured', 'authorized'].includes(remotePayment.status)) {
      const err = new Error('Payment has not been completed or captured.');
      err.statusCode = 400;
      throw err;
    }

    return {
      verified: true,
      gateway: 'razorpay',
      paymentId: String(razorpayPaymentId),
      orderId: String(razorpayOrderId),
      resolved,
    };
  }

  // Sandbox mode (no real keys configured yet): still verify single-use order token integrity
  if (!isSimOrder) {
    const err = new Error('Invalid sandbox payment order identifier.');
    err.statusCode = 400;
    throw err;
  }

  const sandboxRecord = await consumeSandboxOrder(razorpayOrderId);
  if (!sandboxRecord) {
    const err = new Error('Payment order expired or already redeemed. Please initiate checkout again.');
    err.statusCode = 400;
    throw err;
  }

  if (
    sandboxRecord.plan !== resolved.plan ||
    sandboxRecord.billingCycle !== resolved.cycleKey ||
    Number(sandboxRecord.amountInPaise) !== resolved.amountInPaise ||
    (expectedEmail && sandboxRecord.email && sandboxRecord.email !== expectedEmail)
  ) {
    const err = new Error('Sandbox payment parameters do not match the issued order.');
    err.statusCode = 400;
    throw err;
  }

  return {
    verified: true,
    gateway: 'sandbox_test',
    paymentId: String(razorpayPaymentId),
    orderId: String(razorpayOrderId),
    resolved,
  };
};

module.exports = {
  PLANS,
  resolvePlanSelection,
  getPlanDetails,
  createGatewayOrder,
  verifyGatewayPayment,
};
