import type { Metadata } from "next";
import { client } from "@/lib/sanity/client";
import { timelineQuery } from "@/lib/sanity/queries";
import type { TimelineEntry } from "@/lib/sanity/types";
import { PortableText } from "@/components/portable-text";
import { formatDateYYYYMMDD } from "@/lib/format-date";

export const metadata: Metadata = {
  title: "Timeline",
  description: "A personal changelog: what I did, across projects and life.",
};

export default async function TimelinePage() {
  const entries = (await client.fetch<TimelineEntry[]>(timelineQuery)) ?? [];

  // Query is date-descending, so years come out newest first and the first one is current.
  const years = Map.groupBy(entries, (entry) => entry.date.slice(0, 4));
  const currentYear = [...years.keys()][0];

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-2xl font-semibold text-[color:var(--heading-color)] mb-8">
        Timeline
      </h1>
      {years.size === 0 ? (
        <p className="text-[color:var(--text-muted-color)]">Nothing here yet.</p>
      ) : (
        <ol className="relative border-l-2 border-[color:var(--main-border-color)] ml-2">
          {[...years].map(([year, items]) => {
            const current = year === currentYear;
            return (
              <li key={year} className="relative pl-6 pb-10 last:pb-0">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 border-[color:var(--background)] ${
                    current ? "bg-[color:var(--success-color)] timeline-pulse" : "bg-[color:var(--text-muted-color)]"
                  }`}
                />
                <h2 className="text-xl font-semibold text-[color:var(--heading-color)] mb-3">
                  {year}
                  {current && <span className="sr-only"> (current)</span>}
                </h2>
                <ul className="space-y-4">
                  {items.map((entry) => (
                    <li key={entry._id}>
                      <time dateTime={entry.date} className="text-sm text-[color:var(--text-muted-color)] tabular-nums">
                        {formatDateYYYYMMDD(entry.date)}
                      </time>
                      <p className="text-[color:var(--heading-color)]">
                        {entry.link ? (
                          <a href={entry.link} className="text-[color:var(--link-color)] underline hover:no-underline">
                            {entry.title}
                          </a>
                        ) : (
                          entry.title
                        )}
                      </p>
                      {entry.description && <PortableText value={entry.description} />}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
