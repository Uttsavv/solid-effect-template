# 0020. Forms before hydration, ended sessions and delete confirmation

Status: Accepted
Date: 2026-12-20

## Context

A user story review found three ways the app lost or misreported user work.

- Forms render with `method="post"`, and the middleware answers every page POST with a 303 back to the same URL (ADR 0004). A submit that happens before the client bundle hydrates, on a slow connection or with a quick Enter, reloaded the page and wiped the fields with no message.
- When the session ended in another tab, the next note change failed with "Couldn't save", which suggests retrying rather than signing in.
- Delete removed a note on one click, with no way back.

## Decision

- Submit buttons render with the native `disabled` attribute until the component has settled on the client (`useHydrated` in `apps/web/src/lib/hydrated.ts`). A disabled default button also blocks implicit submission with Enter, so nothing reaches the 303. Once hydrated, buttons go back to `focusableWhenDisabled` while busy.
- Protected loaders redirect to `/login?reason=required`. Mutations that fail with `Unauthenticated` call `leaveIfSignedOut`, which sends the browser to `/login?reason=ended`. The sign-in form shows a short notice for each reason.
- Deleting a note asks for confirmation in an alert dialog (`createConfirm` from ui-sdk). We chose a confirm step over undo because undo would need deferred deletes that can be lost if the tab closes.

## Consequences

Without JavaScript, forms can't be submitted at all, which matches what already happened (the 303 discarded the data) but is now visible. A server-side form handler would lift that and is the thing to revisit if no-JS support matters. Deleting takes one more click.
