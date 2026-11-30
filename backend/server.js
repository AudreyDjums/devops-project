const express = require("express");
const client = require("prom-client");

const app = express();
const PORT = process.env.PORT || 3000

// Collect default metrics
client.collectDefaultMetrics();

// Count HTTP requests
const httpRequests = new client.Counter({
    name: "http_requests_total",
    help: "Total HTTP requests",
    labelNames: ["method", "route", "status"]
});

// Measure request duration
const httpDuration = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "Request latency in seconds",
    labelNames: ["method", "route"],
    buckets: [0.05, 0.1, 0.3, 0.5, 1, 2]
});

// Monitoring and JSON logs
app.use((req, res, next) => {
    const end = httpDuration.startTimer();

    res.on("finish", () => {
        const route = req.route?.path ||
            (req.path === "/" ? "/" : "other");

        httpRequests.inc({
            method: req.method,
            route: route,
            status: String(res.statusCode)
        });

        end({
            method: req.method,
            route: route
        });

        console.log(JSON.stringify({
            timestamp: new Date().toISOString(),
            level: res.statusCode >= 500 ? "error" : "info",
            method: req.method,
            path: req.path,
            status: res.statusCode
        }));
    });

    next();
});

// Prometheus endpoint
app.get("/metrics", async (req, res) => {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
});


app.use(express.static("public"));

app.get("/health", (req, res) => {
    res.status(200).send("OK");
});

app.get("/slow", (req, res) => {
    const delay = Math.random() * 2000;

    setTimeout(() => {
        res.status(200).send("Slow response");
    }, delay);
});

app.get("/error", (req, res) => {
    if (Math.random() < 0.3) {
        res.status(500).send("Infernal Server Error");
    } else {
        res.status(200).send("OK");
    }
});


if (require.main === module) {
   app.listen(PORT,"0.0.0.0", () => { console.log(`Server running on port ${PORT}`)}); 
}

module.exports = app;