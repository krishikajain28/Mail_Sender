import express from "express";
import {
  checkAuthStatus,
  disconnectAccount,
  handleCallback,
  initiateAuth,
} from "../controllers/authController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// Get OAuth URL
router.get("/google", initiateAuth);

// OAuth callback
router.get("/google/callback", handleCallback);

// Check auth status (requires JWT)
router.get("/status", verifyToken, checkAuthStatus);

// Disconnect account (requires JWT)
router.post("/disconnect", verifyToken, disconnectAccount);

export default router;
