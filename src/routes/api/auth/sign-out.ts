import { createFileRoute } from "@tanstack/react-router";
import { isApiResponse, json, requireApiAuth } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/auth/sign-out")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const { error } = await auth.supabase.auth.signOut();
        if (error) return json({ error: error.message }, 400);
        return new Response(null, { status: 204 });
      },
    },
  },
});
