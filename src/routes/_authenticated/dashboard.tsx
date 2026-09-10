import { createFileRoute, Link } from "@tanstack/react-router";
import { Panel, Shell } from "@/components/portal/Shell";
import {
  DAYS,
  dayIndexToday,
  formatDate,
  formatTime,
  useAnnouncements,
  useProfile,
  useSchoolInfo,
  useTasks,
  useTimetable,
} from "@/lib/portal";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Today — ABConnect School Portal" },
      {
        name: "description",
        content: "Your classes, tasks and the latest school announcements for today.",
      },
      { property: "og:title", content: "Today — ABConnect School Portal" },
      {
        property: "og:description",
        content: "Your classes, tasks and the latest school announcements for today.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { data: profile } = useProfile();
  const { data: timetable } = useTimetable();
  const { data: announcements } = useAnnouncements();
  const { data: tasks } = useTasks();
  const { data: info } = useSchoolInfo();

  const today = dayIndexToday();
  const todayClasses = (timetable ?? []).filter((e) => e.day_of_week === today);
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayTasks = (tasks ?? []).filter((t) => t.due_date === todayKey);
  const firstName = (profile?.full_name || "").split(" ")[0];

  return (
    <Shell
      title={firstName ? `Good day, ${firstName}` : "Good day"}
      intro={`${DAYS[today - 1]} · ${formatDate(new Date().toISOString())}`}
    >
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Panel
            title="Today's classes"
            action={
              <Link to="/timetable" className="text-xs font-medium text-primary hover:underline">
                Full timetable
              </Link>
            }
          >
            {todayClasses.length === 0 ? (
              <p className="text-sm text-muted-foreground">No classes scheduled today.</p>
            ) : (
              <ul className="divide-y divide-border">
                {todayClasses.map((e) => (
                  <li key={e.id} className="flex items-center gap-4 py-3">
                    <span className="w-24 shrink-0 font-mono text-xs text-primary">
                      {formatTime(e.start_time)}–{formatTime(e.end_time)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{e.subject}</span>
                      <span className="block text-xs text-muted-foreground">
                        {[e.lecturer, e.room].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="Latest announcements"
            action={
              <Link
                to="/announcements"
                className="text-xs font-medium text-primary hover:underline"
              >
                View all
              </Link>
            }
          >
            {!announcements?.length ? (
              <p className="text-sm text-muted-foreground">Nothing posted yet.</p>
            ) : (
              <ul className="space-y-3">
                {announcements.slice(0, 3).map((a) => (
                  <li key={a.id} className="rounded-lg border border-border p-4">
                    <div className="flex items-center gap-2">
                      <span className="label-caps text-clay">{a.category}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {formatDate(a.created_at)}
                      </span>
                    </div>
                    <p className="mt-1.5 font-display text-[15px] font-medium">{a.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{a.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel
            title="My tasks today"
            action={
              <Link to="/schedule" className="text-xs font-medium text-primary hover:underline">
                Planner
              </Link>
            }
          >
            {todayTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing planned for today yet.</p>
            ) : (
              <ul className="space-y-2">
                {todayTasks.map((t) => (
                  <li key={t.id} className="flex items-center gap-2 text-sm">
                    <span
                      className={
                        t.done ? "size-1.5 rounded-full bg-primary" : "size-1.5 rounded-full bg-clay"
                      }
                    />
                    <span className={t.done ? "line-through opacity-60" : ""}>{t.title}</span>
                    {t.due_time ? (
                      <span className="ml-auto font-mono text-xs text-muted-foreground">
                        {formatTime(t.due_time)}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="School information"
            action={
              <Link to="/info" className="text-xs font-medium text-primary hover:underline">
                More
              </Link>
            }
          >
            <dl className="space-y-3">
              {(info ?? []).slice(0, 5).map((i) => (
                <div key={i.id} className="flex justify-between gap-3">
                  <dt className="text-xs text-muted-foreground">{i.label}</dt>
                  <dd className="text-right text-xs font-medium">{i.value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      </div>
    </Shell>
  );
}
