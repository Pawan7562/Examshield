// config/redis.js - Redis & Socket.IO Clustering Adapter for 50k - 100k Users
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()],
});

let pubClient = null;
let subClient = null;
let redisClient = null;
let isRedisConnected = false;

/**
 * Initialize Redis adapter on Socket.IO for horizontal load balancing
 */
const initRedisAdapter = async (io) => {
  let redisUrl = process.env.REDIS_URL;

  // Fallback: derive TCP/TLS URL from Upstash REST variables if REDIS_URL is not set
  if (!redisUrl && process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    const host = process.env.UPSTASH_REDIS_REST_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');
    redisUrl = `rediss://default:${process.env.UPSTASH_REDIS_REST_TOKEN}@${host}:6379`;
  }

  if (!redisUrl) {
    logger.info('ℹ️ REDIS_URL not configured. Running Socket.IO in standalone in-memory mode.');
    return false;
  }

  // Normalize URL for TLS if connecting to Upstash or if protocol requires TLS
  if ((redisUrl.includes('upstash.io') || process.env.REDIS_TLS === 'true') && redisUrl.startsWith('redis://')) {
    redisUrl = redisUrl.replace(/^redis:\/\//, 'rediss://');
  }

  try {
    const { createClient } = require('redis');
    const { createAdapter } = require('@socket.io/redis-adapter');

    const clientConfig = {
      url: redisUrl,
      socket: {
        reconnectStrategy: (retries) => {
          // Robust exponential backoff with max 3s delay; keep trying so network blips auto-heal
          return Math.min(retries * 100, 3000);
        },
        connectTimeout: 5000,
      }
    };

    pubClient = createClient(clientConfig);
    subClient = pubClient.duplicate();
    redisClient = pubClient.duplicate();

    pubClient.on('error', (err) => {
      if (err.message && !err.message.includes('The client is closed')) {
        logger.warn(`Redis Pub Error: ${err.message}`);
      }
    });
    subClient.on('error', (err) => {
      if (err.message && !err.message.includes('The client is closed')) {
        logger.warn(`Redis Sub Error: ${err.message}`);
      }
    });
    redisClient.on('error', (err) => {
      if (err.message && !err.message.includes('The client is closed')) {
        logger.warn(`Redis Client Error: ${err.message}`);
      }
    });

    redisClient.on('ready', () => {
      isRedisConnected = true;
    });
    redisClient.on('end', () => {
      isRedisConnected = false;
    });

    await Promise.all([
      pubClient.connect(),
      subClient.connect(),
      redisClient.connect()
    ]);

    if (io && typeof io.adapter === 'function') {
      io.adapter(createAdapter(pubClient, subClient));
    }
    isRedisConnected = true;
    logger.info('✅ Connected to Redis: Socket.IO multi-instance clustering & load balancing active!');
    return true;
  } catch (error) {
    logger.warn(`⚠️ Failed to connect to Redis (${error.message}). Falling back to in-memory mode.`);
    try { await pubClient?.disconnect(); } catch (_) {}
    try { await subClient?.disconnect(); } catch (_) {}
    try { await redisClient?.disconnect(); } catch (_) {}
    pubClient = null;
    subClient = null;
    redisClient = null;
    isRedisConnected = false;
    return false;
  }
};

/**
 * Get standard Redis key-value client for caching (returns null if disconnected or closed)
 */
const getRedisClient = () => {
  return (redisClient && redisClient.isOpen) ? redisClient : null;
};

/**
 * Cluster-wide Stream Subscriber Coordination
 */
const addStreamSubscriber = async (studentId, socketId) => {
  if (isRedisConnected && redisClient) {
    try {
      await redisClient.sAdd(`stream_subs:${studentId}`, socketId);
      await redisClient.expire(`stream_subs:${studentId}`, 7200);
      return await redisClient.sCard(`stream_subs:${studentId}`);
    } catch (_) {}
  }
  return null;
};

const removeStreamSubscriber = async (studentId, socketId) => {
  if (isRedisConnected && redisClient) {
    try {
      await redisClient.sRem(`stream_subs:${studentId}`, socketId);
      return await redisClient.sCard(`stream_subs:${studentId}`);
    } catch (_) {}
  }
  return null;
};

const getStreamSubscriberCount = async (studentId) => {
  if (isRedisConnected && redisClient) {
    try {
      return await redisClient.sCard(`stream_subs:${studentId}`);
    } catch (_) {}
  }
  return null;
};

/**
 * Atomic distributed lock via Redis SET NX PX (safe across N replicas).
 * Returns lock token string if acquired, null if already held or Redis unavailable.
 */
const acquireDistributedLock = async (lockName, ttlMs = 60000) => {
  if (!isRedisConnected || !redisClient || !redisClient.isOpen) {
    return null;
  }
  try {
    const token = `${process.env.INSTANCE_ID || process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const result = await redisClient.set(`lock:${lockName}`, token, { NX: true, PX: ttlMs });
    return result === 'OK' ? token : null;
  } catch (_) {
    return null;
  }
};

const releaseDistributedLock = async (lockName, token) => {
  if (!token || !isRedisConnected || !redisClient || !redisClient.isOpen) return;
  try {
    const script = `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end`;
    await redisClient.eval(script, { keys: [`lock:${lockName}`], arguments: [token] });
  } catch (_) {}
};

const CACHE_INVALIDATION_CHANNEL = 'examshield:user_cache_invalidate';
const publishCacheInvalidation = async (role, id) => {
  if (!role || !id || !isRedisConnected || !redisClient || !redisClient.isOpen) return;
  try {
    await redisClient.publish(CACHE_INVALIDATION_CHANNEL, JSON.stringify({ role, id }));
  } catch (_) {}
};

const subscribeCacheInvalidation = async (onInvalidate) => {
  if (!subClient || !subClient.isOpen || typeof onInvalidate !== 'function') return;
  try {
    await subClient.subscribe(CACHE_INVALIDATION_CHANNEL, (message) => {
      try {
        const parsed = JSON.parse(message);
        if (parsed?.role && parsed?.id) onInvalidate(parsed.role, parsed.id);
      } catch (_) {}
    });
  } catch (_) {}
};

const closeRedisClients = async () => {
  try { if (redisClient?.isOpen) await redisClient.quit(); } catch (_) {}
  try { if (subClient?.isOpen) await subClient.quit(); } catch (_) {}
  try { if (pubClient?.isOpen) await pubClient.quit(); } catch (_) {}
  isRedisConnected = false;
};

module.exports = {
  initRedisAdapter,
  getRedisClient,
  isRedisConnected: () => isRedisConnected,
  addStreamSubscriber,
  removeStreamSubscriber,
  getStreamSubscriberCount,
  acquireDistributedLock,
  releaseDistributedLock,
  publishCacheInvalidation,
  subscribeCacheInvalidation,
  closeRedisClients,
};
