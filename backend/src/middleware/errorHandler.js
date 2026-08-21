import { fail } from "../utils/response.js";

// 404 handler for unmatched routes.
export function notFound(req, res) {
  return fail(res, "Route not found", 404);
}

// Central error handler - never leaks stack traces to the client.
export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error(err);

  if (err?.name === "ValidationError") {
    const errors = Object.fromEntries(
      Object.entries(err.errors || {}).map(([key, e]) => [key, e.message])
    );
    return fail(res, "Validation failed", 422, errors);
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return fail(res, `${field} already exists`, 409);
  }

  if (err?.name === "CastError") {
    return fail(res, "Invalid ID format", 400);
  }

  if (err?.message === "UNSUPPORTED_FILE_TYPE") {
    return fail(res, "Only JPG, PNG and WEBP images are allowed", 400);
  }

  return fail(res, "Internal server error", 500);
}
