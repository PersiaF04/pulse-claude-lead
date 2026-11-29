import { useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

interface Props {
  person: string;
  me: string | null;
  onHelp(name: string): void;
}

export function HelpingControl({ person, me, onHelp }: Props) {
  const [asking, setAsking] = useState(false);
  const [name, setName] = useState("");
  const [announce, setAnnounce] = useState("");
  const buttonRef = useRef<HTMLButtonElement>(null);

  function close() {
    setAsking(false);
    setName("");
    setTimeout(() => buttonRef.current?.focus(), 0);
  }

  function help(who: string) {
    onHelp(who);
    setAnnounce(`You're helping ${person}`);
    close();
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (name.trim()) help(name.trim());
  }

  return (
    <div>
      {asking ? (
        <form
          onSubmit={submit}
          onKeyDown={(e: KeyboardEvent) => e.key === "Escape" && close()}
          className="flex gap-2"
        >
          <Input autoFocus aria-label="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          <Button type="submit" size="sm">Help</Button>
        </form>
      ) : (
        <Button ref={buttonRef} variant="secondary" size="sm" onClick={() => (me ? help(me) : setAsking(true))}>
          I can help
        </Button>
      )}
      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
  );
}
