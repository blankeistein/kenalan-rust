"use client"

import * as React from "react"
import { cn } from "cn"

import { confetti } from "@/components/ui/confetti"
import { Pressable } from "@/components/ui/pressable"

/**
 * Press the chest, or the gift, and its lid springs open. The children are what
 * is inside, and screen readers read them out.
 */
function RewardChest({
  className,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  look = "chest",
  celebrate = true,
  disabled,
  children,
  onClick,
  "aria-label": ariaLabel = "Open the chest",
  ...props
}: Omit<React.ComponentProps<typeof Pressable>, "className"> & {
  className?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  look?: "chest" | "gift"
  /** Throws confetti when it opens. */
  celebrate?: boolean
}) {
  const [inner, setInner] = React.useState(defaultOpen)
  const open = openProp ?? inner

  return (
    <div
      data-slot="reward-chest"
      data-open={open ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn("group/reward-chest relative inline-block w-40 pt-28", className)}
    >
      <div className="relative">
        <Pressable
          data-slot="reward-chest-trigger"
          aria-label={ariaLabel}
          aria-expanded={open}
          disabled={disabled}
          onClick={(event) => {
            onClick?.(event)
            if (open || event.defaultPrevented) return
            setInner(true)
            onOpenChange?.(true)
            if (celebrate) confetti(event.currentTarget)
          }}
          className="group/chest w-full cursor-pointer rounded-(--radius) outline-none select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed data-disabled:cursor-not-allowed group-data-open/reward-chest:cursor-default"
          {...props}
        >
          <svg
            viewBox="0 0 128 100"
            aria-hidden
            className={cn(
              "w-full origin-bottom overflow-visible transition-[scale] duration-[340ms] ease-(--ease-release) group-data-[press=down]/chest:scale-x-105 group-data-[press=down]/chest:scale-y-88 group-data-[press=down]/chest:transition-none motion-reduce:transition-none motion-reduce:scale-100!",
              // Waiting to be opened, it gives a little shake now and then.
              "animate-[squish-wiggle_3.2s_ease-in-out_infinite] group-data-disabled/reward-chest:animate-none group-data-open/reward-chest:animate-none group-hover/chest:animate-none motion-reduce:animate-none",
              "group-data-disabled/reward-chest:opacity-60 group-data-disabled/reward-chest:grayscale"
            )}
          >
            {look === "gift" ? <Gift /> : <Chest />}
          </svg>
        </Pressable>
        <div
          role="status"
          className="pointer-events-none absolute inset-x-0 bottom-full z-10 mb-3 flex justify-center"
        >
          {open && (
            <div
              data-slot="reward-chest-content"
              className="pointer-events-auto shrink-0 text-center leading-tight font-black transition-[scale,translate,opacity] delay-100 duration-700 ease-(--ease-squish) motion-reduce:transition-none starting:translate-y-20 starting:scale-0 starting:opacity-0"
            >
              {children}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const MOVE =
  "transition-[translate,rotate,scale] duration-500 ease-(--ease-squish) [transform-box:fill-box] motion-reduce:transition-none"

/** Coins and gems. They hide in the box until it opens. */
function Treasure() {
  return (
    <g className={cn(MOVE, "translate-y-[26px] delay-75 group-data-open/reward-chest:translate-y-0")}>
      <path d="M22 60c2-16 18-24 42-24s40 8 42 24z" className="fill-warning" />
      {[
        [36, 46],
        [92, 46],
        [50, 38],
        [79, 37],
        [64, 45],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y + 2} r="10" className="fill-warning-edge" />
          <circle cx={x} cy={y} r="10" className="fill-[color-mix(in_oklab,var(--warning)_45%,#ffd84d)]" />
          <circle cx={x} cy={y} r="5.5" className="fill-none stroke-white stroke-[2.5] opacity-70" />
        </g>
      ))}
      <path d="M58 24h13l6 8-12.5 14L52 32z" className="fill-success stroke-success stroke-3 [stroke-linejoin:round]" />
      <path d="M58 24h13l6 8H52z" className="fill-white opacity-40" />
      <path d="M26 45l8-6 8 6-3 9H29z" className="fill-destructive stroke-destructive stroke-3 [stroke-linejoin:round]" />
      <path d="M29 44l5-3.5 3 2.5-4 3z" className="fill-white opacity-50" />
    </g>
  )
}

function Chest() {
  return (
    <>
      {/* The inside of the lid, which you only see when it is up. */}
      <g className={cn(MOVE, "origin-bottom scale-y-50 group-data-open/reward-chest:scale-y-100")}>
        <path d="M10 60V26A24 24 0 0 1 34 2h60a24 24 0 0 1 24 24v34z" className="fill-primary-edge" />
        <path d="M18 60V28A18 18 0 0 1 36 10h56a18 18 0 0 1 18 18v32z" className="fill-[color-mix(in_oklab,var(--primary-edge)_50%,black)]" />
      </g>
      <Treasure />
      <path d="M10 54h108v26a18 18 0 0 1-18 18H28a18 18 0 0 1-18-18z" className="fill-primary-edge" />
      <path d="M10 54h108v18a18 18 0 0 1-18 18H28a18 18 0 0 1-18-18z" className="fill-primary" />
      <path d="M10 70a20 20 0 0 1 20 20h-2a18 18 0 0 1-18-18zM118 70a20 20 0 0 0-20 20h2a18 18 0 0 0 18-18z" className="fill-pop" />
      {/* The lid folds back, until only its front rim is left. */}
      <g className={cn(MOVE, "origin-top group-data-open/reward-chest:-translate-y-[10px] group-data-open/reward-chest:scale-y-25")}>
        <path d="M8 56V38A28 28 0 0 1 36 10h56a28 28 0 0 1 28 28v18z" className="fill-primary" />
        <path d="M37 16h54a22 22 0 0 1 17 8 5 5 0 0 1-5 3H25a5 5 0 0 1-5-3 22 22 0 0 1 17-8z" className="fill-white opacity-40" />
      </g>
      <rect x="4" y="52" width="120" height="14" rx="7" className="fill-pop-edge" />
      <rect x="4" y="49" width="120" height="13" rx="6.5" className="fill-pop" />
      <g className={cn(MOVE, "origin-center group-data-open/reward-chest:translate-y-[5px]")}>
        <rect x="49" y="45" width="30" height="33" rx="11" className="fill-pop-edge" />
        <rect x="49" y="41" width="30" height="33" rx="11" className="fill-white" />
        <path d="M64 49.5a5 5 0 0 1 2.5 9.3V64a2.5 2.5 0 0 1-5 0v-5.2a5 5 0 0 1 2.5-9.3z" className="fill-pop-edge" />
      </g>
    </>
  )
}

function Gift() {
  return (
    <>
      <Treasure />
      <path d="M14 54h100v30a14 14 0 0 1-14 14H28a14 14 0 0 1-14-14z" className="fill-primary-edge" />
      <path d="M14 54h100v22a14 14 0 0 1-14 14H28a14 14 0 0 1-14-14z" className="fill-primary" />
      <path d="M54 54h20v36H54z" className="fill-pop" />
      <path d="M54 90h20v8H54z" className="fill-pop-edge" />
      {/* The lid flies off. */}
      <g className="origin-center transition-[translate,rotate,opacity] duration-500 ease-out [transform-box:fill-box] group-data-open/reward-chest:-translate-x-[34px] group-data-open/reward-chest:-translate-y-[70px] group-data-open/reward-chest:-rotate-50 group-data-open/reward-chest:opacity-0 motion-reduce:transition-none">
        <path d="M64 32C50 4 24 6 27 21c2 11 22 13 37 11zM64 32C78 4 104 6 101 21c-2 11-22 13-37 11z" className="fill-none stroke-pop stroke-[9] [stroke-linejoin:round]" />
        <rect x="6" y="36" width="116" height="26" rx="9" className="fill-primary-edge" />
        <rect x="6" y="32" width="116" height="24" rx="9" className="fill-primary" />
        <rect x="14" y="36" width="100" height="5" rx="2.5" className="fill-white opacity-40" />
        <path d="M54 32h20v24H54z" className="fill-pop" />
        <path d="M54 56h20v6H54z" className="fill-pop-edge" />
        <rect x="53" y="22" width="22" height="17" rx="8" className="fill-pop-edge" />
        <rect x="53" y="20" width="22" height="16" rx="8" className="fill-pop" />
      </g>
    </>
  )
}

/** A picture of what is inside: an icon on a coin. Change its colour with a class. */
function RewardChestIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="reward-chest-icon"
      aria-hidden
      className={cn(
        "squish-edge mx-auto mb-2.5 grid size-14 place-items-center rounded-full bg-pop text-pop-foreground [--edge:var(--pop-edge)] [&_.lucide]:stroke-[2.75] [&_svg:not([class*='size-'])]:size-8",
        className
      )}
      {...props}
    />
  )
}

export { RewardChest, RewardChestIcon }
