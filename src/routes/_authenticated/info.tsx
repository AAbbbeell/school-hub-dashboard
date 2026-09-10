import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/portal/Shell";
import { useSchoolInfo } from "@/lib/portal";

export const Route = createFileRoute("/_authenticated/info")({
  head: () => ({
    meta: [
      { title: "School information — ABConnect School Portal" },
      {
        name: "description",
        content: "Contacts, term dates and resources for ABConnect School.",
      },
      { property: "og:title", content: "School information — ABConnect School Portal" },
      {
        property: "og:description",
        content: "Contacts, term dates and resources for ABConnect School.",
      },
    ],
  }),
  component: InfoPage,
});

function InfoPage() {
  const { data, isLoading } = useSchoolInfo();
  const categories = [...new Set((data ?? []).map((i) => i.category))];

  return (
    <Shell title="School information" intro="Contacts, term dates and useful resources.">
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {categories.map((cat) => (
            <section key={cat} className="rounded-xl border border-border bg-card p-5">
              <p className="label-caps text-clay">{cat}</p>
              <dl className="mt-3 space-y-3">
                {(data ?? [])
                  .filter((i) => i.category === cat)
                  .map((i) => (
                    <div key={i.id}>
                      <dt className="text-xs text-muted-foreground">{i.label}</dt>
                      <dd className="text-sm font-medium">{i.value}</dd>
                    </div>
                  ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </Shell>
  );
}
