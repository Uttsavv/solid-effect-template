import { FlagDefaults, type FlagKey, type Flags } from "@app/contract"
import { query } from "@solidjs/router"
import type { JSX } from "@solidjs/web"
import { createMemo, Show } from "solid-js"
import { api } from "./api.ts"

export const getFlags = query(
  () => api((client) => client.features.flags()).catch((): Flags => FlagDefaults),
  "flags",
)

export const useFlag = <K extends FlagKey>(key: K) =>
  createMemo(async (): Promise<Flags[K]> => (await getFlags())[key])

type BooleanFlag = { [K in FlagKey]: Flags[K] extends boolean ? K : never }[FlagKey]

type FeatureProps<K extends FlagKey> = {
  readonly flag: K
  readonly fallback?: JSX.Element
  readonly children?: JSX.Element
} & (K extends BooleanFlag ? { readonly is?: Flags[K] } : { readonly is: Flags[K] })

export function Feature<K extends FlagKey>(props: FeatureProps<K>) {
  const value = useFlag(props.flag)
  const on = () => value() === (props.is ?? true)
  return (
    <Show when={on()} fallback={props.fallback}>
      {props.children}
    </Show>
  )
}
