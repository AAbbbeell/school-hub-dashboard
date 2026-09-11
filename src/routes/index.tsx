import { createFileRoute, Link } from "@tanstack/react-router";
import { SCHOOL_NAME } from "@/lib/portal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ABConnect School Portal — Announcements, Timetable & Lectures" },
      {
        name: "description",
        content:
          "Sign in to the ABConnect School portal to read announcements, check your timetable, plan your day and find school information.",
      },
      { property: "og:title", content: "ABConnect School Portal" },
      {
        property: "og:description",
        content: "Announcements, timetable, lectures and school information in one place.",
      },
    ],
  }),
  component: Landing,
});

const highlights = [
  {
    label: "Noticeboard",
    title: "Announcements as they happen",
    text: "Exam dates, library notices and events, posted by the school office.",
  },
  {
    label: "Timetable",
    title: "Your week, laid out",
    text: "A full weekly grid with subjects, lecturers, rooms and times.",
  },
  {
    label: "Planner",
    title: "Plan your own day",
    text: "Add your study tasks and reminders alongside your classes.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-md bg-primary font-display text-base font-semibold text-primary-foreground">
            A
          </span>
          <span className="font-display text-sm font-semibold">{SCHOOL_NAME}</span>
        </div>
        <Link
          to="/auth"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5"
        >
          Sign in
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20">
        <section className="hero-gradient -mx-6 rounded-xl px-6 py-14 text-primary-foreground shadow-medium md:px-10">
          <p className="label-caps text-primary-foreground/80">School portal</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] md:text-6xl">
            Everything happening at {SCHOOL_NAME}, in one place.
          </h1>
          <p className="mt-5 max-w-xl text-primary-foreground/80">
            Students sign in to read announcements, follow their timetable, plan their day and look
            up school information. Staff administrators keep it all up to date.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/auth"
              className="rounded-lg bg-card px-5 py-2.5 text-sm font-medium text-foreground shadow-soft transition-transform hover:-translate-y-0.5"
            >
              Sign in to the portal
            </Link>
            <span className="text-sm text-primary-foreground/80">
              New here? Create your account on the same page.
            </span>
          </div>
        </section>

        <section className="grid gap-5 py-12 md:grid-cols-3">
          {highlights.map((h) => (
            <article key={h.label} className="card-gradient rounded-xl border border-border p-5 shadow-soft">
              <p className="label-caps text-clay">{h.label}</p>
              <h2 className="mt-2 text-lg">{h.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{h.text}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
