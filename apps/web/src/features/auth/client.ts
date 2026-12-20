import { createAuthClient } from "better-auth/client"

let client: ReturnType<typeof createAuthClient> | undefined

const auth = () => {
  client ??= createAuthClient({ baseURL: window.location.origin, basePath: "/api/auth" })
  return client
}

type Result = { ok: true } | { ok: false; message: string }

const toResult = (res: { error: { message?: string | undefined } | null }): Result =>
  res.error ? { ok: false, message: res.error.message ?? "Something went wrong" } : { ok: true }

export const signIn = async (input: { email: string; password: string }) =>
  toResult(await auth().signIn.email(input))

export const signUp = async (input: { name: string; email: string; password: string }) =>
  toResult(await auth().signUp.email(input))

export const signOut = async () => toResult(await auth().signOut())
