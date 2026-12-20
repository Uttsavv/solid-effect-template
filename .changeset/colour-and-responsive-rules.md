---
"@app/ui": minor
"@app/web": patch
"@app/lab": minor
---

Colours now come from OKLCH ramps generated with culori (`pnpm palette`), and components may only use role tokens, enforced by `pnpm check:colors`. Controls reach 44px on touch screens, the app pads for safe areas, and the lab measures contrast in Light, Dark and Darker.
