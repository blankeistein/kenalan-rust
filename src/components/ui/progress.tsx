"use client"

import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cn } from "cn"

function Progress({
  className,
  children,
  value,
  ...props
}: ProgressPrimitive.Root.Props) {
  return (
    <ProgressPrimitive.Root
      value={value}
      data-slot="progress"
      className={cn("flex flex-wrap items-baseline gap-x-3 gap-y-2", className)}
      {...props}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  )
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      data-slot="progress-track"
      className={cn(
        "relative h-5 w-full overflow-hidden rtl:data-indeterminate:-scale-x-100 rounded-full bg-secondary shadow-[inset_0_3px_0_var(--secondary-edge)]",
        className
      )}
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props) {
  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className={cn(
        // Base UI sets an inline height, so h-full needs to be important.
        "relative h-full! rounded-full bg-primary shadow-[inset_0_-5px_0_var(--primary-edge)] transition-[width] duration-700 ease-(--ease-squish) motion-reduce:transition-none",
        // Highlight along the top.
        "before:absolute before:inset-x-2 before:top-1 before:h-1 before:rounded-full before:bg-white/40",
        // Small values stay a round blob, and zero stays empty.
        "min-w-5 in-[[aria-valuenow='0']]:min-w-0 in-[[aria-valuenow='0']]:before:hidden",
        "data-indeterminate:w-1/3 data-indeterminate:animate-[squish-slide_1.4s_ease-in-out_infinite] motion-reduce:data-indeterminate:animate-pulse",
        className
      )}
      {...props}
    />
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      data-slot="progress-label"
      className={cn("text-sm font-bold", className)}
      {...props}
    />
  )
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      data-slot="progress-value"
      className={cn(
        "ms-auto text-sm text-muted-foreground tabular-nums",
        className
      )}
      {...props}
    />
  )
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
