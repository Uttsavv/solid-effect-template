import type { ComponentProps } from "@solidjs/web"

import { cn } from "../lib/cn.ts"

type SkeletonProps = Omit<ComponentProps<"div">, "children">

const Skeleton = (props: SkeletonProps) => (
  <div
    aria-hidden="true"
    data-slot="skeleton"
    {...props}
    class={cn("cn-skeleton rounded-md", props.class)}
  />
)

export { Skeleton, type SkeletonProps }
