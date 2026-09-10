import { createFileRoute } from "@tanstack/react-router";
import { createApiSupabaseClient, json, readJson } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/auth/password-reset")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const supabase = createApiSupabaseClient();
        if (!supabase) return json({ error: "Server configuration error" }, 500);

        const body = await readJson(request);
        if (body.error) return body.error;
        const emailValue = body.payload["email"];
        const email = typeof emailValue === "string" ? emailValue.trim() : "";
        if (!email) return json({ error: "email is required" }, 400);

        const redirectTo = body.payload["redirect_to"];
        const result =
          typeof redirectTo === "string"
            ? await supabase.auth.resetPasswordForEmail(email, { redirectTo })
            : await supabase.auth.resetPasswordForEmail(email);
        const { error } = result;
        if (error) return json({ error: error.message }, 400);
        return json({ message: "If an account exists for that email, a reset link was sent" });
      },
    },
  },
});
