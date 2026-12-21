# Roadmap

Phase 1 (the foundation) and Phase 2 (useful every day) are built, followed by a design pass (December 2026):

- Settings tabs are ordinary lift buttons, and the dialog keeps one size across tabs.
- Room objects lost their hover labels; a corner hint names whatever you point at.
- Text is set by role (`content/type.ts`). Pixelify Sans stays the font, after trying Jersey 10, Tiny5 and Galmuri.
- Small fixes: a still close button, more room inside the timer sign, tighter stepper values.

What follows:

| Phase | Delivers | Done when |
|---|---|---|
| **3. A living room** | **First, the task board** (`docs/plans/task-board.md`, decided with David). Then companion states (study, break, sleep, celebrate). Time of day and weather in the window. Ambience mixer, radio with playlist link, auto-follow in Chrome. Rearrange mode with snapping and collision. Journal stats. | The room feels personal and changes through the day |
| **4. The shop** | Second door, vendor, shop scene, acorn balance, buying and placing, and a first set of about 20 items | Study → earn → buy → place works end to end |
| **5. Accounts** | Google sign-in, sync, local-to-account merge, delete my data, privacy page | Two devices converge with no lost or doubled sessions |
| **6. Desktop companion** | Tauri app: mascot and clock on your screen, always on top, menu bar control | Installs and stays in sync with the web app |
| **7. Make it yours** | More companions and themes, bring-your-own companion (upload an image), seasonal items, phone layout | New content ships without code changes |

**Check at the start of each phase**
- **Phase 3:** auto-follow on tab switch reuses `openMiniWindow()` through a media session handler. Also re-read the Spotify embed terms and settle the one-provider question.
- **Phase 5:** re-confirm Firebase limits. Merge rules: history and ledger combine by id; settings and rooms take the newest edit.
- **Phase 6:** distributing outside the browser costs money (Apple's developer programme is $99 a year; Windows signing not priced yet). Decide then whether it is worth it.
