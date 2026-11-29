import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { todaysBoard } from "../../lib/board";
import { useCheckIns } from "../../state/CheckInsProvider";
import { EmptyState } from "../states/EmptyState";
import { Button } from "../ui/button";
import { CheckInCard } from "./CheckInCard";

export function BoardView({ onAdd }: { onAdd(): void }) {
  const { checkIns, me, markHelping } = useCheckIns();
  const reduced = useReducedMotion();
  const now = new Date();
  const board = todaysBoard(checkIns, now);
  const dateLabel = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
  const enter = reduced ? { opacity: 0 } : { opacity: 0, y: 8 };
  const transition = { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <section aria-labelledby="board-heading" className="space-y-4">
      <h2 id="board-heading" className="font-display text-2xl text-ink">
        Today <span className="text-base font-normal text-ink-muted">{dateLabel}</span>
      </h2>
      {board.length === 0 ? (
        <EmptyState
          title="No check-ins yet today"
          body="Be the first to share what you did, what's next and anything blocking you."
          action={<Button onClick={onAdd}>Add my check-in</Button>}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          <AnimatePresence initial={false}>
            {board.map((c) => (
              <motion.li
                key={c.id}
                layout={!reduced}
                initial={enter}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={transition}
              >
                <CheckInCard checkIn={c} me={me} onHelp={markHelping} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
