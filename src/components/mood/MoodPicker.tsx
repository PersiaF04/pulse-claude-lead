import { useRef } from "react";
import type { KeyboardEvent } from "react";
import type { Mood } from "../../lib/types";
import { cn } from "../../lib/cn";
import { MOODS, MOOD_BG, MOOD_GLYPHS, MOOD_LABELS } from "./labels";

export interface MoodPickerProps {
  value: Mood | null;
  onChange(mood: Mood): void;
  id?: string;
  "aria-describedby"?: string;
}

export function MoodPicker(props: MoodPickerProps) {
  const { value, onChange, id } = props;
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabStop = value ?? MOODS[0];

  function onKeyDown(e: KeyboardEvent, index: number) {
    const step = ["ArrowRight", "ArrowDown"].includes(e.key)
      ? 1
      : ["ArrowLeft", "ArrowUp"].includes(e.key)
        ? -1
        : 0;
    if (!step) return;
    e.preventDefault();
    const next = MOODS[(index + step + MOODS.length) % MOODS.length];
    onChange(next);
    refs.current[next - 1]?.focus();
  }

  return (
    <div role="radiogroup" id={id} aria-describedby={props["aria-describedby"]} className="flex gap-2">
      {MOODS.map((m, i) => (
        <button
          key={m}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === m}
          tabIndex={m === tabStop ? 0 : -1}
          onClick={() => onChange(m)}
          onKeyDown={(e) => onKeyDown(e, i)}
          className={cn(
            "flex min-h-11 min-w-11 flex-col items-center rounded-control border px-2 py-1 text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2",
            MOOD_BG[m],
            value === m ? "border-2 border-ink font-semibold" : "border-line",
          )}
        >
          <span aria-hidden="true">{MOOD_GLYPHS[m]}</span>
          {MOOD_LABELS[m]}
        </button>
      ))}
    </div>
  );
}
