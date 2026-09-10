import { createFileRoute } from "@tanstack/react-router";
import { isApiResponse, json, requireApiAuth } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/courses")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const { data, error } = await auth.supabase
          .from("courses")
          .select("id, code, title, lecturer, room, description")
          .order("code");
        if (error) return json({ error: error.message }, 500);
        return json(data ?? []);
      },
    },
  },
});
