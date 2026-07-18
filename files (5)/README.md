# Digital Rain Clock

Matrix-style falling characters on your new tab page. Every ~8 seconds the rain briefly resolves into blocky digits showing the current time, holds for 2 seconds, then scatters back into rain.

No permissions requested at all — this is just a new-tab override with a canvas animation. Lightest footprint of anything we've built so far.

## Load it (unpacked, for testing)
1. Open `chrome://extensions`
2. Toggle **Developer mode** on
3. Click **Load unpacked**, select this `digital-rain-clock` folder
4. Open a new tab — rain should start immediately, and resolve into the time within 8 seconds

## How the "assemble into time" trick works
- The screen is a grid of cells (18px each). Each column has a falling character, classic Matrix style, with a translucent black overlay each frame to create the fading trail.
- A hardcoded 5x7 bitmap font (digits + colon) is used to compute which grid cells should be "lit" to spell out `HH:MM:SS`, centered on screen.
- A simple state machine cycles: 8s of plain rain → 0.6s fade-in of the time overlay → 2s hold → 0.6s fade-out → back to rain. The overlay is a separate translucent layer drawn on top of the rain, not the rain characters literally moving into place — this was the pragmatic choice over physically tweening individual falling characters to target pixels, which is a lot more code for a visual difference that's hard to notice at rain speed.

## Known trade-offs (fine for v1)
- **Digits, not glyph-perfect Matrix numerals** — the bitmap font is a basic LED-style 5x7 font, not the stylized Matrix digit look. Good enough for screenshot bait; a designer pass on the font shapes would sharpen it further.
- **The overlay is additive, not "recruited from the rain"** — technically simpler than morphing existing falling characters into position, and looks close enough at speed, but if you look for it, you can tell it's a separate layer rather than the same characters relocating.
- **Frame rate capped at 30fps** intentionally, since this can sit open in a tab for hours — uncapped `requestAnimationFrame` would burn more CPU for no visible benefit at this animation speed.
- **Very narrow windows** may clip the time display at the edges if the window is too small to fit all 8 characters — fine for a normal browser window, worth knowing if you ever embed this somewhere unusual.

## Easy next tweaks
- Swap `RAIN_CHARS` for different symbol sets (pure katakana, pure binary, etc.)
- Change `CELL_SIZE` to make the rain denser/sparser
- Add a click-to-reveal-now interaction instead of waiting for the timer
- Swap the bitmap font for something closer to the real Matrix digit style if you want to sharpen the look
