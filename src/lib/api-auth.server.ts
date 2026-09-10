import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type ApiAuth = {
  supabase: ReturnType<typeof createClient<Database>>;
  userId: string;
};

export function createApiSupabaseClient() {
  const supabaseUrl = process.env["SUPABASE_URL"];
  const supabaseKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!supabaseUrl || !supabaseKey) return null;

  return createClient<Database>(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

export async function requireApiAuth(request: Request): Promise<ApiAuth | Response> {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: "Authorization bearer token required" }, 401);
  }

  const token = authorization.slice("Bearer ".length).trim();
  const supabaseUrl = process.env["SUPABASE_URL"];
  const supabaseKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!supabaseUrl || !supabaseKey) {
    console.error("Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY");
    return json({ error: "Server configuration error" }, 500);
  }

  const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return json({ error: "Invalid or expired access token" }, 401);
  }

  return { supabase, userId: data.user.id };
}

export function isApiResponse(value: ApiAuth | Response): value is Response {
  return value instanceof Response;
}

export async function readJson(request: Request) {
  try {
    const payload = (await request.json()) as Record<string, unknown>;
    return { payload };
  } catch {
    return { error: json({ error: "Request body must be valid JSON" }, 400) };
  }
}
