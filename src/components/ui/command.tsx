"use client"

import * as React from "react"
import { cn } from "cn"
import { CheckIcon, SearchIcon } from "lucide-react"
import { Command as CommandPrimitive } from "cmdk"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { InputGroup, InputGroupAddon } from "@/components/ui/input-group"

/** Give it a `label`, so screen readers know what the search is for. */
function Command({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "squish-edge flex w-full flex-col gap-1.5 rounded-[calc(var(--radius)*0.8+6px)] border-2 border-border bg-popover p-1.5 text-popover-foreground outline-hidden [--edge:var(--card-edge)]",
        // In a dialog or popover it uses their frame.
        "in-data-[slot=dialog-content]:border-0 in-data-[slot=dialog-content]:shadow-none in-data-[slot=popover-content]:border-0 in-data-[slot=popover-content]:shadow-none",
        className
      )}
      {...props}
    />
  )
}

/** Put a `Command` inside. */
function CommandDialog({
  title = "Command menu",
  description = "Search for something to do",
  className,
  showCloseButton = false,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        showCloseButton={showCloseButton}
        className={cn(
          // Hangs from a fixed height, so the search box stays put as the list shrinks.
          "top-[max(1.5rem,14dvh)] max-w-lg translate-y-0 gap-0 rounded-[calc(var(--radius)*0.8+8px)] p-0",
          className
        )}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <InputGroup className="shrink-0 rounded-[calc(var(--radius)*0.8)]">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <CommandPrimitive.Input
        data-slot="input-group-control"
        className={cn(
          "h-11 w-full min-w-0 flex-1 rounded-[inherit] bg-transparent px-4 outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
    </InputGroup>
  )
}

/** Scrolls the list to `item`, and leaves the page where it is. */
function scrollInsideList(item: HTMLElement, list: HTMLElement) {
  const { top, bottom } = item.getBoundingClientRect()
  const box = list.getBoundingClientRect()
  if (top < box.top) list.scrollTop -= box.top - top
  else if (bottom > box.bottom) list.scrollTop += bottom - box.bottom
}

function CommandList({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  const listRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => listRef.current!)

  // cmdk scrolls its first choice into view when it appears. For a command menu
  // further down the page, that would scroll the whole page to it.
  React.useLayoutEffect(() => {
    const list = listRef.current!
    const items = Array.from(
      list.querySelectorAll<HTMLElement>("[cmdk-item], [cmdk-group-heading]")
    )
    for (const item of items) item.scrollIntoView = () => scrollInsideList(item, list)
    const restore = () => {
      for (const item of items) Reflect.deleteProperty(item, "scrollIntoView")
    }
    const frame = requestAnimationFrame(restore)
    return () => {
      cancelAnimationFrame(frame)
      restore()
    }
  }, [])

  return (
    <CommandPrimitive.List
      ref={listRef}
      data-slot="command-list"
      className={cn(
        "h-(--cmdk-list-height) max-h-[min(23rem,55dvh)] scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain rounded-[calc(var(--radius)*0.8)] outline-hidden transition-[height] duration-150 ease-out motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("px-3 py-8 text-center text-muted-foreground", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "**:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:pt-2 **:[[cmdk-group-heading]]:pb-1 **:[[cmdk-group-heading]]:text-sm **:[[cmdk-group-heading]]:font-bold **:[[cmdk-group-heading]]:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("mx-3 my-1.5 h-0.5 bg-border", className)}
      {...props}
    />
  )
}

/** Set `data-checked` to mark the current choice. */
function CommandItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "group/command-item flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[calc(var(--radius)*0.8)] px-3 py-1.5 text-base font-medium outline-hidden select-none",
        // The highlight follows both the pointer and the arrow keys.
        "data-[selected=true]:bg-secondary data-[selected=true]:text-secondary-foreground data-[checked=true]:font-bold",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
        "[&_.lucide]:stroke-[2.75] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    >
      {children}
      <span
        aria-hidden="true"
        className="ms-auto hidden size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground group-data-[checked=true]/command-item:grid"
      >
        <CheckIcon className="size-4 stroke-[3.5]!" />
      </span>
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        // Keeps the order of the keys in languages that read right to left.
        "ms-auto ps-4 [unicode-bidi:plaintext] text-sm font-bold text-muted-foreground group-data-[selected=true]/command-item:text-current",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
}
