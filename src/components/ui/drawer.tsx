"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { cn } from "cn"

const SnapContext = React.createContext(false)

/** Slides away in `swipeDirection`: `down`, `up`, `left` or `right`. */
function Drawer({ snapPoints, ...props }: DrawerPrimitive.Root.Props) {
  return (
    <SnapContext.Provider value={Boolean(snapPoints?.length)}>
      <DrawerPrimitive.Root
        data-slot="drawer"
        snapPoints={snapPoints}
        {...props}
      />
    </SnapContext.Provider>
  )
}

function DrawerTrigger({ ...props }: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerClose({ ...props }: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props) {
  const snaps = React.useContext(SnapContext)

  return (
    <DrawerPrimitive.Backdrop
      data-slot="drawer-overlay"
      data-snaps={snaps || undefined}
      className={cn(
        // Fades along with your finger. With snap points it is never quite clear.
        "fixed inset-0 isolate z-50 bg-black/50 opacity-[max(var(--dim,0),calc(1-var(--drawer-swipe-progress,0)))] transition-opacity duration-200 select-none data-ending-style:opacity-0 data-snaps:[--dim:0.6] data-starting-style:opacity-0 data-swiping:duration-0",
        className
      )}
      {...props}
    />
  )
}

/** A bar that shows you can drag. Dragging works anywhere on the drawer. */
function DrawerSwipeHandle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-swipe-handle"
      aria-hidden="true"
      className={cn(
        "flex shrink-0 cursor-grab items-center justify-center p-3 pb-0 active:cursor-grabbing",
        "group-data-[swipe-direction=up]/drawer:order-last group-data-[swipe-direction=up]/drawer:p-3 group-data-[swipe-direction=up]/drawer:pt-0",
        "group-data-[swipe-direction=left]/drawer:order-last group-data-[swipe-direction=left]/drawer:p-3 group-data-[swipe-direction=left]/drawer:pl-0",
        "group-data-[swipe-direction=right]/drawer:p-3 group-data-[swipe-direction=right]/drawer:pr-0",
        "before:h-1.5 before:w-12 before:rounded-full before:bg-border group-data-[swipe-direction=left]/drawer:before:h-12 group-data-[swipe-direction=left]/drawer:before:w-1.5 group-data-[swipe-direction=right]/drawer:before:h-12 group-data-[swipe-direction=right]/drawer:before:w-1.5",
        className
      )}
      {...props}
    />
  )
}

function DrawerContent({
  className,
  children,
  showSwipeHandle = true,
  ...props
}: DrawerPrimitive.Popup.Props & {
  showSwipeHandle?: boolean
}) {
  const snaps = React.useContext(SnapContext)

  return (
    <DrawerPrimitive.Portal>
      <DrawerOverlay />
      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        className="fixed inset-0 z-50"
      >
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          data-snaps={snaps || undefined}
          className={cn(
            // Floats just off the sides of the screen, like Sheet.
            "group/drawer squish-edge fixed z-50 flex rounded-[calc(var(--radius)*1.5)] border-2 border-border bg-card text-card-foreground outline-none [--edge:var(--card-edge)] [--gap:0.75rem]",
            "focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-[calc(var(--depth)+2px)] focus-visible:outline-ring",
            // Follows your finger, and springs back when you let go too early.
            "transform-[translate3d(var(--x,0px),var(--y,0px),0)_scale(calc(1-var(--nested-drawers,0)*0.05))] transition-[transform,height,filter] duration-[420ms] ease-[cubic-bezier(0.34,1.2,0.64,1)] [interpolate-size:allow-keywords] data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*280ms)] data-ending-style:ease-out data-swiping:duration-0 data-swiping:select-none data-ending-style:data-swiping:duration-[calc(var(--drawer-swipe-strength,1)*280ms)] motion-reduce:transition-none",
            // Up and down.
            "data-[swipe-direction=down]:inset-x-(--gap) data-[swipe-direction=down]:bottom-[calc(var(--gap)+var(--depth))] data-[swipe-direction=down]:origin-bottom data-[swipe-direction=down]:[--y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)-var(--nested-drawers,0)*(var(--drawer-frontmost-height,0px)*0.05+0.75rem))]",
            "data-[swipe-direction=up]:inset-x-(--gap) data-[swipe-direction=up]:top-(--gap) data-[swipe-direction=up]:origin-top data-[swipe-direction=up]:[--y:calc(var(--drawer-swipe-movement-y,0px)+var(--nested-drawers,0)*(var(--drawer-frontmost-height,0px)*0.05+0.75rem))]",
            "data-[swipe-direction=down]:mx-auto data-[swipe-direction=down]:max-h-[calc(100dvh-5rem)] data-[swipe-direction=down]:max-w-lg data-[swipe-direction=down]:flex-col data-[swipe-direction=up]:mx-auto data-[swipe-direction=up]:max-h-[calc(100dvh-5rem)] data-[swipe-direction=up]:max-w-lg data-[swipe-direction=up]:flex-col",
            // Left and right.
            "data-[swipe-direction=left]:top-(--gap) data-[swipe-direction=left]:bottom-[calc(var(--gap)+var(--depth))] data-[swipe-direction=left]:left-(--gap) data-[swipe-direction=left]:w-[calc(100%-3.5rem)] data-[swipe-direction=left]:max-w-sm data-[swipe-direction=left]:origin-left data-[swipe-direction=left]:[--x:calc(var(--drawer-swipe-movement-x,0px)+var(--nested-drawers,0)*2rem)]",
            "data-[swipe-direction=right]:top-(--gap) data-[swipe-direction=right]:right-(--gap) data-[swipe-direction=right]:bottom-[calc(var(--gap)+var(--depth))] data-[swipe-direction=right]:w-[calc(100%-3.5rem)] data-[swipe-direction=right]:max-w-sm data-[swipe-direction=right]:origin-right data-[swipe-direction=right]:[--x:calc(var(--drawer-swipe-movement-x,0px)-var(--nested-drawers,0)*2rem)]",
            // Closed: just out of sight.
            "data-ending-style:data-[swipe-direction=down]:[--y:calc(100%+2rem)] data-starting-style:data-[swipe-direction=down]:[--y:calc(100%+2rem)]",
            "data-ending-style:data-[swipe-direction=up]:[--y:calc(-100%-2rem)] data-starting-style:data-[swipe-direction=up]:[--y:calc(-100%-2rem)]",
            "data-ending-style:data-[swipe-direction=left]:[--x:calc(-100%-2rem)] data-starting-style:data-[swipe-direction=left]:[--x:calc(-100%-2rem)]",
            "data-ending-style:data-[swipe-direction=right]:[--x:calc(100%+2rem)] data-starting-style:data-[swipe-direction=right]:[--x:calc(100%+2rem)]",
            // Behind another drawer it takes the height of the one in front.
            "data-nested-drawer-open:brightness-90 data-nested-drawer-open:data-[swipe-direction=down]:h-(--drawer-frontmost-height) data-nested-drawer-open:data-[swipe-direction=up]:h-(--drawer-frontmost-height)",
            // With snap points it is always full height. The padding keeps what is
            // inside above the bottom of the screen.
            "data-snaps:h-[calc(100dvh-5rem)] data-snaps:pb-[max(0px,calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)))]",
            className
          )}
          {...props}
        >
          {showSwipeHandle && <DrawerSwipeHandle />}
          <DrawerPrimitive.Content
            data-slot="drawer-body"
            className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain rounded-[inherit] p-6 transition-opacity duration-200 group-data-nested-drawer-open/drawer:opacity-0 group-data-nested-drawer-swiping/drawer:opacity-100"
          >
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

/** Stays at the bottom, however little there is above it. */
function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-4 pb-(--depth)", className)}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("text-2xl leading-tight font-extrabold", className)}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: DrawerPrimitive.Description.Props) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerSwipeHandle,
  DrawerTitle,
  DrawerTrigger,
}
