import express from "express";
import multer from "multer";
import {
  addEmailToDatabase,
  getBatchStatus,
  getRecentBatches,
  sendBulkEmailsController,
} from "../controllers/emailController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// All email routes require JWT
router.use(verifyToken);

// Configure multer for in-memory file storage (PDF only, max 25MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  },
});

// Send bulk emails (with optional PDF attachment)
// Wrap multer to catch its errors and return proper JSON responses
router.post(
  "/send",
  (req, res, next) => {
    upload.single("attachment")(req, res, (err) => {
      if (err) {
        const message =
          err.code === "LIMIT_FILE_SIZE"
            ? "File too large. Maximum size is 25MB"
            : err.message || "File upload error";
        return res.status(400).json({ success: false, message });
      }
      next();
    });
  },
  sendBulkEmailsController,
);

// Get batch status
router.get("/batch/:batchId", getBatchStatus);

// Get recent batches
router.get("/batches", getRecentBatches);

// Manually add an email to the database
router.post("/add-to-db", addEmailToDatabase);

export default router;
