import "./styles.css"
import { themeBootScript } from "@app/ui"
import { render } from "@solidjs/web"
import { Lab } from "./Lab.tsx"

new Function(themeBootScript)()
render(() => <Lab />, document.getElementById("root")!)
