// Invisible watcher. When the agent you look at has been "working" for 15 s,
// the cat walks once (mods/cat-walk). Once per working stretch.
// It lives in a kept overlay window (key "cat-watch"), so it comes back on every
// Herdr start with no layout change. Palette "Cat watch: on / off" toggles it.
import { View, div } from "gpui-kit";
import { agents, openOverlay, window, checking } from "herdr";

const WAIT_MS = 15000;

export default class CatWatch extends View {
  init(_props, cx) {
    this.stretch = null; // { address, since, walked }
    if (checking()) return;
    // A 1 s check with no redraw: cheap. It only opens the cat when due.
    cx.timer.every(1000, () => this.tick());
  }

  tick() {
    const a = agents().find((x) => x.focused);
    if (!a || a.status !== "working") {
      this.stretch = null;
      return;
    }
    if (!this.stretch || this.stretch.address !== a.address) {
      this.stretch = { address: a.address, since: Date.now(), walked: false };
      return;
    }
    if (this.stretch.walked || Date.now() - this.stretch.since < WAIT_MS) return;
    if (!window()?.visible) return;
    this.stretch.walked = true;
    openOverlay({ mod: "cat-walk", kind: "window", frame: "none", at: { x: 0, y: 0 }, width: 1, height: 1 });
  }

  render() {
    return div().id("cat-watch").size(0);
  }
}
