import { createFileRoute } from "@tanstack/react-router";
import { isApiResponse, json, readJson, requireApiAuth } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/auth/password-update")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const body = await readJson(request);
        if (body.error) return body.error;
        const password =
          typeof body.payload["password"] === "string" ? body.payload["password"] : "";
        if (password.length < 6)
          return json({ error: "password must be at least 6 characters" }, 400);

        const { data, error } = await auth.supabase.auth.updateUser({ password });
        if (error) return json({ error: error.message }, 400);
        return json({ user: data.user });
      },
    },
  },
});
