# Pomodoro Time!

A cozy pixel-art study room with a pomodoro timer. Design decisions live in `docs/DESIGN.md`, upcoming phases in `docs/ROADMAP.md`. Read both before adding a feature.

## Commands

`npm run dev` · `npm run lint` · `npm run typecheck` · `npm test` · `npm run build` (static export to `out/`) · `npm run sprites` (regenerate placeholder art)

Keep ESLint on 9 and TypeScript on 6.0 until `eslint-config-next` supports newer majors.

## Folders

| Folder | Holds | May import |
|---|---|---|
| `core/` | Timer, economy and save rules. Plain TypeScript, no React or DOM. Current time is always a parameter. | nothing else here |
| `content/` | Data only: scenes, items, companions, themes, copy | `core` |
| `platform/` | Browser adapters: storage, worker ticker, theme, tab title | `core`, `content` |
| `stores/` | Zustand stores joining the above | `core`, `content`, `platform` |
| `ui/` | Generic controls | `content` |
| `world/` | Stage, sprites, scenes, companion | all but `features` |
| `features/` | Menu, HUD, object behaviours | everything |
| `app/` | One route. No server code: the site is a static export. | everything |

Adding an item, theme or companion must only touch `content/` and `public/sprites/`. If it needs a component change, the component is wrong.

## Design rules

1. **One pixel grid.** The world is 320×180 art pixels at a whole-device-pixel scale. Size and position everything in art pixels through `--px`. No rotated or fractionally scaled sprites.
2. **Interactive means outlined.** Dark outline, 1px lift and a name label on hover or focus.
3. **Quiet while studying, lively on breaks.** At most two things move during study, besides the countdown.
4. **Never punish.** No lost streaks, no decay.
5. **Every object has a plain equivalent.** Real buttons, keyboard reachable, reduced motion respected.
6. **World is pixels, panels are readable.** Press Start 2P for digits, Pixelify Sans for labels, stepped corners and hard shadows.

## Building a screen

- Put it inside `Stage` and adapt with `narrow:`, `short:` and `tiny:`. Don't use `sm:`/`md:` or `vh`/`vw` for layout: they measure the browser window, not the space the view has.
- Check it at 1440×900, 900×420, 375×812 and 320×380. No scrolling, nothing clipped.
- Paint control surfaces with `lift` and `face` (set `--tone`) so hover and focus match everywhere.
- Use `Dialog`, `Section`, `NumberField`, `Select`, `Toggle` and `Tabs` from `ui/` for panels.
- Set `--focus` on any new background so the keyboard focus ring stays visible.
- Anything shown in the mini-window runs in another document: take `window` from `element.ownerDocument.defaultView`, and don't rely on `requestAnimationFrame` or the main page being visible.
- Animate backdrops through data (`anim`, `driftMs`) and gate any other motion on `useCalmMotion()`.

## Testing the mini-window

Automated panes often block picture-in-picture, so test it in real Chrome or Firefox (151+). Safari gets the video clock in `platform/videoClock.ts`. To see that path in Chrome, delete `documentPictureInPicture` from `window` before the page loads.

## Data

- Saves are versioned (`core/save/schema.ts`). Changing the shape means bumping `version` and adding a migration.
- `history` and `ledger` are append-only with stable ids. Never edit or delete entries; balances and ownership are derived.
