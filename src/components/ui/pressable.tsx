"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"

/** A quick tap still shows the full press for this long. */
const MIN_PRESS_MS = 90

const timers = new WeakMap<HTMLElement, number>()

/**
 * Marks an element as pressed the moment a pointer lands on it. Touch browsers
 * apply `:active` late, or skip it on quick taps, which feels like lag.
 *
 * Give the element `data-press=""` and pass this to `onPointerDown`. It writes
 * to the DOM directly, so pressing never causes a React render.
 */
function startPress(event: React.PointerEvent<HTMLElement>) {
  if (event.button !== 0) return
  const element = event.currentTarget
  const startedAt = performance.now()

  window.clearTimeout(timers.get(element))
  element.dataset.press = "down"

  function release() {
    window.removeEventListener("pointerup", release)
    window.removeEventListener("pointercancel", release)
    const up = () => {
      element.dataset.press = ""
    }
    const left = MIN_PRESS_MS - (performance.now() - startedAt)
    window.clearTimeout(timers.get(element))
    if (left > 0) timers.set(element, window.setTimeout(up, left))
    else up()
  }

  window.addEventListener("pointerup", release)
  window.addEventListener("pointercancel", release)
}

/** Base UI button with an instant press. Style it with the `squish` utility. */
function Pressable({ onPointerDown, ...props }: ButtonPrimitive.Props) {
  return (
    <ButtonPrimitive
      data-press=""
      onPointerDown={(event) => {
        startPress(event)
        onPointerDown?.(event)
      }}
      {...props}
    />
  )
}

export { Pressable, startPress }
