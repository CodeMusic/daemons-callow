# Where things live

| Path | What |
|---|---|
| `App.tsx`, `index.ts` | The app's frame: which screen is up, and the way between them |
| `src/site.ts` | The house's site, the only door: `/api/school` as a member or a visitor |
| `src/session.ts` | Who is learning: the one sign-in (daemons-kit) or DAEBOOK's visitor |
| `src/course.ts` | A member's own course (stage 4): the site's course routes, what comes next, asking again while the teacher works, a paper handed in |
| `src/diagram.ts` | A lesson's diagram (five shapes the teacher names), checked and worked out into the rows the screen draws |
| `src/book.ts` | THE BOOK's small markdown, read into blocks without React |
| `src/screens/` | The screens; they lay out what `src/` works out |
| `test/` | vitest, run in Node: no phone needed |
| `assets/` | The icon (THE SCHOLAR at the board) and the splash (the Owl alone), from DAEMONS `gfx/apps/` (`tools/gencallowicon.py`, DRAFT) |
| `docs/` | How to put a build on TestFlight |
| `.claude/skills/` | skills a Claude Code session here can use: `handoff/`, how to write or receive a work handoff |
| `.github/workflows/` | CI: typecheck and tests |
| `app.json` | Expo's config: bundle id, the shared keychain group, privacy |
| `plugins/withScenes.js` | the Expo config plugin that gives iOS 27 its scene life cycle (the companion's own, copied unchanged) |
| `CLAUDE.md`, `README.md`, `LAYOUT.md` | The agreement, the front page, this map |
