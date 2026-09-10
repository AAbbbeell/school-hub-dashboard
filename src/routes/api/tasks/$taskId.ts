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

export const Route = createFileRoute("/api/tasks/$taskId")({
  server: {
    handlers: {
      PATCH: async ({ request, params }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const body = await readJson(request);
        if (body.error) return body.error;
        const fields = taskFields(body.payload);
        if (Object.keys(fields).length === 0)
          return json({ error: "No valid fields provided" }, 400);

        const { data, error } = await auth.supabase
          .from("personal_tasks")
          .update(fields)
          .eq("id", params.taskId)
          .eq("user_id", auth.userId)
          .select("id, title, notes, due_date, due_time, done")
          .maybeSingle();
        if (error) return json({ error: error.message }, 400);
        if (!data) return json({ error: "Task not found" }, 404);
        return json(data);
      },
      DELETE: async ({ request, params }) => {
        const auth = await requireApiAuth(request);
        if (isApiResponse(auth)) return auth;

        const { data, error } = await auth.supabase
          .from("personal_tasks")
          .delete()
          .eq("id", params.taskId)
          .eq("user_id", auth.userId)
          .select("id")
          .maybeSingle();
        if (error) return json({ error: error.message }, 400);
        if (!data) return json({ error: "Task not found" }, 404);
        return new Response(null, { status: 204 });
      },
    },
  },
});
