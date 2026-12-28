import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// Flat, since you read it rather than press it. An icon placed directly inside
// becomes a coloured chip.
const alertVariants = cva(
  "group/alert grid w-full grid-cols-1 items-center gap-x-4 gap-y-0.5 rounded-(--radius) border-2 bg-card p-4 text-start text-card-foreground has-[>svg]:grid-cols-[auto_1fr] sm:has-data-[slot=alert-action]:grid-cols-[1fr_auto] sm:has-[>svg]:has-data-[slot=alert-action]:grid-cols-[auto_1fr_auto] [&>svg]:row-span-2 [&>svg]:size-10 [&>svg]:self-start [&>svg]:rounded-full [&>svg]:stroke-[2.75] [&>svg]:p-2",
  {
    variants: {
      variant: {
        default: "border-border [&>svg]:bg-pop [&>svg]:text-pop-foreground",
        success:
          "border-success [&>svg]:bg-success [&>svg]:text-success-foreground",
        warning:
          "border-warning [&>svg]:bg-warning [&>svg]:text-warning-foreground",
        destructive:
          "border-destructive [&>svg]:bg-destructive [&>svg]:text-destructive-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function Alert({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "leading-snug font-bold only-of-type:row-span-2 group-has-[>svg]/alert:col-start-2",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-sm text-pretty text-muted-foreground group-has-[>svg]/alert:col-start-2 [&_a]:font-bold [&_a]:text-primary-text [&_a]:underline [&_a]:underline-offset-4 [&_p:not(:last-child)]:mb-2",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn(
        "flex items-center gap-2 group-has-[>svg]/alert:col-start-2 max-sm:mt-3 max-sm:mb-(--depth-sm) sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:group-has-[>svg]/alert:col-start-3",
        className
      )}
      {...props}
    />
  )
}

export { Alert, AlertAction, AlertDescription, AlertTitle }
