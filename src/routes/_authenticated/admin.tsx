import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Panel, Shell } from "@/components/portal/Shell";
import { supabase } from "@/integrations/supabase/client";
import {
  DAYS,
  formatDate,
  formatTime,
  useAnnouncements,
  useCourses,
  useIsAdmin,
  useSchoolInfo,
  useTimetable,
  type Announcement,
} from "@/lib/portal";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin console — ABConnect School Portal" },
      {
        name: "description",
        content: "Publish announcements and manage timetable, lectures and school information.",
      },
      { property: "og:title", content: "Admin console — ABConnect School Portal" },
      {
        property: "og:description",
        content: "Publish announcements and manage timetable, lectures and school information.",
      },
    ],
  }),
  component: AdminPage,
});

const inputClass =
  "mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring";

type Tab = "announcements" | "lectures" | "timetable" | "info";

function AdminPage() {
  const { data: isAdmin, isLoading } = useIsAdmin();
  const [tab, setTab] = useState<Tab>("announcements");

  if (isLoading) {
    return (
      <Shell title="Admin console">
        <p className="text-sm text-muted-foreground">Checking your access…</p>
      </Shell>
    );
  }

  if (!isAdmin) {
    return (
      <Shell title="Admin console">
        <Panel>
          <p className="text-sm text-muted-foreground">
            This area is for school administrators only.
          </p>
        </Panel>
      </Shell>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "announcements", label: "Announcements" },
    { id: "lectures", label: "Lectures" },
    { id: "timetable", label: "Timetable" },
    { id: "info", label: "School info" },
  ];

  return (
    <Shell title="Admin console" intro="Keep the portal up to date for every student.">
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={
              tab === t.id
                ? "rounded-lg bg-clay px-4 py-2 text-sm font-medium text-clay-foreground"
                : "rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-secondary"
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "announcements" ? <AnnouncementsAdmin /> : null}
      {tab === "lectures" ? <CoursesAdmin /> : null}
      {tab === "timetable" ? <TimetableAdmin /> : null}
      {tab === "info" ? <InfoAdmin /> : null}
    </Shell>
  );
}

