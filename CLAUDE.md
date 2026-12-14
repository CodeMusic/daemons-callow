# daemons-callow: working agreement

CALLOW SCHOOL's iPhone app. The design is DAEMONS `docs/superpowers/specs/2026-12-14-daemon-apps-suite-design.md`; the
plan is `docs/superpowers/plans/2026-12-14-daemon-apps-suite.md`, stages 3 and 4. Sessions are rooted in DAEMONS: its
`CLAUDE.md` binds here too.

- **Public.** Nothing personal, no key, no secret of the game's, nothing of Nintendo's.
- **The site is the only door.** The app talks to `/api/school` and DAEBOOK's visitor route on the house's site, and to
  `/api/apps/*` through daemons-kit's sign-in. Marks are given by the site, never by the app.
- **What the app shares comes from daemons-kit** (the cast, the components, the one sign-in), pinned by tag. Move the pin
  here, in its own commit; never copy the kit's code in.
- **Logic before layout.** What a screen shows is worked out in `src/` without React, and tested in `test/`; `src/screens/`
  only lays it out.
- **[LAYOUT.md](LAYOUT.md) is the map.** Keep it true in the same commit as any folder change.
- `npm test` and `npm run typecheck` clean before a commit.
- Tickets are the companion's `C-` ids (app lane), held in Redmine; commit messages cite them.
- DAEMONS is said **DAY-mons**: every line handed to a voice goes through `sayable()`. Every word on a screen is DRAFT.
