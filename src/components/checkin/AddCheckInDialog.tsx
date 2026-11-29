import { useRef, useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { MoodPicker } from "../mood/MoodPicker";
import { useCheckIns } from "../../state/CheckInsProvider";
import type { Mood } from "../../lib/types";

export interface AddCheckInDialogProps {
  open: boolean;
  onOpenChange(open: boolean): void;
}

type Errors = Partial<Record<"name" | "did" | "mood", string>>;

export function AddCheckInDialog({ open, onOpenChange }: AddCheckInDialogProps) {
  const { me, add } = useCheckIns();
  const [name, setName] = useState<string | null>(null);
  const [did, setDid] = useState("");
  const [next, setNext] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [blocker, setBlocker] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [announcement, setAnnouncement] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const didRef = useRef<HTMLTextAreaElement>(null);
  const nameValue = name ?? me ?? "";

  function reset() {
    setName(null); setDid(""); setNext(""); setBlocked(false); setBlocker(""); setMood(null); setErrors({});
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const found: Errors = {};
    if (!nameValue.trim()) found.name = "Please tell us your name.";
    if (!did.trim()) found.did = "Please say what you did.";
    if (!mood) found.mood = "Please pick how you're feeling.";
    setErrors(found);
    if (found.name || found.did || found.mood) {
      if (found.name) nameRef.current?.focus();
      else if (found.did) didRef.current?.focus();
      else form.current?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')?.focus();
      return;
    }
    add({ person: nameValue.trim(), did: did.trim(), next: next.trim(), blocker: blocked ? blocker.trim() || "Blocked" : null, mood: mood as Mood });
    reset();
    onOpenChange(false);
    setAnnouncement("Check-in added");
  }

  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">{announcement}</div>
      <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
        <DialogContent>
          <DialogTitle>Add my check-in</DialogTitle>
          <DialogDescription>Takes under a minute.</DialogDescription>
          <form ref={form} onSubmit={submit} noValidate className="mt-4 flex flex-col gap-4">
            <Field label="Your name" error={errors.name}>
              <Input ref={nameRef} value={nameValue} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </Field>
            <Field label="What did you do?" error={errors.did}>
              <Textarea ref={didRef} value={did} onChange={(e) => setDid(e.target.value)} />
            </Field>
            <Field label="What's next?">
              <Textarea value={next} onChange={(e) => setNext(e.target.value)} />
            </Field>
            <label className="flex items-center gap-2 text-base text-ink">
              <input type="checkbox" className="size-5" checked={blocked} onChange={(e) => setBlocked(e.target.checked)} />
              I'm blocked
            </label>
            {blocked ? (
              <Field label="What's blocking you?">
                <Textarea value={blocker} onChange={(e) => setBlocker(e.target.value)} />
              </Field>
            ) : null}
            <Field label="How are you feeling?" error={errors.mood}>
              <MoodPicker value={mood} onChange={setMood} />
            </Field>
            <Button type="submit">Add my check-in</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
