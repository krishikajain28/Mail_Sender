import { parseEmailList, sendBulkEmails } from "../services/mailService.js";
import { checkSentEmails, saveSentEmail } from "../services/supabaseService.js";

/**
 * Manually add an email to Supabase sent_emails table
 */
export const addEmailToDatabase = async (req, res) => {
  try {
    const { email, subject, sent_by } = req.body;

    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    await saveSentEmail(email, subject || "Manual entry", sent_by || null);

    return res.json({
      success: true,
      message: `Email ${email} added to database`,
    });
  } catch (error) {
    console.error("Add to DB error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to add email to database" });
  }
};

// In-memory batch storage
const batches = new Map();

/**
 * Generate a unique batch ID
 */
const generateBatchId = () => {
  return `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Handle bulk email sending request
 */
export const sendBulkEmailsController = async (req, res) => {
  try {
    const { emails, subject, body, sent_by, check_supabase } = req.body;
    const attachment = req.file || null;

    // Validate required fields
    if (!emails || !subject || !body) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields: emails, subject, and body are required",
      });
    }

    // Validate attachment if provided
    if (attachment) {
      const allowedMimes = ["application/pdf"];
      if (!allowedMimes.includes(attachment.mimetype)) {
        return res.status(400).json({
          success: false,
          message: "Only PDF files are allowed as attachments",
        });
      }

      // 25MB limit
      const maxSize = 25 * 1024 * 1024;
      if (attachment.size > maxSize) {
        return res.status(400).json({
          success: false,
          message: "Attachment size must be less than 10MB",
        });
      }
    }

    // Parse and validate email list
    const validEmails = parseEmailList(emails);

    if (validEmails.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid email addresses provided",
      });
    }

    // Check which emails have already been sent via Supabase (if enabled)
    const shouldCheckSupabase = check_supabase !== "false";
    const { alreadySent, newEmails } = shouldCheckSupabase
      ? await checkSentEmails(validEmails)
      : { alreadySent: [], newEmails: validEmails };

    // If ALL emails were already sent, no batch needed
    if (newEmails.length === 0) {
      return res.json({
        success: true,
        message: "All emails have already been sent previously",
        batchId: null,
        totalEmails: 0,
        emails: [],
        skippedEmails: alreadySent,
      });
    }

    // Generate batch ID for tracking
    const batchId = generateBatchId();

    // Store batch info in memory
    batches.set(batchId, {
      emails: newEmails.map((email) => ({
        recipient: email,
        status: "pending",
        error: null,
        sentAt: null,
      })),
      subject,
      hasAttachment: !!attachment,
      attachmentName: attachment?.originalname || null,
      createdAt: new Date(),
    });

    // Send immediate response to client
    res.json({
      success: true,
      message: "Email sending started",
      batchId,
      totalEmails: newEmails.length,
      emails: newEmails,
      skippedEmails: alreadySent,
    });

    // Process emails in background (after response is sent)
    processEmails(newEmails, subject, body, batchId, attachment, sent_by);
  } catch (error) {
    console.error("Bulk email controller error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to initiate email sending",
      error: error.message,
    });
  }
};

/**
 * Process emails in background
 */
const processEmails = async (
  emails,
  subject,
  body,
  batchId,
  attachment,
  sentBy,
) => {
  try {
    const results = await sendBulkEmails(
      emails,
      subject,
      body,
      async (progress) => {
        // Update in-memory batch status
        const batch = batches.get(batchId);
        if (batch) {
          const emailEntry = batch.emails.find(
            (e) => e.recipient === progress.email,
          );
          if (emailEntry) {
            emailEntry.status = progress.status;
            emailEntry.error = progress.error || null;
            emailEntry.sentAt = progress.status === "sent" ? new Date() : null;
          }
        }

        // Save to Supabase on successful send
        if (progress.status === "sent") {
          await saveSentEmail(progress.email, subject, sentBy);
        }
      },
      attachment,
    );

    console.log(`Batch ${batchId} completed. Results:`, {
      total: emails.length,
      sent: results.filter((r) => r.status === "sent").length,
      failed: results.filter((r) => r.status === "failed").length,
    });
  } catch (error) {
    console.error(`Batch ${batchId} processing error:`, error);
  }
};

/**
 * Get batch status
 */
export const getBatchStatus = async (req, res) => {
  try {
    const { batchId } = req.params;

    const batch = batches.get(batchId);

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found",
      });
    }

    const summary = {
      batchId,
      total: batch.emails.length,
      pending: batch.emails.filter((l) => l.status === "pending").length,
      sent: batch.emails.filter((l) => l.status === "sent").length,
      failed: batch.emails.filter((l) => l.status === "failed").length,
      emails: batch.emails,
    };

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error("Get batch status error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get batch status",
      error: error.message,
    });
  }
};

/**
 * Get recent batches
 */
export const getRecentBatches = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const batchList = Array.from(batches.entries())
      .map(([batchId, batch]) => ({
        _id: batchId,
        createdAt: batch.createdAt,
        subject: batch.subject,
        total: batch.emails.length,
        sent: batch.emails.filter((e) => e.status === "sent").length,
        failed: batch.emails.filter((e) => e.status === "failed").length,
        pending: batch.emails.filter((e) => e.status === "pending").length,
      }))
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit);

    res.json({
      success: true,
      data: batchList,
    });
  } catch (error) {
    console.error("Get recent batches error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get recent batches",
      error: error.message,
    });
  }
};

export default {
  sendBulkEmailsController,
  getBatchStatus,
  getRecentBatches,
};
