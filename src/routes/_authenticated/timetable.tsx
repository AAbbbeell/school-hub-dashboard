import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/portal/Shell";
import { DAYS, formatTime, useTimetable } from "@/lib/portal";

export const Route = createFileRoute("/_authenticated/timetable")({
  head: () => ({
    meta: [
      { title: "Timetable — ABConnect School Portal" },
      { name: "description", content: "The weekly class timetable for ABConnect School." },
      { property: "og:title", content: "Timetable — ABConnect School Portal" },
      { property: "og:description", content: "The weekly class timetable for ABConnect School." },
    ],
  }),
  component: TimetablePage,
});

function TimetablePage() {
  const { data, isLoading } = useTimetable();

  return (
    <Shell title="Weekly timetable" intro="Every class this week, by day.">
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-5">
          {DAYS.map((day, i) => {
            const entries = (data ?? []).filter((e) => e.day_of_week === i + 1);
            return (
              <div key={day} className="rounded-xl border border-border bg-card p-4">
                <p className="label-caps text-muted-foreground">{day}</p>
                {entries.length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">No classes.</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {entries.map((e) => (
                      <li key={e.id} className="rounded-lg bg-pine-tint p-3">
                        <p className="font-mono text-xs text-primary">
                          {formatTime(e.start_time)} – {formatTime(e.end_time)}
                        </p>
                        <p className="mt-1 text-sm font-medium">{e.subject}</p>
                        <p className="text-xs text-muted-foreground">
                          {[e.lecturer, e.room].filter(Boolean).join(" · ")}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
}
