import * as React from "react"
import { cn } from "cn"

/** Three dots that hop in turn. Takes the colour and size of an icon. */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("size-6 shrink-0", className)}
      {...props}
    >
      {[4, 12, 20].map((x, index) => (
        <circle
          key={x}
          cx={x}
          cy="15"
          r="3.25"
          style={{ animationDelay: `${index * 140}ms` }}
          className="animate-[squish-hop_1.1s_ease-in-out_infinite] [transform-box:fill-box] motion-reduce:animate-pulse"
        />
      ))}
    </svg>
  )
}

export { Spinner }
