# css-animation skill

A [Claude Code](https://claude.com/claude-code) **skill** that teaches an agent to
design and build polished, prop-driven, **pure-CSS** React micro-animations in the
[kana-anim](https://github.com/kana-consultant/kana-anim) style — loaders, spinners,
toggles, hearts, text reveals, animated icons, button/modal/notification
micro-interactions — and to **verify them visually by recording a GIF and
self-correcting**.

No animation runtime (no Framer Motion / GSAP): motion lives in CSS keyframes +
transitions, themeable from React via `size` / `color` / `speed`.

## What's inside

- **`SKILL.md`** — the craft: the CSS-var contract, the exact easing-preset family,
  non-flat timing rules (uneven keyframe stops + per-segment `animation-timing-function`),
  reusable mechanisms (grid-rows expand, clip-path reveal, gooey, draw-on, stagger,
  color-mix), a per-archetype cheatsheet, a copy-paste component skeleton, and the
  **record → look → correct** verification loop.
- **`scripts/gif-preview.mjs`** — a small Playwright + ffmpeg recorder: renders a
  component page to a GIF and dumps a PNG per phase timestamp, so the agent can
  inspect the motion and fix it.

## Install

Copy the skill folder into your skills directory:

```bash
# global (all projects)
git clone https://github.com/kana-consultant/css-animation-skill
mkdir -p ~/.claude/skills/css-animation
cp css-animation-skill/SKILL.md ~/.claude/skills/css-animation/
cp -r css-animation-skill/scripts ~/.claude/skills/css-animation/

# or per-project: copy into <project>/.claude/skills/css-animation/
```

Then invoke it by asking to create an animation "like kana-anim / in that style /
pure CSS", or however your agent surfaces skills.

## Using the recorder

Prereqs: `ffmpeg` on PATH and `npm i -D playwright && npx playwright install chromium`.

Render your component alone on a bare full-viewport page (a scratch route, a tiny
Vite playground, or Storybook) with a fixed stage box and `id="stage"`, then:

```bash
node scripts/gif-preview.mjs --url http://localhost:5173/?preview \
  --out preview.gif --dur 4000 --w 320 --h 260 \
  --click "#stage" \              # only for click-driven interactions
  --frames 0.1,0.9,1.4,1.9        # timestamps hitting each phase
```

Produces `preview.gif` plus `preview.gif.frames/<t>.png` for each timestamp. Open
the frames, judge each against the intended phase, fix the CSS/SVG, re-record.

## License

MIT
