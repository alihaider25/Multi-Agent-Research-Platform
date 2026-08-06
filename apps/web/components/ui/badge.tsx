import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "border-border-strong bg-surface-2 text-text-secondary",
        completed: "border-status-completed/30 bg-status-completed/10 text-status-completed",
        active: "border-status-active/30 bg-status-active/10 text-status-active",
        waiting: "border-status-waiting/30 bg-status-waiting/10 text-status-waiting",
        error: "border-status-error/30 bg-status-error/10 text-status-error",
        revision: "border-status-revision/30 bg-status-revision/10 text-status-revision",
        accent: "border-transparent accent-gradient-bg text-white",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
