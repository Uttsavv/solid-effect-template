import { createSignal, onSettled } from "solid-js"

export const useHydrated = () => {
  const [hydrated, setHydrated] = createSignal(false)
  onSettled(() => {
    setHydrated(true)
  })
  return hydrated
}
