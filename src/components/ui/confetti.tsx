type Piece = {
  x: number
  y: number
  speedX: number
  speedY: number
  size: number
  turn: number
  spin: number
  round: boolean
  colour: string
  /** Seconds since it appeared. Only for a piece that stays where it is. */
  age?: number
}

const COLOURS = ["--primary", "--pop", "--success", "--destructive", "--chart-3"]
const GRAVITY = 1500
/** How long pieces that do not move are there, in seconds. */
const STILL = 2.2

let canvas: HTMLCanvasElement | null = null
let pieces: Piece[] = []

/**
 * Throws confetti in the colours of the theme, up from an element or a point on
 * the screen. It never blocks the page. For people who asked for less motion it
 * does not fly: it fades in around the same place, and out again.
 */
function confetti(from?: Element | { x: number; y: number } | null, { count = 80 } = {}) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  let origin = { x: window.innerWidth / 2, y: window.innerHeight * 0.6 }
  if (from instanceof Element) {
    const box = from.getBoundingClientRect()
    origin = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  } else if (from) origin = from

  const style = getComputedStyle(from instanceof Element ? from : document.documentElement)
  const colours = COLOURS.map((name) => style.getPropertyValue(name).trim()).filter(Boolean)
  // Reaches higher on a big screen, and stays inside a small one.
  const power = Math.min(1100, 620 + window.innerWidth * 0.3)

  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.7
    const speed = power * (0.35 + Math.random() * 0.75)
    // Without motion, each piece starts about where it would have flown to.
    const reach = still ? speed * 0.32 : 0
    pieces.push({
      x: origin.x + Math.cos(angle) * reach,
      y: origin.y + Math.sin(angle) * reach,
      age: still ? 0 : undefined,
      speedX: Math.cos(angle) * speed,
      speedY: Math.sin(angle) * speed,
      size: 7 + Math.random() * 7,
      turn: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 16,
      round: i % 4 === 0,
      colour: colours[i % colours.length] ?? "#ffb01f",
    })
  }
  if (!canvas) start()
}

function start() {
  const layer = (canvas = document.createElement("canvas"))
  layer.setAttribute("aria-hidden", "true")
  layer.dataset.slot = "confetti"
  Object.assign(layer.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "100",
    pointerEvents: "none",
  })
  document.body.append(layer)
  const context = layer.getContext("2d")!
  let last = performance.now()

  function draw(now: number) {
    const time = Math.min(0.05, Math.max(0, now - last) / 1000)
    last = now
    const scale = window.devicePixelRatio || 1
    const { clientWidth: width, clientHeight: height } = layer
    if (layer.width !== Math.round(width * scale) || layer.height !== Math.round(height * scale)) {
      layer.width = Math.round(width * scale)
      layer.height = Math.round(height * scale)
    }
    context.setTransform(scale, 0, 0, scale, 0, 0)
    context.clearRect(0, 0, width, height)

    pieces = pieces.filter((piece) => piece.y < height + 20 && (piece.age ?? 0) < STILL)
    for (const piece of pieces) {
      if (piece.age === undefined) {
        // Paper is light: the air stops it soon, and it flutters down.
        piece.speedX *= 1 - 1.6 * time
        piece.speedY = Math.min(piece.speedY + GRAVITY * time, 420)
        piece.x += piece.speedX * time + Math.sin(piece.turn) * 40 * time
        piece.y += piece.speedY * time
        piece.turn += piece.spin * time
      } else piece.age += time

      context.save()
      if (piece.age !== undefined)
        context.globalAlpha = Math.max(0, Math.min(1, piece.age / 0.25, (STILL - piece.age) / 0.7))
      context.translate(piece.x, piece.y)
      context.rotate(piece.turn * 0.6)
      context.scale(1, piece.round ? 1 : Math.cos(piece.turn))
      context.fillStyle = piece.colour
      context.beginPath()
      if (piece.round) context.arc(0, 0, piece.size / 2, 0, Math.PI * 2)
      else context.rect(-piece.size / 2, -piece.size * 0.35, piece.size, piece.size * 0.7)
      context.fill()
      context.restore()
    }

    if (pieces.length) requestAnimationFrame(draw)
    else {
      layer.remove()
      canvas = null
    }
  }
  requestAnimationFrame(draw)
}

export { confetti }
