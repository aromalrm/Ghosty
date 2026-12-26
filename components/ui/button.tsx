import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Pill buttons from the Components artboard. `buttonVariants` also styles links that
// should look like buttons: <Link className={buttonVariants({ variant: "quiet" })}>.
export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full font-semibold whitespace-nowrap transition-[opacity,background-color] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Ink on light pages, white on the dark app. Follows the shadcn `primary` colour.
        primary: "bg-primary text-primary-foreground hover:opacity-90",
        quiet: "bg-quiet text-ink hover:bg-[#e2dfd6] dark:bg-app-raised dark:text-white dark:hover:bg-app-line",
        approve: "bg-yes text-yes-ink hover:opacity-90",
        growth: "bg-growth text-ink hover:opacity-90",
        ghost: "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        lg: "min-h-[54px] px-7 text-lg",
        md: "min-h-[50px] px-[26px] text-[17px] font-medium",
        sm: "min-h-11 px-[18px] text-[15px] font-medium",
        icon: "size-11 [&_svg]:size-5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "lg",
    },
  },
);

export function Button({
  className,
  variant,
  size,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
