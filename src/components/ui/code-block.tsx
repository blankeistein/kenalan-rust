"use client"

import * as React from "react"
import { cn } from "cn"
import { CheckIcon, CopyIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

function CodeBlock({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<"div"> & {
  variant?: "default" | "destructive"
  size?: "default" | "sm"
}) {
  return (
    <div
      data-slot="code-block"
      data-variant={variant}
      data-size={size}
      className={cn(
        "group/code-block relative flex w-full min-w-0 flex-col overflow-hidden rounded-(--radius) border-2 border-border bg-card text-sm text-card-foreground [--code-x:--spacing(5)] data-[size=sm]:text-xs data-[size=sm]:[--code-x:--spacing(4)]",
        "has-[>[data-slot=code-block-content]:focus-visible]:outline-3 has-[>[data-slot=code-block-content]:focus-visible]:outline-offset-2 has-[>[data-slot=code-block-content]:focus-visible]:outline-ring",
        "data-[variant=destructive]:border-destructive data-[variant=destructive]:text-destructive-text",
        // Colours for highlighted code. They follow your theme, at a lightness that is easy to read.
        "[--syntax-foreground:var(--card-foreground)] [--syntax-token-comment:var(--muted-foreground)] [--syntax-token-keyword:var(--primary-text)] [--syntax-token-link:var(--primary-text)] [--syntax-token-parameter:var(--card-foreground)] [--syntax-token-punctuation:var(--muted-foreground)]",
        "[--syntax-token-constant:oklch(from_var(--pop)_0.45_c_calc(h+70))] [--syntax-token-function:oklch(from_var(--pop)_0.45_c_h)] [--syntax-token-string-expression:var(--syntax-token-string)] [--syntax-token-string:oklch(from_var(--success)_0.48_c_h)]",
        "dark:[--syntax-token-constant:oklch(from_var(--pop)_0.78_c_calc(h+70))] dark:[--syntax-token-function:oklch(from_var(--pop)_0.78_c_h)] dark:[--syntax-token-string:oklch(from_var(--success)_0.8_c_h)]",
        className
      )}
      {...props}
    />
  )
}

function CodeBlockHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-header"
      className={cn(
        "flex min-h-14 min-w-0 shrink-0 items-center gap-3 border-b-2 border-border py-2 pe-2.5 ps-(--code-x) group-data-[size=sm]/code-block:min-h-11 group-data-[size=sm]/code-block:py-1.5 group-data-[size=sm]/code-block:pe-2 group-data-[variant=destructive]/code-block:border-destructive *:has-[>[data-slot=code-block-title]]:min-w-0",
        className
      )}
      {...props}
    />
  )
}

function CodeBlockTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-title"
      className={cn(
        "flex min-w-0 items-center gap-2.5 text-base font-bold group-data-[size=sm]/code-block:gap-2 group-data-[size=sm]/code-block:text-sm [&_.lucide]:stroke-[2.75] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 group-data-[size=sm]/code-block:[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

/** In the header, or on its own in the corner of the block. */
function CodeBlockActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-actions"
      className={cn(
        "ms-auto flex shrink-0 items-center gap-2 pb-(--depth)",
        "[[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-2.5 [[data-slot=code-block]>&]:top-2.5 [[data-slot=code-block]>&]:z-10",
        className
      )}
      {...props}
    />
  )
}

/** Copies `value`. Give it children to add a label. */
function CodeBlockCopyButton({
  value,
  variant = "outline",
  children,
  size = children ? "sm" : "icon-sm",
  onClick,
  ...props
}: React.ComponentProps<typeof Button> & { value: string }) {
  const [copied, setCopied] = React.useState<boolean>()

  React.useEffect(() => {
    if (copied === undefined) return
    const timer = setTimeout(() => setCopied(undefined), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const Icon = copied === undefined ? CopyIcon : copied ? CheckIcon : XIcon
  return (
    <>
      <Button
        data-slot="code-block-copy-button"
        variant={variant}
        size={size}
        aria-label={children ? undefined : "Copy"}
        onClick={(event) => {
          onClick?.(event)
          copy()
        }}
        {...props}
      >
        <Icon
          key={`${copied}`}
          className={cn(
            copied !== undefined &&
              "transition-[scale] duration-300 ease-(--ease-release) motion-reduce:transition-none starting:scale-50",
            copied && "text-success"
          )}
        />
        {children}
      </Button>
      <span role="status" className="sr-only">
        {copied === undefined ? "" : copied ? "Copied" : "Copy failed"}
      </span>
    </>
  )
}

/** A string, or one `CodeBlockLine` per line. */
function CodeBlockContent({
  className,
  children,
  style,
  wrap = false,
  lineNumbers = false,
  startLine = 1,
  ...props
}: React.ComponentProps<"pre"> & {
  wrap?: boolean
  lineNumbers?: boolean
  startLine?: number
}) {
  return (
    <pre
      data-slot="code-block-content"
      data-wrap={wrap || undefined}
      data-numbered={lineNumbers || undefined}
      dir="ltr"
      tabIndex={0}
      style={{ counterReset: `line ${startLine - 1}`, ...style }}
      className={cn(
        "min-h-0 min-w-0 overflow-auto px-(--code-x) py-4 text-start font-mono leading-relaxed font-normal outline-hidden [scrollbar-color:var(--off)_transparent] [scrollbar-width:thin] group-data-[size=sm]/code-block:py-3 data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap",
        className
      )}
      {...props}
    >
      <code
        data-slot="code-block-code"
        className="grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0"
      >
        {lineNumbers && typeof children === "string"
          ? children
              .replace(/\n$/, "")
              .split("\n")
              .map((line, index) => (
                <CodeBlockLine key={index}>{line}</CodeBlockLine>
              ))
          : children}
      </code>
    </pre>
  )
}

const lineVariants = {
  default: "",
  highlighted:
    "bg-[color-mix(in_oklab,var(--primary)_14%,transparent)] border-ring",
  added:
    "bg-[color-mix(in_oklab,var(--success)_14%,transparent)] border-success after:content-['+'] after:text-(--syntax-token-string)",
  removed:
    "bg-[color-mix(in_oklab,var(--destructive)_12%,transparent)] border-destructive after:content-['−'] after:text-destructive-text",
}

function CodeBlockLine({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<"span"> & { variant?: keyof typeof lineVariants }) {
  // An empty line holds a newline, so blank lines survive a copy.
  const empty =
    children == null ||
    children === "" ||
    (Array.isArray(children) && children.length === 0)

  return (
    <span
      data-slot="code-block-line"
      data-variant={variant}
      className={cn(
        "relative -mx-(--code-x) block min-h-lh border-l-4 border-transparent pr-(--code-x) pl-[calc(var(--code-x)-4px)] after:absolute after:top-0 after:left-1 after:font-bold after:select-none",
        // The empty text after the slash keeps screen readers from reading the numbers.
        "in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:gap-x-4 in-data-numbered:[counter-increment:line] in-data-numbered:before:min-w-[2ch] in-data-numbered:before:text-end in-data-numbered:before:text-muted-foreground in-data-numbered:before:content-[counter(line)] in-data-numbered:before:select-none in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
        lineVariants[variant],
        className
      )}
      {...props}
    >
      <span data-slot="code-block-line-content" className="min-w-0">
        {empty ? "\n" : children}
      </span>
    </span>
  )
}

function CodeBlockFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-footer"
      className={cn(
        "flex min-w-0 shrink-0 items-center gap-3 px-(--code-x) pb-4 text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
}
