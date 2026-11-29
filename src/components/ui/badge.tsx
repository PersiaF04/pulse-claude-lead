import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const badgeVariants = cva(
  "inline-flex items-center rounded-control px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        neutral: "border border-line bg-surface text-ink-muted",
        blocker: "bg-blocker-soft text-blocker-ink",
        helping: "bg-helping-soft text-helping",
        accent: "bg-accent-soft text-accent",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
