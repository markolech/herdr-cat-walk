// A pixel cat walks across the bottom of the window once, then the overlay closes.
// Open it from the palette ("Cat walk"). The overlay covers the window: a click ends it early.
// Legs and tail: .frames() per sprite row (rows share one native clock, so they stay in step).
// The walk: a 30 fps timer moves the cat from the left edge to the right edge.
import { View, div } from "gpui-kit";
import { v_flex } from "gpui-base";
import { props, closeOverlay, settings, checking } from "herdr";

const WALK_MS = 9000; // one crossing
const STEP_MS = 130; // one leg frame
const PX = 11; // font size of one sprite cell
const CAT = 200; // px, sprite width (28 cells)
const FUR = "#e8954a";
// ROWS[row][frame]: a 28 x 16 pixel chubby cat facing right, two pixels per character.
const ROWS = [[" ▄▀▀▄             █▄    ▄█  ", " ▄▀▀▄             █▄    ▄█  ", "▄▀▀▄▄             █▄    ▄█  ", "▄▀▀▄▄             █▄    ▄█  "], ["█  ▄▀            ▄████████▄ ", "█  ▄▀            ▄████████▄ ", "█ ▄▀▀            ▄████████▄ ", "█ ▄▀▀            ▄████████▄ "], ["█ █    ▄▄▄▄▄▄▄▄▄▄███▄███▄██ ", "█ █    ▄▄▄▄▄▄▄▄▄▄███▄███▄██ ", "█ █    ▄▄▄▄▄▄▄▄▄▄███▄███▄██ ", "█ █    ▄▄▄▄▄▄▄▄▄▄███▄███▄██ "], [" ▀█ ▄████████████████████▀  ", " ▀█ ▄████████████████████▀  ", " ▀█ ▄████████████████████▀  ", " ▀█ ▄████████████████████▀  "], ["   █████████████████████    ", "   █████████████████████    ", "   █████████████████████    ", "   █████████████████████    "], ["   ▀███████████████████▀    ", "   ▀███████████████████▀    ", "   ▀███████████████████▀    ", "   ▀███████████████████▀    "], ["   ▄█▀  ▀█▄    ▄█▀  ▀█▄     ", "    ██  ██      ██  ██      ", "    ▀█▄ ▀█▄     ▀█▄ ▀█▄     ", "    ██  ██      ██  ██      "], ["  ▄█▀    ▀█▄  ▄█▀    ▀█▄    ", "    ██  ██      ██  ██      ", "     ▀█▄ ▀█▄     ▀█▄ ▀█▄    ", "    ██  ██      ██  ██      "]];

export default class CatWalk extends View {
  init(_props, cx) {
    this.width = 0;
    this.height = 0;
    this.startAt = 0;
    this.x = -CAT;
    if (checking()) return;
    // Native .transition("left") did not animate in this overlay (tested 2026-11-26),
    // so the walk moves by a timer at about 30 fps. It runs only for the 9 s walk.
    cx.timer.every(33, (cx) => {
      if (!this.width) return;
      if (!this.startAt) this.startAt = Date.now();
      const t = (Date.now() - this.startAt) / WALK_MS;
      if (t >= 1) return this.leave();
      this.x = -CAT + (this.width + CAT) * t;
      cx.notify();
    });
  }

  leave() {
    const id = props()?.overlay;
    if (id) closeOverlay(id);
  }

  render() {
    const zoom = Number(settings()?.zoom) || 1;
    const root = div()
      .id("root")
      .size_full()
      .relative()
      .on_mouse_down("left", (_e, cx) => { cx.stop_propagation(); this.leave(); })
      .on_size_change((size, cx) => {
        const w = size.width / zoom;
        const h = size.height / zoom;
        if (Math.abs(w - this.width) > 1 || Math.abs(h - this.height) > 1) {
          this.width = w;
          this.height = h;
          cx.notify();
        }
      });
    if (!this.width) return root;
    const sprite = v_flex()
      .font_family("JetBrains Mono")
      .text_size(PX)
      .line_height(1)
      .text_color(FUR)
      .children(ROWS.map((frames, i) => div().id(`cat-row-${i}`).whitespace_nowrap().frames(frames, STEP_MS)));
    return root.child(
      div()
        .id("cat")
        .absolute()
        .top(Math.max(0, this.height - 125))
        .left(this.x)
        .child(sprite),
    );
  }
}
