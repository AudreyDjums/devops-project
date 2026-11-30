const client = require("prom-client");
client.collectDefaultMetrics();

const httpRequests = new client.Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
  labelNames: ["method", "route", "status"],
});

const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Request latency in seconds",
  labelNames: ["method", "route"],
  buckets: [0.05, 0.1, 0.3, 0.5, 1, 2],
});
const express = require("express");
const app = express();
app.use((req, res, next) => {
  const end = httpDuration.startTimer({
    method: req.method,
    route: req.path,
  });

  res.on("finish", () => {
    httpRequests.inc({
      method: req.method,
      route: req.path,
      status: res.statusCode,
    });

    end();

    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: res.statusCode >= 500 ? "error" : "info",
        method: req.method,
        path: req.path,
        status: res.statusCode,
      })
    );
  });

  next();
});
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
});
app.get("/slow", async (req, res) => {
  const delay = Math.floor(Math.random() * 2000);

  setTimeout(() => {
    res.json({
      status: "ok",
      delay,
    });
  }, delay);
});
const PORT = process.env.PORT || 3000
app.get("/error", (req, res) => {
  if (Math.random() < 0.3) {
    return res.status(500).json({
      error: "Random failure",
    });
  }

  res.json({
    status: "ok",
  });
});

app.use(express.static("public"));

app.get("/health", (req, res) => {
    res.status(200).send("OK");
});

if (require.main === module) {
   app.listen(PORT,"0.0.0.0", () => { console.log(`Server running on port ${PORT}`)}); 
}


module.exports = app;