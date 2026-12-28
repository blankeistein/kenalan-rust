"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const ringVariants = cva(
  "group/progress-ring relative inline-grid size-32 shrink-0 place-items-center text-center",
  {
    variants: {
      variant: {
        default: "[--ring-color:var(--primary)] [--ring-edge:var(--primary-edge)]",
        pop: "[--ring-color:var(--pop)] [--ring-edge:var(--pop-edge)]",
        success: "[--ring-color:var(--success)] [--ring-edge:var(--success-edge)]",
        warning: "[--ring-color:var(--warning)] [--ring-edge:var(--warning-edge)]",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

/**
 * A round Progress. The children go in the middle, also a smaller ring. Set the
 * size with a class such as `size-20`, and `value={null}` while you do not know.
 */
function ProgressRing({
  className,
  children,
  value,
  min = 0,
  max = 100,
  thickness = 13,
  variant = "default",
  ...props
}: ProgressPrimitive.Root.Props &
  VariantProps<typeof ringVariants> & {
    /** How thick the ring is, as a percentage of its size. */
    thickness?: number
  }) {
  const radius = 50 - thickness / 2
  const part =
    value === null ? 0.28 : Math.min(Math.max((value - min) / (max - min || 1), 0), 1)

  // The round ends stick out, so the line is a bit shorter: 95% is not yet full.
  const cap = (thickness / (2 * Math.PI * radius)) * 100
  const length = part >= 1 ? 100 : Math.max(part * 100 - cap, 0.01)
  const line = {
    cx: 50,
    cy: 50,
    r: radius,
    pathLength: 100,
    strokeDashoffset: part >= 1 ? 0 : -cap / 2,
    style: { strokeDasharray: `${length} 200` },
    className:
      "transition-[stroke-dasharray] duration-700 ease-(--ease-squish) motion-reduce:transition-none",
  }

  return (
    <ProgressPrimitive.Root
      data-slot="progress-ring"
      value={value}
      min={min}
      max={max}
      className={cn(ringVariants({ variant }), className)}
      {...props}
    >
      <svg
        data-slot="progress-ring-track"
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden
        className="absolute inset-0 size-full overflow-visible rtl:-scale-x-100"
      >
        <circle cx={50} cy={50} r={radius} strokeWidth={thickness} className="stroke-secondary" />
        {/* The shade along the top makes the track look sunken. */}
        <circle
          cx={50}
          cy={50}
          r={50 - thickness * 0.09}
          strokeWidth={thickness * 0.18}
          className="stroke-secondary-edge"
        />
        <g
          strokeLinecap="round"
          className={cn(
            "origin-center -rotate-90",
            part === 0 && "opacity-0",
            "group-data-indeterminate/progress-ring:animate-spin motion-reduce:group-data-indeterminate/progress-ring:animate-pulse"
          )}
        >
          <circle {...line} strokeWidth={thickness} stroke="var(--ring-edge)" />
          <circle
            {...line}
            r={radius + thickness * 0.13}
            strokeWidth={thickness * 0.74}
            stroke="var(--ring-color)"
          />
          <circle
            {...line}
            r={radius + thickness * 0.27}
            strokeWidth={thickness * 0.15}
            stroke="white"
            strokeOpacity={0.45}
          />
        </g>
      </svg>
      {children}
    </ProgressPrimitive.Root>
  )
}

/** What is in the middle: an icon, a number, or both. */
function ProgressRingContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="progress-ring-content"
      className={cn(
        "relative flex flex-col items-center text-2xl leading-none font-black tabular-nums [&_.lucide]:stroke-[2.75] [&_svg:not([class*='size-'])]:size-9",
        className
      )}
      {...props}
    />
  )
}

export { ProgressRing, ProgressRingContent }
