"use client"

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Button } from "@/components/ui/button"

/** One sunken field around an input and whatever belongs to it. */
function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "flex min-h-12 w-full min-w-0 items-center rounded-(--radius) border-2 border-input bg-card text-base font-medium text-card-foreground shadow-[inset_0_3px_0_var(--muted)] transition-[border-color]",
        // The field shows the focus and errors of the input inside.
        "has-[[data-slot=input-group-control]:focus-visible]:border-primary has-[[data-slot=input-group-control]:focus-visible]:outline-3 has-[[data-slot=input-group-control]:focus-visible]:outline-ring/40",
        "has-[[data-slot=input-group-control]:is([aria-invalid=true],[data-invalid])]:border-destructive has-[[data-slot=input-group-control]:is([aria-invalid=true],[data-invalid]):focus-visible]:outline-destructive/40",
        "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:opacity-50",
        // Addons above or below stack everything.
        "has-[>[data-align^=block]]:flex-col has-[>textarea]:items-stretch",
        "has-[>[data-align=inline-start]]:*:data-[slot=input-group-control]:ps-2.5 has-[>[data-align=inline-end]]:*:data-[slot=input-group-control]:pe-2.5",
        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex shrink-0 cursor-text items-center gap-2 font-bold text-muted-foreground select-none [&_.lucide]:stroke-[2.75] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      align: {
        "inline-start": "order-first ps-4 has-[>button]:ps-1.5",
        "inline-end": "order-last pe-4 has-[>button]:pe-1.5",
        "block-start": "order-first w-full px-4 pt-3 has-[>button]:px-2 has-[>button]:pt-2",
        "block-end": "order-last w-full px-4 pb-3 has-[>button]:px-2 has-[>button]:pb-2",
      },
    },
    defaultVariants: { align: "inline-start" },
  }
)

/** Clicking it focuses the input. */
function InputGroupAddon({
  className,
  align = "inline-start",
  onClick,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(event) => {
        onClick?.(event)
        if ((event.target as HTMLElement).closest("button, a")) return
        event.currentTarget.parentElement
          ?.querySelector<HTMLElement>("[data-slot=input-group-control]")
          ?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva(
  // Keys with an edge sit a little higher, so the edge fits in the field.
  "rounded-[calc(var(--radius)*0.65)] [--depth:var(--depth-sm)] [&.squish]:mb-(--depth-sm)",
  {
    variants: {
      size: {
        xs: "h-7 px-2.5 text-sm",
        sm: "h-8.5 px-4 text-sm",
        "icon-xs": "h-7 w-8",
        "icon-sm": "h-8.5 w-9.5",
      },
    },
    defaultVariants: { size: "sm" },
  }
)

function InputGroupButton({
  className,
  variant = "ghost",
  size = "sm",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      variant={variant}
      size={size}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn("flex items-center gap-2 whitespace-nowrap", className)}
      {...props}
    />
  )
}

function InputGroupInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      data-slot="input-group-control"
      className={cn(
        "h-11 w-full min-w-0 flex-1 rounded-[inherit] bg-transparent px-4 outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="input-group-control"
      className={cn(
        "field-sizing-content min-h-20 w-full min-w-0 flex-1 resize-none rounded-[inherit] bg-transparent px-4 py-3 outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
}
