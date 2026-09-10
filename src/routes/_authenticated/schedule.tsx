import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Panel, Shell } from "@/components/portal/Shell";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, formatTime, useTasks, type PersonalTask } from "@/lib/portal";

export const Route = createFileRoute("/_authenticated/schedule")({
  head: () => ({
    meta: [
      { title: "My schedule — ABConnect School Portal" },
      { name: "description", content: "Plan your study day with your own tasks and reminders." },
      { property: "og:title", content: "My schedule — ABConnect School Portal" },
      {
        property: "og:description",
        content: "Plan your study day with your own tasks and reminders.",
      },
    ],
  }),
  component: SchedulePage,
});

function SchedulePage() {
  const { data: tasks, isLoading } = useTasks();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueTime, setDueTime] = useState("");

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["tasks"] });

  const add = useMutation({
    mutationFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      const { error } = await supabase.from("personal_tasks").insert({
        user_id: auth.user!.id,
        title,
        notes,
        due_date: dueDate,
        due_time: dueTime || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setTitle("");
      setNotes("");
      setDueTime("");
      refresh();
      toast.success("Task added");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggle = useMutation({
    mutationFn: async (task: PersonalTask) => {
      const { error } = await supabase
        .from("personal_tasks")
        .update({ done: !task.done })
        .eq("id", task.id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("personal_tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      refresh();
      toast.success("Task removed");
    },
  });

  const grouped = (tasks ?? []).reduce<Record<string, PersonalTask[]>>((acc, t) => {
    (acc[t.due_date] ||= []).push(t);
    return acc;
  }, {});

  return (
    <Shell title="My schedule" intro="Your own tasks, reminders and study blocks.">
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <Panel title="Add a task">
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                add.mutate();
              }}
            >
              <div>
                <label className="label-caps text-muted-foreground">Task</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-caps text-muted-foreground">Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
                  />
                </div>
                <div>
                  <label className="label-caps text-muted-foreground">Time</label>
                  <input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
                  />
                </div>
              </div>
              <div>
                <label className="label-caps text-muted-foreground">Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
                />
              </div>
              <button
                type="submit"
                disabled={add.isPending}
                className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
              >
                Add to schedule
              </button>
            </form>
          </Panel>
        </div>

        <div className="space-y-4 lg:col-span-2">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : Object.keys(grouped).length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nothing planned yet. Add your first task on the left.
            </p>
          ) : (
            Object.entries(grouped).map(([date, items]) => (
              <Panel key={date} title={formatDate(date)}>
                <ul className="divide-y divide-border">
                  {items.map((t) => (
                    <li key={t.id} className="flex items-start gap-3 py-3">
                      <input
                        type="checkbox"
                        checked={t.done}
                        onChange={() => toggle.mutate(t)}
                        className="mt-1 size-4 accent-[var(--primary)]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className={t.done ? "text-sm line-through opacity-60" : "text-sm font-medium"}>
                          {t.title}
                        </p>
                        {t.notes ? (
                          <p className="text-xs text-muted-foreground">{t.notes}</p>
                        ) : null}
                      </div>
                      {t.due_time ? (
                        <span className="font-mono text-xs text-muted-foreground">
                          {formatTime(t.due_time)}
                        </span>
                      ) : null}
                      <button
                        onClick={() => remove.mutate(t.id)}
                        className="text-xs text-muted-foreground hover:text-destructive"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))
          )}
        </div>
      </div>
    </Shell>
  );
}
