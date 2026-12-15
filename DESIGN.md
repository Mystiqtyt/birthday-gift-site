# Design System — Birthday Portrait Presentation

## Visual Direction
**Nocturnal Darkroom / Tactile Velvet.** A quiet, intimate portrait-format (9:16) interactive gift presentation. Almost zero UI text — let the 4-drum mechanical combination lock, full-bleed photos/video, and the final gift reveal carry the experience.

## Palette
- `#050408` — Outer studio canvas (desktop backdrop behind the 9:16 portrait stage)
- `#09070C` — Obsidian primary stage background
- `#130B20` — Midnight plum surface (darkroom media mat, drum shadow)
- `#190D2B` — Deep velvet plum (letter slide full surface, revealed gift surface)
- `#5C249E` / `#9E7AD4` — Amethyst structural accents (progress segments, subtle hairlines)
- `#D4192C` — Signal crimson primary interactive accent (combination lock alignment wire, active progress, open CTA, gift seal)
- `#F4EFF8` — Ivory primary text (`#A496B8` secondary muted text)

## Typography
- **Display:** `Unbounded` (weights `300`, `400`, `500`, `700`) — sculptural geometric Cyrillic display face for 2–3 word headlines, combination drums, and the personal message slide.
- **Body / Controls:** `Golos Text` (weights `400`, `500`, `600`) — clean native Russian UI sans-serif with `tabular-nums` for counters and codes.

## Layout & Responsive Behavior
- **Mobile (`< 768px`):** Edge-to-edge full-screen portrait (`100dvh`), vertical swipe navigation + discreet corner chevrons.
- **Desktop (`>= 768px`):** Centered `9:16` portrait stage (`h-[min(92dvh,860px)]`, `max-w-[440px]`) on quiet `#050408` studio canvas, with minimal external `↑ 1/6 ↓` controls and keyboard (`↑` / `↓` / `Space`) + mouse-wheel navigation.

## Signature Element
- **4-Drum Mechanical Combination Lock (`src/components/LockScreen.tsx`):** Four vertical cylindrical number drums crossed by a crimson alignment hairline. Supports clicking top/bottom digits, mouse wheel scrolling, touch swipe, and direct `0–9` keyboard entry.

## Strict Craft Rules (What NOT to Add)
- **Minimal copy:** Never add kickers/eyebrows, issue numbers (`01 / 02`), fake editorial stamps, subtitles, or helper paragraphs unless explicitly requested by the owner.
- **No AI clichés:** No glowing purple/red radial blur halos, no icon-in-circle upload cards, no rounded SaaS feature grids, no gradient text, no emoji icons.
- **Accessibility:** Maintain ≥ 4.5:1 contrast, ≥ 40–44px touch targets, visible `:focus-visible` states, keyboard accessibility on drums and slides, and `prefers-reduced-motion` support.
