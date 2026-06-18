// gif-preview.mjs — record a rendered component to a GIF and dump phase frames.
//
// Render your animation component ALONE on a bare full-viewport page (scratch
// route / Vite playground / Storybook), then:
//
//   node scripts/gif-preview.mjs --url http://localhost:5173/?preview \
//     --out preview.gif --dur 4000 --w 320 --h 260 \
//     [--click "#stage"] [--frames 0.1,0.9,1.4,1.9]
//
// Requires: ffmpeg on PATH, and `npm i -D playwright && npx playwright install chromium`.
//
// Output: <out> (palette GIF) and, if --frames given, <out>.frames/<t>.png per timestamp.

import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { resolve, dirname, basename } from 'node:path'

function arg(name, def) {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def
}

const url = arg('url')
if (!url) { console.error('--url is required'); process.exit(1) }
const out = resolve(arg('out', 'preview.gif'))
const dur = Number(arg('dur', '4000'))
const w = Number(arg('w', '320'))
const h = Number(arg('h', '260'))
const fps = Number(arg('fps', '20'))
const gifW = Number(arg('gif-width', '300'))
const click = arg('click')
const clickEvery = Number(arg('click-every', '1300'))
const frames = (arg('frames', '') || '').split(',').map((s) => s.trim()).filter(Boolean)

const ff = (a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' })
const tmp = resolve(dirname(out), `.gifpreview-${basename(out)}`)
rmSync(tmp, { recursive: true, force: true })
mkdirSync(tmp, { recursive: true })

const browser = await chromium.launch()
const ctx = await browser.newContext({
  viewport: { width: w, height: h },
  recordVideo: { dir: tmp, size: { width: w, height: h } },
  deviceScaleFactor: 2,
})
const page = await ctx.newPage()
await page.goto(url, { waitUntil: 'networkidle' })

const start = Date.now()
if (click) {
  while (Date.now() - start < dur) {
    await page.click(click, { position: { x: w / 2, y: h / 2 } }).catch(() => {})
    await page.waitForTimeout(clickEvery)
  }
} else {
  await page.waitForTimeout(dur)
}
const webm = await page.video().path()
await ctx.close()
await browser.close()

// webm -> palette GIF
const vf = `fps=${fps},scale=${gifW}:-1:flags=lanczos`
const pal = resolve(tmp, 'palette.png')
ff(['-i', webm, '-vf', `${vf},palettegen=stats_mode=diff`, pal])
ff(['-i', webm, '-i', pal, '-lavfi', `${vf} [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=3`, out])
console.log(`-> ${out}`)

// phase frames straight from the GIF
if (frames.length) {
  const fdir = `${out}.frames`
  mkdirSync(fdir, { recursive: true })
  for (const t of frames) {
    ff(['-ss', t, '-i', out, '-frames:v', '1', resolve(fdir, `${t}.png`)])
  }
  console.log(`-> ${fdir}/ (${frames.join(', ')})`)
}

rmSync(tmp, { recursive: true, force: true })
