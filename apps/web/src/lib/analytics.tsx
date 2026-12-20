import { env } from "virtual:solid-env/client"
import type { FeatureEvent } from "@app/contract"
import type { JSX } from "@solidjs/web"
import { isServer } from "@solidjs/web"
import { onSettled } from "solid-js"

export type AnalyticsAdapter = { readonly track: (event: FeatureEvent) => void }

export const adapters = {
  none: { track: () => undefined },
  console: { track: (event) => console.info("feature", event.feature, event.action) },
  api: {
    track: (event) => {
      fetch("/api/features/events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(event),
        credentials: "same-origin",
        keepalive: true,
      }).catch(() => undefined)
    },
  },
} satisfies Record<string, AnalyticsAdapter>

let adapter: AnalyticsAdapter = adapters[env.VITE_ANALYTICS]

export const setAnalyticsAdapter = (next: AnalyticsAdapter) => {
  adapter = next
}

export const track = (feature: string, action = "used") => {
  if (isServer) return
  adapter.track({ feature, action })
}

export function TrackFeature(props: { readonly name: string; readonly children?: JSX.Element }) {
  onSettled(() => track(props.name, "viewed"))
  return <>{props.children}</>
}
