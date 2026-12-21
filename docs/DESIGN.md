# Design framework

## World

Three places. Moving between them is always a door transition, never a page load.

| Place | Role | When available |
|---|---|---|
| **Outside** | The menu. The existing light blue becomes the sky, so the mockup still holds. | No session running |
| **Cabin** | The wooden study room with the timer | Always |
| **Shop** | Vendor and decorations | Breaks and after a session. During study its sign reads "closed". |

If a break ends while the user is in the shop, the bell rings and the mascot walks home.

## Objects are the interface

| Object | Does |
|---|---|
| Alarm clock on desk | Pause, resume, skip |
| Cabin window | Opens the floating mini-window. Shows the real time of day. |
| Corkboard | Tasks and goals. One note is pinned per open task, up to five. Becoming a real board: see `docs/plans/task-board.md`. |
| Radio | Ambience and playlist link |
| Journal | Stats |
| Wardrobe | Companion and theme |
| Toolbox | Rearrange mode |
| Exit door / shop door | End session / visit shop |

Functional objects are free and always owned. The shop sells only decoration and variants.

## Rules for every future change

1. **One pixel grid.** The world is **320×180** art pixels, scaled in whole device pixels. The existing mascot is exactly 37×34 and the gear 21×21 once downsampled, and the mockup proportions match this size. No rotated or fractionally scaled sprites. The one exception is slow background drift, which moves by whole device pixels because whole art pixels would visibly tick. This replaces the mockup's mix of pixel sizes and the mascot's 8° tilt.
2. **Interactive means outlined.** A pixel outline and a 1px lift on hover or focus, and a press when clicked. Objects wear no labels: the corner hint names them (see "Discovery").
3. **Quiet while studying, lively on breaks.** During study, at most two things move besides the countdown: today, the companion and the clouds in the window. Rewards, parcels and celebrations wait for the break.
4. **Never punish.** No lost streaks and no decay.
5. **Every object has a plain equivalent.** Objects are real buttons, reachable by keyboard. Respect reduced motion and offer a readable-font option.
6. **World is pixels, panels are readable.** Text is set by role, never by font (see "Type"). Panels keep the cream/green/tan look, but with stepped pixel corners and hard shadows instead of soft rounded ones.

## Small windows

The app is often a thin strip beside someone's work, so small is a normal size, not an edge case. Everything must be usable without scrolling down to 320×380.

Sizes are measured on the `Stage`, not the browser window, so the same views work inside a floating window. There are three size classes, usable as Tailwind variants:

| Class | When | What changes |
|---|---|---|
| `narrow:` | under 40rem wide | Panels fill the width, labels use their brief form |
| `short:` | under 42rem high | Stacks become rows, decoration shrinks |
| `tiny:` | under 24rem high | Only what's needed to use the screen |

In order of preference, when space runs out:

1. **Reflow.** Turn a stack into a row, or let a box stretch.
2. **Abbreviate.** Use the brief wording ("skip" for "skip to break") and keep the full wording for screen readers.
3. **Drop decoration.** The subtitle and the peeking companion go before any control does.
4. **Scroll.** A last resort, never the plan. The exception is the middle of a dialog, where a list or settings can scroll while the title and buttons stay put.

Never shrink text below 1rem, or a control below 36px wide and 44px high. (Objects in the room can be smaller, because the HUD has a full-size button for each.)

**The room** shows in full whenever art pixels can be at least 2px. Below that it zooms in on the scene's `focus` columns and crops the sides. Objects mostly out of view become plain scenery, so whatever they do must also have a button in the HUD.

A fourth class, `roomy:` (72rem wide and up), is only for extras that sit beside the centred controls, such as the corner hint.

## Living backgrounds

Scenes should breathe without asking for attention.

- **One cause, many effects.** Outside, a single gust rolls through: grass tips bend, flowers lean and the field catches the light, in order. Nothing wiggles on its own.
- **Slow.** Gusts take about six seconds to cross. Near clouds move about two art pixels a second and far ones half that.
- **Seamless.** Loops end where they begin, with no visible restart.
- **Optional.** Reduced motion stops all of it, and every scene must look complete standing still.

## Controls

Every control lightens its face on hover and focus (`face`, with `--tone`). Hover effects apply only to real pointers, since on touch screens they stick after a tap. Then one of two feels, both in `app/globals.css`:

| Feel | Utility | Use for |
|---|---|---|
| Lifts one pixel on hover, sets down when pressed | `lift` | Every ordinary button, tabs included |
| Stays put, sinks into its shadow when pressed | `press` (`Button still`) | Small corner controls such as close, where lifting looks jumpy |

**Tabs are buttons.** They use `Button` like everything else, and the open tab is the `chosen` tone (green). They have no extra motion or size change. All panels of a `Tabs` are laid out in one grid cell and only the current one is visible, so switching never resizes the dialog. Tabs with long names give a brief one for narrow views.

## Discovery

