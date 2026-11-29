import type { Mood } from "../../lib/types";
import { cn } from "../../lib/cn";
import { MOOD_BG, MOOD_GLYPHS, MOOD_LABELS } from "./labels";

export function MoodBadge({ mood }: { mood: Mood }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-control px-2 py-0.5 text-xs font-medium text-ink",
        MOOD_BG[mood],
      )}
    >
      <span aria-hidden="true">{MOOD_GLYPHS[mood]}</span>
      <span>{MOOD_LABELS[mood]}</span>
    </span>
  );
}
