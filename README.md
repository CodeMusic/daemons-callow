# CALLOW SCHOOL

The DAEMONS house school as an iPhone app: the house course (the game's lessons and THE TEXTBOOK), taught the house way,
**THE BOARD, THEN THE BOOK**, with a midway quiz, a final exam and a certificate at 80 (B-). Its teacher is
PERIHELION (DRAFT). DAEMONS is said DAY-mons.

One of the daemon apps (DAEMONS `docs/superpowers/specs/2026-12-14-daemon-apps-suite-design.md`, plan stage 3.4). It
shares the cast, the components and the one sign-in with the others through
[daemons-kit](https://github.com/CodeMusic/daemons-kit), and talks only to the house's site (`/api/school`,
daemons-eudaimonia `src/school.ts`). Members sign in with the site's own account, or say yes to "Sign in as @name?" when
another daemon app is signed in; anyone else can VISIT with DAEBOOK's visitor profile and take the house course.

A certificate is not a real qualification: it says so on its public page.

```sh
npm ci
npm test && npm run typecheck
EXPO_PUBLIC_CALLOW_SITE=https://your-site npx expo run:ios
```

TestFlight: [docs/TESTFLIGHT.md](docs/TESTFLIGHT.md). Where things live: [LAYOUT.md](LAYOUT.md).
Every word on a screen is DRAFT.
