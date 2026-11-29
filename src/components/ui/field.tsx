import * as React from "react";
import { cn } from "../../lib/cn";
import { Label } from "./label";

export interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  children: React.ReactElement<Record<string, unknown>>;
}

export const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ label, hint, error, children, className, ...props }, ref) => {
    const id = React.useId();
    const hintId = id + "-hint";
    const errorId = id + "-error";
    const describedBy =
      [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
    return (
      <div ref={ref} className={cn("flex flex-col gap-1", className)} {...props}>
        <Label htmlFor={id}>{label}</Label>
        {React.cloneElement(children, {
          id,
          "aria-describedby": describedBy,
          "aria-invalid": error ? true : undefined,
        })}
        {hint ? (
          <p id={hintId} className="text-base text-ink/70">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} className="flex items-start gap-2 text-base text-blocker-ink">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-1 size-4 shrink-0" fill="currentColor">
              <path d="M10 1.5 19 17.5H1L10 1.5Zm-1 6v5h2v-5H9Zm0 6.5v2h2v-2H9Z" />
            </svg>
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    );
  },
);
Field.displayName = "Field";
