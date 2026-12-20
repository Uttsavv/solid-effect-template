import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/solid/menu"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Menus() {
  return (
    <Specimen label="Menu">
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem value="rename">Rename</MenuItem>
          <MenuItem value="duplicate">Duplicate</MenuItem>
          <MenuItem value="archive" disabled>
            Archive
          </MenuItem>
        </MenuContent>
      </Menu>
    </Specimen>
  )
}

export default { group: "Actions", title: "Menu", view: Menus } satisfies Story
