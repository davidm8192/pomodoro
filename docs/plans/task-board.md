# Plan: the task board

**Status:** planned, not started. Do this as the first piece of Phase 3, before the other living-room work.
**Decided with David (2026-12-21):** notes pinned anywhere; notes hold paper colour, a mini checklist, sessions spent and a due date; finished notes are stamped, then filed; the board opens as a simple pop-in.

## Why

Today the corkboard opens a plain list (`features/tasks/TasksDialog.tsx`). It works, but it doesn't feel like the board on the wall. The goal: you open the corkboard and see a corkboard, with paper notes you write on, move around and stamp when done.

## What it looks like

- **The board.** A large cork panel in a `Dialog` (`wide`, pop-in like settings). It has a wooden frame and the same cork texture as the wall sprite. The cork is its own grid of **board pixels**, drawn at a whole number of CSS pixels, like the world.
- **Notes.** Small paper squares with a pin at the top centre. They hold:
  - text in the body font;
  - a paper colour: cream, mint, pink or blue;
  - an optional checklist, shown as `2/5` on the note;
  - an optional due-date tag in the corner;
  - a tally of sessions spent, as pixel tally marks.
  Notes keep where you put them and may overlap a little. The note touched last sits on top.
- **A note pad** in the board's top corner. Clicking it, or pressing `n`, tears off a new note at the next free spot and opens it for writing.
- **The done box** in the bottom corner, a small wooden crate. Shows how many notes are filed. Opens a list of filed notes, newest first. Each can be put back on the board.
- **Narrow or short views.** Free placement doesn't fit a phone. Below `narrow:` the board becomes a neat column of the same notes in board order, with the pad and done box above it. Positions are kept, so the notes return when the window grows again.

## How it behaves

| Action | Pointer | Keyboard |
|---|---|---|
| Add a note | Click the pad | `n`, or the pad button |
| Edit a note | Click it: it lifts and opens in place, bigger, with all its fields | Enter on a focused note |
| Move a note | Drag it. It snaps to whole board pixels and settles with a one-pixel "pin" bounce | Focus a note and press `m` to pick it up, arrow keys to move it 4 board pixels, Enter to pin it |
| Tick a checklist item | Click its box | Space |
| Work on it | "working on" toggle in the open note. Only one note at a time. | Same |
| Finish | "done" in the open note: a DONE stamp lands with a thump, the note stays about one second, then slides into the done box | Same |
| Un-finish | Open the done box and choose "put back" | Same |
| Delete | In the open note or the done box, behind a confirm. Minutes studied on it still count, because history keeps them. | Same |

- **Sessions spent.** While a note is "working on", every finished study phase adds a tally mark to it. The count is derived: `focusEnded` writes `taskId` into the history record, and the tally counts records with that id. Nothing is ever edited after the fact.
- **Working-on note elsewhere.** The mini-window's "clock and tasks" view shows the working-on note and its checklist. The corkboard on the wall shows it pinned in the middle. The corner hint for the corkboard says "working on: …".
- **Due dates.** Shown, never enforced. A note due today gets a small red pin; a late one gets nothing extra (rule 4, never punish).
- **Motion.** The stamp, the slide into the box and the pin bounce are the only animations. All are whole-pixel steps, and with calm motion they are instant.

## Data (save version 3)

Bump `SAVE_VERSION` to 3 and add a migration from 2 (see `core/save/migrate.ts`):

```ts
task = {
  id, text, createdAt,
  color: "cream" | "mint" | "pink" | "blue",          // v2 tasks get "cream"
  at: { x, y },                                        // board pixels; v2 tasks get spread positions
  checklist: { id, text, done }[],                     // v2: []
  due?: "YYYY-MM-DD",                                  // a calendar day, never a time
  doneAt?: number,                                     // replaces `done`; set = stamped and filed
  touchedAt: number,                                   // stacking order
}
settings.workingOn?: taskId
focusRecord.taskId?: taskId                            // added going forward only
```

- `done: true` in v2 becomes `doneAt: createdAt`, since the real time isn't known.
- Rules live in `core/tasks/` as pure functions, with tests: `place`, `move` (clamped to the board), `nextFreeSpot`, `stamp`, `putBack`, `tallies(history)`, `onBoard`, `filed`.
- `TASK_MAX_LENGTH` stays at 120 for text. Checklists are capped at 8 items of 60 characters.
- Content: the paper colours, board size and pin sprites go in `content/` (`content/board.ts`) so a theme or shop item can add paper later.

## Build steps

Each step ends runnable, with one commit.

1. **Data and rules.** Save v3, the migration and its tests, the `core/tasks` functions and their tests. The existing list keeps working on the new shape.
2. **Board art.** Add to `scripts/sprites/generate.mjs`: the board frame and cork tile, four paper colours, pin, red pin, the DONE stamp, pad, crate (empty and with paper) and tally marks.
3. **Board and notes.** A `features/board/` folder: `BoardDialog`, `Note`, `NoteEditor`, `NotePad`, `DoneBox`. Placement uses pointer events with pointer capture, no drag library. Notes are real buttons with the hint system (`useHint`).
4. **Keyboard moving and the narrow column.**
5. **Working on, tallies and the mini-window view.** Record `taskId` on `focusEnded`. Update the wall corkboard sprite states to show the working-on note.
6. **Polish and checks.** The stamp and slide, reduced motion, the four required sizes, 200 notes for performance, and import and export of a v3 save.

## Done when

- Every action in the table works with a pointer and with the keyboard alone, at all four screen sizes.
- A v2 save opens with every task on the board, nothing lost.
- Two open tabs can't double-count a tally or lose a note.

## Still open (decide during step 3)

- Board size in board pixels: about 240×135 (16:9), shown at 2 or 3 CSS pixels per board pixel.
- Whether "clear finished" in today's list becomes "file all done".
