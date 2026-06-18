---
name: css-animation
description: >-
  Design and build polished, prop-driven, PURE-CSS React micro-animation
  components in the kana-anim style — loaders, spinners, toggles, hearts/likes,
  text reveals, animated icons, button/modal/notification micro-interactions.
  No animation runtime (no Framer Motion / GSAP): motion lives in CSS keyframes
  + transitions, themeable from React via size/color/speed. Use this when the
  user asks to CREATE/DESIGN a custom animation, loader, spinner, toggle, or
  micro-interaction "like kana-anim", "in that style", "pure CSS", "creative",
  or gives a vague animation brief and expects a tasteful result without a
  detailed spec. This skill carries the design taste + technique so a short
  prompt ("make me a cute loading animation") still yields a high-quality,
  configurable component. NOT for merely consuming the published kana-anim
  package (use the `kana-anim` skill for that), and NOT for generic CSS layout.
---

# css-animation — build animations in the kana-anim style

From a short/vague brief, produce a **single, self-contained, themeable React +
CSS-module component** whose motion feels alive ("juicy"), loops or springs
cleanly, and scales 32→160px without breaking. You own the creative direction —
pick a strong metaphor, build it, offer 1–2 variants. Don't interrogate for specs.

All specifics below (bezier values, keyframe snippets, goo matrix, var contract)
are taken verbatim from the kana-anim source — this is the library's real dialect.

## Non-negotiables

1. **Pure CSS motion.** All movement is CSS `@keyframes`/`transition`. No JS
   animation loop, no rAF, no animation libs. React holds only *discrete* state.
2. **Prop-driven CSS-var contract.** Expose `size`/`color`/`speed`, map to:
   - `--ys` = size px · `--yc` = color · `--yk` = speed multiplier
   - durations: `animation-duration: calc(<base>s / var(--yk))` (speed 2 ⇒ half)
   - geometry: `calc(var(--ys) * <factor>)` — **no hardcoded px**
3. **Timing is NEVER flat.** Linear/evenly-spaced keyframes = dead motion. See
   "Timing & keyframes" — eased beziers, *uneven* stops matched to physical
   intent, and per-segment `animation-timing-function`. The ONLY place `linear`
   belongs is a continuous spinner rotation or a draw-on stroke flow.
4. **Animate `transform` + `opacity`** (GPU). NEVER animate `width`/`height`/
   `top`/`left`/`padding`/`margin`/`box-shadow` in a hot loop. For height reveals
   use `grid-template-rows: 0fr → 1fr` with `overflow:hidden`; for masks use
   `clip-path`.
5. **Seamless.** Loaders: first frame == last frame, often via a *negative*
   `animation-delay` to start mid-cycle. Interactions: spring back to a clean rest.
6. **Unique SVG def ids per instance** via `useId()` (clipPath/filter/gradient).
   Hardcoded ids collide when rendered twice.
7. **Accessible.** Decorative → `aria-hidden`. Interactive → real `<button>` with
   `aria-pressed`/`aria-expanded`/`aria-busy`. Always ship a
   `@media (prefers-reduced-motion: reduce)` fallback.
8. **Replay interactions by remount** (`key={n}`, bump on click) rather than
   `animation-iteration-count` — finer control of rest state between plays.
9. **Configurable + overridable**: accept `className`/`style`, merged LAST.

## The motion dialect — easing presets (exact)

Reuse these; don't invent ad-hoc beziers. A consistent family = cohesive feel.

