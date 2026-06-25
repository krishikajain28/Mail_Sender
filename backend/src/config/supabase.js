import { createClient } from "@supabase/supabase-js";

let supabase = null;

const getSupabase = () => {
  if (supabase) return supabase;

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

  if (!supabaseUrl || !supabaseKey || !supabaseUrl.startsWith("http")) {
    console.warn(
      "⚠️  Supabase not configured. SUPABASE_URL must be a valid URL (e.g. https://xxx.supabase.co)",
    );
    return null;
  }

  supabase = createClient(supabaseUrl, supabaseKey);
  return supabase;
};

export default getSupabase;
