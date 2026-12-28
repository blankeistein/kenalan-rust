import type { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Pressable } from "@/components/ui/pressable"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-(--radius) font-bold whitespace-nowrap outline-none select-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-[calc(var(--depth)+2px)] focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 [&_.lucide]:stroke-[2.75]",
  {
    variants: {
      variant: {
        default:
          "squish bg-primary text-primary-foreground [--edge:var(--primary-edge)] hover:brightness-105",
        pop: "squish bg-pop text-pop-foreground [--edge:var(--pop-edge)] hover:brightness-105",
        secondary:
          "squish bg-secondary text-secondary-foreground [--edge:var(--secondary-edge)] hover:brightness-105",
        destructive:
          "squish bg-destructive text-destructive-foreground [--edge:var(--destructive-edge)] hover:brightness-105",
        outline:
          "squish border-2 border-border bg-card text-card-foreground [--edge:var(--border)] hover:bg-accent",
        ghost:
          "text-foreground transition-colors hover:bg-accent hover:text-accent-foreground active:bg-secondary",
        link: "text-primary-text underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 px-7 text-base",
        xs: "h-7 gap-1.5 px-3.5 text-xs [--depth:var(--depth-sm)] [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-2 px-5 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-14 gap-3 px-10 text-lg [&_svg:not([class*='size-'])]:size-6",
        // Icon buttons are wider by the depth, so face plus edge reads as a square.
        icon: "h-12 w-[calc(3rem+var(--depth))] [&_svg:not([class*='size-'])]:size-6",
        "icon-xs":
          "h-7 w-[calc(1.75rem+var(--depth))] [--depth:var(--depth-sm)] [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "h-9 w-[calc(2.25rem+var(--depth))] [&_svg:not([class*='size-'])]:size-5",
        "icon-lg": "h-14 w-[calc(3.5rem+var(--depth))] [&_svg:not([class*='size-'])]:size-7",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <Pressable
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
