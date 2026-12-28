import * as React from "react"
import { cn } from "cn"
import { ChevronDownIcon } from "lucide-react"

/** Looks like Select, but opens the list of the browser or phone. */
function NativeSelect({
  className,
  size = "default",
  ...props
}: Omit<React.ComponentProps<"select">, "size"> & { size?: "sm" | "default" }) {
  return (
    <div
      data-slot="native-select-wrapper"
      data-size={size}
      className={cn(
        "group/native-select squish w-fit max-w-full rounded-(--radius) border-2 border-input bg-card font-bold text-card-foreground [--edge:var(--input)] [--squish-x:1.01] hover:bg-accent",
        "data-[size=default]:h-12 data-[size=default]:text-base data-[size=sm]:h-9 data-[size=sm]:text-sm",
        "has-focus-visible:outline-3 has-focus-visible:outline-offset-[calc(var(--depth)+2px)] has-focus-visible:outline-ring has-focus-visible:outline-solid",
        // The key stays pushed in for as long as its list is open.
        "has-[select:open]:squish-latched has-[select:open]:border-primary has-[select:open]:[--edge:var(--primary-edge)]",
        "has-[option[value='']:checked]:text-muted-foreground",
        "has-aria-invalid:border-destructive has-aria-invalid:[--edge:var(--destructive)]",
        "has-[select:disabled]:pointer-events-none has-[select:disabled]:opacity-50",
        className
      )}
    >
      <select
        data-slot="native-select"
        className="size-full cursor-pointer appearance-none truncate rounded-[inherit] bg-transparent pe-12 ps-4 outline-hidden group-data-[size=sm]/native-select:pe-9 group-data-[size=sm]/native-select:ps-3"
        {...props}
      />
      <ChevronDownIcon
        aria-hidden
        data-slot="native-select-icon"
        className="pointer-events-none absolute inset-y-0 end-4 my-auto size-5 stroke-[2.75] text-muted-foreground transition-[rotate] duration-300 ease-(--ease-squish) group-has-[select:open]/native-select:rotate-180 group-data-[size=sm]/native-select:end-3 motion-reduce:transition-none"
      />
    </div>
  )
}

function NativeSelectOption({
  className,
  ...props
}: React.ComponentProps<"option">) {
  return (
    <option
      data-slot="native-select-option"
      className={cn("bg-popover text-popover-foreground", className)}
      {...props}
    />
  )
}

function NativeSelectOptGroup({
  className,
  ...props
}: React.ComponentProps<"optgroup">) {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cn("bg-popover text-popover-foreground", className)}
      {...props}
    />
  )
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }
