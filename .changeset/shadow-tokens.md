---
"@app/ui": minor
---

Shadows are now tokens. Tailwind's `shadow-*` utilities read `--elevation-*` in `tokens.css`, tinted from the neutral ramp, and one `--shadow-strength` number scales them all. The lab's Theme builder gets a Shadow strength knob and an Elevation block in its showcase.
