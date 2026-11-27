# Cat walk

A chubby orange pixel cat walks across the bottom of the Herdr window while you wait for an agent. Its legs step and its long tail flicks. It walks once, from the left edge to the right edge in 9 seconds, then goes away. Two mods: `cat-walk` draws the walk, `cat-watch` starts it by itself when the agent you are looking at has been working for 15 seconds.

![Cat walk](preview.png)

## What you see

- Nothing, until the agent in the focused pane has reported `working` for 15 seconds.
- Then a cat 28 x 16 pixels (about 200 px wide, about 90 px tall at zoom 1) enters at the left edge, about 125 px above the bottom of the window, and walks right at an even speed. It is gone at the right edge after 9 s.
- Fur color `#e8954a`. The sprite is drawn with half-block characters (`█ ▀ ▄`) in JetBrains Mono at 11 px, line height 1, two pixels per character, 8 text rows.
- Shape: round chubby body, round head with two pointed ears and two eyes (eye pixels are holes), long tail that curls up over the back, four legs 4 pixels long.

## How it behaves

- Four frames, 130 ms apart: legs stride, legs together, legs stride the other way, legs together. The tail tip moves between frames 1–2 and 3–4.
- `working` for 15 s on the focused agent starts one walk. The cat does not walk again until that agent stops working (any other status) and starts again, or focus moves to another agent that is working.
- No walk while the window is hidden.
- While the cat walks, a transparent window covers the Herdr window. Typing still goes to the terminal. The first left click ends the walk at once; that click does not reach what is under it.
- Palette: "Cat walk" walks the cat now. "Cat watch: on / off" turns the automatic watcher on or off.
- `idle`, `blocked` and `done` do nothing.

## Built from

- No layout change. Both mods are `"place": "none"`.
- `cat-watch`: `mod.json` overlay `{ kind: "window", frame: "none", key: "cat-watch", keep: true, at: {x: 0, y: 0} }`, so `mod.open` opens it as a window of zero size that Herdr reopens on each start. It renders `div().size(0)`. A `cx.timer.every(1000)` with no redraw reads `agents().find(a => a.focused)`, tracks how long it has been `working` (by `address`), and when due calls `openOverlay({ mod: "cat-walk", kind: "window", frame: "none", at: {x: 0, y: 0}, width: 1, height: 1 })`. It checks `window()?.visible`.
- `cat-walk`: `mod.json` overlay is the same full-window, frameless window, so the palette entry can open it with `mod.open`. The root is `size_full().relative()`, reads its size with `on_size_change` (divide by `settings().zoom`), and ends on `on_mouse_down("left")` with `stop_propagation`. The cat is an `absolute()` div at `top(height - 125)` and `left(x)`. Inside it, a `v_flex` holds one `div().frames(rowFrames, 130)` per sprite row. A `cx.timer.every(33)` moves `x` from `-200` to the window width over 9000 ms, calls `cx.notify()`, and then `closeOverlay(props().overlay)`.
- Commands: `mod.open`. Functions: `agents`, `openOverlay`, `closeOverlay`, `props`, `settings`, `window`, `checking`.
- No programs run, no network, no files read or written.

## Watch out

- `frames()` text with `\n` does not make new lines: use one `frames()` element per row. Rows share one clock, so they stay in step.
- `line_height(n)` is a multiple of the font size, not px. `line_height(11)` spreads the rows far apart, off the window.
- `loop("left", ...)` follows a shared clock, not the moment the element appears, so its start point and direction differ each time. Do not use it for a one-time walk.
- `transition("left", ...)` did not animate inside the overlay window in this version: the cat jumped to its target, off screen. The walk uses a 33 ms timer instead, only for the 9 s it runs.
- A `popup` overlay sizes to its content and ignores a height share, and opens at the pointer. Use `kind: "window"` with `width: 1, height: 1`.
- `bottom()` on the absolute cat did not place it; `top(height - 125)` does.
- The eye holes show what is behind the cat.
- The watcher only follows the focused agent, not every agent.

## Done when

- `herdr-app check mods/cat-walk` and `herdr-app check mods/cat-watch` pass.
- Palette "Cat walk": the cat enters at the left, steps and flicks its tail, crosses in about 9 s, and `herdr-app status` shows no `cat-walk` overlay after that.
- A click during the walk ends it at once.
- Palette "Cat watch: on / off" once, then start an agent task that runs longer than 15 s in the focused pane: the cat walks once at about 15 s and does not walk again during that task.
- After a restart of Herdr, `herdr-app status` lists the `cat-watch` overlay without opening it again.
