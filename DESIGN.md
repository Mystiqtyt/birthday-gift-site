# Design System — Smoked Optical Glass 18 (Black · Purple · Red Gradient)

## Visual Direction
**Smoked Optical Frosted Glass / Dark Crystal Hardware.** Preserves the exact Optical Glass architecture — floating pill navigation bars, translucent frosted cards with crisp top specular rims, recessed tactile wells, cylindrical combination drums, rotary hardware dials, and concentric radii — rendered in a rich three-color **black → deep purple → crimson red** gradient palette.

## Palette
### Main Chapters (Obsidian · Violet · Crimson)
- `#060409 → #19092B → #340819` — Outer studio canvas three-color gradient
- `#07050B → #1C0A33 → #430A1E → #0A060F` — Primary 9:16 stage with soft violet (`rgba(147,51,234,0.38)`) and crimson (`rgba(220,24,56,0.38)`) refractive caustics
- `rgba(28,14,44,0.68) → rgba(13,8,22,0.78) → rgba(42,10,24,0.68)` — Smoked frosted glass surface (`backdrop-filter: blur(22px) saturate(165%)`, crisp white top highlight)
- `#06030A → #0F0818 → #160A22` — Recessed dark obsidian hardware wells
- `#160922 → #6B1A99 → #C81632` — Three-color gradient primary pill CTA (`#FFFFFF` text, ≥ 5.4:1 contrast across all stops)
- `#F8F4FC` / `#CFC3E0` / `#B09EC8` — Primary, secondary, and muted high-contrast inks (≥ 7.2:1 on smoked glass panels)
- `#A855F7 → #F43F5E` — Purple-to-crimson optical progress tracks, scan arcs, waveforms, and divider accents
- `#FF4D6A` / `#34D399` — Alert / verified truth status accents

### Romantic Chapter (`mood: 'romantic'`)
- Deeper velvet crimson & wine-purple shift within the same obsidian–purple–red family (`#08040B → #270A32 → #520C26`), warm rose-ivory inks (`#FDF2F7`, `#E6C6D6`, `#C99FB5`), and `Cormorant Garamond` display voice.

## Typography, Layout & Motion
- **Typography:** `Manrope` (700/800), `Golos Text` (400/500/600, `tabular-nums`), `Cormorant Garamond` (500/600 italic & roman).
- **Layout:** Identical mobile `9:16` full-screen portrait + centered floating bottom glass dock + desktop `9:16` glass slab (`max-w-[430px]`, `rounded-[34px]`).
- **Motion:** Strict `better-motion` system (`scale: 0.96` press, `bounce: 0` springs, `IconSwap` cross-fades, `layoutId` shared indicators, `ResizeObserver` measured heights, `suppressThemeTransitions()`, `prefers-reduced-motion` support).
