import { Button } from "../ui/button";
import { Illustration } from "./Illustration";

export function NotFound({ onHome }: { onHome(): void }) {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-4 p-8 text-center">
      <Illustration />
      <h1 className="font-display text-2xl text-ink">We couldn't find that page</h1>
      <p className="text-ink-muted">The link may be old or mistyped. Your check-ins are safe.</p>
      <Button onClick={onHome}>Back to today's board</Button>
    </main>
  );
}
