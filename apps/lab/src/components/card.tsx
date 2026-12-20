import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@app/ui"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Cards() {
  return (
    <div class="grid gap-8">
      <Specimen label="Card" stack>
        <Card>
          <CardHeader>
            <CardTitle>Weekly review</CardTitle>
            <CardDescription>Edited 2 minutes ago</CardDescription>
            <CardAction>
              <Button variant="ghost" size="sm">
                Edit
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <p class="text-sm">Ship the lab redesign and collect feedback with annotations.</p>
          </CardContent>
          <CardFooter class="gap-2">
            <Button size="sm">Open</Button>
            <Button size="sm" variant="outline">
              Share
            </Button>
          </CardFooter>
        </Card>
      </Specimen>
      <Specimen label="Small" stack>
        <Card size="sm">
          <CardHeader>
            <CardTitle>Storage</CardTitle>
            <CardDescription>72% of 5 GB used</CardDescription>
          </CardHeader>
        </Card>
      </Specimen>
    </div>
  )
}

export default {
  group: "Data display",
  title: "Card",
  summary: "A bordered surface for one piece of content, with optional header, action and footer.",
  view: Cards,
} satisfies Story
