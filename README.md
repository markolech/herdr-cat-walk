# herdr-cat-walk

A chubby pixel cat for [Herdr](https://herdr.dev). It walks across the bottom of the window when the agent you are looking at has been working for 15 seconds.

![Cat walk](preview.png)

## Install

Ask your agent in Herdr: "add the mod at github.com/markolech/herdr-cat-walk". Or by hand:

```sh
git clone https://github.com/markolech/herdr-cat-walk
cp -R herdr-cat-walk/mods/cat-walk herdr-cat-walk/mods/cat-watch ~/.config/herdr-app/mods/
```

Then open the command palette and pick **Cat watch: on / off** once. It stays on after a restart.

## Use

- Automatic: the cat walks once each time the focused agent works for 15 seconds.
- Now: palette, **Cat walk**.
- Stop a walk: click anywhere.
- Off: palette, **Cat watch: on / off**.

No layout change, no programs, no network.

How it is built and what to watch out for: [RECIPE.md](RECIPE.md).