| cubic-bezier | feel | use for |
| --- | --- | --- |
| `.34, 1.55, .5, 1` | moderate spring/pop | toggles, accordion body, button pop, modal/ring pops |
| `.34, 1.7, .5, 1` | bouncier overshoot | caret/chevron flips, heart pop, text chars, scale-in |
| `.3, 1.6, .5, 1` | strong entrance bounce | like pop, welcome pop, reveal tiles |
| `.2, .7, .2, 1` | elastic settle / squash release | curtain/clip wipes, bar & underline grow |
| `.3, 1.45, .5, 1` | liquid flood | button "like" fill rising |
| `.36, .07, .3, 1` | damped pendulum | bell swing, bookmark swing |
| `.45, .05, .55, 1` | decel-then-hold | drop-in from above (cat look, rows) |
| `.6, 0, .4, 1` / `.6, 0, .35, 1` | snap decel | draw-on check, hourglass flip release |

Named: `ease-in-out` for looping body motion (squash, eyes, tail); `ease-out`
entrances/ripples; `ease-in` exits/fades; `linear` ONLY for `spin` + stroke flow.

## Timing & keyframes — make it non-flat

Three rules that kill "flat" motion:

**(a) Uneven stops matched to physics**, not math. A hop is not 0/14/28/42/57/71:
```css
@keyframes hop {
  0%   { transform: translateY(calc(var(--u)*-1.2)) scale(1.12,.9); } /* land squash */
  6%   { transform: translateY(calc(var(--u)*-1.2)) scale(1);
         animation-timing-function: cubic-bezier(.25,.7,.45,1); }     /* rebound */
  25%  { transform: translateY(calc(var(--u)*-3.05)) rotate(9deg);
         animation-timing-function: cubic-bezier(.55,0,.8,.5); }      /* apex */
  50%  { transform: translateY(calc(var(--u)*-2.2)) scale(1.12,.9) rotate(0); }
  100% { transform: translateY(calc(var(--u)*-1.2)) scale(1.12,.9); }
}
```

**(b) Per-segment easing** — set `animation-timing-function` *inside* a keyframe;
it governs the segment LEAVING that stop. Lets one animation accelerate, hold,
then snap. Hold-dominant flip:
```css
@keyframes flip {
  0%    { transform: rotate(0); }
  42.9% { transform: rotate(0);   animation-timing-function: cubic-bezier(.6,0,.35,1); }
  50%   { transform: rotate(180deg); }   /* instant flip, long holds either side */
  92.9% { transform: rotate(180deg); animation-timing-function: cubic-bezier(.6,0,.35,1); }
  100%  { transform: rotate(360deg); }
}
```

**(c) Squash & stretch + overshoot at the extremes**, with brief settle windows
(e.g. pop 0→5% to scale 1.2, hold 8→65%, exit 65→70%). Conserve volume:
`scale(1.12,.9)` on impact, `scale(.78)`/`scale(1.1)` rebound.

## Juicy toolbox

- **Stagger:** index var `animation-delay: calc(var(--i) * .045s / var(--yk))`
  (set `style={{'--i': i}}`); or `:nth-child(n){animation-delay:.12s}`; or
  **negative** offsets `calc(-1.2s / var(--yk))` so a looped set is pre-phased.
- **Draw-on stroke:** `stroke-dasharray: <pathLen>; stroke-dashoffset: <pathLen>;`
  then `@keyframes draw { to { stroke-dashoffset: 0 } }`
  (`.35s cubic-bezier(.6,0,.4,1) forwards`). Flowing dashes: animate offset to
  `-(dash+gap)` `linear infinite`.
- **Gooey, two ways:**
  - SVG metaball filter (used in RadioGroup): `feGaussianBlur stdDeviation="2.2"`
    → `feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"`,
    apply `filter: url(#goo-${uid})`. CAVEAT: can box-glitch with shadows.
  - Filter-free gooey (preferred for buttons): two edges of a blob with
    **different transition-delays** (left `0s`, right `.14s`) so it stretches.
- **Height/expand:** `grid-template-rows: 0fr → 1fr` + `overflow:hidden` inner,
  body fades/translates with `transition-delay` so expand finishes first.
- **Reveal:** `clip-path: inset(0 0 100% 0) → inset(0)` or
  `circle(0% at 16% 24%) → circle(150% …)`.
