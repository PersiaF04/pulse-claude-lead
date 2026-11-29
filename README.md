# Pulse

Pulse is a team check-in board: each person adds a short check-in (what they did, what's next, any blocker, a mood from 1 to 5), and the whole team sees today's board in one place.

## Run it

Requires Node 22 (the version CI uses).

```sh
npm ci          # install exact dependencies
npm run dev     # start the app locally with Vite
npm test        # unit tests (Vitest)
npm run e2e     # Playwright smoke tests (installs Chromium first)
npm run ci      # everything CI runs: typecheck, lint, unit, build, e2e
```

## Where data lives

There is no backend. Check-ins are stored in the browser's `localStorage` under the key `pulse:v1`, through the storage module in `src/lib/storage.ts`.

- On first run, the app seeds realistic sample data so the board is never empty.
- To reset to the sample data, delete the `pulse:v1` key in your browser's devtools (Application → Local Storage) and reload. The app re-seeds on the next load.

## Standup mode keyboard map

Standup mode presents the board full-screen, one person at a time, with a timer per person.

| Key | Action |
| --- | --- |
| `→` or `Page Down` | Next person |
| `←` or `Page Up` | Previous person |
| `Home` | First person |
| `End` | Last person |
| `Space` | Pause or resume the timer |
| `Esc` | Close Standup mode |

## Stack

Vite, React, and TypeScript; Tailwind CSS v4 with custom design tokens; owned shadcn-style components built on Radix primitives; Motion for transitions; Vitest and Testing Library for unit tests; Playwright and axe for end-to-end checks.

## Accessibility

Pulse commits to WCAG 2.2 AA. Focus is always visible, Standup mode is fully keyboard-operable, and reduced-motion preferences are respected: animations collapse to simple fades.

## Project layout

```
src/
  components/   UI by feature: board, checkin, standup, history, summary, mood, layout, states, ui
  lib/          pure logic and the storage module (storage.ts, board.ts, summary.ts, seed.ts)
  state/        CheckInsProvider and the useCheckIns hook
  test/         shared test fixtures and setup
e2e/            Playwright end-to-end tests
```
