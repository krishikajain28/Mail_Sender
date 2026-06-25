import fs from "fs";
import { google } from "googleapis";
import path from "path";
import { fileURLToPath } from "url";
import oauth2Client, { setCredentials } from "../config/gmail.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOKEN_FILE = path.join(__dirname, "../../.token.json");

// Load token from file on startup
let storedToken = null;
try {
  if (fs.existsSync(TOKEN_FILE)) {
    storedToken = JSON.parse(fs.readFileSync(TOKEN_FILE, "utf-8"));
  }
} catch {
  storedToken = null;
}

/**
 * Create base64 encoded email for Gmail API (with optional attachment)
 */
const createEmail = (to, subject, body, fromEmail, attachment) => {
  // If no attachment, send simple email
  if (!attachment) {
    const emailLines = [
      `From: ${fromEmail}`,
      `To: ${to}`,
      `Subject: ${subject}`,
      "MIME-Version: 1.0",
      "Content-Type: text/html; charset=utf-8",
      "",
      body,
    ];

    const email = emailLines.join("\r\n");
    return Buffer.from(email)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }

  // With attachment, create multipart/mixed MIME message
  const boundary = `boundary_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const attachmentBase64 = attachment.buffer.toString("base64");

  const emailLines = [
    `From: ${fromEmail}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/html; charset=utf-8",
    "",
    body,
    "",
    `--${boundary}`,
    `Content-Type: ${attachment.mimetype}; name="${attachment.originalname}"`,
    "Content-Transfer-Encoding: base64",
    `Content-Disposition: attachment; filename="${attachment.originalname}"`,
    "",
    attachmentBase64,
    "",
    `--${boundary}--`,
  ];

  const email = emailLines.join("\r\n");
  return Buffer.from(email)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
};

/**
 * Get stored tokens (in-memory)
 */
export const getStoredTokens = async () => {
  return storedToken;
};

/**
 * Save tokens to JSON file
 */
export const saveTokens = async (tokens, email, userId) => {
  storedToken = {
    userId,
    email,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiryDate: tokens.expiry_date,
  };
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(storedToken, null, 2));
};

/**
 * Clear stored tokens
 */
export const clearTokens = () => {
  storedToken = null;
  try {
    if (fs.existsSync(TOKEN_FILE)) fs.unlinkSync(TOKEN_FILE);
  } catch {}
};

/**
 * Refresh access token if needed
 */
const refreshTokenIfNeeded = async (token) => {
  const now = Date.now();

  // Check if token expires in the next 5 minutes
  if (token.expiryDate < now + 5 * 60 * 1000) {
    setCredentials({
      refresh_token: token.refreshToken,
    });

    const { credentials } = await oauth2Client.refreshAccessToken();

    storedToken = {
      ...storedToken,
      accessToken: credentials.access_token,
      expiryDate: credentials.expiry_date,
    };
    fs.writeFileSync(TOKEN_FILE, JSON.stringify(storedToken, null, 2));

    return credentials.access_token;
  }

  return token.accessToken;
};

/**
 * Send a single email using Gmail API
 */
export const sendSingleEmail = async (to, subject, body, attachment) => {
  const token = await getStoredTokens();

  if (!token) {
    throw new Error("Not authenticated. Please connect your Gmail account.");
  }

  // Refresh token if needed
  const accessToken = await refreshTokenIfNeeded(token);

  setCredentials({
    access_token: accessToken,
    refresh_token: token.refreshToken,
  });

  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  // Create the email (with optional attachment)
  const rawMessage = createEmail(to, subject, body, token.email, attachment);

  // Send the email
  const response = await gmail.users.messages.send({
    userId: "me",
    requestBody: {
      raw: rawMessage,
    },
  });

  return response.data;
};

/**
 * Send bulk emails sequentially with delays
 * Returns results for each email
 */
export const sendBulkEmails = async (
  emails,
  subject,
  body,
  onProgress,
  attachment,
) => {
  const results = [];

  for (let i = 0; i < emails.length; i++) {
    const email = emails[i];

    try {
      // Send the email (with optional attachment)
      const result = await sendSingleEmail(email, subject, body, attachment);

      results.push({
        email,
        status: "sent",
        messageId: result.id,
        sentAt: new Date(),
      });

      // Notify progress
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: emails.length,
          email,
          status: "sent",
        });
      }

      console.log(`[${i + 1}/${emails.length}] Email sent to: ${email}`);
    } catch (error) {
      console.error(`Failed to send email to ${email}:`, error.message);

      results.push({
        email,
        status: "failed",
        error: error.message,
        sentAt: null,
      });

      // Notify progress even on failure
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: emails.length,
          email,
          status: "failed",
          error: error.message,
        });
      }

      // Continue to next email - don't stop on failure
    }

    // Send next email immediately (no delay)
    if (i < emails.length - 1) {
      console.log(`Sending next email...`);
    }
  }

  return results;
};

/**
 * Parse and validate email list
 */
export const parseEmailList = (emailString) => {
  if (!emailString || typeof emailString !== "string") {
    return [];
  }

  return (
    emailString
      // Split by comma, newline, or semicolon
      .split(/[\n,;]+/)
      .map((email) => email.trim().toLowerCase())
      .filter((email) => {
        // Basic email validation
        if (!email) return false;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      })
      // Remove duplicates
      .filter((email, index, self) => self.indexOf(email) === index)
  );
};

export default {
  sendSingleEmail,
  sendBulkEmails,
  parseEmailList,
  getStoredTokens,
  saveTokens,
};
