import { query } from "@solidjs/router"
import { redirect } from "@solidjs/web"
import { ApiError, api } from "../../lib/api.ts"
import { signOut } from "./client.ts"

export type SignInReason = "required" | "ended"

const signInUrl = (reason: SignInReason) => `/login?reason=${reason}`

export const signInReason = (value: unknown): SignInReason | undefined =>
  value === "required" || value === "ended" ? value : undefined

const isSignedOut = (error: unknown) => error instanceof ApiError && error.tag === "Unauthenticated"

export const requireSignedIn = async <A>(request: Promise<A>) => {
  try {
    return await request
  } catch (error) {
    if (isSignedOut(error)) throw redirect(signInUrl("required"))
    throw error
  }
}

export const leaveIfSignedOut = (error: unknown) => {
  if (!isSignedOut(error)) return false
  location.assign(signInUrl("ended"))
  return true
}

export const getCurrentUser = query(
  () => requireSignedIn(api((client) => client.me.get())).then((user) => ({ name: user.name })),
  "me",
)

export const getSignedInUser = query(
  () =>
    api((client) => client.me.get()).then(
      (user) => ({ name: user.name }),
      () => null,
    ),
  "session",
)

export const redirectIfSignedIn = query(async () => {
  if (await getSignedInUser()) throw redirect("/notes")
  return null
}, "guest")

export const signOutAndLeave = async () => {
  await signOut()
  location.assign("/login")
}
