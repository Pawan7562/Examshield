// services/platformSettingsService.js
const { pool } = require('../config/database');
const { getRedisClient } = require('../config/redis');

const SETTINGS_KEY = 'global_settings';
const REDIS_CACHE_KEY = 'platform:global_settings';
const REDIS_TTL_SECONDS = 60;
const LOCAL_FALLBACK_TTL_MS = 5000;

const ALLOWED_STRICTNESS = new Set(['lenient', 'medium', 'strict']);

const DEFAULT_GOVERNANCE_SETTINGS = Object.freeze({
  maintenance_mode: false,
  allow_college_self_registration: true,
  ai_proctoring_strictness: 'medium',
  face_detection_threshold: 85,
  tab_switch_limit: 3,
  default_trial_days: 14,
  system_notice: 'Nexify Examina cluster operating normally across all availability zones.',
  razorpay_enabled: true,
  razorpay_key_id: '',
});

let localCache = {
  value: null,
  expiresAt: 0,
};

const parseJsonObject = (raw) => {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }
  return typeof raw === 'object' ? raw : {};
};

const clampInt = (val, min, max, fallback) => {
  const num = Number.parseInt(val, 10);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
};

const isPlaceholderKey = (val = '') => {
  const trimmed = String(val || '').trim();
  return !trimmed || trimmed === 'your_razorpay_key_id' || trimmed === 'your_razorpay_key_secret';
};

const resolveGatewayStatus = (src = {}) => {
  const envKeyId = !isPlaceholderKey(process.env.RAZORPAY_KEY_ID) ? process.env.RAZORPAY_KEY_ID.trim() : '';
  const envKeySecret = !isPlaceholderKey(process.env.RAZORPAY_KEY_SECRET) ? process.env.RAZORPAY_KEY_SECRET.trim() : '';
  const dbKeyId = !isPlaceholderKey(src.razorpay_key_id) ? String(src.razorpay_key_id).trim() : '';
  const dbKeySecret = !isPlaceholderKey(src.razorpay_key_secret) ? String(src.razorpay_key_secret).trim() : '';

  const enabled = src.razorpay_enabled !== false;
  const usingEnv = Boolean(envKeyId && envKeySecret);
  const usingDb = !usingEnv && Boolean(dbKeyId && dbKeySecret);
  const effectiveKeyId = usingEnv ? envKeyId : (usingDb ? dbKeyId : '');
  const effectiveSecret = usingEnv ? envKeySecret : (usingDb ? dbKeySecret : '');

  let mode = 'sandbox';
  if (enabled && effectiveKeyId && effectiveSecret) {
    mode = effectiveKeyId.startsWith('rzp_live_') ? 'live' : 'test';
  }

  return {
    enabled,
    keyId: effectiveKeyId,
    keySecret: effectiveSecret,
    dbKeyId,
    hasDbSecret: Boolean(dbKeySecret),
    hasSecret: Boolean(effectiveSecret),
    source: usingEnv ? 'env' : (usingDb ? 'database' : 'sandbox'),
    mode,
  };
};

const extractGovernanceSettings = (rawValue, rowUpdatedAt = null) => {
  const src = parseJsonObject(rawValue);
  const strictness = ALLOWED_STRICTNESS.has(src.ai_proctoring_strictness)
    ? src.ai_proctoring_strictness
    : DEFAULT_GOVERNANCE_SETTINGS.ai_proctoring_strictness;

  const systemNotice = typeof src.system_notice === 'string'
    ? src.system_notice.trim().slice(0, 500)
    : DEFAULT_GOVERNANCE_SETTINGS.system_notice;

  const gateway = resolveGatewayStatus(src);

  return {
    maintenance_mode: src.maintenance_mode === true,
    allow_college_self_registration: src.allow_college_self_registration !== false,
    ai_proctoring_strictness: strictness,
    face_detection_threshold: clampInt(
      src.face_detection_threshold,
      50,
      99,
      DEFAULT_GOVERNANCE_SETTINGS.face_detection_threshold
    ),
    tab_switch_limit: clampInt(
      src.tab_switch_limit,
      1,
      20,
      DEFAULT_GOVERNANCE_SETTINGS.tab_switch_limit
    ),
    default_trial_days: clampInt(
      src.default_trial_days,
      0,
      365,
      DEFAULT_GOVERNANCE_SETTINGS.default_trial_days
    ),
    system_notice: systemNotice,
    razorpay_enabled: gateway.enabled,
    razorpay_key_id: gateway.source === 'env' ? gateway.keyId : gateway.dbKeyId,
    razorpay_has_secret: gateway.hasSecret,
    razorpay_mode: gateway.mode,
    razorpay_source: gateway.source,
    updated_at: src.updated_at || (rowUpdatedAt ? new Date(rowUpdatedAt).toISOString() : new Date().toISOString()),
  };
};

