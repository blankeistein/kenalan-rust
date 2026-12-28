"use client"

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { cn } from "cn"

function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

/** Render it as a Button. The key stays pushed in while the content is open. */
function CollapsibleTrigger({
  className,
  ...props
}: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(
        "group/collapsible-trigger data-panel-open:[&.squish]:squish-latched",
        className
      )}
      {...props}
    />
  )
}

function CollapsibleContent({
  className,
  children,
  ...props
}: CollapsiblePrimitive.Panel.Props) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      // The extra room at the sides keeps focus outlines from being cut off.
      className="-mx-2 h-(--collapsible-panel-height) overflow-hidden px-2 transition-[height] duration-300 ease-[cubic-bezier(0.34,1.15,0.64,1)] data-ending-style:h-0 data-ending-style:duration-200 data-ending-style:ease-out data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div className={cn("pt-4 pb-2", className)}>{children}</div>
    </CollapsiblePrimitive.Panel>
  )
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger }
