/** Lambang dan nama aplikasi, sekaligus tautan ke beranda. */
export function Merek() {
  return (
    <a
      href="#/"
      className="flex w-fit items-center gap-3 rounded-xl text-lg leading-none font-black focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <span
        aria-hidden
        className="squish-edge grid size-9 place-items-center rounded-[calc(var(--radius)*0.6)] bg-primary text-xl text-primary-foreground [--depth:4px] [--edge:var(--primary-edge)]"
      >
        R
      </span>
      Kenalan Rust
    </a>
  )
}
