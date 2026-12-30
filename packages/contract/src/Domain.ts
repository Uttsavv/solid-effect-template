import { Schema } from "effect"

export const UserId = Schema.String.pipe(Schema.brand("UserId"))
export type UserId = typeof UserId.Type

export const NoteId = Schema.String.check(Schema.isUUID()).pipe(Schema.brand("NoteId"))
export type NoteId = typeof NoteId.Type

export class CurrentUserView extends Schema.Class<
  CurrentUserView,
  { readonly brand: unique symbol }
>("CurrentUserView")({
  id: UserId,
  email: Schema.String,
  name: Schema.String,
  emailVerified: Schema.Boolean,
}) {}

export const NoteLimits = { titleMax: 120, bodyMax: 10_000 } as const
export const AccountLimits = { nameMax: 100, passwordMin: 12, passwordMax: 128 } as const

const Email = Schema.Trim.check(
  Schema.isMaxLength(254),
  Schema.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
)

export const SignInInput = Schema.Struct({
  email: Email,
  password: Schema.String.check(
    Schema.isMinLength(1),
    Schema.isMaxLength(AccountLimits.passwordMax),
  ),
})
export type SignInInput = typeof SignInInput.Type

export const SignUpInput = Schema.Struct({
  name: Schema.Trim.check(Schema.isMinLength(1), Schema.isMaxLength(AccountLimits.nameMax)),
  email: Email,
  password: Schema.String.check(
    Schema.isMinLength(AccountLimits.passwordMin),
    Schema.isMaxLength(AccountLimits.passwordMax),
  ),
})
export type SignUpInput = typeof SignUpInput.Type

const Title = Schema.Trim.check(Schema.isMinLength(1), Schema.isMaxLength(NoteLimits.titleMax))
const Body = Schema.String.check(Schema.isMaxLength(NoteLimits.bodyMax))

export class Note extends Schema.Class<Note, { readonly brand: unique symbol }>("Note")({
  id: NoteId,
  title: Schema.String,
  body: Schema.String,
  createdAt: Schema.DateTimeUtcFromString,
  updatedAt: Schema.DateTimeUtcFromString,
}) {}

export const CreateNote = Schema.Struct({ title: Title, body: Body })
export type CreateNote = typeof CreateNote.Type

export const UpdateNote = Schema.Struct({
  title: Schema.optional(Title),
  body: Schema.optional(Body),
})
export type UpdateNote = typeof UpdateNote.Type
