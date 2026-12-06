
import {
  createClient,
  type User
} from "@supabase/supabase-js";

function getSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Falta configurar Supabase en el backend."
    );
  }

  return createClient(
    supabaseUrl,
    supabaseKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false
      }
    }
  );
}

export async function verifyAccessToken(
  accessToken: string
): Promise<User | null> {
  if (!accessToken.trim()) {
    return null;
  }

  const supabase = getSupabaseClient();

  const { data, error } =
    await supabase.auth.getUser(accessToken);

  if (error || !data.user) {
    return null;
  }

  return data.user;
}
