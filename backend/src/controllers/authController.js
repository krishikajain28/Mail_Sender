import { google } from "googleapis";
import jwt from "jsonwebtoken";
import oauth2Client, {
  getAuthUrl,
  getTokensFromCode,
  setCredentials,
} from "../config/gmail.js";
import { clearTokens, saveTokens } from "../services/mailService.js";

/**
 * Initiate OAuth flow - redirect to Google
 */
export const initiateAuth = (req, res) => {
  const authUrl = getAuthUrl();
  res.json({
    success: true,
    authUrl,
  });
};

/**
 * Handle OAuth callback from Google
 */
export const handleCallback = async (req, res) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).send("Authorization code not provided");
    }

    // Exchange code for tokens
    const tokens = await getTokensFromCode(code);

    // Set credentials to get user info
    setCredentials(tokens);

    // Get user email
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const { data: userInfo } = await oauth2.userinfo.get();

    // Save OAuth tokens to JSON file
    await saveTokens(tokens, userInfo.email, userInfo.id);

    // Generate JWT for frontend auth
    const jwtToken = jwt.sign(
      { email: userInfo.email, userId: userInfo.id },
      process.env.JWT_SECRET,
      { expiresIn: "30d" },
    );

    // Redirect to frontend with JWT
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    res.redirect(`${frontendUrl}?auth=success&token=${jwtToken}`);
  } catch (error) {
    console.error("OAuth callback error:", error);
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    res.redirect(
      `${frontendUrl}?auth=error&message=${encodeURIComponent(error.message)}`,
    );
  }
};

/**
 * Check authentication status (JWT validated by middleware)
 */
export const checkAuthStatus = async (req, res) => {
  res.json({
    success: true,
    authenticated: true,
    email: req.user.email,
  });
};

/**
 * Disconnect Gmail account
 */
export const disconnectAccount = async (req, res) => {
  try {
    clearTokens();

    res.json({
      success: true,
      message: "Gmail account disconnected",
    });
  } catch (error) {
    console.error("Disconnect account error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to disconnect account",
      error: error.message,
    });
  }
};

export default {
  initiateAuth,
  handleCallback,
  checkAuthStatus,
  disconnectAccount,
};
