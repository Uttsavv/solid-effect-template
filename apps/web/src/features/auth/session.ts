import { query } from "@solidjs/router"
import { redirect } from "@solidjs/web"
import { ApiError, api } from "../../lib/api.ts"
import { signOut } from "./client.ts"

export const requireSignedIn = async <A>(request: Promise<A>) => {
  try {
    return await request
  } catch (error) {
    if (error instanceof ApiError && error.tag === "Unauthenticated") throw redirect("/login")
    throw error
  }
}

export const getCurrentUser = query(
  () => requireSignedIn(api((client) => client.me.get())).then((user) => ({ name: user.name })),
  "me",
)

export const signOutAndLeave = async () => {
  await signOut()
  location.assign("/login")
}
