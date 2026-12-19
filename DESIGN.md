# Design System — Warm Obsidian & Terracotta Editorial Glass (Stitch)

## Visual Direction
**Warm Obsidian / Terracotta-Peach Editorial Glass.** Deep espresso-charcoal canvas (`#120F0E`) with soft terracotta (`#E07A5F`) and sienna (`#683E33`) ambient refraction behind translucent frosted obsidian glass cards (`#1C1715/80`), paired with editorial `Playfair Display` headlines in warm cream (`#F2E9E4`), `Raleway` UI controls, `Spline Sans Mono` tabular codes, and tactile warm peach (`#FFB4A1` / `#5D1805`) pill CTAs.

## Palette
- `#120F0E` — Warm obsidian stage background (`#100E0D` outer studio ground)
- `#1C1715` — Translucent smoked glass surfaces & floating pills (`rgba(28,23,21,0.8)`)
- `#221F1E` / `#2D2928` — Elevated tactile soft controls and hover surfaces
- `#55423E` — Warm espresso-umber hairline borders (`outline-variant`)
- `#F2E9E4` — Warm cream display headlines & active combination lock numerals
- `#E9E1DE` / `#DBC1BA` / `#A38B86` — Primary, warm-blush secondary, and muted labels
- `#FFB4A1` (`on-primary: #5D1805`) — Luminous terracotta-peach primary CTA pill, laser alignment wire, scan rings, and active indicators (`7.7:1` AAA contrast)
- `#E07A5F` / `#683E33` — Soft ambient terracotta/sienna refraction glows behind glass panels
- `#5EDBC1` — Mint-jade verified truth / unlocked status accent
- `#FFB4AB` (`#93000A` container) — Soft coral error / lie verdict accent

## Typography
- **Display:** `Playfair Display` (`600` / `700`, italic `500` / `600` in romantic chapter) — expressive editorial Cyrillic serif for headlines, letters, and lock numerals.
- **Body / Controls:** `Raleway` (`400` / `500` / `600` / `700`) — clean geometric-humanist sans for body copy and tracked uppercase pill labels.
- **Codes / Counters:** `Spline Sans Mono` (`500` / `600`, `tabular-nums`) for codes, counters, and timers.

## Layout & Motion
- **Mobile (`< 768px`):** Edge-to-edge `100dvh` portrait stage, safe-area aware top glass pill bar & centered bottom navigation pill dock.
- **Desktop (`>= 768px`):** Centered `9:16` floating glass slab (`max-w-[430px]`, `rounded-[34px]`) with external floating pill navigator.
- **Motion:** Strict `better-motion` tokens (`scale: 0.96` press, `bounce: 0` springs, `IconSwap`, `layoutId` shared indicators, `ResizeObserver` measured heights, `suppressThemeTransitions()`, `prefers-reduced-motion`).
