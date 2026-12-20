import { Title } from "@solidjs/meta"
import { NotesBoard } from "../features/notes/index.ts"
import { useI18n } from "../i18n/index.tsx"

export default function Notes() {
  const { t } = useI18n()
  return (
    <>
      <Title>{t("notes.pageTitle")}</Title>
      <NotesBoard />
    </>
  )
}
