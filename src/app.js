const express = require("express");
const redis = require('./config/redis');
// const cors = require("cors");
const services = require('./config/services');
const createServiceProxy = require('./middlewares/proxyFactory');
const rateLimit = require('./middlewares/rateLimit');


// const auth = require("./routes/auth");
// const tasks = require("./routes/tasks");

const app = express();
// app.use(express.json());
// app.use(cors());
app.get('/health', (req, res) => res.json({ ok: true, service: 'gateway' }));
app.use((req, res, next) => {
    console.log("GATEWAY IN:", req.method, req.url);
    next();
});
// using rate limiter
app.use(rateLimit());
Object.values(services).forEach(service => {
    service.routes.forEach(route => {
        console.log('Mounting proxy:', route, '->', service.baseUrl);
        app.use(route, createServiceProxy(service.baseUrl + route + "/"));
    });
});

// Routes
// app.use("/api/auth", auth);
// app.use("/api/task", tasks);

module.exports = app;