---
"@app/ui": patch
"@app/web": patch
---

Classes passed to `Button`, `Card`, `Input` and the other `@app/ui` components now override their built-in styles, as `className` does in shadcn/ui. Card titles are 16px again, disabled inputs use a light fill instead of a heavy grey, and the button press animation is smooth.
