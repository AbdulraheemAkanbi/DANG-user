import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "rounded-[14px] border-0 bg-neutral-black text-neutral-white hover:bg-neutral-dark disabled:bg-neutral-muted disabled:text-neutral-white",
        outline:
          "rounded-[14px] border-[1.5px] border-[#E5E3DD] bg-neutral-white text-neutral-black shadow-[0px_1px_2px_0px_#0E0E140B] hover:bg-neutral-surface disabled:bg-neutral-surface disabled:text-neutral-muted",
        secondary:
          "rounded-[14px] border-0 bg-neutral-surface text-neutral-black hover:bg-neutral-border disabled:opacity-60",
        ghost:
          "rounded-[14px] border-0 text-neutral-dark hover:bg-neutral-surface disabled:opacity-50",
        link: "rounded-none border-0 text-primary-500 underline-offset-4 hover:underline disabled:opacity-50",
        brand:
          "rounded-[14px] border-0 bg-primary-500 text-neutral-white hover:bg-primary-600 disabled:bg-neutral-muted disabled:text-neutral-white",
        /** Pill CTAs like "→ Continue" */
        pill: "rounded-[999px] border-0 bg-neutral-black text-neutral-white hover:bg-neutral-dark disabled:bg-neutral-muted disabled:text-neutral-white",
        /** Auth method options (email / phone / Apple / Google) */
        option:
          "rounded-[14px] border-[1.5px] border-[#E5E3DD] bg-neutral-white text-neutral-black shadow-[0px_1px_2px_0px_#0E0E140B] hover:bg-neutral-surface disabled:bg-neutral-surface disabled:text-neutral-muted",
        "option-solid":
          "rounded-[14px] border-[1.5px] border-[#E5E3DD] bg-neutral-black text-neutral-white shadow-[0px_1px_2px_0px_#0E0E140B] hover:bg-neutral-dark disabled:bg-neutral-muted disabled:text-neutral-white",
      },
      size: {
        default: "h-12 px-6",
        sm: "h-10 px-4 text-sm",
        lg: "h-14 px-8 text-base",
        icon: "size-12 rounded-full",
        "icon-sm": "size-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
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
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
