import type { Mood } from "../../lib/types";

export const MOODS: readonly Mood[] = [1, 2, 3, 4, 5];

export const MOOD_LABELS: Record<Mood, string> = {
  1: "Rough",
  2: "Meh",
  3: "Okay",
  4: "Good",
  5: "Great",
};
// Distinct shapes so meaning never relies on color alone.
export const MOOD_GLYPHS: Record<Mood, string> = {
  1: "▼",
  2: "◆",
  3: "●",
  4: "■",
  5: "★",
};

export const MOOD_BG: Record<Mood, string> = {
  1: "bg-mood-1",
  2: "bg-mood-2",
  3: "bg-mood-3",
  4: "bg-mood-4",
  5: "bg-mood-5",
};
