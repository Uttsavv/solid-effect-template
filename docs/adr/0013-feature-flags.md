# 0013. Feature flags and feature usage

Status: Accepted
Date: 2026-12-20

## Context

We want to ship work dark, roll it out to a share of users, and know whether
a feature is used, without tying the template to one vendor. Flags that
resolve in the browser after load make gated UI pop in, so values must be
known when the server renders. Feature usage must cost nothing until a team
picks a destination.

## Decision

**API: OpenFeature.** The API evaluates flags through the vendor-neutral
OpenFeature server SDK. The default provider is OpenFeature's
`InMemoryProvider`, built from `apps/api/src/flags/definitions.ts`, so there
is no extra service to run. To move to PostHog, GrowthBook, Unleash, flagd or
LaunchDarkly, pass that vendor's OpenFeature provider to
`FeatureFlags.layerProvider(provider)` in `App.ts`. Nothing else changes.

**One typed list of flags.** `packages/contract/src/Flags.ts` declares every
flag's key, type and default. The API, the web app and the tests all read it,
so a misspelt flag or a wrong value type is a compile error.

**Definitions and targeting.** Each flag has variants and a default variant,
with optional `target` rules. `rollout(flag, percent, on, off)` buckets
signed-in users by a stable hash, so a user sees the same variant every
time. `FEATURE_FLAGS=notesSearch=on,notesLayout=grid` pins variants for a
deployment or a test run. An unknown variant stops the API at startup.

**Delivery without flicker.** `GET /api/features/flags` evaluates every flag
for the current visitor, using the user id as the targeting key when signed
in. The web app reads it through a router `query`, so during SSR the values
are fetched, rendered into the HTML and serialized for hydration. A flagged
UI is in the first paint, and it never pops in after load. If the API is
unreachable, flags fall back to their defaults.

**UI primitives.** These live in `apps/web/src/lib`:

- `<Feature flag="notesSearch" fallback={...}>` shows its children when a
  boolean flag is on. For multivariate flags, add `is="grid"`.
- `useFlag("notesLayout")` returns an accessor for any flag value.
- `<TrackFeature name="notes.search">` records `viewed` once it renders.
- `track("notes.search", "used")` records an action.

**Usage analytics.** `track` sends events through an adapter chosen by
`VITE_ANALYTICS`:

- `none` (the default) sends nothing.
- `console` is for local development.
- `api` sends the event to `POST /api/features/events`.

That endpoint validates the event name and logs a `feature-usage` line,
which goes to OTel when OTLP is configured. It also calls OpenFeature's
`client.track()`, so a vendor provider receives usage alongside exposure.

For a client-side analytics tool, call `setAnalyticsAdapter({ track })` once
at startup. For PostHog, call `posthog.capture` with `<feature>.<action>` as the event name.
A browser SDK that talks to its own host also needs that host in
`connect-src` in `apps/web/src/middleware.ts` (ADR 0004). The `api` adapter
avoids that: events stay same-origin, and the API forwards them through
OTel logs or the OpenFeature provider's `track`.

The primitives live in `lib/`, not `features/flags/`, because every layer
needs them, including the shell in `ui/`, which may not import features
(ADR 0012).

## Consequences

Removing a flag means three steps: delete it from `Flags.ts`, follow the type
errors, and delete its definition. Flag values per request are cheap
(in-memory) but not free with a remote provider. Cache in the provider, not
in app code.
