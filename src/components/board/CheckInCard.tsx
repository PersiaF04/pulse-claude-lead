import type { CheckIn } from "../../lib/types";
import { cn } from "../../lib/cn";
import { MoodBadge } from "../mood/MoodBadge";
import { Badge } from "../ui/badge";
import { HelpingControl } from "./HelpingControl";

interface Props {
  checkIn: CheckIn;
  me: string | null;
  onHelp(id: string, name: string): void;
}

export function CheckInCard({ checkIn, me, onHelp }: Props) {
  const { blocker, helpers } = checkIn;
  const time = new Date(checkIn.createdAt).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
  return (
    <article
      className={cn(
        "rounded-card border border-line bg-surface p-4",
        blocker && "border-l-4 border-l-blocker bg-blocker-soft",
      )}
    >
      <header className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-ink">{checkIn.person}</h3>
        <MoodBadge mood={checkIn.mood} />
      </header>
      <dl className="mt-2 space-y-1 text-ink">
        <div>
          <dt className="text-sm font-medium text-ink-muted">Did</dt>
          <dd>{checkIn.did}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-ink-muted">Next</dt>
          <dd>{checkIn.next}</dd>
        </div>
      </dl>
      {blocker && (
        <div className="mt-3 space-y-2">
          <Badge variant="blocker">
            <span aria-hidden="true">⚠ </span>Blocked
          </Badge>
          <p className="text-ink">{blocker}</p>
          {helpers.map((h) => (
            <Badge key={h} variant="helping" className="mr-1">
              {h} is helping
            </Badge>
          ))}
          <HelpingControl person={checkIn.person} me={me} onHelp={(n) => onHelp(checkIn.id, n)} />
        </div>
      )}
      <time className="mt-3 block text-xs text-ink-muted" dateTime={checkIn.createdAt}>
        {time}
      </time>
    </article>
  );
}
