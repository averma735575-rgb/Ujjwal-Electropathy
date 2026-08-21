import mongoose from "mongoose";

// Mongoose re-exports the underlying MongoDB driver as `mongoose.mongo`,
// so we don't need a separate `mongodb` dependency for GridFS.
const { GridFSBucket, ObjectId } = mongoose.mongo;

let bucket = null;

// Lazily creates (once) a GridFS bucket bound to the active Mongoose
// connection. Lazy because routes are registered before mongoose.connect()
// resolves in server.js, but no request will actually reach this until
// after the app is listening, i.e. after the connection is ready.
export function getBucket() {
  if (!bucket) {
    if (mongoose.connection.readyState !== 1) {
      throw new Error("Database not connected yet. Please try again in a moment.");
    }
    bucket = new GridFSBucket(mongoose.connection.db, { bucketName: "uploads" });
  }
  return bucket;
}

export function isValidObjectId(id) {
  return typeof id === "string" && ObjectId.isValid(id) && String(new ObjectId(id)) === id;
}

export function toObjectId(id) {
  return new ObjectId(id);
}

// Given any image value stored on a document (new GridFS path "/api/files/<id>",
// legacy disk path "/uploads/xyz.png", or a full external URL), returns the
// GridFS file id to delete, or null if it isn't a GridFS-hosted file.
export function extractGridFsId(imagePath) {
  if (!imagePath || typeof imagePath !== "string") return null;
  const match = imagePath.match(/\/api\/files\/([a-f0-9]{24})/i);
  if (!match) return null;
  return isValidObjectId(match[1]) ? match[1] : null;
}
