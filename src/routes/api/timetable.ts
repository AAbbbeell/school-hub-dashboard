import { createFileRoute } from "@tanstack/react-router";
import { isApiResponse, json, requireApiAuth } from "@/lib/api-auth.server";

export const Route = createFileRoute("/api/timetable")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const { data, error } = await auth.supabase
          .from("timetable_entries")
          .select("id, day_of_week, start_time, end_time, subject, lecturer, room")
          .order("day_of_week")
          .order("start_time");
        if (error) return json({ error: error.message }, 500);
        return json(data ?? []);
      },
    },
  },
});