const sanitizeGovernancePatch = (updates = {}, currentRaw = {}) => {
  const body = parseJsonObject(updates);
  const current = extractGovernanceSettings(currentRaw);
  const patch = {};

  if (Object.prototype.hasOwnProperty.call(body, 'maintenance_mode')) {
    patch.maintenance_mode = Boolean(body.maintenance_mode);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'allow_college_self_registration')) {
    patch.allow_college_self_registration = Boolean(body.allow_college_self_registration);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'ai_proctoring_strictness')) {
    const candidate = String(body.ai_proctoring_strictness || '').trim().toLowerCase();
    patch.ai_proctoring_strictness = ALLOWED_STRICTNESS.has(candidate)
      ? candidate
      : current.ai_proctoring_strictness;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'face_detection_threshold')) {
    patch.face_detection_threshold = clampInt(
      body.face_detection_threshold,
      50,
      99,
      current.face_detection_threshold
    );
  }
  if (Object.prototype.hasOwnProperty.call(body, 'tab_switch_limit')) {
    patch.tab_switch_limit = clampInt(
      body.tab_switch_limit,
      1,
      20,
      current.tab_switch_limit
    );
  }
  if (Object.prototype.hasOwnProperty.call(body, 'default_trial_days')) {
    patch.default_trial_days = clampInt(
      body.default_trial_days,
      0,
      365,
      current.default_trial_days
    );
  }
  if (Object.prototype.hasOwnProperty.call(body, 'system_notice') && typeof body.system_notice === 'string') {
    patch.system_notice = body.system_notice.trim().slice(0, 500);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'razorpay_enabled')) {
    patch.razorpay_enabled = Boolean(body.razorpay_enabled);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'razorpay_key_id') && typeof body.razorpay_key_id === 'string') {
    const trimmed = body.razorpay_key_id.trim();
    patch.razorpay_key_id = trimmed.slice(0, 120);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'razorpay_key_secret') && typeof body.razorpay_key_secret === 'string') {
    const trimmedSecret = body.razorpay_key_secret.trim();
    // Preserve existing secret when admin leaves blank; clear explicitly if clear_razorpay_secret requested
    if (trimmedSecret && !trimmedSecret.includes('••••')) {
      patch.razorpay_key_secret = trimmedSecret.slice(0, 200);
    }
  }
  if (body.clear_razorpay_secret === true) {
    patch.razorpay_key_secret = '';
  }

  return patch;
};

/**
 * Load sanitized governance settings (never exposes razorpay_key_secret).
 */
const getGovernanceSettings = async ({ forceFresh = false } = {}) => {
  const redis = getRedisClient();

  if (!forceFresh && redis) {
    try {
      const cached = await redis.get(REDIS_CACHE_KEY);
      if (cached) {
        const parsed = parseJsonObject(cached);
        if (Object.keys(parsed).length > 0) {
          return extractGovernanceSettings(parsed);
        }
      }
    } catch (_) {
      // Fall through to PostgreSQL on Redis transient failure
    }
  }

  if (!forceFresh && !redis && localCache.value && localCache.expiresAt > Date.now()) {
    return localCache.value;
  }

  try {
    const res = await pool.query(
      'SELECT value, updated_at FROM platform_settings WHERE key = $1 LIMIT 1',
      [SETTINGS_KEY]
    );
    const row = res.rows[0];
    const settings = extractGovernanceSettings(row?.value, row?.updated_at);

    localCache = { value: settings, expiresAt: Date.now() + LOCAL_FALLBACK_TTL_MS };
    if (redis) {
      await redis.set(REDIS_CACHE_KEY, JSON.stringify(settings), { EX: REDIS_TTL_SECONDS }).catch(() => {});
    }
    return settings;
  } catch (err) {
    console.warn('⚠️ [SETTINGS] Failed to query platform_settings, falling back to safe defaults:', err.message);
    return extractGovernanceSettings(DEFAULT_GOVERNANCE_SETTINGS);
  }
};

