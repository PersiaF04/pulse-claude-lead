import { useEffect, useReducer, useRef, useState, type KeyboardEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCheckIns } from "../../state/CheckInsProvider";
import { todaysBoard } from "../../lib/board";
import * as S from "../../lib/standup";
import type { CheckIn } from "../../lib/types";
import { MoodBadge } from "../mood/MoodBadge";
import { Button } from "../ui/button";
import { cn } from "../../lib/cn";

const KEYS: Record<string, S.StandupAction["type"]> = {
  ArrowRight: "next", PageDown: "next", ArrowLeft: "prev", PageUp: "prev",
  Home: "first", End: "last", " ": "togglePause",
};

export function StandupMode({ open, onClose, today }: { open: boolean; onClose(): void; today?: Date }) {
  const { checkIns } = useCheckIns();
  const board = todaysBoard(checkIns, today ?? new Date());
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    ref.current?.requestFullscreen?.().catch(() => {});
    return () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); };
  }, [open]);
  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Content ref={ref} aria-modal="true" aria-label="Standup mode" aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col gap-6 bg-canvas p-6 text-ink sm:p-12">
          <Dialog.Title asChild><h1 className="sr-only">Standup mode</h1></Dialog.Title>
          <Deck board={board} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Deck({ board }: { board: CheckIn[] }) {
  const [st, dispatch] = useReducer(S.standupReducer, board, (b) => S.startStandup(b.map((c) => c.id), Date.now()));
  const [now, setNow] = useState(() => Date.now());
  const reduced = useReducedMotion();
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  const act = (type: S.StandupAction["type"]) => { setNow(Date.now()); dispatch({ type, now: Date.now() }); };
  const onKeyDown = (e: KeyboardEvent) => {
    const type = KEYS[e.key];
    if (!type) return;
    e.preventDefault();
    act(type);
  };
  const person = board.find((c) => c.id === st.order[st.index]);
  const { current, total } = S.progress(st);
  const remaining = S.remainingMs(st, now);
  const over = remaining < 0;
  const paused = st.pausedAt !== null;
  const slide = (x: number) => (reduced ? { opacity: 0 } : { opacity: 0, x });

  return (
    <div className="flex flex-1 flex-col gap-6 outline-none" onKeyDown={onKeyDown}>
      <div aria-live="polite" className="sr-only">
        {person ? `Person ${current} of ${total}: ${person.person}` : "No check-ins today"}
      </div>
      <div className="flex items-center justify-between gap-4">
        <p className="text-lg text-ink-muted">{person ? `Person ${current} of ${total}` : "No check-ins today"}</p>
        <ol className="flex gap-2" aria-hidden="true">
          {st.order.map((id, i) => (
            <li key={id} className={cn("size-3 rounded-full", i === st.index ? "bg-accent" : "bg-line")} />
          ))}
        </ol>
      </div>
      <AnimatePresence mode="wait">
        {person && (
          <motion.section key={person.id} className="flex flex-1 flex-col justify-center gap-6"
            initial={slide(48)} animate={{ opacity: 1, x: 0 }} exit={slide(-48)} transition={{ duration: 0.25 }}>
            <h2 className="font-display text-6xl font-bold sm:text-8xl">{person.person}</h2>
            <div><MoodBadge mood={person.mood} /></div>
            <p className="text-2xl"><strong>Did:</strong> {person.did}</p>
            <p className="text-2xl"><strong>Next:</strong> {person.next}</p>
            {person.blocker && (
              <p className="rounded-card border-2 border-blocker p-4 text-2xl font-semibold">Blocker: {person.blocker}</p>
            )}
          </motion.section>
        )}
      </AnimatePresence>
      <div className={cn("flex items-center gap-4 text-2xl tabular-nums", over && "font-bold text-blocker")}>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-accent-soft" aria-hidden="true">
          <div className={cn("h-full", over ? "w-full animate-pulse bg-blocker" : "bg-accent")}
            style={over ? undefined : { width: `${(remaining / st.budgetMs) * 100}%` }} />
        </div>
        <span>{over ? `Overtime ${S.formatClock(remaining)}` : S.formatClock(remaining)}{paused && " (paused)"}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" aria-label="Previous person" onClick={() => act("prev")}>Previous</Button>
        <Button variant="secondary" aria-label={paused ? "Resume timer" : "Pause timer"} onClick={() => act("togglePause")}>
          {paused ? "Resume" : "Pause"}
        </Button>
        <Button aria-label="Next person" onClick={() => act("next")}>Next</Button>
        <Dialog.Close asChild><Button variant="ghost" aria-label="Exit standup mode">Exit</Button></Dialog.Close>
      </div>
    </div>
  );
}
