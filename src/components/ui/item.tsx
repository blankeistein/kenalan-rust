"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { startPress } from "@/components/ui/pressable"
import { Separator } from "@/components/ui/separator"

function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-group"
      className={cn(
        "flex w-full flex-col",
        // Raised items need room for their edge.
        "has-data-[variant=muted]:gap-2 has-data-[variant=outline]:gap-[calc(var(--depth)+0.5rem)]",
        className
      )}
      {...props}
    />
  )
}

function ItemSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      className={cn("my-1 data-[orientation=horizontal]:w-auto", className)}
      {...props}
    />
  )
}

const itemVariants = cva(
  "group/item flex w-full flex-wrap items-center rounded-(--radius) border-2 border-transparent text-start text-base outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [a]:cursor-pointer [button]:cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "[a]:hover:bg-accent [a]:active:bg-secondary [button]:hover:bg-accent [button]:active:bg-secondary",
        // Only a link or a button can be pushed in.
        outline:
          "squish-edge border-border bg-card text-card-foreground [--edge:var(--card-edge)] [--squish-x:1.01] [--squish-y:0.96] focus-visible:outline-offset-[calc(var(--depth)+2px)] [a]:squish [a]:hover:bg-accent [button]:squish [button]:hover:bg-accent",
        muted:
          "bg-muted [a]:hover:bg-secondary [a]:active:brightness-95 [button]:hover:bg-secondary [button]:active:brightness-95",
      },
      size: {
        default: "gap-4 p-4",
        sm: "gap-3 px-3.5 py-2.5",
        xs: "gap-2.5 px-3 py-1.5 text-sm",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

/** Pass `render` with a link or a button to make the whole row pressable. */
function Item({
  className,
  variant = "default",
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof itemVariants>) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        onPointerDown: render ? startPress : undefined,
        className: cn(itemVariants({ variant, size, className })),
      },
      props
    ),
    render,
    state: { slot: "item", variant, size, press: render ? "" : undefined },
  })
}

const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-2 [&_.lucide]:stroke-[2.5] [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "[&_svg:not([class*='size-'])]:size-6",
        icon: "size-12 rounded-[calc(var(--radius)*0.7)] bg-secondary text-secondary-foreground group-data-[size=sm]/item:size-10 group-data-[size=xs]/item:size-8 group-data-[size=xs]/item:rounded-[calc(var(--radius)*0.5)] [&_svg:not([class*='size-'])]:size-6 group-data-[size=xs]/item:[&_svg:not([class*='size-'])]:size-4.5",
        image:
          "size-14 overflow-hidden rounded-[calc(var(--radius)*0.7)] group-data-[size=sm]/item:size-11 group-data-[size=xs]/item:size-8 [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-media={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-0.5 [&+[data-slot=item-content]]:flex-none",
        className
      )}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn(
        "flex w-fit items-center gap-2 leading-snug font-bold",
        className
      )}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-sm leading-snug font-normal text-pretty text-muted-foreground [&>a]:font-bold [&>a]:text-primary-text [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn(
        "flex items-center gap-3 [&_.lucide]:stroke-[2.75] [&>svg]:text-muted-foreground [&>svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    />
  )
}

/** A full row above the rest, such as a picture. */
function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

/** A full row below the rest, such as a progress bar. */
function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

export {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
}
