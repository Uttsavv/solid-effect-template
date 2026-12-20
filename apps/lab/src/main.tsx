import "./styles.css"
import { themeBootScript } from "@app/ui"
import { render } from "@solidjs/web"
import { Lab } from "./Lab.tsx"
import { restoreTheme } from "./theme/state.ts"

new Function(themeBootScript)()
restoreTheme()
render(() => <Lab />, document.getElementById("root")!)
