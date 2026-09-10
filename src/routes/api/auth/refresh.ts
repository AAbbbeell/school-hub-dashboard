import { createFileRoute } from "@tanstack/react-router";
import { createApiSupabaseClient, json, readJson } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/auth/refresh")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const supabase = createApiSupabaseClient();
        if (!supabase) return json({ error: "Server configuration error" }, 500);

        const body = await readJson(request);
        if (body.error) return body.error;
        const refreshToken =
          typeof body.payload["refresh_token"] === "string"
            ? body.payload["refresh_token"].trim()
            : "";
        if (!refreshToken) return json({ error: "refresh_token is required" }, 400);

        const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
        if (error || !data.session)
          return json({ error: error?.message ?? "Invalid refresh token" }, 401);
        return json({ user: data.user, session: data.session });
      },
    },
  },
});
