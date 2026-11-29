import type { ReactNode } from "react";
import { Illustration } from "./Illustration";

export interface EmptyStateProps {
  title: string;
  body: string;
  action?: ReactNode;
}

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-card border border-line bg-surface p-8 text-center">
      <Illustration />
      <h2 className="font-display text-xl text-ink">{title}</h2>
      <p className="max-w-prose text-ink-muted">{body}</p>
      {action}
    </section>
  );
}
