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

const extractGovernanceSettings = (rawValue, rowUpdatedAt = null) => {
  const src = parseJsonObject(rawValue);
  const strictness = ALLOWED_STRICTNESS.has(src.ai_proctoring_strictness)
    ? src.ai_proctoring_strictness
    : DEFAULT_GOVERNANCE_SETTINGS.ai_proctoring_strictness;

  const systemNotice = typeof src.system_notice === 'string'
    ? src.system_notice.trim().slice(0, 500)
    : DEFAULT_GOVERNANCE_SETTINGS.system_notice;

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
    updated_at: src.updated_at || (rowUpdatedAt ? new Date(rowUpdatedAt).toISOString() : new Date().toISOString()),
  };
};

const sanitizeGovernancePatch = (updates = {}, current = DEFAULT_GOVERNANCE_SETTINGS) => {
  const body = parseJsonObject(updates);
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

  return patch;
};

/**
 * Load governance settings from Redis -> PostgreSQL -> safe defaults.
 * Preserves non-governance payment/gateway keys in the JSONB row.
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
 * Atomically merge governance updates into PostgreSQL platform_settings (`global_settings`)
 * while preserving unrelated gateway/payment keys (`phonepe_*`, `direct_upi_*`).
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
    const patch = sanitizeGovernancePatch(updates, currentGovernance);
    const nowIso = new Date().toISOString();

    const nextGovernance = {
      maintenance_mode: currentGovernance.maintenance_mode,
      allow_college_self_registration: currentGovernance.allow_college_self_registration,
      ai_proctoring_strictness: currentGovernance.ai_proctoring_strictness,
      face_detection_threshold: currentGovernance.face_detection_threshold,
      tab_switch_limit: currentGovernance.tab_switch_limit,
      default_trial_days: currentGovernance.default_trial_days,
      system_notice: currentGovernance.system_notice,
      ...patch,
      updated_at: nowIso,
    };

    const mergedDbValue = {
      ...existingObj,
      ...nextGovernance,
    };

    await client.query(
      `INSERT INTO platform_settings (key, value, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [SETTINGS_KEY, JSON.stringify(mergedDbValue)]
    );

    await client.query('COMMIT');

    const finalSettings = extractGovernanceSettings(mergedDbValue, nowIso);
    localCache = { value: finalSettings, expiresAt: Date.now() + LOCAL_FALLBACK_TTL_MS };

    const redis = getRedisClient();
    if (redis) {
      await redis.set(REDIS_CACHE_KEY, JSON.stringify(finalSettings), { EX: REDIS_TTL_SECONDS }).catch(() => {});
    }

    return { settings: finalSettings, updatedFields: Object.keys(patch) };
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
    updated_at: s.updated_at,
  };
};

module.exports = {
  DEFAULT_GOVERNANCE_SETTINGS,
  getGovernanceSettings,
  updateGovernanceSettings,
  getPublicPlatformStatus,
};