function AnnouncementsAdmin() {
  const { data } = useAnnouncements(true);
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("General");
  const [published, setPublished] = useState(true);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["announcements"] });

  function reset() {
    setEditing(null);
    setTitle("");
    setBody("");
    setCategory("General");
    setPublished(true);
  }

  const save = useMutation({
    mutationFn: async () => {
      const payload = { title, body, category, is_published: published };
      if (editing) {
        const { error } = await supabase
          .from("announcements")
          .update(payload)
          .eq("id", editing.id);
        if (error) throw error;
      } else {
        const { data: auth } = await supabase.auth.getUser();
        const { error } = await supabase
          .from("announcements")
          .insert({ ...payload, created_by: auth.user!.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(editing ? "Announcement updated" : "Announcement published");
      reset();
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("announcements").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Announcement deleted");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <Panel title={editing ? "Edit announcement" : "New announcement"}>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate();
            }}
          >
            <div>
              <label className="label-caps text-muted-foreground">Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="label-caps text-muted-foreground">Category</label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="label-caps text-muted-foreground">Message</label>
              <textarea
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className={inputClass}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="size-4 accent-[var(--primary)]"
              />
              Visible to students
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={save.isPending}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
              >
                {editing ? "Save changes" : "Publish"}
              </button>
              {editing ? (
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </Panel>
      </div>

      <div className="lg:col-span-3">
        <Panel title="All announcements">
          <ul className="divide-y divide-border">
            {(data ?? []).map((a) => (
              <li key={a.id} className="flex items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.category} · {formatDate(a.created_at)} ·{" "}
                    {a.is_published ? "Visible" : "Hidden"}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditing(a);
                    setTitle(a.title);
                    setBody(a.body);
                    setCategory(a.category);
                    setPublished(a.is_published);
                  }}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => remove.mutate(a.id)}
                  className="text-xs text-muted-foreground hover:text-destructive"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function CoursesAdmin() {
  const { data } = useCourses();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    code: "",
    title: "",
    lecturer: "",
    room: "",
    description: "",
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["courses"] });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("courses").insert(form);
      if (error) throw error;
    },
    onSuccess: () => {
      setForm({ code: "", title: "", lecturer: "", room: "", description: "" });
      refresh();
      toast.success("Course added");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("courses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      refresh();
      toast.success("Course removed");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <Panel title="Add a course">
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              add.mutate();
            }}
          >
            {(["code", "title", "lecturer", "room"] as const).map((field) => (
              <div key={field}>
                <label className="label-caps text-muted-foreground">{field}</label>
                <input
                  required={field === "title"}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  className={inputClass}
                />
              </div>
            ))}
            <div>
              <label className="label-caps text-muted-foreground">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Add course
            </button>
          </form>
        </Panel>
      </div>
      <div className="lg:col-span-3">
        <Panel title="Courses">
          <ul className="divide-y divide-border">
            {(data ?? []).map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {c.code ? `${c.code} · ` : ""}
                    {c.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[c.lecturer, c.room].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <button
                  onClick={() => remove.mutate(c.id)}
                  className="text-xs text-muted-foreground hover:text-destructive"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function TimetableAdmin() {
  const { data } = useTimetable();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    day_of_week: 1,
    start_time: "08:30",
    end_time: "10:00",
    subject: "",
    lecturer: "",
    room: "",
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["timetable"] });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("timetable_entries").insert(form);
      if (error) throw error;
    },
    onSuccess: () => {
      setForm({ ...form, subject: "", lecturer: "", room: "" });
      refresh();
      toast.success("Timetable entry added");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("timetable_entries").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      refresh();
      toast.success("Entry removed");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <Panel title="Add a class">
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              add.mutate();
            }}
          >
            <div>
              <label className="label-caps text-muted-foreground">Day</label>
              <select
                value={form.day_of_week}
                onChange={(e) => setForm({ ...form, day_of_week: Number(e.target.value) })}
                className={inputClass}
              >
                {DAYS.map((d, i) => (
                  <option key={d} value={i + 1}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-caps text-muted-foreground">Start</label>
                <input
                  type="time"
                  value={form.start_time}
                  onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="label-caps text-muted-foreground">End</label>
                <input
                  type="time"
                  value={form.end_time}
                  onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            {(["subject", "lecturer", "room"] as const).map((field) => (
              <div key={field}>
                <label className="label-caps text-muted-foreground">{field}</label>
                <input
                  required={field === "subject"}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  className={inputClass}
                />
              </div>
            ))}
            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Add to timetable
            </button>
          </form>
        </Panel>
      </div>
      <div className="lg:col-span-3">
        <Panel title="Weekly entries">
          <ul className="divide-y divide-border">
            {(data ?? []).map((e) => (
              <li key={e.id} className="flex items-center gap-3 py-3">
                <span className="w-24 shrink-0 label-caps text-muted-foreground">
                  {DAYS[e.day_of_week - 1]}
                </span>
                <span className="w-28 shrink-0 font-mono text-xs text-primary">
                  {formatTime(e.start_time)}–{formatTime(e.end_time)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{e.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {[e.lecturer, e.room].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <button
                  onClick={() => remove.mutate(e.id)}
                  className="text-xs text-muted-foreground hover:text-destructive"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function InfoAdmin() {
  const { data } = useSchoolInfo();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ category: "Contact", label: "", value: "" });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["school-info"] });

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("school_info").insert(form);
      if (error) throw error;
    },
    onSuccess: () => {
      setForm({ ...form, label: "", value: "" });
      refresh();
      toast.success("Information added");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: string }) => {
      const { error } = await supabase.from("school_info").update({ value }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      refresh();
      toast.success("Saved");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("school_info").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      refresh();
      toast.success("Removed");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <Panel title="Add information">
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              add.mutate();
            }}
          >
            {(["category", "label", "value"] as const).map((field) => (
              <div key={field}>
                <label className="label-caps text-muted-foreground">{field}</label>
                <input
                  required={field !== "value"}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  className={inputClass}
                />
              </div>
            ))}
            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Add
            </button>
          </form>
        </Panel>
      </div>
      <div className="lg:col-span-3">
        <Panel title="Portal information">
          <ul className="divide-y divide-border">
            {(data ?? []).map((i) => (
              <li key={i.id} className="flex items-center gap-3 py-3">
                <div className="w-40 shrink-0">
                  <p className="label-caps text-clay">{i.category}</p>
                  <p className="text-xs text-muted-foreground">{i.label}</p>
                </div>
                <input
                  defaultValue={i.value}
                  onBlur={(e) => {
                    if (e.target.value !== i.value)
                      update.mutate({ id: i.id, value: e.target.value });
                  }}
                  className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm outline-none focus:border-ring"
                />
                <button
                  onClick={() => remove.mutate(i.id)}
                  className="text-xs text-muted-foreground hover:text-destructive"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
