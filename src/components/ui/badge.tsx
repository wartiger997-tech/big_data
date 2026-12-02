import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em]",
  {
    variants: {
      variant: {
        default: "border-ink/25 bg-card-2 text-ink-2",
        outline: "border-line-strong bg-transparent text-muted",
        green: "border-ink/25 bg-green text-ink",
        violet: "border-ink/25 bg-violet text-ink",
        orange: "border-ink/25 bg-orange text-ink",
        blue: "border-ink/25 bg-blue text-ink",
        rust: "border-ink bg-rust text-paper",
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