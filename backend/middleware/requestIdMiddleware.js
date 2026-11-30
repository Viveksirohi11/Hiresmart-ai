const { randomUUID } = require("crypto");

const requestIdMiddleware = (req, res, next) => {
  const requestId = randomUUID();

  req.requestId = requestId;
  res.setHeader("X-Request-ID", requestId);

  const startTime = Date.now();

  res.on("finish", () => {
    console.log(
      `[${requestId}] ${req.method} ${req.originalUrl} | ${res.statusCode} | ${Date.now() - startTime}ms`
    );
  });

  next();
};

module.exports = requestIdMiddleware;
