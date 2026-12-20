import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/solid/tabs"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function TabsStory() {
  return (
    <Specimen label="Tabs" stack>
      <Tabs defaultValue="account">
        <TabsList aria-label="Settings">
          <TabsTab value="account">Account</TabsTab>
          <TabsTab value="password">Password</TabsTab>
          <TabsTab value="billing" disabled>
            Billing
          </TabsTab>
        </TabsList>
        <TabsPanel value="account">Manage your profile.</TabsPanel>
        <TabsPanel value="password">Choose a new password.</TabsPanel>
        <TabsPanel value="billing">Billing is coming soon.</TabsPanel>
      </Tabs>
    </Specimen>
  )
}

export default { group: "Navigation", title: "Tabs", view: TabsStory } satisfies Story
