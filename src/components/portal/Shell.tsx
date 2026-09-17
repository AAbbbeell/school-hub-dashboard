import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SCHOOL_NAME, useIsAdmin, useProfile } from "@/lib/portal";

const links = [
  { to: "/dashboard", label: "Today" },
  { to: "/announcements", label: "Announcements" },
  { to: "/timetable", label: "Timetable" },
  { to: "/lectures", label: "Lectures" },
  { to: "/schedule", label: "My schedule" },
  { to: "/info", label: "School info" },
] as const;

export function Shell({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  const { data: profile } = useProfile();
  const { data: isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const initials = (profile?.full_name || profile?.email || "?")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border bg-card px-4 py-6 shadow-soft md:block">
          <Link to="/dashboard" className="flex items-center gap-2 px-2">
            <span className="grid size-9 place-items-center rounded-md bg-primary font-display text-base font-semibold text-primary-foreground">
              A
            </span>
            <span className="leading-tight">
              <span className="block font-display text-sm font-semibold">{SCHOOL_NAME}</span>
              <span className="label-caps block text-muted-foreground">Portal</span>
            </span>
          </Link>

          <nav className="mt-8 space-y-0.5">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="block rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                activeProps={{
                  className:
                    "block rounded-lg px-3 py-2 text-sm font-medium bg-primary text-primary-foreground",
                }}
              >
                {l.label}
              </Link>
            ))}
            {isAdmin ? (
              <Link
                to="/admin"
                className="mt-4 block rounded-lg border border-clay/40 px-3 py-2 text-sm text-clay transition-colors hover:bg-clay/10"
                activeProps={{
                  className:
                    "mt-4 block rounded-lg px-3 py-2 text-sm font-medium bg-clay text-clay-foreground",
                }}
              >
                Admin console
              </Link>
            ) : null}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 md:px-8">
            <div>
              <p className="label-caps text-muted-foreground">
                {isAdmin ? "Administrator" : "Student"}
              </p>
              <h1 className="mt-1 text-2xl">{title}</h1>
              {intro ? <p className="mt-1 text-sm text-muted-foreground">{intro}</p> : null}
            </div>
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-ink font-display text-xs font-semibold text-ink-foreground">
                {initials}
              </span>
              <button
                onClick={signOut}
                className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary"
              >
                Sign out
              </button>
            </div>
          </header>

          <nav className="flex gap-1 overflow-x-auto border-b border-border px-4 py-2 md:hidden">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm text-muted-foreground"
                activeProps={{
                  className:
                    "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm bg-primary text-primary-foreground font-medium",
                }}
              >
                {l.label}
              </Link>
            ))}
            {isAdmin ? (
              <Link
                to="/admin"
                className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm text-clay"
              >
                Admin
              </Link>
            ) : null}
          </nav>
          <div className="px-5 py-6 md:px-8 md:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card-gradient rounded-xl border border-border p-5 shadow-soft">
      {title || action ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title ? <h2 className="text-lg">{title}</h2> : <span />}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
1234567