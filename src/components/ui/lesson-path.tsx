"use client"

import * as React from "react"
import { CheckIcon, LockIcon, StarIcon } from "lucide-react"
import { cn } from "cn"

import { Pressable } from "@/components/ui/pressable"
import { ProgressRing } from "@/components/ui/progress-ring"

/** Levels along a winding path. Give it an `aria-label`, such as "Unit 1". */
function LessonPath({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="lesson-path"
      className={cn(
        "flex w-full flex-col items-center gap-7 py-4 [--swing:1.6rem] sm:[--swing:2.1rem]",
        className
      )}
      {...props}
    />
  )
}

/**
 * One stop, for a node or for something else, such as a Reward Chest. It swings
 * to one side and back every eight stops. Set `--turn` to place it yourself.
 */
function LessonPathItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="lesson-path-item"
      className={cn(
        "relative flex flex-col items-center gap-3 [--turn:0]",
        "nth-[8n+2]:[--turn:-1.4] nth-[8n+3]:[--turn:-2] nth-[8n+4]:[--turn:-1.4]",
        "nth-[8n+6]:[--turn:1.4] nth-[8n+7]:[--turn:2] nth-[8n+8]:[--turn:1.4]",
        // Moving it with a margin leaves the popover of a node in the right place.
        "ms-[calc(var(--turn)*var(--swing)*2)]",
        className
      )}
      {...props}
    />
  )
}

const ICONS = { done: CheckIcon, current: StarIcon, locked: LockIcon }

/**
 * The key of a level. Put another icon inside if you like. It passes everything
 * on, so it can be the trigger of a Popover or a Sheet too.
 */
function LessonPathNode({
  className,
  state = "locked",
  label,
  stateLabel = state === "done" ? "done" : state === "locked" ? "locked" : "up next",
  progress = 0,
  hint,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Pressable>, "className"> & {
  className?: string
  state?: "done" | "current" | "locked"
  /** What screen readers call it, such as Greetings. */
  label: string
  /** What screen readers say about the state. */
  stateLabel?: string
  /** How far you are in the current level, from 0 to 100. */
  progress?: number
  /** The bubble that hops above the current level, such as Start. */
  hint?: React.ReactNode
}) {
  const Icon = ICONS[state]
  const key = (
    <Pressable
      data-slot="lesson-path-node"
      data-state={state}
      aria-label={`${label}, ${stateLabel}`}
      className={cn(
        "squish grid h-17 w-19 shrink-0 cursor-pointer place-items-center rounded-[50%] outline-none select-none [--depth:calc(var(--node-depth)*1.7)] hover:brightness-105 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-[calc(var(--depth)+2px)] focus-visible:outline-ring disabled:pointer-events-none data-popup-open:squish-latched [&_.lucide]:stroke-[3] [&_svg:not([class*='size-'])]:size-9",
        state === "locked"
          ? "bg-secondary text-off [--edge:var(--secondary-edge)]"
          : "bg-primary text-primary-foreground [--edge:var(--primary-edge)]",
        className
      )}
      {...props}
    >
      {/* Light that falls across the key. */}
      {state !== "locked" && (
        <span aria-hidden className="absolute inset-1.5 overflow-hidden rounded-[50%]">
          <span className="absolute -inset-y-3 start-1/4 w-4 rotate-35 bg-white/20" />
          <span className="absolute -inset-y-3 start-[58%] w-2 rotate-35 bg-white/20" />
        </span>
      )}
      <span
        key={state}
        aria-hidden
        className="relative transition-[scale] duration-500 ease-(--ease-squish) motion-reduce:transition-none starting:scale-50"
      >
        {children ?? <Icon className={state === "current" ? "fill-current" : undefined} />}
      </span>
    </Pressable>
  )

  return (
    <div
      data-slot="lesson-path-stop"
      data-state={state}
      className={cn(
        "relative grid place-items-center pb-(--depth) [--node-depth:var(--depth)]",
        // Room for the ring, and for the bubble above it.
        state === "current" && "my-5",
        state === "current" && hint && "mt-17"
      )}
    >
      {state === "current" && (
        <ProgressRing
          value={progress}
          aria-hidden
          thickness={8}
          className="absolute top-1/2 left-1/2 size-28 -translate-1/2"
        />
      )}
      {key}
      {state === "current" && hint && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[calc(100%+1.6rem)] z-10 animate-bounce rounded-[calc(var(--radius)*0.7)] border-2 border-border bg-card px-4 py-2 text-base leading-none font-black whitespace-nowrap text-primary-text uppercase after:absolute after:-bottom-1.75 after:left-1/2 after:size-3 after:-translate-x-1/2 after:rotate-45 after:rounded-br-[3px] after:border-r-2 after:border-b-2 after:border-border after:bg-card motion-reduce:animate-none"
        >
          {hint}
        </span>
      )}
    </div>
  )
}

/** The name of a level, under its key. */
function LessonPathLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="lesson-path-label"
      className={cn("max-w-32 text-center text-sm leading-tight font-bold text-balance text-muted-foreground", className)}
      {...props}
    />
  )
}

/** The banner above a part of the path. */
function LessonPathHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="lesson-path-header"
      className={cn(
        "squish-edge flex w-full items-center justify-between gap-4 rounded-(--radius) bg-primary px-5 py-4 text-primary-foreground [--edge:var(--primary-edge)]",
        className
      )}
      {...props}
    />
  )
}

function LessonPathTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="lesson-path-title"
      className={cn("text-xl leading-tight font-black", className)}
      {...props}
    />
  )
}

function LessonPathDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="lesson-path-description"
      className={cn("mt-0.5 font-bold text-pretty", className)}
      {...props}
    />
  )
}

export {
  LessonPath,
  LessonPathDescription,
  LessonPathHeader,
  LessonPathItem,
  LessonPathLabel,
  LessonPathNode,
  LessonPathTitle,
}
