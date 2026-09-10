import { createFileRoute } from "@tanstack/react-router";
import { createApiSupabaseClient, json, readJson } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/auth/sign-up")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const supabase = createApiSupabaseClient();
        if (!supabase) return json({ error: "Server configuration error" }, 500);

        const body = await readJson(request);
        if (body.error) return body.error;
        const emailValue = body.payload["email"];
        const passwordValue = body.payload["password"];
        const fullNameValue = body.payload["full_name"];
        const email = typeof emailValue === "string" ? emailValue.trim() : "";
        const password = typeof passwordValue === "string" ? passwordValue : "";
        const fullName = typeof fullNameValue === "string" ? fullNameValue.trim() : "";
        if (!email || !password || !fullName) {
          return json({ error: "email, password, and full_name are required" }, 400);
        }
        if (password.length < 6)
          return json({ error: "password must be at least 6 characters" }, 400);

        const options: { data: { full_name: string }; emailRedirectTo?: string } = {
          data: { full_name: fullName },
        };
        const emailRedirectTo = body.payload["email_redirect_to"];
        if (typeof emailRedirectTo === "string") options.emailRedirectTo = emailRedirectTo;
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options,
        });
        if (error) return json({ error: error.message }, 400);
        return json(
          { user: data.user, session: data.session, needs_email_confirmation: !data.session },
          201,
        );
      },
    },
  },
});
