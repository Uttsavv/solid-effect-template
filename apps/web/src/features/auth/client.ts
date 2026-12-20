import type { SignInInput, SignUpInput } from "@app/contract"
import { createAuthClient } from "better-auth/client"

let client: ReturnType<typeof createAuthClient> | undefined

const auth = () => {
  client ??= createAuthClient({ baseURL: window.location.origin, basePath: "/api/auth" })
  return client
}

type Result = { ok: true } | { ok: false; message: string }

export type AuthMessages = {
  readonly failed: string
  readonly invalidCredentials: string
  readonly emailTaken: string
  readonly tooManyAttempts: string
}

type AuthError = { code?: string | undefined; status?: number | undefined }

const messageFor = (error: AuthError, messages: AuthMessages) => {
  if (error.status === 429) return messages.tooManyAttempts
  if (error.code === "INVALID_EMAIL_OR_PASSWORD") return messages.invalidCredentials
  if (error.code?.startsWith("USER_ALREADY_EXISTS")) return messages.emailTaken
  return messages.failed
}

const toResult = (res: { error: AuthError | null }, messages: AuthMessages): Result =>
  res.error ? { ok: false, message: messageFor(res.error, messages) } : { ok: true }

export const signIn = async (input: SignInInput, messages: AuthMessages) =>
  toResult(await auth().signIn.email(input), messages)

export const signUp = async (input: SignUpInput, messages: AuthMessages) =>
  toResult(await auth().signUp.email(input), messages)

export const signOut = async () => {
  await auth().signOut()
}
