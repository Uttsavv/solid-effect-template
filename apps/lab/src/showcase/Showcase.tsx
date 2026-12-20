import {
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  TextField,
} from "@app/ui"
import type { JSX } from "@solidjs/web"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@ui-sdk/solid/alert-dialog"
import { Avatar, AvatarFallback } from "@ui-sdk/solid/avatar"
import { Checkbox, CheckboxIndicator } from "@ui-sdk/solid/checkbox"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/solid/dialog"
import { Field, FieldLabel } from "@ui-sdk/solid/field"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/solid/menu"
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@ui-sdk/solid/progress"
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/solid/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/solid/select"
import { Switch, SwitchThumb } from "@ui-sdk/solid/switch"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/solid/tabs"
import {
  createToaster,
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/solid/toast"
import { createSignal, For } from "solid-js"

type Preview = "lab" | "light" | "dark" | "darker"

const NAV = ["Overview", "Notes", "Projects", "Team", "Reports", "Settings"]

const STATS = [
  { label: "Notes this week", value: "128", change: "+12% on last week" },
  { label: "Active projects", value: "9", change: "2 due Friday" },
  { label: "Shared with team", value: "41", change: "6 waiting for review" },
  { label: "Storage used", value: "3.6 GB", change: "72% of 5 GB" },
]

const BARS = [
  { day: "Mon", value: 18 },
  { day: "Tue", value: 26 },
  { day: "Wed", value: 22 },
  { day: "Thu", value: 31 },
  { day: "Fri", value: 15 },
  { day: "Sat", value: 7 },
  { day: "Sun", value: 9 },
]

const ROWS = [
  {
    name: "Quarterly planning",
    owner: "Ada Lovelace",
    initials: "AL",
    status: "Published",
    edited: "2 min ago",
  },
  {
    name: "Hiring loop notes",
    owner: "Grace Hopper",
    initials: "GH",
    status: "Draft",
    edited: "1 h ago",
  },
  {
    name: "Launch checklist",
    owner: "Alan Turing",
    initials: "AT",
    status: "In review",
    edited: "Yesterday",
  },
  {
    name: "Customer interviews",
    owner: "Katherine Johnson",
    initials: "KJ",
    status: "Published",
    edited: "3 days ago",
  },
  {
    name: "Retro: November",
    owner: "Margaret Hamilton",
    initials: "MH",
    status: "Archived",
    edited: "2 weeks ago",
  },
]

const STATUS_CLASS: Record<string, string> = {
  Published: "bg-primary text-primary-foreground",
  Draft: "bg-secondary text-secondary-foreground",
  "In review": "border border-border text-foreground",
  Archived: "bg-muted text-muted-foreground",
}

function Block(props: { title: string; lead: string; children: JSX.Element }) {
  return (
    <section class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <div class="grid gap-1">
        <h2 class="text-lg font-semibold tracking-tight">{props.title}</h2>
        <p class="text-sm text-muted-foreground">{props.lead}</p>
      </div>
      {props.children}
    </section>
  )
}

function Dashboard() {
  const max = Math.max(...BARS.map((b) => b.value))
  return (
    <div class="overflow-hidden rounded-xl border border-border bg-background">
      <div class="grid md:grid-cols-[13rem_minmax(0,1fr)]">
        <nav
          aria-label="Acme"
          class="grid content-start gap-1 border-border bg-card p-3 max-md:border-b md:border-e"
        >
          <p class="px-2 py-1.5 text-sm font-semibold">Acme Notes</p>
          <ul class="grid gap-0.5">
            <For each={NAV}>
              {(item, index) => (
                <li>
                  <a
                    href="#/theme-builder"
                    aria-current={index() === 0 ? "page" : undefined}
                    class="block rounded-md px-2 py-1.5 text-sm text-muted-foreground no-underline hover:bg-muted hover:text-foreground aria-[current=page]:bg-secondary aria-[current=page]:font-medium aria-[current=page]:text-foreground"
                  >
                    {item}
                  </a>
                </li>
              )}
            </For>
          </ul>
        </nav>
        <div class="grid min-w-0 content-start">
          <header class="flex items-center gap-3 border-b border-border px-5 py-3">
            <Input
              type="search"
              aria-label="Search notes"
              placeholder="Search notes"
              class="h-8 max-w-64"
            />
            <div class="ms-auto flex items-center gap-3">
              <Button size="sm">New note</Button>
              <Avatar>
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
            </div>
          </header>
          <div class="grid gap-5 p-5">
            <div class="grid gap-1">
              <h3 class="text-xl font-semibold tracking-tight">Good morning, Ada</h3>
              <p class="text-sm text-muted-foreground">Here's what changed since Friday.</p>
            </div>
            <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <For each={STATS}>
                {(stat) => (
                  <Card size="sm">
                    <CardContent class="grid gap-1">
                      <p class="text-sm text-muted-foreground">{stat.label}</p>
                      <p class="text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</p>
                      <p class="text-xs text-muted-foreground">{stat.change}</p>
                    </CardContent>
                  </Card>
                )}
              </For>
            </div>
            <div class="grid gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <Card>
                <CardHeader>
                  <CardTitle>Notes written</CardTitle>
                  <CardDescription>Last 7 days, 128 in total</CardDescription>
                </CardHeader>
                <CardContent>
                  <ol aria-label="Notes per day" class="flex h-40 items-end gap-1.5 sm:gap-3">
                    <For each={BARS}>
                      {(bar) => (
                        <li class="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                          <span class="text-xs tabular-nums">{bar.value}</span>
                          <span
                            aria-hidden="true"
                            class="w-full rounded-t-md bg-primary"
                            style={{ height: `${Math.round((bar.value / max) * 104)}px` }}
                          />
                          <span class="text-xs text-muted-foreground">{bar.day}</span>
                        </li>
                      )}
                    </For>
                  </ol>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Recent activity</CardTitle>
                  <CardDescription>From your team</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul class="grid gap-3 text-sm">
                    <For each={ROWS.slice(0, 4)}>
                      {(row) => (
                        <li class="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback>{row.initials}</AvatarFallback>
                          </Avatar>
                          <div class="grid min-w-0">
                            <span class="truncate font-medium">{row.name}</span>
                            <span class="text-xs text-muted-foreground">
                              {row.owner} · {row.edited}
                            </span>
                          </div>
                        </li>
                      )}
                    </For>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function DataTable() {
  return (
    <div class="relative overflow-x-auto rounded-xl border border-border bg-card">
      <table class="w-full border-collapse text-sm">
        <caption class="sr-only">Notes</caption>
        <thead>
          <tr class="border-b border-border text-muted-foreground">
            <th scope="col" class="w-10 px-4 py-2.5 text-start font-medium">
              <span class="sr-only">Select</span>
            </th>
            <th scope="col" class="px-4 py-2.5 text-start font-medium">
              Name
            </th>
            <th scope="col" class="px-4 py-2.5 text-start font-medium">
              Owner
            </th>
            <th scope="col" class="px-4 py-2.5 text-start font-medium">
              Status
            </th>
            <th scope="col" class="px-4 py-2.5 text-end font-medium">
              Edited
            </th>
            <th scope="col" class="w-12 px-4 py-2.5">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <For each={ROWS}>
            {(row, index) => (
              <tr class="border-b border-border last:border-b-0 hover:bg-muted/50">
                <td class="px-4 py-2.5">
                  <Checkbox aria-label={`Select ${row.name}`} defaultChecked={index() === 1}>
                    <CheckboxIndicator />
                  </Checkbox>
                </td>
                <th scope="row" class="px-4 py-2.5 text-start font-medium">
                  {row.name}
                </th>
                <td class="px-4 py-2.5 text-muted-foreground">{row.owner}</td>
                <td class="px-4 py-2.5">
                  <span
                    class={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[row.status]}`}
                  >
                    {row.status}
                  </span>
                </td>
                <td class="px-4 py-2.5 text-end text-muted-foreground tabular-nums">
                  {row.edited}
                </td>
                <td class="px-2 py-1.5 text-end">
                  <Menu>
                    <MenuTrigger
                      aria-label={`Actions for ${row.name}`}
                      class={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                    >
                      ⋯
                    </MenuTrigger>
                    <MenuContent>
                      <MenuItem value="open">Open</MenuItem>
                      <MenuItem value="share">Share</MenuItem>
                      <MenuItem value="archive">Archive</MenuItem>
                    </MenuContent>
                  </Menu>
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
      <div class="flex items-center justify-between border-t border-border px-4 py-2.5 text-sm text-muted-foreground">
        <span>1 of 5 selected</span>
        <div class="flex gap-2">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <Button variant="outline" size="sm">
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

function SettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
        <CardDescription>Manage your profile and notifications.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="profile">
          <TabsList aria-label="Settings sections">
            <TabsTab value="profile">Profile</TabsTab>
            <TabsTab value="notifications">Notifications</TabsTab>
            <TabsTab value="billing">Billing</TabsTab>
          </TabsList>
          <TabsPanel value="profile" class="grid max-w-lg gap-4 pt-4">
            <TextField name="showcase-name" label="Display name" placeholder="Ada Lovelace" />
            <TextField
              name="showcase-email"
              type="email"
              label="Email"
              description="Used for sign-in and receipts."
            />
            <Field>
              <FieldLabel>Default visibility</FieldLabel>
              <Select placeholder="Choose who can see new notes">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">Only me</SelectItem>
                  <SelectItem value="team">My team</SelectItem>
                  <SelectItem value="public">Anyone with the link</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </TabsPanel>
          <TabsPanel value="notifications" class="grid max-w-lg gap-3 pt-4">
            <label class="flex items-center justify-between gap-3 text-sm">
              Email me when someone comments
              <Switch defaultChecked>
                <SwitchThumb />
              </Switch>
            </label>
            <label class="flex items-center justify-between gap-3 text-sm">
              Weekly summary
              <Switch>
                <SwitchThumb />
              </Switch>
            </label>
          </TabsPanel>
          <TabsPanel value="billing" class="grid max-w-lg gap-3 pt-4">
            <Progress value={72}>
              <ProgressLabel>Storage</ProgressLabel>
              <ProgressValue />
              <ProgressTrack>
                <ProgressIndicator />
              </ProgressTrack>
            </Progress>
          </TabsPanel>
        </Tabs>
      </CardContent>
      <CardFooter class="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Save changes</Button>
      </CardFooter>
    </Card>
  )
}

function Overlays() {
  const toast = createToaster()
  return (
    <div class="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-5">
      <Dialog>
        <DialogTrigger class={buttonVariants({ variant: "outline" })}>Rename note</DialogTrigger>
        <DialogBackdrop />
        <DialogContent>
          <DialogTitle>Rename note</DialogTitle>
          <DialogDescription>Give “Quarterly planning” a new name.</DialogDescription>
          <Input aria-label="Note name" value="Quarterly planning" />
          <div class="flex justify-end gap-2">
            <DialogClose class={buttonVariants({ variant: "outline" })}>Cancel</DialogClose>
            <DialogClose class={buttonVariants()}>Save</DialogClose>
          </div>
        </DialogContent>
      </Dialog>
      <AlertDialog>
        <AlertDialogTrigger class={buttonVariants({ variant: "destructive" })}>
          Delete note
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete “Quarterly planning”?</AlertDialogTitle>
          <AlertDialogDescription>
            It will be removed for everyone on the team.
          </AlertDialogDescription>
          <div class="flex justify-end gap-2">
            <AlertDialogClose class={buttonVariants({ variant: "outline" })}>
              Cancel
            </AlertDialogClose>
            <AlertDialogClose value="confirm" class={buttonVariants({ variant: "destructive" })}>
              Delete
            </AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
      <Menu>
        <MenuTrigger class={buttonVariants({ variant: "secondary" })}>More</MenuTrigger>
        <MenuContent>
          <MenuItem value="duplicate">Duplicate</MenuItem>
          <MenuItem value="export">Export as Markdown</MenuItem>
          <MenuItem value="history" disabled>
            Version history
          </MenuItem>
        </MenuContent>
      </Menu>
      <Button
        variant="ghost"
        onClick={() => toast("Note saved", { description: "Quarterly planning, just now" })}
      >
        Show toast
      </Button>
      <ToastRegion toaster={toast}>
        {() => (
          <Toast>
            <ToastTitle />
            <ToastDescription />
            <ToastClose aria-label="Dismiss">×</ToastClose>
          </Toast>
        )}
      </ToastRegion>
    </div>
  )
}

function States() {
  return (
    <div class="grid gap-3 md:grid-cols-3">
      <div class="grid justify-items-center gap-2 rounded-xl border border-dashed border-border bg-card px-5 py-8 text-center">
        <p class="font-medium">No notes yet</p>
        <p class="text-sm text-muted-foreground">Notes you write appear here.</p>
        <Button size="sm">Write a note</Button>
      </div>
      <div
        aria-hidden="true"
        class="grid content-start gap-3 rounded-xl border border-border bg-card p-5"
      >
        <div class="h-4 w-2/3 rounded-md bg-muted" />
        <div class="h-3 w-full rounded-md bg-muted" />
        <div class="h-3 w-5/6 rounded-md bg-muted" />
        <div class="h-3 w-1/2 rounded-md bg-muted" />
      </div>
      <div
        role="alert"
        class="grid content-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-5"
      >
        <p class="font-medium text-destructive">Notes didn't load</p>
        <p class="text-sm">The server didn't answer. Your notes are safe.</p>
        <Button variant="outline" size="sm" class="justify-self-start">
          Try again
        </Button>
      </div>
    </div>
  )
}

const LEVELS = [
  { name: "Raised", class: "shadow-sm" },
  { name: "Menu", class: "shadow-md" },
  { name: "Popover", class: "shadow-lg" },
  { name: "Dialog", class: "shadow-2xl" },
]

function Elevation() {
  return (
    <ul class="grid grid-cols-2 gap-6 rounded-xl bg-muted p-6 md:grid-cols-4">
      <For each={LEVELS}>
        {(level) => (
          <li
            class={`grid h-24 place-items-center rounded-lg border border-border bg-popover text-sm ${level.class}`}
          >
            {level.name}
          </li>
        )}
      </For>
    </ul>
  )
}

function Auth() {
  return (
    <div class="grid place-items-center rounded-xl border border-border bg-muted/40 px-4 py-10">
      <Card class="w-full max-w-sm shadow-lg">
        <CardHeader>
          <CardTitle>Sign in to Acme</CardTitle>
          <CardDescription>Welcome back. Use your work email.</CardDescription>
        </CardHeader>
        <CardContent>
          <form class="grid gap-4" onSubmit={(event) => event.preventDefault()}>
            <TextField name="showcase-signin-email" type="email" label="Email" autocomplete="off" />
            <TextField
              name="showcase-signin-password"
              type="password"
              label="Password"
              autocomplete="off"
            />
            <Button type="submit">Sign in</Button>
            <p class="text-center text-sm text-muted-foreground">
              New here?{" "}
              <a href="#/theme-builder" class="text-primary underline-offset-4 hover:underline">
                Create an account
              </a>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export function Showcase() {
  const [preview, setPreview] = createSignal<Preview>("lab")

  return (
    <div
      data-theme={preview() === "lab" ? undefined : preview()}
      class="grid min-w-0 content-start gap-10 bg-background p-5 text-foreground md:p-8"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-muted-foreground">
          A sample app built only from the shared components and tokens.
        </p>
        <SegmentedControl
          aria-label="Preview theme"
          value={preview()}
          onValueChange={(value) => value && setPreview(value as Preview)}
        >
          <SegmentedControlItem value="lab" class="min-h-8 px-2.5 text-[13px]">
            Same as lab
          </SegmentedControlItem>
          <SegmentedControlItem value="light" class="min-h-8 px-2.5 text-[13px]">
            Light
          </SegmentedControlItem>
          <SegmentedControlItem value="dark" class="min-h-8 px-2.5 text-[13px]">
            Dark
          </SegmentedControlItem>
          <SegmentedControlItem value="darker" class="min-h-8 px-2.5 text-[13px]">
            Darker
          </SegmentedControlItem>
        </SegmentedControl>
      </div>
      <Block
        title="Dashboard"
        lead="App shell with sidebar, top bar, stat cards, a chart and an activity list."
      >
        <Dashboard />
      </Block>
      <Block title="Data table" lead="Selection, status, row actions and pagination.">
        <DataTable />
      </Block>
      <Block title="Settings" lead="Tabs, text fields, a select, switches and progress.">
        <SettingsPage />
      </Block>
      <Block
        title="Overlays and feedback"
        lead="Dialog, confirmation, menu and toast. Overlays open in the lab's own theme."
      >
        <Overlays />
      </Block>
      <Block title="Empty, loading and error" lead="The three states every list needs.">
        <States />
      </Block>
      <Block
        title="Elevation"
        lead="The shadows floating layers use, from a raised control to a dialog."
      >
        <Elevation />
      </Block>
      <Block title="Sign in" lead="An auth screen on a muted page.">
        <Auth />
      </Block>
    </div>
  )
}
