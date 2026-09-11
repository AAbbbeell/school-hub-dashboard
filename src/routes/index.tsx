import { createFileRoute, Link } from "@tanstack/react-router";
import { SCHOOL_NAME } from "@/lib/portal";
import campusHero from "@/assets/campus-hero.jpg";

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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
  {
    label: "Lectures",
    title: "Every course in one list",
    text: "Course codes, lecturers, rooms and a short description of each class.",
  },
  {
    label: "School info",
    title: "Answers without asking",
    text: "Contacts, term dates, fees guidance and useful resources.",
  },
  {
    label: "Admin",
    title: "Kept current by staff",
    text: "The school office updates notices and schedules from their own console.",
  },
];

const steps = [
  { n: "01", title: "Create your account", text: "Sign up with your email and a password — it takes a minute." },
  { n: "02", title: "Open your dashboard", text: "See today's classes, the newest notices and your own tasks." },
  { n: "03", title: "Stay on top of the week", text: "Check the timetable, plan study time and look up school details." },
];

const stats = [
  { value: "1", label: "Place for everything" },
  { value: "5", label: "Student sections" },
  { value: "24/7", label: "Access from any device" },
];

const faqs = [
  {
    q: "Who can sign in?",
    a: "Students and staff of the school. The first account created becomes the administrator; everyone after joins as a student.",
  },
  {
    q: "Do I need an app?",
    a: "No. The portal works in any browser, on a phone, tablet or laptop.",
  },
  {
    q: "Who writes the announcements?",
    a: "The school office. Anything posted there appears on your dashboard right away.",
  },
  {
    q: "Can I add my own tasks?",
    a: "Yes — the day planner is private to you and sits next to your class schedule.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-md bg-primary font-display text-base font-semibold text-primary-foreground">
              A
            </span>
            <span className="font-display text-sm font-semibold">{SCHOOL_NAME}</span>
          </div>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">What&apos;s inside</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#faq" className="hover:text-foreground">Questions</a>
          </nav>
          <Link
            to="/auth"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="hero-gradient text-primary-foreground">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
            <div>
              <p className="label-caps rounded-full bg-primary-foreground/15 px-3 py-1 text-primary-foreground/90 inline-block">
                School portal
              </p>
              <h1 className="mt-5 text-4xl leading-[1.05] md:text-6xl">
                Everything happening at {SCHOOL_NAME}, in one place.
              </h1>
              <p className="mt-5 max-w-xl text-primary-foreground/85">
                Students sign in to read announcements, follow their timetable, plan their day and
                look up school information. Staff administrators keep it all up to date.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/auth"
                  className="rounded-lg bg-card px-5 py-2.5 text-sm font-medium text-foreground shadow-medium transition-transform hover:-translate-y-0.5"
                >
                  Sign in to the portal
                </Link>
                <a
                  href="#features"
                  className="rounded-lg border border-primary-foreground/40 px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/10"
                >
                  See what&apos;s inside
                </a>
              </div>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
                {stats.map((s) => (
                  <div key={s.label}>
                    <dt className="font-display text-2xl font-semibold">{s.value}</dt>
                    <dd className="mt-1 text-xs text-primary-foreground/75">{s.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="relative">
              <div className="absolute -inset-3 rounded-2xl bg-primary-foreground/10 blur-xl" aria-hidden />
              <img
                src={campusHero}
                alt="Students studying together with laptops in a bright school library lounge"
                width={1280}
                height={960}
                className="relative w-full rounded-xl object-cover shadow-medium"
              />
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-6 py-16 md:py-20">
          <p className="label-caps text-clay">What&apos;s inside</p>
          <h2 className="mt-2 max-w-2xl text-3xl md:text-4xl">
            Six sections that cover a normal school week.
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {highlights.map((h) => (
              <article
                key={h.label}
                className="card-gradient rounded-xl border border-border p-6 shadow-soft transition-transform hover:-translate-y-1 hover:shadow-medium"
              >
                <p className="label-caps text-clay">{h.label}</p>
                <h3 className="mt-2 text-lg">{h.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{h.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-y border-border bg-secondary">
          <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
            <p className="label-caps text-clay">How it works</p>
            <h2 className="mt-2 text-3xl md:text-4xl">Three steps to get going.</h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((s) => (
                <li key={s.n} className="rounded-xl border border-border bg-card p-6 shadow-soft">
                  <span className="grid size-10 place-items-center rounded-lg bg-accent font-display text-sm font-semibold text-accent-foreground">
                    {s.n}
                  </span>
                  <h3 className="mt-4 text-lg">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Roles */}
        <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
          <div className="grid gap-6 md:grid-cols-2">
            <article className="rounded-xl border border-border bg-card p-8 shadow-soft">
              <p className="label-caps text-primary">For students</p>
              <h2 className="mt-2 text-2xl">Your day, already organised</h2>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li>Today&apos;s classes the moment you sign in</li>
                <li>Announcements from the school office</li>
                <li>A private planner for study tasks</li>
                <li>Weekly timetable and lecture details</li>
              </ul>
            </article>
            <article className="rounded-xl border border-border bg-ink p-8 text-ink-foreground shadow-medium">
              <p className="label-caps text-clay">For staff</p>
              <h2 className="mt-2 text-2xl">One console to keep it accurate</h2>
              <ul className="mt-4 space-y-2 text-sm opacity-80">
                <li>Publish, edit or hide announcements</li>
                <li>Manage courses and lecturers</li>
                <li>Update the weekly timetable</li>
                <li>Keep contacts and term dates current</li>
              </ul>
            </article>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-border bg-secondary">
          <div className="mx-auto max-w-4xl px-6 py-16 md:py-20">
            <p className="label-caps text-clay">Questions</p>
            <h2 className="mt-2 text-3xl md:text-4xl">Good to know</h2>
            <div className="mt-8 divide-y divide-border rounded-xl border border-border bg-card">
              {faqs.map((f) => (
                <details key={f.q} className="group p-5">
                  <summary className="cursor-pointer list-none font-medium">{f.q}</summary>
                  <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="hero-gradient rounded-xl px-8 py-12 text-center text-primary-foreground shadow-medium">
            <h2 className="text-3xl md:text-4xl">Ready when you are.</h2>
            <p className="mx-auto mt-3 max-w-lg text-primary-foreground/85">
              Create your account and the portal opens straight onto today.
            </p>
            <Link
              to="/auth"
              className="mt-7 inline-block rounded-lg bg-card px-6 py-3 text-sm font-medium text-foreground shadow-soft transition-transform hover:-translate-y-0.5"
            >
              Get started
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-muted-foreground md:flex-row">
          <span>{SCHOOL_NAME}</span>
          <span>Student and staff portal</span>
        </div>
      </footer>
    </div>
  );
}
