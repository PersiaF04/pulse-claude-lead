import * as React from "react";
import { cn } from "../../lib/cn";
import { fieldControl } from "./input";

const MAX_ROWS = 6;

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, onInput, rows = 2, ...props }, ref) => {
    const inner = React.useRef<HTMLTextAreaElement | null>(null);
    const grow = React.useCallback((el: HTMLTextAreaElement | null) => {
      if (!el) return;
      const line = parseFloat(getComputedStyle(el).lineHeight) || 24;
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, line * MAX_ROWS) + "px";
    }, []);
    React.useLayoutEffect(() => grow(inner.current));
    return (
      <textarea
        ref={(el) => {
          inner.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        rows={rows}
        className={cn(fieldControl, "resize-none overflow-y-auto py-2 leading-6", className)}
        onInput={(e) => {
          grow(e.currentTarget);
          onInput?.(e);
        }}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";
