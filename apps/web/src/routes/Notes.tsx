import { NotesBoard } from "../features/notes/index.ts"
import { useI18n } from "../i18n/index.tsx"
import { PageTitle } from "../ui/PageTitle.tsx"

export default function Notes() {
  const { t } = useI18n()
  return (
    <>
      <PageTitle>{t("notes.pageTitle")}</PageTitle>
      <NotesBoard />
    </>
  )
}
