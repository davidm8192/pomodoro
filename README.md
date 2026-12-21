# Pomodoro Time!

A cozy, game-like pomodoro timer. Pick your sessions, step inside a wooden cabin, and study alongside a pixel-art companion. The timer keeps accurate time while you work in other tabs, picks up where it was if you refresh, and can pop out into a small window that floats over everything else.

## Run it

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

| Command | Does |
|---|---|
| `npm run lint` / `npm run typecheck` / `npm test` | Checks |
| `npm run build` | Static site in `out/`, ready for any host |
| `npm run preview` | Serves `out/` locally |
| `npm run sprites` | Redraws the placeholder art in `public/sprites/` |

## How it's put together

- [`docs/DESIGN.md`](docs/DESIGN.md): the world, the rules for how it looks and behaves, and why
- [`docs/ROADMAP.md`](docs/ROADMAP.md): what comes next
- [`CLAUDE.md`](CLAUDE.md): folder boundaries and conventions

### Add or replace art

Draw at 1:1 scale, where the whole room is 320×180 pixels. Put the PNG in `public/sprites/`, with animation frames side by side, and describe it in `content/items.ts` or `content/companions.ts`. To replace a placeholder, overwrite its file and remove its entry from `scripts/sprites/generate.mjs`.

Your progress is saved in your browser. There are no accounts yet, but settings can save a copy to a file and load it elsewhere.

### Browsers

| | Mini-window |
|---|---|
| Chrome, Edge, Firefox 151+ | Clock, companion or tasks, with controls |
| Safari | Clock only, shown as a floating video |

## Fonts

Pixelify Sans, Press Start 2P and Atkinson Hyperlegible Next (for the plain-font setting) come from Google Fonts, under the SIL Open Font License.
