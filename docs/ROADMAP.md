# Roadmap

Phase 1 (the foundation refactor) set up the structure described in `CLAUDE.md`. What follows it:

| Phase | Delivers | Done when |
|---|---|---|
| **2. Useful every day** | Settings panel (mockup 2) with custom times, alarm and theme. Alarm sounds and notifications. **Mini-window** in three sizes plus the Safari fallback. Working corkboard. Save-file export and import. | You can study a full day in other tabs and never go back to check the time |
| **3. A living room** | Companion states (study, break, sleep, celebrate). Time of day and weather in the window. Ambience mixer, radio with playlist link, auto-follow in Chrome. Rearrange mode with snapping and collision. Journal stats. | The room feels personal and changes through the day |
| **4. The shop** | Second door, vendor, shop scene, acorn balance, buying and placing, and a first set of about 20 items | Study → earn → buy → place works end to end |
| **5. Accounts** | Google sign-in, sync, local-to-account merge, delete my data, privacy page | Two devices converge with no lost or doubled sessions |
| **6. Desktop companion** | Tauri app: mascot and clock on your screen, always on top, menu bar control | Installs and stays in sync with the web app |
| **7. Make it yours** | More companions and themes, bring-your-own companion (upload an image), seasonal items, phone layout | New content ships without code changes |

**Check at the start of each phase**
- **Phase 2:** prototype the mini-window first. It carries the most technical risk: fonts, styles and minimum size across Chrome and Firefox.
- **Phase 3:** re-read the Spotify embed terms and settle the one-provider question.
- **Phase 5:** re-confirm Firebase limits. Merge rules: history and ledger combine by id; settings and rooms take the newest edit.
- **Phase 6:** distributing outside the browser costs money (Apple's developer programme is $99 a year; Windows signing not priced yet). Decide then whether it is worth it.
