import { createFileRoute } from "@tanstack/react-router";
import { isApiResponse, json, requireApiAuth } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/announcements")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const { data, error } = await auth.supabase
          .from("announcements")
          .select("id, title, body, category, is_published, created_at")
          .eq("is_published", true)
          .order("created_at", { ascending: false });
        if (error) return json({ error: error.message }, 500);
        return json(data ?? []);
      },
    },
  },
});
