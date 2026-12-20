import type { ComponentProps } from "@solidjs/web"

import { cn } from "../lib/cn.ts"

type ShimmerProps = ComponentProps<"span">

const Shimmer = (props: ShimmerProps) => (
  <span data-slot="shimmer" {...props} class={cn("cn-shimmer", props.class)} />
)

export { Shimmer, type ShimmerProps }
