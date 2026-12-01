import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/lib/env";
import type { Database } from "@/lib/supabase/database.types";

/**
 * Daily Vercel Cron (vercel.json): Supabase pauses free projects after a week
 * without activity. One anonymous query is enough — RLS returns no rows.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // With CRON_SECRET set in Vercel, only the cron job may call this.
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const env = getPublicEnv();
  const supabase = createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
  });
  const { error } = await supabase.from("categories").select("id").limit(1);
  return Response.json({ ok: !error }, { status: error ? 503 : 200 });
}
