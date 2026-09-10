import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const SCHOOL_NAME = "ABConnect School";

export type Announcement = {
  id: string;
  title: string;
  body: string;
  category: string;
  is_published: boolean;
  created_at: string;
};

export type Course = {
  id: string;
  code: string;
  title: string;
  lecturer: string;
  room: string;
  description: string;
};

export type TimetableEntry = {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  subject: string;
  lecturer: string;
  room: string;
};

export type SchoolInfo = {
  id: string;
  category: string;
  label: string;
  value: string;
  sort_order: number;
};

export type PersonalTask = {
  id: string;
  title: string;
  notes: string;
  due_date: string;
  due_time: string | null;
  done: boolean;
};

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export function dayIndexToday() {
  const d = new Date().getDay();
  return d >= 1 && d <= 5 ? d : 1;
}

export function formatTime(value: string | null) {
  if (!value) return "";
  return value.slice(0, 5);
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Creates the member's profile row and assigns their role on first sign-in. */
export async function ensureMembership(fullName?: string) {
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return;

  await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email ?? "",
      full_name: fullName || (user.user_metadata?.["full_name"] as string) || user.email || "",
    },
    { onConflict: "id" },
  );
  await supabase.rpc("claim_initial_role");
}

export function useSession() {
  return useQuery({
    queryKey: ["session-user"],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      return data.user;
    },
  });
}

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return null;
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, email, class_level")
        .eq("id", auth.user.id)
        .maybeSingle();
      return data;
    },
  });
}

export function useIsAdmin() {
  return useQuery({
    queryKey: ["is-admin"],
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return false;
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", auth.user.id);
      return (data ?? []).some((r) => r.role === "admin");
    },
  });
}

export function useAnnouncements(includeDrafts = false) {
  return useQuery({
    queryKey: ["announcements", includeDrafts],
    queryFn: async () => {
      let q = supabase
        .from("announcements")
        .select("id, title, body, category, is_published, created_at")
        .order("created_at", { ascending: false });
      if (!includeDrafts) q = q.eq("is_published", true);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as Announcement[];
    },
  });
}

export function useCourses() {
  return useQuery({
    queryKey: ["courses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("id, code, title, lecturer, room, description")
        .order("code");
      if (error) throw error;
      return (data ?? []) as Course[];
    },
  });
}

export function useTimetable() {
  return useQuery({
    queryKey: ["timetable"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("timetable_entries")
        .select("id, day_of_week, start_time, end_time, subject, lecturer, room")
        .order("day_of_week")
        .order("start_time");
      if (error) throw error;
      return (data ?? []) as TimetableEntry[];
    },
  });
}

export function useSchoolInfo() {
  return useQuery({
    queryKey: ["school-info"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("school_info")
        .select("id, category, label, value, sort_order")
        .order("category")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as SchoolInfo[];
    },
  });
}

export function useTasks() {
  return useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("personal_tasks")
        .select("id, title, notes, due_date, due_time, done")
        .order("due_date")
        .order("due_time", { nullsFirst: true });
      if (error) throw error;
      return (data ?? []) as PersonalTask[];
    },
  });
}
