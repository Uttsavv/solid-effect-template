import { Avatar, AvatarFallback } from "@ui-sdk/solid/avatar"
import { Separator } from "@ui-sdk/solid/separator"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Avatars() {
  return (
    <div class="grid gap-6">
      <Specimen label="Avatar">
        <Avatar>
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>GH</AvatarFallback>
        </Avatar>
      </Specimen>
      <Specimen label="Separator" stack>
        <p class="text-sm">Above the line</p>
        <Separator />
        <p class="text-sm">Below the line</p>
      </Specimen>
    </div>
  )
}

export default {
  group: "Data display",
  title: "Avatar and separator",
  view: Avatars,
} satisfies Story
