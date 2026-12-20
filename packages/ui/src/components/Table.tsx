import type { ComponentProps } from "@solidjs/web"
import { merge, omit } from "solid-js"

import { cn } from "../lib/cn.ts"

type TableDensity = "condensed" | "regular" | "relaxed"

type TableProps = ComponentProps<"table"> & {
  density?: TableDensity | undefined
  striped?: boolean | undefined
  stickyHeader?: boolean | undefined
  containerClass?: string | undefined
}

const Table = (props: TableProps) => {
  const local = merge({ density: "regular" } as const, props)
  const others = omit(props, "class", "density", "striped", "stickyHeader", "containerClass")
  return (
    <div
      class={cn("cn-table-container", local.containerClass)}
      data-slot="table-container"
      data-sticky-header={local.stickyHeader ? "" : undefined}
    >
      <table
        data-slot="table"
        data-density={local.density}
        data-striped={local.striped ? "" : undefined}
        {...others}
        class={cn("cn-table", local.class)}
      />
    </div>
  )
}

const TableHeader = (props: ComponentProps<"thead">) => (
  <thead data-slot="table-header" {...props} class={cn("cn-table-header", props.class)} />
)

const TableBody = (props: ComponentProps<"tbody">) => (
  <tbody data-slot="table-body" {...props} class={cn("cn-table-body", props.class)} />
)

const TableFooter = (props: ComponentProps<"tfoot">) => (
  <tfoot data-slot="table-footer" {...props} class={cn("cn-table-footer", props.class)} />
)

const TableRow = (props: ComponentProps<"tr">) => (
  <tr data-slot="table-row" {...props} class={cn("cn-table-row", props.class)} />
)

type TableAlign = "start" | "end" | "center"

type TableHeadProps = Omit<ComponentProps<"th">, "align"> & { align?: TableAlign }

const TableHead = (props: TableHeadProps) => {
  const others = omit(props, "class", "align")
  return (
    <th
      data-slot="table-head"
      scope="col"
      data-align={props.align ?? "start"}
      {...others}
      class={cn("cn-table-head", props.class)}
    />
  )
}

type TableCellProps = Omit<ComponentProps<"td">, "align"> & {
  align?: TableAlign
  numeric?: boolean
}

const TableCell = (props: TableCellProps) => {
  const others = omit(props, "class", "align", "numeric")
  return (
    <td
      data-slot="table-cell"
      data-align={props.align ?? (props.numeric ? "end" : "start")}
      data-numeric={props.numeric ? "" : undefined}
      {...others}
      class={cn("cn-table-cell", props.class)}
    />
  )
}

const TableCaption = (props: ComponentProps<"caption">) => (
  <caption data-slot="table-caption" {...props} class={cn("cn-table-caption", props.class)} />
)

export {
  Table,
  type TableAlign,
  TableBody,
  TableCaption,
  TableCell,
  type TableCellProps,
  type TableDensity,
  TableFooter,
  TableHead,
  TableHeader,
  type TableHeadProps,
  type TableProps,
  TableRow,
}