- **3D:** `perspective: calc(var(--ys)*6)` on parent; children `rotateX/rotateY`
  from an edge `transform-origin`.
- **Color depth:** `color-mix(in srgb, var(--yc) 86%, #000)` (shade),
  `… 38%, #fff` (tint), `… 16%, #fff` (pale), low-% for soft shadows.
- **Blink (cats/faces):** `@keyframes blink{0%,93%,100%{transform:scaleY(1)}96%,98%{transform:scaleY(.12)}}`.
- **Depth via opacity ramp** on stacked items (`.55 → .85`).

## Component skeleton (copy, then make it yours)

```tsx
import { useId } from 'react'
import type { CSSProperties } from 'react'
import s from './Thing.module.css'

export interface ThingProps {
  size?: number; color?: string; speed?: number
  className?: string; style?: CSSProperties
}

export function Thing({ size = 64, color = '#8766ff', speed = 1, className, style }: ThingProps) {
  const uid = useId().replace(/:/g, '')                 // only if you need SVG defs
  const vars = { ['--ys']: `${size}px`, ['--yc']: color, ['--yk']: String(speed) } as CSSProperties
  return (
    <div className={`${s.wrap} ${className ?? ''}`} style={{ ...vars, ...style }} aria-hidden>
      <svg viewBox="0 0 64 64" className={s.svg}>{/* defs via url(#x-${uid}) */}</svg>
    </div>
  )
}
```

```css
.wrap { width: var(--ys); height: var(--ys); display: grid; place-items: center; }
.svg  { width: 100%; height: 100%; }
.shape {
  transform-origin: center;
  animation: pulse calc(1s / var(--yk)) cubic-bezier(.34, 1.55, .5, 1) infinite;
}
@keyframes pulse {           /* uneven + squash, not 0/50/100 flat */
  0%   { transform: scale(1); }
  18%  { transform: scale(1.15, .9); animation-timing-function: cubic-bezier(.2,.7,.2,1); }
  46%  { transform: scale(.96, 1.04); }
  100% { transform: scale(1); }
}
@media (prefers-reduced-motion: reduce) { .shape { animation: none; } }
```

## Per-archetype cheatsheet

- **Loaders/cats:** outer loop wraps tight sub-motions (blink, bob); negative
  delays for seamless stagger; squash on land; opacity for depth; 3D flips via
  `rotateX/Y` edge-on mid-cycle.
- **Toggles:** spring knob overshoot; animate knob `width` (not scaleX) to keep
  pill round; gooey via delayed edges; mid-travel color crossfade (both gray).
- **Hearts/likes:** pop `.2→1.28→1`; unlike squeeze + tiny rotate shake; burst =
  radial dots with `--a` angle, ring `scale(.55→1.95)` fading, sparkle rays.
- **Dropdowns/accordions:** `grid-rows 0fr→1fr` open; rows stagger in; caret flip;
  active underline `scaleX(0→1)`; clip-path curtain; 3D fold variants.
- **Notifications/mail:** pendulum swing or damped shake; expanding ring waves
  (paired, +.06s echo); badge pop overshoot + two-phase count bump.
- **Modals:** clip/circle wipe, tile mosaic stagger, scale-in `.82→1.03→1`,
  speech bubble `transform-origin` at tail, stack fan with per-sheet rotation.
- **Buttons:** phase slots (`idle/loading/done`) cross-faded in one grid cell;
  dots bob / droplet spinner; success check draw-on + pop; like = scaleY flood.
- **UI controls:** reload spin/pop/goo; arrow elastic `scaleX` stretch; hover
  `scale(1.06)` spring, active `scale(.97)` `.1s` snap; soft `::before` highlight.

## Process for a vague brief