/**
 * Internal server-only lookup for Razorpay credentials (env first, then PostgreSQL DB).
 */
const getRazorpayRuntimeCredentials = async () => {
  try {
    const res = await pool.query(
      'SELECT value FROM platform_settings WHERE key = $1 LIMIT 1',
      [SETTINGS_KEY]
    );
    return resolveGatewayStatus(parseJsonObject(res.rows[0]?.value));
  } catch (_) {
    return resolveGatewayStatus({});
  }
};

/**
 * Atomically merge governance & Razorpay settings into PostgreSQL platform_settings (`global_settings`).
 */
const updateGovernanceSettings = async (updates = {}) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existingRes = await client.query(
      'SELECT value FROM platform_settings WHERE key = $1 FOR UPDATE',
      [SETTINGS_KEY]
    );

    const existingObj = parseJsonObject(existingRes.rows[0]?.value);
    const currentGovernance = extractGovernanceSettings(existingObj);
    const patch = sanitizeGovernancePatch(updates, existingObj);
    const nowIso = new Date().toISOString();

    const dbPayload = {
      ...existingObj,
      maintenance_mode: currentGovernance.maintenance_mode,
      allow_college_self_registration: currentGovernance.allow_college_self_registration,
      ai_proctoring_strictness: currentGovernance.ai_proctoring_strictness,
      face_detection_threshold: currentGovernance.face_detection_threshold,
      tab_switch_limit: currentGovernance.tab_switch_limit,
      default_trial_days: currentGovernance.default_trial_days,
      system_notice: currentGovernance.system_notice,
      razorpay_enabled: existingObj.razorpay_enabled !== false,
      razorpay_key_id: existingObj.razorpay_key_id || '',
      razorpay_key_secret: existingObj.razorpay_key_secret || '',
      ...patch,
      updated_at: nowIso,
    };

    await client.query(
      `INSERT INTO platform_settings (key, value, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [SETTINGS_KEY, JSON.stringify(dbPayload)]
    );

    await client.query('COMMIT');

    const safeSettings = extractGovernanceSettings(dbPayload, nowIso);
    localCache = { value: safeSettings, expiresAt: Date.now() + LOCAL_FALLBACK_TTL_MS };

    const redis = getRedisClient();
    if (redis) {
      await redis.set(REDIS_CACHE_KEY, JSON.stringify(safeSettings), { EX: REDIS_TTL_SECONDS }).catch(() => {});
    }

    // Avoid storing raw secret names if needed; log updated keys safely without exposing secret value
    const publicUpdatedFields = Object.keys(patch).map((k) => (k === 'razorpay_key_secret' ? 'razorpay_key_secret (masked)' : k));
    return { settings: safeSettings, updatedFields: publicUpdatedFields };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
};

const getPublicPlatformStatus = async () => {
  const s = await getGovernanceSettings();
  return {
    maintenance_mode: s.maintenance_mode,
    allow_college_self_registration: s.allow_college_self_registration,
    default_trial_days: s.default_trial_days,
    system_notice: s.system_notice,
    razorpay_enabled: s.razorpay_enabled,
    payment_mode: s.razorpay_mode,
    updated_at: s.updated_at,
  };
};

module.exports = {
  DEFAULT_GOVERNANCE_SETTINGS,
  getGovernanceSettings,
  getRazorpayRuntimeCredentials,
  updateGovernanceSettings,
  getPublicPlatformStatus,
};
