import * as React from "react"
import { cn } from "cn"

// The one label with an edge, because it is a picture of a real key.
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "squish-edge pointer-events-none inline-flex h-6 min-w-6 shrink-0 items-center justify-center gap-1 rounded-[calc(var(--radius)*0.4)] border-2 border-border bg-card px-1.5 font-sans text-xs font-bold text-muted-foreground select-none [--depth:2px] [--edge:var(--border)] [&_.lucide]:stroke-3 [&_svg:not([class*='size-'])]:size-3.5",
        // On a coloured key or a tooltip it is a flat tint instead.
        "in-data-[slot=button]:border-0 in-data-[slot=button]:bg-current/15 in-data-[slot=button]:text-current in-data-[slot=button]:shadow-none",
        "in-data-[slot=tooltip-content]:border-0 in-data-[slot=tooltip-content]:bg-current/20 in-data-[slot=tooltip-content]:text-current in-data-[slot=tooltip-content]:shadow-none",
        className
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      dir="ltr"
      className={cn("inline-flex items-center gap-1 font-sans", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
