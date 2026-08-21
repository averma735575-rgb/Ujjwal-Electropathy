export function ok(res, data, message = "Success", status = 200) {
  return res.status(status).json({ success: true, message, data });
}

export function fail(res, message = "Something went wrong", status = 400, errors = undefined) {
  return res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });
}

// Wraps an async route handler so thrown errors are forwarded to Express'
// central error handler instead of crashing the process.
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
