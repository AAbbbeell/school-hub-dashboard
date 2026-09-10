import { createFileRoute } from "@tanstack/react-router";
import { isApiResponse, json, readJson, requireApiAuth } from "@/lib/api-auth.server";

function taskFields(payload: Record<string, unknown>) {
  const fields: {
    title?: string;
    notes?: string;
    due_date?: string;
    due_time?: string | null;
    done?: boolean;
  } = {};

  const title = payload["title"];
  const notes = payload["notes"];
  const dueDate = payload["due_date"];
  const dueTime = payload["due_time"];
  const done = payload["done"];
  if (typeof title === "string" && title.trim()) fields.title = title.trim();
  if (typeof notes === "string") fields.notes = notes;
  if (typeof dueDate === "string") fields.due_date = dueDate;
  if (dueTime === null || typeof dueTime === "string") fields.due_time = dueTime;
  if (typeof done === "boolean") fields.done = done;
  return fields;
}

export const Route = createFileRoute("/api/tasks")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const { data, error } = await auth.supabase
          .from("personal_tasks")
          .select("id, title, notes, due_date, due_time, done")
          .eq("user_id", auth.userId)
          .order("due_date")
          .order("due_time", { nullsFirst: true });
        if (error) return json({ error: error.message }, 500);
        return json(data ?? []);
      },
      POST: async ({ request }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const body = await readJson(request);
        if (body.error) return body.error;
        const fields = taskFields(body.payload);
        if (!fields.title) return json({ error: "title is required" }, 400);
        const { title, ...optionalFields } = fields;

        const { data, error } = await auth.supabase
          .from("personal_tasks")
          .insert({ user_id: auth.userId, title, ...optionalFields })
          .select("id, title, notes, due_date, due_time, done")
          .single();
        if (error) return json({ error: error.message }, 400);
        return json(data, 201);
      },
    },
  },
});
