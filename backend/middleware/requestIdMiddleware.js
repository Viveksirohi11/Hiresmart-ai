
const { randomUUID } = require("crypto");

const requestIdMiddleware = (req, res, next) => {
  const requestId = randomUUID();
  const startTime = process.hrtime.bigint();

  req.requestId = requestId;
  res.setHeader("X-Request-ID", requestId);

  res.on("finish", () => {
    const duration =
      Number(process.hrtime.bigint() - startTime) / 1e6;

    const logData = {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Number(duration.toFixed(2)),
      timestamp: new Date().toISOString(),
    };

    console.log(JSON.stringify(logData));
  });

  next();
};

module.exports = requestIdMiddleware;