Objects don't carry name labels: the room should be explored, not read. Pointing at or focusing anything interactive shows the **corner hint** (`features/hud/ObjectHint.tsx`): a small dark tag with the object's name and, below it, what it does right now ("alarm clock / pause"). It sits bottom-right, beside the buttons when the view is `roomy:` and just above them otherwise.

- Every object and corner icon reports itself with `useHint()` from `stores/ui.ts`. Its `aria-label` stays, so screen readers lose nothing.
- An object that can't be used right now shakes its head once when clicked, and its hint says why.
- Controls in the mini-window don't set the main page's hint.

## Type

Components ask for a role, never a font or a size: `type-display`, `type-subtitle`, `type-title`, `type-heading`, `type-label`, `type-button`, `type-button-large`, `type-body`, `type-body-large`, `type-digits`. The pairing in `content/type.ts` gives each role a family, size, short-view size, tracking, weight and case. `applyLook()` writes them as CSS variables, which the utilities read. The readable-font setting swaps every role but the decorative ones (display, subtitle, digits) for Atkinson Hyperlegible Next.

The look is **Pixelify Sans for everything but digits**, and **Press Start 2P for digits** at multiples of 8px, its own grid. Hierarchy comes from size, weight and spacing: titles and headings are bold and spaced out, body text is plain. In December 2026 Jersey 10, Tiny5, Tiny5 Duo and Galmuri were tried as title and body fonts, and David kept Pixelify as the cleanest. Changing fonts later means editing the pairing only.

## Themes

A theme is data: seven colours plus an optional `light`, which is multiplied over the world so one set of art suits every time of day. The timer digits sit above the light so they always glow. Tests check that text stays readable in every theme.

## Colour

Keep the seven existing colours under semantic names (`--sky`, `--panel`, `--field`, `--button`, `--ink`, `--ink-soft`, `--title`) and add a wood ramp built around the existing brown:
`#3A2620 · #5D4237 · #8A5A3C · #B07A4E · #D2A06D · #EBCB98`.
The mockup's brown digits would vanish on wood walls, so the timer becomes **cream digits on a dark wooden sign**.

## Cabin layout (art pixels, wall meets floor at y=132)

| Item | x | y | Zone |
|---|---|---|---|
| Timer sign (inside of the board 48 high, 7px around the text) | 60–260 | 6–62 | wall, fixed |
| Exit door (40×52, wide enough for the mascot) | 16–56 | 80–132 | wall, fixed |
| Window | 72–112 | 65–99 | wall |
| Desk, with seat and surface anchors | 126–187 | 110–160 | floor |
| Companion, seated | 138–175 | 78–112 | seat |
| Corkboard | 200–252 | 70–120 | wall |
| Shop door | 266–306 | 80–132 | wall, fixed |

Wall and floor tiles extend past the 320×180 stage to fill any window shape.

## Economy

- 1 acorn (working name) per whole minute studied, written when a study phase ends or is skipped. Pauses and breaks earn nothing, and credit never exceeds the planned length, so a computer left asleep cannot earn extra.
- Starting prices: small 30, medium 100, large 300. That is roughly one session, one day and three days.
- The balance is the sum of an append-only ledger, so syncing devices can't lose or double-count anything.
- Cosmetic and single-player, so client-side trust is fine.

## The tab-switching answer

| Layer | Works in | Phase |
|---|---|---|
| Countdown in the tab title | All browsers | 1 |
| Alarm sound and desktop notification | All desktop browsers | 2 |
| **Floating mini-window**: clock / clock + mascot / clock + tasks | Chrome, Edge, Firefox 151+ | 2 |
| Video-style mini-window (display only) | Safari, which lacks the API | 2 |
| Desktop companion on your screen | macOS, Windows | 6 |

- The mini-window shares the page's state and shows a close-up of the user's own cabin. Squeezed very small, it keeps only the clock.
- Closing or refreshing the main tab closes it. The browser decides where it appears.
- Alarms ring only when time runs out, never after a skip or for something that ended while the computer slept. The tune rises for a break and falls for a return to study.
- Browsers only open the window after a click, so **the Start button opens it** when that setting is on.
- Chrome can also open it automatically on tab switch, but only while our own audio is audibly playing. Turning on cabin ambience therefore enables auto-follow. Playlist embeds don't count.

## Data and cost: $0

- **Local first.** Everything works signed out and is saved in the browser. Sign-in only adds sync.
- **Sync (Phase 5): Firebase free plan.** It includes Google sign-in and 50K reads / 20K writes per day, and needs no card. Chosen over Supabase, whose free projects pause after a quiet week, a bad fit for a hobby project.
- **No server code.** The site is a static export: free to host anywhere, and reusable inside the desktop app.

## Music constraints

- Spotify login is capped at 5 named users for individual developers.
- Its embed terms forbid tying music to game features, covering or altering the player, and combining it with another service's streams.
- So the radio opens a plain, unmodified player panel. Music never earns acorns, and our own loops stop while it plays.
- Supporting both Spotify and YouTube links may breach the "another service" clause. Default is Spotify only; revisit at Phase 3.
