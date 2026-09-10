import { createFileRoute } from "@tanstack/react-router";
import { isApiResponse, json, requireApiAuth } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/school-info")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const { data, error } = await auth.supabase
          .from("school_info")
          .select("id, category, label, value, sort_order")
          .order("category")
          .order("sort_order");
        if (error) return json({ error: error.message }, 500);
        return json(data ?? []);
      },
    },
  },
});
