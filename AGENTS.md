# AGENTS.md — install the css-animation skill

This repo **is** a Claude Code skill (plus a bundled recorder). When a user asks
to "install this skill" / "set up css-animation" / "add this to my skills", an
agent (Claude Code) should perform the install below. This file is the install
runbook — follow it directly; do not ask the user to do it manually unless a step
needs their decision.

## What gets installed

A skill folder named `css-animation` containing:
- `SKILL.md` — the skill definition (name + description in frontmatter + the craft).
- `scripts/gif-preview.mjs` — Playwright + ffmpeg recorder used by the skill's
  "record → look → correct" verification loop.

## Where to install

Two scopes — pick based on what the user wants (default: **global** if unsure):

- **Global** (all projects, recommended): `~/.claude/skills/css-animation/`
- **Project** (this repo only): `<project>/.claude/skills/css-animation/`

## Install steps

Run from a checkout of this repo (the dir containing `SKILL.md`). Replace
`$DEST` with the chosen target.

```bash
# 1. choose destination
DEST=~/.claude/skills/css-animation          # global
# DEST=./.claude/skills/css-animation        # project-local

# 2. create it and copy the skill + recorder
mkdir -p "$DEST/scripts"
cp SKILL.md "$DEST/SKILL.md"
cp scripts/gif-preview.mjs "$DEST/scripts/gif-preview.mjs"

# 3. verify
ls "$DEST" "$DEST/scripts"
```

If the destination already has a `css-animation` skill, tell the user it exists
and confirm before overwriting (don't clobber a customized copy silently).

After copying, the skill is discovered on the next Claude Code session (or skill
reload). It is **user-invoked**: it engages when the user asks to create/design a
CSS animation "like kana-anim / in that style / pure CSS", not automatically.

## Runtime prerequisites (only for the GIF verification loop)

The skill works for authoring without these; they're needed only when the agent
records a component to a GIF to self-correct. Ensure them in the **consuming
project** (not at install time) when first used:

```bash
# ffmpeg on PATH
ffmpeg -version || brew install ffmpeg        # macOS
#                  || sudo apt-get install -y ffmpeg   # Debian/Ubuntu

# Playwright + Chromium (in the project that renders the component)
npm i -D playwright && npx playwright install chromium
```

## One-line install (if the user just wants it done)

```bash
git clone https://github.com/arielfikru/css-animation-skill /tmp/css-animation-skill && \
mkdir -p ~/.claude/skills/css-animation/scripts && \
cp /tmp/css-animation-skill/SKILL.md ~/.claude/skills/css-animation/ && \
cp /tmp/css-animation-skill/scripts/gif-preview.mjs ~/.claude/skills/css-animation/scripts/ && \
echo "installed -> ~/.claude/skills/css-animation"
```

## Notes

- This skill is for **building** animations. To **consume** the published
  `kana-anim` package, that's a separate skill in the kana-anim repo.
- Source of truth: https://github.com/arielfikru/css-animation-skill
