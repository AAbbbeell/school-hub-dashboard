import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/portal/Shell";
import { useCourses } from "@/lib/portal";

export const Route = createFileRoute("/_authenticated/lectures")({
  head: () => ({
    meta: [
      { title: "Lectures — ABConnect School Portal" },
      { name: "description", content: "Courses, lecturers and rooms at ABConnect School." },
      { property: "og:title", content: "Lectures — ABConnect School Portal" },
      { property: "og:description", content: "Courses, lecturers and rooms at ABConnect School." },
    ],
  }),
  component: LecturesPage,
});

function LecturesPage() {
  const { data, isLoading } = useCourses();

  return (
    <Shell title="Lectures" intro="Courses you are taking this term.">
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : !data?.length ? (
        <p className="text-sm text-muted-foreground">No courses listed yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((c) => (
            <article key={c.id} className="rounded-xl border border-border bg-card p-5">
              <p className="label-caps text-muted-foreground">{c.code}</p>
              <h2 className="mt-1 text-lg">{c.title}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {[c.lecturer, c.room].filter(Boolean).join(" · ")}
              </p>
              {c.description ? <p className="mt-3 text-sm">{c.description}</p> : null}
            </article>
          ))}
        </div>
      )}
    </Shell>
  );
}
