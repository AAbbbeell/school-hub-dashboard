import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/portal/Shell";
import { formatDate, useAnnouncements } from "@/lib/portal";

export const Route = createFileRoute("/_authenticated/announcements")({
  head: () => ({
    meta: [
      { title: "Announcements — ABConnect School Portal" },
      { name: "description", content: "Notices from the ABConnect School office." },
      { property: "og:title", content: "Announcements — ABConnect School Portal" },
      { property: "og:description", content: "Notices from the ABConnect School office." },
    ],
  }),
  component: AnnouncementsPage,
});

function AnnouncementsPage() {
  const { data, isLoading } = useAnnouncements();

  return (
    <Shell title="Announcements" intro="Notices published by the school office.">
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : !data?.length ? (
        <p className="text-sm text-muted-foreground">No announcements yet.</p>
      ) : (
        <ul className="space-y-3">
          {data.map((a) => (
            <li key={a.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="label-caps rounded-full bg-accent px-2 py-1 text-accent-foreground">
                  {a.category}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {formatDate(a.created_at)}
                </span>
              </div>
              <h2 className="mt-3 text-lg">{a.title}</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{a.body}</p>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}
