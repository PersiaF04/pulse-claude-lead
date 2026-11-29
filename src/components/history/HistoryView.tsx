import { useState } from "react";
import { historyDays, people } from "../../lib/board";
import { useCheckIns } from "../../state/CheckInsProvider";
import { cn } from "../../lib/cn";
import { Button } from "../ui/button";
import { MoodBadge } from "../mood/MoodBadge";
import { EmptyState } from "../states/EmptyState";

const dayFmt = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "short",
});

function dayHeading(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return dayFmt.format(new Date(y, m - 1, d)).replace(",", "");
}

export function HistoryView() {
  const { checkIns } = useCheckIns();
  const [person, setPerson] = useState<string | undefined>(undefined);
  const days = historyDays(checkIns, new Date(), { person });
  const options: Array<string | undefined> = [undefined, ...people(checkIns)];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-3xl text-ink">Last 7 days</h1>
      <div role="group" aria-label="Filter by person" className="flex flex-wrap gap-2">
        {options.map((name) => (
          <button
            key={name ?? "everyone"}
            type="button"
            aria-pressed={person === name}
            onClick={() => setPerson(name)}
            className={cn(
              "min-h-8 rounded-control border border-line px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
              person === name ? "bg-accent text-accent-ink" : "bg-surface text-ink hover:bg-surface-raised",
            )}
          >
            {name ?? "Everyone"}
          </button>
        ))}
      </div>
      {days.length === 0 ? (
        <EmptyState
          title="No check-ins found"
          body="Nothing in the last 7 days matches this filter."
          action={
            <Button variant="secondary" onClick={() => setPerson(undefined)}>
              Show everyone
            </Button>
          }
        />
      ) : (
        days.map((d) => (
          <section key={d.day} aria-labelledby={`day-${d.day}`} className="flex flex-col gap-2">
            <h2 id={`day-${d.day}`} className="font-display text-lg text-ink">
              {dayHeading(d.day)}
            </h2>
            <ul className="flex flex-col gap-2">
              {d.checkIns.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-card border border-line bg-surface px-4 py-2 text-sm"
                >
                  <span className="font-medium text-ink">{c.person}</span>
                  <MoodBadge mood={c.mood} />
                  <span className="text-ink">Did: {c.did}</span>
                  <span className="text-ink-muted">Next: {c.next}</span>
                  {c.blocker && (
                    <span className="font-medium text-blocker">
                      <span aria-hidden="true">⚑ </span>Blocker: {c.blocker}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
