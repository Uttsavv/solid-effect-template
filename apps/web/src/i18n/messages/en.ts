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
  theme: { label: "Theme", system: "Auto", light: "Light", dark: "Dark" },
  home: { title: "Home" },
  auth: {
    signInTitle: "Sign in",
    signUpTitle: "Create an account",
    signIn: "Sign in",
    signUp: "Create account",
    name: "Name",
    email: "Email",
    password: "Password",
    noAccount: "No account yet?",
    createOne: "Create one",
    haveAccount: "Already have an account?",
    signOut: "Sign out",
  },
  notes: {
    title: "{name}'s notes",
    pageTitle: "Notes",
    empty: "No notes yet.",
    search: "Search notes",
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
