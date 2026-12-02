# Donny Le — portfolio

A Next.js 15 (App Router) + React 19 + TypeScript site: an illustrated watercolor park scene with 3D blanket objects
built with React Three Fiber, and a plain 2D `/work` page for recruiters. Node 22 is required (`nvm use`). Check docs
for the installed versions before relying on remembered APIs; Next, R3F and drei all change between majors.

The site is built in seven review-gated phases. Build only the phase you were asked for.

## Commands

| Command            | What it does                                                         |
| ------------------ | -------------------------------------------------------------------- |
| `npm run dev`      | Dev server on :3000                                                  |
| `npm run check`    | Typecheck, lint (zero warnings), Prettier check, palette check       |
| `npm run build`    | Production build. Don't run it while `dev` is up; it shares `.next/` |
| `npm run lint:fix` | Auto-fix lint, including import order                                |
| `npm run format`   | Prettier write                                                       |

CI (`.github/workflows/ci.yml`) runs `check` and `build` on every PR and push to `main`.

## Architecture

### Layers

Dependencies point one way: `app → components → state → lib`, and `content` is read-only data any layer may import.

| Folder                  | Responsibility                                                                    | Must not                                    |
| ----------------------- | --------------------------------------------------------------------------------- | ------------------------------------------- |
| `app/`                  | Routes, layouts, metadata, `globals.css`. Pages compose components.               | Hold state, effects or reusable components  |
| `components/ui/`        | Generic, reusable UI. Data comes in through props.                                | Import `content/`, `state/` or feature code |
| `components/<feature>/` | One area of the site: `park/`, `work/`, `navigation/`; later `scene/`, `blanket/` | Reach into another feature's internals      |
| `state/`                | Zustand stores. The only place that writes `history` or global DOM state.         | Render anything                             |
| `hooks/`                | Reusable React hooks, one per file                                                | Contain business data                       |
| `lib/`                  | Pure TypeScript: types, the view graph, math, scene palettes and layout data      | Import React, Next, stores or components    |
| `content/site.ts`       | All editable copy and portfolio data                                              | Contain logic beyond simple derivations     |

The `lib/`, `ui/` and `/work` boundaries are enforced by `no-restricted-imports` in `eslint.config.mjs`. If a rule
blocks you, move the code to the right layer instead of disabling the rule.

### Server and client components

- Components are **server components by default**. Add `"use client"` only to the smallest component that needs state,
  effects or browser APIs, and keep pages server-rendered so content ships as HTML.
- All portfolio content must be in the server HTML, for screen readers, search engines and visitors without JS.
- Never read `window`, `document`, `matchMedia` or storage during render; it causes hydration mismatches. Read them in
  an effect, or set a `<html>` attribute from the inline script in `app/layout.tsx` before paint.

### Navigation and state

- **One view-state machine: `state/navigation.ts`.** It owns the active view, transition, city, sound and return
  destination. Change views only through its actions (`open`, `enterWork`, `back`); no other code calls
  `history.pushState`.
- Views, frame numbers and fallback parents live in `lib/views.ts`. Add a view to `BUILT_VIEWS` when its phase lands.
- One meaningful history entry per intentional view change. Scroll positions, animation frames and in-page jumps use
  `replaceState`.
- Every view supports browser Back, Esc and a visible back control, and returns focus to whatever opened it.
- Keep stores small and selector-based (`useNavigation(s => s.view)`), so components re-render only on what they read.
  Use `getState()` in event handlers.

### 3D (Phase 2 onward)

- Load scene code with `next/dynamic` and `ssr: false`, from `park/` only. `/work` must never pull in three, R3F or
  GSAP (lint-enforced).
- Keep each object's **model, placement, interaction target and animation pivot** separate, so a GLB can replace a
  placeholder mesh without changing behavior.
- Scene layout and colors are data in `lib/` (positions, palettes); components turn that data into meshes.
- Per-frame work goes in `useFrame` and mutates refs. Don't set React state every frame. Share geometries and
  materials, and instance repeated things (grass, people, trees, windows).
- Cap DPR at 1.5. Dispose of anything you create outside JSX.
- Art direction: watercolor illustration. Park scenes are layered paintings brought to life with ambient motion and
  parallax; interactive objects are 3D with a watercolor shader so they sit inside the paintings.
- Respect `prefers-reduced-motion`: crossfade instead of moving the camera, and stop decorative motion.

## Content

- All copy lives in `content/site.ts`. Don't hard-code names, roles, dates or links in components.
- Unfilled text is `placeholder("hint")`, rendered through `<Copy />` with a visible dashed style. Unsupplied optional
  data is `null` or `[]` with a `// PLACEHOLDER` note, and the UI hides it.
- Never invent biographical details (books, films, URLs, metrics). Add a placeholder and ask.

## Styling

- Use the CSS tokens in `app/globals.css` (`--paper`, `--ink`, `--muted`, `--line`, `--accent`, `--sans`, `--mono`,
  `--edge`). Lint warns on raw hex colors in components.
- **No purple, lavender or violet anywhere**, including shadows, focus rings and hover states. `npm run palette`
  fails the build on them.
- Day (SF) is the light theme and night (NYC) the dark theme, keyed off `<html data-city>`.
- Interface text uses `--sans`; frame numbers, camera settings and metadata use `--mono`. Handwriting appears only in
  the notebook.

## Accessibility

- Use semantic HTML first: links navigate, buttons act, headings nest in order.
- Every interactive 3D object has an HTML equivalent with an accessible name, visible focus and Enter activation.
- Touch targets are at least 44px. Visible focus states on everything interactive.

## Code style

- Prettier formats everything (120 columns). Don't hand-format.
- **Naming:** React component files are PascalCase after their export (`CommandPalette.tsx`); other modules are
  camelCase (`navigation.ts`, `checkPalette.mjs`); `app/` uses Next's file names (`page.tsx`, `layout.tsx`).
  Lint enforces it.
- Named exports everywhere except where Next requires a default export (pages, layouts, configs).
- Use the `@/` import alias, not relative parent paths. Imports are grouped and sorted by lint.
- Type-only imports use `import { type X }`. No `any`; use `unknown` and narrow it.
- Closely related components can share a file; unrelated ones get their own. Tiny helpers stay next to their only
  caller.
- Prefer composition over long prop lists, and well-known libraries over hand-written algorithms.
- Pin dependency versions exactly (`npm install --save-exact`), and justify each new dependency.

## Comments

Write as few as possible. Names and small functions carry meaning. Comment only what the code can't say: browser or
library quirks, constraints from the brief, non-obvious workarounds. Keep each one short. Don't restate the code.

## Before you commit

- `npm run check` and `npm run build` pass.
- Try the change in a browser, including Back, Esc, direct URLs and both cities when relevant.
- Work on a branch and use conventional commit messages: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`.