1. Pick a metaphor with personality (concrete > abstract).
2. Classify: loader (auto-loop, seamless) vs interaction (click → spring).
3. Storyboard 3–5 *unevenly* spaced key states (impact, apex, settle, exit).
4. Build the SVG (viewBox = logical box); wire `--ys/--yc/--yk`.
5. Apply the easing presets; add squash/stretch, stagger, a touch of tilt.
6. Verify seamless loop (start==end) or clean rest; check size 32 & 160.
7. Add reduced-motion fallback. Offer a variant when cheap.

## Quality bar (self-check)

- [ ] 100% CSS motion; no animation library.
- [ ] `size`/`color`/`speed` actually drive it; geometry via `calc(var(--ys)*…)`.
- [ ] Timing is NOT flat — eased beziers, uneven stops, squash/stretch; `linear`
      only on spinners/stroke flow.
- [ ] Only `transform`/`opacity` (or `grid-rows`/`clip-path`) animate — no layout
      props in loops.
- [ ] Seamless loop OR clean spring-back; loops may use negative delay.
- [ ] SVG def ids are `useId`-unique.
- [ ] `aria-hidden` (decorative) or proper button semantics; reduced-motion fallback.
- [ ] `className`/`style` merged last.

## Verify & self-correct via GIF (REQUIRED for non-trivial motion)

Do NOT trust the code — motion only exists once it plays. After a first draft,
**record it, look at it, and correct.** Treat draft #1 as wrong until the frames
prove otherwise. This loop is what turns "plausible CSS" into motion that reads.

Prereqs (once): `ffmpeg` on PATH + `npm i -D playwright && npx playwright install
chromium`. The bundled recorder is `scripts/gif-preview.mjs` (ships with this skill).

**Loop:**

1. **Render the component alone** on a bare, full-viewport page (a scratch route,
   a tiny Vite playground, or Storybook). Give the stage a fixed pixel box (e.g.
   320×260), a neutral background, and `id="stage"`. No app chrome.
2. **Record a few seconds to GIF + dump phase frames:**
   ```bash
   node scripts/gif-preview.mjs --url http://localhost:5173/?preview \
     --out preview.gif --dur 4000 --w 320 --h 260 \
     --click "#stage" \                 # only for click-driven interactions
     --frames 0.1,0.9,1.4,1.9           # timestamps hitting each phase
   ```
   It records the viewport, converts to a palette GIF, and extracts a PNG at each
   `--frames` timestamp into `preview.frames/`.
3. **LOOK at the frames** (open them; if you're a vision-capable agent, read the
   images) and judge each against the storyboard phase. Don't just glance — check:
   - **Centering** — is it actually centred in the box (optically, not just bbox)?
     A downward shadow biases optical centre lower.
   - **Clipping / overflow** — anything cut by the stage or an SVG viewBox edge?
   - **Z-order / fill visibility** — is a fill painted OVER the thing it should be
     behind (e.g. a glass body hiding the water)? Reorder: bg → contents → outline.
   - **Seamless loop** — compare the first and last frame; do they match?
   - **Squash direction & volume** — does it compress toward the contact surface?
   - **Timing feel** — does it read as anticipation→action→settle, or flat/robotic?
   - **Contrast** — are themed parts distinguishable at the default color?
4. **Fix the CSS/SVG, re-record, repeat** until every phase reads right. Common
   first-draft bugs this catches: off-centre glyphs, fill/stroke z-order hiding
   detail, clipped overshoot, a loop that visibly jumps, invisible low-contrast
   fills, squash from the wrong origin.
5. When it's right, record a clean final GIF (no debug frames) for the README/PR.

> This is exactly how the kana-anim BottleFlip was built: first render hid the
> water behind the glass fill and the bottle drifted high — both caught by looking
> at extracted frames, then fixed (reorder fill, nudge, raise water contrast).

## Reference

`kana-anim` (https://github.com/kana-consultant/kana-anim) is the canonical library
built exactly this way — its source is the worked example, and its `scripts/record.mjs`
is a multi-component version of the recorder bundled here. This skill is the
generative craft; the separate `kana-anim` skill is for consuming the shipped package.
