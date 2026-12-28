import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const typographyVariants = cva("", {
  variants: {
    variant: {
      h1: "scroll-mt-20 text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl sm:leading-tight",
      h2: "scroll-mt-20 text-3xl leading-tight font-extrabold tracking-tight text-balance",
      h3: "scroll-mt-20 text-2xl leading-snug font-extrabold text-balance",
      h4: "scroll-mt-20 text-xl leading-snug font-extrabold text-balance",
      p: "text-base leading-relaxed text-pretty",
      lead: "text-xl leading-relaxed text-pretty text-muted-foreground",
      large: "text-lg leading-snug font-bold",
      small: "text-sm leading-snug font-bold",
      muted: "text-sm leading-relaxed text-muted-foreground",
      blockquote:
        "relative rounded-(--radius) border-2 border-border bg-card py-4 ps-14 pe-5 text-lg leading-relaxed font-bold text-pretty text-card-foreground shadow-[0_var(--depth)_0_0_var(--card-edge)] before:absolute before:start-4 before:top-3 before:text-6xl before:leading-none before:font-extrabold before:text-primary before:content-['“']",
      ul: "grid list-disc gap-2 ps-6 leading-relaxed marker:text-primary-text",
      ol: "grid list-decimal gap-2 ps-7 leading-relaxed marker:font-extrabold marker:text-primary-text",
      code: "rounded-[calc(var(--radius)*0.4)] border-2 border-b-4 border-border bg-card px-1.5 font-mono text-[0.9em] font-bold text-card-foreground",
      link: "rounded-sm font-bold underline decoration-primary decoration-3 underline-offset-4 outline-hidden hover:decoration-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
    },
  },
  defaultVariants: { variant: "p" },
})

type Variant = NonNullable<VariantProps<typeof typographyVariants>["variant"]>

const TAGS = {
  lead: "p",
  large: "div",
  small: "small",
  muted: "p",
  link: "a",
} as const

/** Pass `render` for another tag, for example a big title that is an h2. */
function Typography({
  className,
  variant = "p",
  render,
  ...props
}: useRender.ComponentProps<"p"> &
  Pick<React.ComponentProps<"a">, "href" | "target" | "rel"> & {
    variant?: Variant
  }) {
  const tag = variant in TAGS ? TAGS[variant as keyof typeof TAGS] : variant

  return useRender({
    defaultTagName: tag as "p",
    props: mergeProps<"p">(
      { className: cn(typographyVariants({ variant }), className) },
      props
    ),
    render,
    state: { slot: "typography", variant },
  })
}

/** Styles everything inside, for text that comes from Markdown or a CMS. */
function Prose({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prose"
      className={cn(
        "max-w-prose text-base leading-relaxed wrap-break-word",
        // The space sits above each part, and is larger above a heading.
        "[&>*+*]:mt-5 [&>*+:is(h2,h3,h4)]:mt-10 [&>:is(h2,h3,h4)+*]:mt-3",
        "[&_:is(h1,h2,h3,h4)]:scroll-mt-20 [&_:is(h1,h2,h3,h4)]:font-extrabold [&_:is(h1,h2,h3,h4)]:text-balance [&_h1]:text-4xl [&_h1]:leading-tight [&_h1]:tracking-tight sm:[&_h1]:text-5xl [&_h2]:text-3xl [&_h2]:leading-tight [&_h2]:tracking-tight [&_h3]:text-2xl [&_h3]:leading-snug [&_h4]:text-xl [&_h4]:leading-snug",
        "[&_p]:text-pretty [&_strong]:font-extrabold",
        "[&_a]:rounded-sm [&_a]:font-bold [&_a]:underline [&_a]:decoration-primary [&_a]:decoration-3 [&_a]:underline-offset-4 [&_a]:outline-hidden [&_a:hover]:decoration-4 [&_a:focus-visible]:outline-3 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-ring [&_a:focus-visible]:outline-solid",
        "[&_li+li]:mt-2 [&_li>:is(ul,ol)]:mt-2 [&_li]:marker:text-primary-text [&_ol]:list-decimal [&_ol]:ps-7 [&_ol>li]:marker:font-extrabold [&_ul]:list-disc [&_ul]:ps-6",
        "[&_blockquote]:relative [&_blockquote]:rounded-(--radius) [&_blockquote]:border-2 [&_blockquote]:border-border [&_blockquote]:bg-card [&_blockquote]:py-4 [&_blockquote]:ps-14 [&_blockquote]:pe-5 [&_blockquote]:text-lg [&_blockquote]:font-bold [&_blockquote]:shadow-[0_var(--depth)_0_0_var(--card-edge)] [&_blockquote]:before:absolute [&_blockquote]:before:start-4 [&_blockquote]:before:top-3 [&_blockquote]:before:text-6xl [&_blockquote]:before:leading-none [&_blockquote]:before:font-extrabold [&_blockquote]:before:text-primary [&_blockquote]:before:content-['“'] [&_blockquote>*+*]:mt-3",
        "[&_:not(pre)>code]:rounded-[calc(var(--radius)*0.4)] [&_:not(pre)>code]:border-2 [&_:not(pre)>code]:border-b-4 [&_:not(pre)>code]:border-border [&_:not(pre)>code]:bg-card [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.9em] [&_:not(pre)>code]:font-bold",
        "[&>pre]:overflow-x-auto [&>pre]:rounded-(--radius) [&>pre]:border-2 [&>pre]:border-border [&>pre]:bg-card [&>pre]:p-4 [&>pre]:font-mono [&>pre]:text-sm",
        "[&_hr]:h-1 [&_hr]:rounded-full [&_hr]:border-0 [&_hr]:bg-border [&>*+hr]:mt-10 [&>hr+*]:mt-10",
        "[&_figcaption]:mt-3 [&_figcaption]:text-sm [&_figcaption]:text-muted-foreground [&_img]:rounded-(--radius)",
        "[&>table]:block [&>table]:overflow-x-auto [&>table_:is(th,td)]:border-b-2 [&>table_:is(th,td)]:border-border [&>table_:is(th,td)]:px-4 [&>table_:is(th,td)]:py-2.5 [&>table_:is(th,td)]:text-start [&>table_th]:font-bold [&>table_th]:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Prose, Typography, typographyVariants }
