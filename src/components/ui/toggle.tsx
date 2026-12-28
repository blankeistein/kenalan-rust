"use client"

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { startPress } from "@/components/ui/pressable"

const toggleVariants = cva(
  [
    "squish inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-(--radius) font-bold whitespace-nowrap outline-none select-none",
    // Switched on, only the colour changes: a lower key looks smaller in a row.
    "focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-[calc(var(--depth)+2px)] focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
    "[&_.lucide]:stroke-[2.75] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ],
  {
    variants: {
      variant: {
        default:
          "bg-secondary text-secondary-foreground [--edge:var(--secondary-edge)] hover:brightness-105 data-pressed:bg-primary data-pressed:text-primary-foreground data-pressed:[--edge:var(--primary-edge)]",
        outline:
          "border-2 border-border bg-card text-card-foreground [--edge:var(--border)] hover:bg-accent data-pressed:border-primary data-pressed:text-primary-text data-pressed:[--edge:var(--primary-edge)]",
      },
      size: {
        default: "h-12 min-w-[calc(3rem+var(--depth))] px-3.5 text-base",
        sm: "h-9 min-w-[calc(2.25rem+var(--depth))] gap-2 px-2.5 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-14 min-w-[calc(3.5rem+var(--depth))] gap-3 px-4.5 text-lg [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  onPointerDown,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      data-press=""
      onPointerDown={(event) => {
        startPress(event)
        onPointerDown?.(event)
      }}
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
