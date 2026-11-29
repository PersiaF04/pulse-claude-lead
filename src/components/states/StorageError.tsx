import { Button } from "../ui/button";
import { Illustration } from "./Illustration";

export interface StorageErrorProps {
  error: "corrupt" | "unavailable";
  onReset(): void;
}

export function StorageError({ error, onReset }: StorageErrorProps) {
  const corrupt = error === "corrupt";
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-4 p-8 text-center">
      <Illustration />
      <h1 className="font-display text-2xl text-ink">
        {corrupt ? "Your saved check-ins look damaged" : "We can't save on this device"}
      </h1>
      <p className="text-ink-muted">
        {corrupt
          ? "Something changed the saved data, so we couldn't read it. You can start over with sample data."
          : "Your browser is blocking storage. This often happens in private browsing, so try a regular window."}
      </p>
      {corrupt && <Button onClick={onReset}>Start fresh with sample data</Button>}
    </main>
  );
}
