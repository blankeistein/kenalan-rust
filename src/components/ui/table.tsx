import * as React from "react"
import { cn } from "cn"

/** Wide tables scroll sideways. Inside a Card it drops its own frame. */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        "squish-edge relative w-full overflow-x-auto rounded-[calc(var(--radius)*1.2)] border-2 border-border bg-card text-card-foreground [--edge:var(--card-edge)] focus-visible:outline-3 focus-visible:outline-offset-[calc(var(--depth)+2px)] focus-visible:outline-ring",
        // Lines up with the padding of the card.
        "in-data-[slot=card]:[&_tr>:first-child]:ps-6 in-data-[slot=card]:[&_tr>:last-child]:pe-6",
        "in-data-[slot=card]:rounded-none in-data-[slot=card]:border-x-0 in-data-[slot=card]:shadow-none in-data-[slot=card]:focus-visible:-outline-offset-3"
      )}
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-base", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "bg-muted [&_tr]:border-b-2 [&_tr]:hover:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-b-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t-2 border-border bg-muted font-bold [&>tr]:last:border-b-0 [&>tr]:hover:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

/** Set `data-state="selected"` to mark a row. */
function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b-2 border-border transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-secondary/60",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-11 px-4.5 max-sm:px-3 text-start align-middle text-sm font-bold whitespace-nowrap text-muted-foreground has-[[role=checkbox]]:w-px has-[[role=checkbox]]:pe-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-4.5 py-3 align-middle max-sm:px-3 whitespace-nowrap has-[[role=checkbox]]:w-px has-[[role=checkbox]]:pe-0",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(
        "border-t-2 border-border px-4.5 py-3 max-sm:px-3 text-start text-sm text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
}
