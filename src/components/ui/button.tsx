import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[13px] font-semibold transition-[transform,box-shadow,background-color] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-3 focus-visible:ring-offset-2 focus-visible:ring-offset-paper [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-[1.5px] border-ink bg-ink text-paper shadow-[var(--pop-sm)] hover:-translate-y-[1px] hover:shadow-[var(--pop)] active:translate-y-0 active:shadow-none",
        outline:
          "border-[1.5px] border-ink bg-card text-ink shadow-[var(--pop-sm)] hover:-translate-y-[1px] hover:shadow-[var(--pop)] active:translate-y-0 active:shadow-none",
        ghost: "text-ink hover:bg-card-2",
        soft: "border border-line bg-card-2 text-ink hover:border-line-strong hover:bg-card",
        green:
          "border-[1.5px] border-ink bg-green-2 text-ink shadow-[var(--pop-sm)] hover:-translate-y-[1px] hover:shadow-[var(--pop)] active:translate-y-0 active:shadow-none",
        link: "text-ink underline decoration-green-3 decoration-2 underline-offset-4 hover:decoration-ink",
      },
      size: {
        default: "h-9 px-3.5 py-2",
        sm: "h-8 rounded-md px-2.5 text-[12px]",
        lg: "h-11 rounded-xl px-5 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };