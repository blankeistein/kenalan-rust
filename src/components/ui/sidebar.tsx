"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { PanelLeftIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { startPress } from "@/components/ui/pressable"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useIsPhone } from "@/components/ui/use-phone"

/** Read it on the server to start the next visit the way this one ended. */
const COOKIE = "sidebar_state"
const COOKIE_AGE = 60 * 60 * 24 * 7
/** Together with Ctrl or ⌘. */
const SHORTCUT = "b"

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean | ((open: boolean) => boolean)) => void
  openMobile: boolean
  setOpenMobile: React.Dispatch<React.SetStateAction<boolean>>
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider.")
  return context
}

/** Goes around the sidebar and the page next to it. */
function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  className,
  style,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const isMobile = useIsPhone()
  const [openMobile, setOpenMobile] = React.useState(false)
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen)
  const open = openProp ?? ownOpen

  const setOpen = React.useCallback<SidebarContextProps["setOpen"]>(
    (value) => {
      const next = typeof value === "function" ? value(open) : value
      setOwnOpen(next)
      onOpenChange?.(next)
      document.cookie = `${COOKIE}=${next}; path=/; max-age=${COOKIE_AGE}`
    },
    [open, onOpenChange]
  )

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) setOpenMobile((open) => !open)
    else setOpen((open) => !open)
  }, [isMobile, setOpen])

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        toggleSidebar()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [toggleSidebar])

  const context = React.useMemo<SidebarContextProps>(
    () => ({
      state: open ? "expanded" : "collapsed",
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggleSidebar,
    }),
    [open, setOpen, openMobile, isMobile, toggleSidebar]
  )

  return (
    <SidebarContext.Provider value={context}>
      <TooltipProvider>
        <div
          data-slot="sidebar-wrapper"
          style={
            {
              "--sidebar-width": "17rem",
              "--sidebar-width-icon": "4.5rem",
              ...style,
            } as React.CSSProperties
          }
          className={cn(
            // Clips a sidebar that has moved off the side of the screen.
            "group/sidebar-wrapper flex min-h-svh w-full overflow-x-clip",
            className
          )}
          {...props}
        />
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

/** Things you press that take you somewhere, as opposed to opening a menu. */
const DESTINATION =
  "[data-sidebar=menu-button]:not([aria-expanded]), [data-sidebar=menu-sub-button]:not([aria-expanded])"

/** On phones it becomes a drawer you can swipe away. */
function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  label = "Sidebar",
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right"
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
  /** Names the drawer on phones, for screen readers. */
  label?: string
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()
  const closes = collapsible !== "none"
  const collapsed = closes && state === "collapsed"

  if (closes && isMobile) {
    return (
      <Drawer open={openMobile} onOpenChange={setOpenMobile} swipeDirection={side}>
        <DrawerContent
          data-sidebar="sidebar"
          data-mobile="true"
          showSwipeHandle={false}
          className={cn("max-w-76! **:data-[slot=drawer-body]:p-0", className)}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest(DESTINATION)) setOpenMobile(false)
          }}
        >
          <DrawerTitle className="sr-only">{label}</DrawerTitle>
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <div
      data-slot="sidebar"
      data-state={collapsed ? "collapsed" : "expanded"}
      data-collapsible={collapsed ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      // Off the screen it should not be reachable with Tab either.
      inert={collapsed && collapsible === "offcanvas"}
      className={cn(
        "group peer sticky top-0 z-10 h-svh w-(--sidebar-width) shrink-0 transition-[width,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        closes && "max-md:hidden",
        "data-[collapsible=offcanvas]:data-[side=left]:-ml-(--sidebar-width) data-[collapsible=offcanvas]:data-[side=right]:-mr-(--sidebar-width)",
        // Room for the icons, plus the border and the gap around it.
        "data-[collapsible=icon]:w-(--sidebar-width-icon) data-[collapsible=icon]:data-[variant=floating]:w-[calc(var(--sidebar-width-icon)+0.75rem+4px)] data-[collapsible=icon]:data-[variant=sidebar]:w-[calc(var(--sidebar-width-icon)+2px)]",
        "data-[variant=floating]:py-3 data-[variant=floating]:pb-[calc(0.75rem+var(--depth))] data-[variant=floating]:data-[side=left]:pl-3 data-[variant=floating]:data-[side=right]:pr-3",
        className
      )}
      {...props}
    >
      <div
        data-slot="sidebar-inner"
        data-sidebar="sidebar"
        className={cn(
          "flex size-full flex-col",
          "group-data-[variant=sidebar]:border-border group-data-[variant=sidebar]:bg-card group-data-[variant=sidebar]:text-card-foreground group-data-[variant=sidebar]:group-data-[side=left]:border-r-2 group-data-[variant=sidebar]:group-data-[side=right]:border-l-2",
          // A raised card of its own.
          "group-data-[variant=floating]:squish-edge group-data-[variant=floating]:rounded-[calc(var(--radius)*1.35)] group-data-[variant=floating]:border-2 group-data-[variant=floating]:border-border group-data-[variant=floating]:bg-card group-data-[variant=floating]:text-card-foreground group-data-[variant=floating]:[--edge:var(--card-edge)]"
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** Opens and closes the sidebar. So does Ctrl B, or ⌘ B on a Mac. */
function SidebarTrigger({
  className,
  onClick,
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleSidebar, isMobile, open, openMobile } = useSidebar()

  return (
    <Button
      data-slot="sidebar-trigger"
      data-sidebar="trigger"
      variant="outline"
      size="icon-sm"
      aria-label="Sidebar"
      aria-expanded={isMobile ? openMobile : open}
      className={cn("h-10 w-[calc(2.5rem+var(--depth))]", className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      {children ?? <PanelLeftIcon />}
    </Button>
  )
}

/** A strip along the edge of the sidebar that opens and closes it. */
function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      type="button"
      data-slot="sidebar-rail"
      data-sidebar="rail"
      aria-label="Sidebar"
      // The trigger does the same, so Tab can skip this one.
      tabIndex={-1}
      onClick={toggleSidebar}
      className={cn(
        "absolute inset-y-0 z-20 w-4 cursor-ew-resize group-data-[side=left]:-right-2 group-data-[side=right]:-left-2 max-md:hidden",
        "after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 after:rounded-full after:transition-colors hover:after:bg-ring",
        className
      )}
      {...props}
    />
  )
}

/** The page. With an `inset` sidebar it is a raised card. */
function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex min-w-0 flex-1 flex-col",
        "md:group-has-data-[variant=inset]/sidebar-wrapper:squish-edge md:group-has-data-[variant=inset]/sidebar-wrapper:my-3 md:group-has-data-[variant=inset]/sidebar-wrapper:mr-3 md:group-has-data-[variant=inset]/sidebar-wrapper:mb-[calc(0.75rem+var(--depth))] md:group-has-data-[variant=inset]/sidebar-wrapper:rounded-[calc(var(--radius)*1.35)] md:group-has-data-[variant=inset]/sidebar-wrapper:border-2 md:group-has-data-[variant=inset]/sidebar-wrapper:border-border md:group-has-data-[variant=inset]/sidebar-wrapper:bg-card md:group-has-data-[variant=inset]/sidebar-wrapper:[--edge:var(--card-edge)]",
        // Without the sidebar there is a gap on both sides.
        "md:peer-data-[collapsible=offcanvas]:peer-data-[variant=inset]:ml-3",
        className
      )}
      {...props}
    />
  )
}

function SidebarInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("group-data-[collapsible=icon]:hidden", className)}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex flex-col gap-2 p-3", className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("mt-auto flex flex-col gap-2 p-3", className)}
      {...props}
    />
  )
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("mx-3 data-[orientation=horizontal]:w-auto", className)}
      {...props}
    />
  )
}

/** The part that scrolls. */
function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain group-data-[collapsible=icon]:[scrollbar-width:none]",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col p-3", className)}
      {...props}
    />
  )
}

function SidebarGroupLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          // Slides up out of the way when only the icons are left.
          "flex h-9 shrink-0 items-center px-3 text-sm font-bold whitespace-nowrap text-muted-foreground transition-[margin,opacity] duration-200 group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:-mt-9 group-data-[collapsible=icon]:opacity-0 motion-reduce:transition-none",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "sidebar-group-label", sidebar: "group-label" },
  })
}

const smallAction =
  "absolute grid size-9 cursor-pointer place-items-center rounded-[calc(var(--radius)*0.6)] text-muted-foreground outline-none transition-[scale,background-color,color,opacity] duration-200 ease-(--ease-release) group-data-[collapsible=icon]:hidden hover:bg-accent hover:text-foreground focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-ring active:scale-90 aria-expanded:bg-accent aria-expanded:text-foreground [&_.lucide]:stroke-[2.75] [&_svg]:size-5 [&_svg]:shrink-0"

function SidebarGroupAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      { className: cn(smallAction, "top-3 end-4.5", className) },
      props
    ),
    render,
    state: { slot: "sidebar-group-action", sidebar: "group-action" },
  })
}

function SidebarGroupContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full", className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-1", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  )
}

const flatRow =
  "cursor-pointer touch-manipulation transition-[scale,padding] duration-[260ms] ease-(--ease-release) hover:bg-accent data-[press=down]:scale-[0.96] data-[press=down]:transition-none data-active:bg-secondary data-active:text-secondary-foreground motion-reduce:transition-none"

const sidebarMenuButtonVariants = cva(
  "peer/menu-button group/menu-button flex w-full items-center gap-3 overflow-hidden rounded-[calc(var(--radius)*0.8)] border-2 px-2.5 text-start font-bold whitespace-nowrap outline-none select-none focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-solid focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pe-12 group-has-data-[sidebar=menu-badge]/menu-item:pe-12 [&_.lucide]:stroke-[2.75] [&_svg]:shrink-0 [&>span]:min-w-0 [&>span]:truncate",
  {
    variants: {
      variant: {
        default: cn(flatRow, "border-transparent data-active:border-secondary-edge"),
        outline:
          "squish cursor-pointer border-border bg-card text-card-foreground [--edge:var(--border)] [--squish-x:1] hover:bg-accent data-active:bg-secondary data-active:text-secondary-foreground data-active:[--edge:var(--secondary-edge)]",
      },
      size: {
        default: "h-12 text-base [&_svg:not([class*='size-'])]:size-6",
        sm: "h-10 text-sm [&_svg:not([class*='size-'])]:size-5",
        // Fits a picture or logo of 40 pixels, also when only the icons are left.
        lg: "h-14 text-base group-data-[collapsible=icon]:h-12 group-data-[collapsible=icon]:px-0.5 [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

/** Give it a `tooltip` when the sidebar can shrink to icons. */
function SidebarMenuButton({
  render,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}: useRender.ComponentProps<"button"> &
  VariantProps<typeof sidebarMenuButtonVariants> & {
    isActive?: boolean
    tooltip?: string | React.ComponentProps<typeof TooltipContent>
  }) {
  const { isMobile, state } = useSidebar()
  const button = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(sidebarMenuButtonVariants({ variant, size }), className),
        "aria-current": isActive ? "page" : undefined,
        onPointerDown: startPress,
        ...{ "data-press": "" },
      },
      props
    ),
    render: tooltip ? <TooltipTrigger render={render} /> : render,
    state: {
      slot: "sidebar-menu-button",
      sidebar: "menu-button",
      size,
      active: isActive,
    },
  })

  if (!tooltip) return button

  return (
    <Tooltip disabled={state !== "collapsed" || isMobile}>
      {button}
      <TooltipContent
        side="right"
        {...(typeof tooltip === "string" ? { children: tooltip } : tooltip)}
      />
    </Tooltip>
  )
}

/** A small button at the end of a row. */
function SidebarMenuAction({
  className,
  render,
  showOnHover = false,
  ...props
}: useRender.ComponentProps<"button"> & {
  showOnHover?: boolean
}) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          smallAction,
          "top-1.5 end-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-0.5",
          // A finger cannot hover, so there it always shows.
          showOnHover &&
            "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 aria-expanded:opacity-100 pointer-fine:opacity-0",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "sidebar-menu-action", sidebar: "menu-action" },
  })
}

/** Shrinks to a dot when only the icons are left. */
function SidebarMenuBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute top-3 end-3 grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 text-sm font-bold text-primary-foreground tabular-nums select-none peer-data-[size=lg]/menu-button:top-4 peer-data-[size=sm]/menu-button:top-2",
        "group-data-[collapsible=icon]:top-1.5 group-data-[collapsible=icon]:end-1.5 group-data-[collapsible=icon]:size-3 group-data-[collapsible=icon]:min-w-0 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:text-[0px]",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-12 items-center gap-3 px-3", className)}
      {...props}
    >
      {showIcon && <Skeleton className="size-6 shrink-0" />}
      <Skeleton className="h-4 w-3/4 group-odd/menu-item:w-1/2 group-data-[collapsible=icon]:hidden" />
    </div>
  )
}

/** Hangs from the icon of the row above. */
function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "my-1 ms-[1.4375rem] flex min-w-0 flex-col gap-1 border-s-2 border-border ps-3 group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSubItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  )
}

function SidebarMenuSubButton({
  render,
  size = "default",
  isActive = false,
  className,
  ...props
}: useRender.ComponentProps<"a"> & {
  size?: "default" | "sm"
  isActive?: boolean
}) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn(
          flatRow,
          "flex h-10 w-full min-w-0 items-center gap-2.5 overflow-hidden rounded-[calc(var(--radius)*0.65)] px-3 text-start font-medium whitespace-nowrap outline-none select-none focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-solid focus-visible:outline-ring aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:font-bold data-[size=sm]:h-9 data-[size=sm]:text-sm [&_.lucide]:stroke-[2.75] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 [&>span]:min-w-0 [&>span]:truncate",
          className
        ),
        "aria-current": isActive ? "page" : undefined,
        onPointerDown: startPress,
        ...{ "data-press": "" },
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-menu-sub-button",
      sidebar: "menu-sub-button",
      size,
      active: isActive,
    },
  })
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
