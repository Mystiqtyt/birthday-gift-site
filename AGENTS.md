# Agent Instructions

This repository is a portrait-format (9:16) interactive birthday gift website packaged with its complete design skill suite in `.agents/skills/`.

## Before Any UI Change
1. Read `DESIGN.md` first and preserve the committed visual world (black `#09070C`, deep plum `#130B20` / `#190D2B`, signal crimson `#D4192C`, `Unbounded` + `Golos Text`, 9:16 portrait stage).
2. Load and follow the bundled design skills in `.agents/skills/`:
   - `frontend-design` — distinctive non-templated visual direction and radical copy restraint.
   - `impeccable` — craft floor, anti-AI-slop discipline, polish and critique passes.
   - `better-interface` (and `better-colors`, `better-typography`, `better-motion`, `better-layout`, `better-accessibility`, `better-ui`, `better-writing`) — strict contrast, motion, keyboard, and layout review.
   - `ui-ux-pro-max` — UI/UX design intelligence, tokens, and responsive rules.

## Project Architecture
- `src/data/presentation.ts` — single source of truth for the 4-digit `accessCode`, `previewMode`, soundtrack path, and all slide content/media paths.
- `src/components/LockScreen.tsx` — 4-drum mechanical combination lock.
- `src/components/SlideView.tsx` — portrait slide layouts (`cover`, `photo`, `collage`, `video`, `letter`, `gift`).
- `src/components/MediaSlot.tsx` — full-bleed photo/video renderer with local browser file preview when `previewMode: true`.
- `public/media/` — drop-in folders for `photos/`, `videos/`, and `audio/`.

## Content & Media Rules
- Keep UI text ultra-minimal: let the code drums, photos, video, and gift reveal carry the screen.
- Never hardcode personal texts or media paths inside components — keep them in `src/data/presentation.ts`.
- Verify changes with `npm run build` and check both desktop (centered 9:16 stage) and mobile (390×844 full-screen) viewports.
