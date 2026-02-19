const redis = require('../config/redis');

function getClientIp(req) {
    // If behind a reverse proxy, you must trust it to use X-Forwarded-For
    // Later: app.set('trust proxy', 1)
    const xff = req.headers['x-forwarded-for'];
    if (xff) return xff.split(',')[0].trim();
    return req.ip || req.connection?.remoteAddress || 'unknown';
}

function rateLimit() {
    return async (req, res, next) => {
        try {
            const ip = getClientIp(req);
            const key = `rate:ip:${ip}`;
            const count = await redis.incr(key);
            let ttl = await redis.ttl(key);
            // If first hit, ttl might be -1, so set expiry
            if (Number(count) === 1 || Number(ttl) === -1)
                await redis.expire(key, process.env.RATE_WINDOW_IP);

            if (Number(count) > process.env.RATE_LIMIT_IP) {
                const retryAfter = await redis.ttl(key);
                return res.status(429).json({
                    code: "RATE_LIMITED",
                    message: `Too many requests. Try again in ${retryAfter}s.`,
                    retryAfter
                });
            }
            next();
        } catch (err) {
            // If Redis is down, you have a choice:
            // - Fail open (allow traffic) to avoid total outage
            // - Fail closed (block) for safety
            // Usually rate limit is fail-open.
            console.error('Rate limit error:', err.message);
            next();
        }
    };
}

module.exports = rateLimit;
