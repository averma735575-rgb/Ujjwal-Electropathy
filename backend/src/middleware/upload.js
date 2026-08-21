import multer from "multer";

export const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/jpg"]);
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Files are held in memory (as a Buffer) instead of written to disk, then
// streamed straight into MongoDB GridFS by uploadController.js. This is what
// makes uploaded images survive server restarts/redeploys: they live in the
// same persistent MongoDB database as everything else, not on local disk
// (which is wiped on most hosting platforms on every redeploy).
const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  if (!ALLOWED_TYPES.has(file.mimetype)) {
    return cb(new Error("UNSUPPORTED_FILE_TYPE"));
  }
  cb(null, true);
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE }
});
