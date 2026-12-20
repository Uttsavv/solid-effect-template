export const en = {
  app: {
    name: "App",
    skipToContent: "Skip to content",
    loading: "Loading…",
    errorTitle: "Something went wrong.",
    errorBody: "Please try again. If it keeps happening, contact support.",
    retry: "Try again",
    delete: "Delete",
  },
  nav: { label: "Main", home: "Home", notes: "Notes" },
  theme: { label: "Theme", system: "Auto", light: "Light", dark: "Dark", darker: "Darker" },
  home: {
    title: "Solid 2 + Effect",
    intro:
      "Server-rendered with Solid 2, backed by a typed Effect API. This line was fetched on the server during render: API version {version}.",
    apiUnavailable:
      "Server-rendered with Solid 2, backed by a typed Effect API. The API is not reachable right now.",
    signUp: "Create an account",
    signIn: "Sign in",
  },
  auth: {
    signInTitle: "Sign in",
    signUpTitle: "Create an account",
    signInDescription: "Welcome back. Enter your email and password.",
    signUpDescription: "Start keeping notes in under a minute.",
    signIn: "Sign in",
    signUp: "Create account",
    name: "Name",
    email: "Email",
    password: "Password",
    noAccount: "No account yet?",
    createOne: "Create one",
    haveAccount: "Already have an account?",
    signOut: "Sign out",
    passwordHint: "At least {min} characters",
    failed: "Couldn't sign you in. Check your details and try again.",
  },
  validation: {
    name: "Enter your name (up to {max} characters)",
    email: "Enter a valid email address",
    password: "Enter your password",
    newPassword: "Use {min} to {max} characters",
    noteTitle: "Give the note a title (up to {max} characters)",
    noteBody: "Keep the body under {max} characters",
  },
  notes: {
    title: "{name}'s notes",
    pageTitle: "Notes",
    empty: "No notes yet.",
    listLabel: "Your notes",
    saving: "Saving…",
    added: "Note added: {title}",
    deleted: "Note deleted: {title}",
    search: "Search notes",
    noMatches: "No notes match your search.",
    count: { one: "{count} note", other: "{count} notes" },
    titleLabel: "Title",
    bodyLabel: "Body",
    add: "Add note",
    delete: "Delete {title}",
    saveFailed: "Couldn't save the note. Your text is still in the form.",
    deleteFailed: "Couldn't delete the note.",
  },
  notFound: { title: "Page not found", home: "Go home" },
}

type Plural = { one?: string; other: string }
type Widen<T> = {
  [K in keyof T]: T[K] extends string ? string : T[K] extends Plural ? Plural : Widen<T[K]>
}
export type Messages = Widen<typeof en>
