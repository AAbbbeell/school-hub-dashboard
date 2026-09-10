import { createFileRoute } from "@tanstack/react-router";
import { createApiSupabaseClient, json, readJson } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/auth/sign-in")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const supabase = createApiSupabaseClient();
        if (!supabase) return json({ error: "Server configuration error" }, 500);

        const body = await readJson(request);
        if (body.error) return body.error;
        const email = typeof body.payload["email"] === "string" ? body.payload["email"].trim() : "";
        const password =
          typeof body.payload["password"] === "string" ? body.payload["password"] : "";
        if (!email || !password) return json({ error: "email and password are required" }, 400);

        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return json({ error: error.message }, 401);
        return json({ user: data.user, session: data.session });
      },
    },
  },
});
