
const { randomUUID } = require("crypto");

const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  // Assign a unique ID to every request
  req.requestId = req.requestId || randomUUID();

  res.setHeader("X-Request-ID", req.requestId);

  res.on("finish", () => {
    const duration = Date.now() - startTime;

    const logData = {
      timestamp: new Date().toISOString(),
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl.split("?")[0],
      statusCode: res.statusCode,
      durationMs: duration,
    };

    console.log(JSON.stringify(logData));
  });

  next();
};

module.exports = requestLogger;
