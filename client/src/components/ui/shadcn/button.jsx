// Adapted from shadcn/ui's MIT-licensed Button; themed for TurfMe.
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "button button--primary",
        secondary: "button button--secondary",
        ghost: "button button--ghost",
      },
      size: { default: "", icon: "button--icon" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export function Button({
  className,
  variant,
  size,
  asChild = false,
  type,
  ...props
}) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      type={asChild ? undefined : type || "button"}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
