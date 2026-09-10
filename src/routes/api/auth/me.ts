import { createFileRoute } from "@tanstack/react-router";
import { isApiResponse, json, requireApiAuth } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/auth/me")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const { data, error } = await auth.supabase.auth.getUser();
        if (error || !data.user) return json({ error: "User not found" }, 401);
        return json({ user: data.user });
      },
    },
  },
});
