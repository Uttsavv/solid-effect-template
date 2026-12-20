import type { SignInInput, SignUpInput } from "@app/contract"
import { createAuthClient } from "better-auth/client"

let client: ReturnType<typeof createAuthClient> | undefined

const auth = () => {
  client ??= createAuthClient({ baseURL: window.location.origin, basePath: "/api/auth" })
  return client
}

type Result = { ok: true } | { ok: false; message: string }

const toResult = (
  res: { error: { message?: string | undefined } | null },
  fallback: string,
): Result => (res.error ? { ok: false, message: res.error.message || fallback } : { ok: true })

export const signIn = async (input: SignInInput, fallback: string) =>
  toResult(await auth().signIn.email(input), fallback)

export const signUp = async (input: SignUpInput, fallback: string) =>
  toResult(await auth().signUp.email(input), fallback)

export const signOut = async () => toResult(await auth().signOut(), "")
