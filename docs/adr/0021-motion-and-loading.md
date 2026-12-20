# 0021. Motion tokens and loading states

Status: Accepted
Date: 2026-12-20

## Context

The design system had no motion: ui-sdk popups, dialogs and toasts appeared and
vanished in one frame, and loading states were a bare "Loading…" line that the
loaded list then pushed down. `web.css` ships no transitions, and the only
motion rule was a blanket `prefers-reduced-motion` override that zeroed every
transition, including fades that help people follow a change.

We followed Emil Kowalski's animation skills and the animation-systems skill.
Where they disagree, we took the faster, more restrained option: exits use
`ease-out` and a shorter duration rather than `ease-in`.

## Decision

- Durations are CSS variables in `motion.css`; the three strong curves
  (`--ease-out`, `--ease-in-out`, `--ease-drawer`) are Tailwind theme values so
  utilities use them. UI motion stays at or under 250ms; exits are 120ms.
- Component motion is CSS transitions on ui-sdk's `data-starting-style` and
  `data-ending-style`, keyed by `data-slot`, so every ui-sdk component gets it
  without wrappers and exits finish before unmount. No animation library.
- Sheets presented by ui-sdk are excluded; ui-sdk animates them itself.
- Tabs panels and switch thumbs do not animate: they are changed often and
  the change is already clear.
- Reduced motion is handled with tokens, not a global override. The
  `--motion-*` scale and offset tokens collapse, so motion becomes a fade;
  height animations and loops stop.
- `Skeleton` is a token-coloured, `aria-hidden` block with a compositor-only
  sweep (`translate` on a pseudo-element). Placeholders match the size of the
  real content, and the group is announced by one `role="status"`.
- `Shimmer` animates `background-position` on clipped text and keeps `color`
  at `--muted-foreground`, so axe sees a passing contrast value and the
  reduced-motion fallback is plain muted text.
- The e2e accessibility helper waits for finite animations only, since a
  skeleton loops until its data arrives.

## Consequences

New components inherit motion if they use ui-sdk lifecycle attributes. A
custom animation has to handle reduced motion itself, through the `--motion-*`
tokens or a `motion-reduce:` variant, because nothing switches it off globally.
