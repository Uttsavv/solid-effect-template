# 0020. Tables and data tables

Status: Accepted
Date: 2026-12-20

## Context

Admin screens need tables, and tables are where interfaces most often decorate
instead of serving the data: centred text, grid borders on every cell, mixed
date formats, no sorting, a full-screen spinner while rows load. We adopted the
[Uxcel tables skill](https://github.com/Uxcel-Lab/product-skills/blob/main/ux/components/tables/SKILL.md)
as the standard, and the design system should make its rules the default
rather than a checklist people remember.

TanStack Table was the obvious engine, but `@tanstack/solid-table` 9.3 is
built on Solid 1 (`solid-js/web`, `createComputed`, `mergeProps`), which
Solid 2 removed. Its framework-agnostic core would still need an adapter we
maintain ourselves.

## Decision

- `Table` and its parts are solid-ui's table, copied like the other solid-ui
  components, with `density` (condensed 40px, regular 48px, relaxed 56px rows),
  `striped`, `stickyHeader`, an `align` on heads and cells, and `numeric` on
  cells for right-aligned tabular figures. Headers get the muted fill; rows
  get a single divider, a hover fill and a selected fill. No vertical lines.
- `DataTable` is a deep module over `Table`: give it columns and rows and it
  owns search, sorting, pagination with a page-size choice, selection with
  bulk actions, hover-revealed row actions, and the loading, empty, no-match
  and error states. Its state is internal; callers get callbacks
  (`onSelectionChange`, `bulkActions`, `onRetry`), not a table instance.
- We wrote sorting, filtering and paging ourselves instead of using TanStack.
  For the row counts a client-side table should hold, each is a few lines, and
  the module stays free of a Solid 1 dependency. Move to TanStack's core if we
  need column resizing, grouping or virtualisation.
- A column's `kind` (`text`, `number`, `date`) decides its alignment, sort
  order and formatter (`Intl.NumberFormat` or `Intl.DateTimeFormat` with the
  table's `locale`), so one column always has one format. Empty values sort
  last in both directions.
- Accessibility follows the markup: a real `<table>` with a `<caption>`
  (visually hidden unless `captionVisible`), `scope` on every header,
  `aria-sort` on the sorted column, a named checkbox per row, a visually hidden
  "Actions" header so no header cell is empty, `aria-busy` while loading, and
  `role="alert"` on the error.
- Narrow screens scroll the table sideways inside its border, columns can drop
  out with `hideBelow` (a container query, so it follows the table's width, not
  the window's), and pagination collapses to Previous and Next. Row actions
  stay visible on touch screens, where there is no hover.
- Loading rows are skeletons that pulse top to bottom with a small stagger, and
  only under `motion-safe`.

## Consequences

- Sorting and filtering run on the client. A server-paged table needs
  controlled `page`, `sort` and `query` props, which `DataTable` does not have
  yet.
- Skeleton rows use a private bar until the shared `Skeleton` lands (ADR 0019);
  swap it in then.
- `pnpm test:lab` covers sorting, search, selection, loading and the error
  state, and runs axe on both table stories in light and dark.
