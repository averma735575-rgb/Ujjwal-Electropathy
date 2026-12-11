// import express from "express";
// import mongoose from "mongoose";
// import cors from "cors";
// import helmet from "helmet";
// import rateLimit from "express-rate-limit";
// import dotenv from "dotenv";
// import path from "path";
// import { fileURLToPath } from "url";

// import { notFound, errorHandler } from "./middleware/errorHandler.js";
// import { ok } from "./utils/response.js";

// import authRoutes from "./routes/authRoutes.js";
// import dashboardRoutes from "./routes/dashboardRoutes.js";
// import heroSlideRoutes from "./routes/heroSlideRoutes.js";
// import aboutRoutes from "./routes/aboutRoutes.js";
// import serviceRoutes from "./routes/serviceRoutes.js";
// import doctorRoutes from "./routes/doctorRoutes.js";
// import productRoutes from "./routes/productRoutes.js";
// import categoryRoutes from "./routes/categoryRoutes.js";
// import appointmentRoutes from "./routes/appointmentRoutes.js";
// import contactRoutes from "./routes/contactRoutes.js";
// import emergencyRoutes from "./routes/emergencyRoutes.js";
// import reviewRoutes from "./routes/reviewRoutes.js";
// import settingsRoutes from "./routes/settingsRoutes.js";
// import orderRoutes from "./routes/orderRoutes.js";
// import blogRoutes from "./routes/blogRoutes.js";
// import uploadRoutes from "./routes/uploadRoutes.js";
// import fileRoutes from "./routes/fileRoutes.js";

// const __dirname = path.dirname(fileURLToPath(import.meta.url));

// dotenv.config();
// const app = express();
// const PORT = process.env.PORT || 5000;

// app.use(helmet({ crossOriginResourcePolicy: false }));
// app.use(cors({ origin: process.env.CLIENT_URL?.split(",") || "*", credentials: false }));
// app.use(express.json({ limit: "1mb" }));
// app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

// // Serve uploaded images (used by the admin image-upload feature).
// app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// app.get("/", (req, res) => res.json({ message: "Welcome to Ujjwal Electropathy API" }));
// app.get("/api/health", (req, res) => ok(res, { status: "ok" }));

// app.use("/api/auth", authRoutes);
// app.use("/api/dashboard", dashboardRoutes);
// app.use("/api/hero-slides", heroSlideRoutes);
// app.use("/api/about", aboutRoutes);
// app.use("/api/services", serviceRoutes);
// app.use("/api/doctors", doctorRoutes);
// app.use("/api/products", productRoutes);
// app.use("/api/categories", categoryRoutes);
// app.use("/api/appointments", appointmentRoutes);
// // Both paths are kept working: /contact is what the existing frontend already
// // calls, /messages matches the naming used in the admin sidebar/spec.
// app.use("/api/contact", contactRoutes);
// app.use("/api/messages", contactRoutes);
// app.use("/api/emergency", emergencyRoutes);
// app.use("/api/reviews", reviewRoutes);
// app.use("/api/settings", settingsRoutes);
// app.use("/api/orders", orderRoutes);
// app.use("/api/blogs", blogRoutes);
// app.use("/api/upload", uploadRoutes);
// app.use("/api/files", fileRoutes);

// app.use(notFound);
// app.use(errorHandler);

// mongoose
//   .connect(process.env.MONGO_URI)
//   .then(() => app.listen(PORT, () => console.log(`Ujjwal backend running on http://localhost:${PORT}`)))
//   .catch((err) => {
//     console.error("MongoDB connection failed:", err.message);
//     process.exit(1);
//   });























import express from "express";

import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { ok } from "./utils/response.js";
import { configureMongoDns } from "./utils/configureMongoDns.js";

import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import heroSlideRoutes from "./routes/heroSlideRoutes.js";
import aboutRoutes from "./routes/aboutRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import emergencyRoutes from "./routes/emergencyRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
configureMongoDns();

const app = express();
app.set("trust proxy", 1);

// ======================================================
// Environment Variables
// ======================================================

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
const CLIENT_URL = process.env.CLIENT_URL;

// ======================================================
// Validate Required Environment Variables
// ======================================================

if (!MONGO_URI) {
  console.error("ERROR: MONGO_URI environment variable is not set.");
  process.exit(1);
}

// ======================================================
// CORS Configuration
// ======================================================

const allowedOrigins = CLIENT_URL
  ? CLIENT_URL.split(",").map((url) => url.trim()).filter(Boolean)
  : [];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // such as Postman/server-to-server requests.
      if (!origin) {
        return callback(null, true);
      }

      // During initial deployment, if CLIENT_URL is not configured,
      // allow the request. After Vercel is deployed, set CLIENT_URL
      // in Render for production security.
      if (allowedOrigins.length === 0) {
        return callback(null, true);
      }

      // Allow any localhost origin during development
      if (origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1")) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked request from origin: ${origin}`)
      );
    },
    credentials: false,
  })
);

// ======================================================
// Security Middleware
// ======================================================

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

// ======================================================
// Body Parser
// ======================================================

app.use(express.json({ limit: "1mb" }));

// ======================================================
// Rate Limiting
// ======================================================

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// ======================================================
// Static Uploads
// ======================================================

app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", "uploads"))
);

// ======================================================
// Health Check
// ======================================================

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Ujjwal Electropathy API",
  });
});

app.get("/api/health", (req, res) => {
  return ok(res, {
    status: "ok",
  });
});

// ======================================================
// API Routes
// ======================================================

app.use("/api/auth", authRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/hero-slides", heroSlideRoutes);

app.use("/api/about", aboutRoutes);

app.use("/api/services", serviceRoutes);

app.use("/api/doctors", doctorRoutes);

app.use("/api/products", productRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/appointments", appointmentRoutes);

// Contact routes
app.use("/api/contact", contactRoutes);
app.use("/api/messages", contactRoutes);

app.use("/api/emergency", emergencyRoutes);

app.use("/api/reviews", reviewRoutes);

app.use("/api/settings", settingsRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/blogs", blogRoutes);

app.use("/api/upload", uploadRoutes);

app.use("/api/files", fileRoutes);

// ======================================================
// Error Handling
// ======================================================

app.use(notFound);

app.use(errorHandler);

// ======================================================
// MongoDB + Server Start
// ======================================================

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Ujjwal Electropathy backend running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });