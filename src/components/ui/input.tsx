import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        // Sunk in, not raised: you type into it, you do not press it.
        "h-12 w-full min-w-0 rounded-(--radius) border-2 border-input bg-card px-4 text-base font-medium text-card-foreground shadow-[inset_0_3px_0_var(--muted)] transition-[border-color] outline-none placeholder:text-muted-foreground",
        "focus-visible:border-primary focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-ring/40",
        "aria-invalid:border-destructive aria-invalid:focus-visible:outline-destructive/40 data-invalid:border-destructive data-invalid:focus-visible:outline-destructive/40",
        "file:me-3 file:h-full file:border-0 file:bg-transparent file:font-bold file:text-foreground",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
