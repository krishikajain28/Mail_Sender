import getSupabase from "../config/supabase.js";

/**
 * Check which emails have already been sent to (exist in Supabase)
 * Returns { alreadySent: string[], newEmails: string[] }
 */
export const checkSentEmails = async (emails) => {
  const supabase = getSupabase();
  if (!supabase) {
    return { alreadySent: [], newEmails: emails };
  }

  const { data, error } = await supabase
    .from("sent_emails")
    .select("email")
    .in("email", emails);

  if (error) {
    console.error("Supabase checkSentEmails error:", error.message);
    return { alreadySent: [], newEmails: emails };
  }

  const sentSet = new Set((data || []).map((row) => row.email.toLowerCase()));
  const alreadySent = emails.filter((e) => sentSet.has(e.toLowerCase()));
  const newEmails = emails.filter((e) => !sentSet.has(e.toLowerCase()));

  return { alreadySent, newEmails };
};

/**
 * Save a successfully sent email to Supabase
 */
export const saveSentEmail = async (email, subject, sentBy) => {
  const supabase = getSupabase();
  if (!supabase) return;

  const { error } = await supabase.from("sent_emails").insert({
    email: email.toLowerCase(),
    subject,
    sent_by: sentBy || null,
    sent_at: new Date().toISOString(),
  });

  if (error) {
    if (error.code === "23505") return;
    console.error("Supabase saveSentEmail error:", error.message);
  }
};

/**
 * Remove a failed email from Supabase (so it can be retried)
 */
export const removeSentEmail = async (email) => {
  const supabase = getSupabase();
  if (!supabase) return;

  const { error } = await supabase
    .from("sent_emails")
    .delete()
    .eq("email", email.toLowerCase());

  if (error) {
    console.error("Supabase removeSentEmail error:", error.message);
  }
};
