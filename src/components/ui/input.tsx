import * as React from "react";
import { cn } from "../../lib/cn";

export const fieldControl =
  "w-full rounded-control border border-line bg-surface px-3 text-base text-ink placeholder:text-ink/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 disabled:opacity-50 aria-[invalid=true]:border-blocker";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => (
    <input ref={ref} className={cn(fieldControl, "h-10", className)} {...props} />
  ),
);
Input.displayName = "Input";
