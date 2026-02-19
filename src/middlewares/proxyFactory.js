const { createProxyMiddleware } = require('http-proxy-middleware');

function createServiceProxy(target) {
    return createProxyMiddleware({
        target,
        changeOrigin: true,
        logLevel: 'debug',
        proxyTimeout: 10000,
        timeout: 10000,
        onError(err, req, res) {
            console.error('Proxy error:', err.message);
            res.status(502).json({ error: 'Service unavailable' });
        }
    });
}

module.exports = createServiceProxy;
