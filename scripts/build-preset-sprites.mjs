import { mkdir, readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = new URL('..', import.meta.url)
const OUTPUT = new URL('../native/assets/presets/', import.meta.url)
const CELL_W = 192
const CELL_H = 208
const ATLAS_W = CELL_W * 8
const ATLAS_H = CELL_H * 9
const COUNTS = [6, 8, 8, 4, 5, 8, 6, 6, 6]

export const MOTION_PHASES = [
  [[0, 0, 1], [0, -2, 1.01], [0, -4, 1.02], [0, -2, 1.01], [0, 0, 1], [0, 1, 0.995]],
  [[-4, 1, .98], [-1, -2, 1.01], [2, -5, 1.035], [5, -2, 1.01], [4, 1, .98], [1, -2, 1.01], [-2, -5, 1.035], [-4, 0, 1]],
  [[4, 1, .98], [1, -2, 1.01], [-2, -5, 1.035], [-5, -2, 1.01], [-4, 1, .98], [-1, -2, 1.01], [2, -5, 1.035], [4, 0, 1]],
  [[0, 0, 1], [0, -3, 1.02], [0, -1, 1.01], [0, 0, 1]],
  [[0, 2, .97], [0, -5, 1.02], [0, -11, 1.05], [0, -5, 1.02], [0, 1, .98]],
  [[0, 0, 1], [0, 2, .99], [0, 3, .985], [0, 2, .99], [0, 0, 1], [0, 1, .995], [0, 2, .99], [0, 0, 1]],
  [[0, 0, 1], [0, 1, .995], [0, 0, 1], [0, -1, 1.005], [0, 0, 1], [0, 1, .995]],
  [[-2, 1, .99], [0, -3, 1.02], [2, 0, 1], [1, -3, 1.02], [-1, 0, 1], [-2, 1, .99]],
  [[0, 0, 1], [-1, -1, 1.01], [1, 0, 1], [0, -2, 1.015], [-1, 0, 1], [0, 0, 1]],
]

async function removeMagenta(input) {
  const decoded = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const data = Buffer.from(decoded.data)
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 0
    const g = data[i + 1] ?? 0
    const b = data[i + 2] ?? 0
    const chroma = Math.max(0, Math.min(255, (r + b) / 2 - g * 1.25))
    if (r > 175 && b > 145 && chroma > 75) data[i + 3] = Math.max(0, 255 - Math.round((chroma - 70) * 3.3))
  }
  return sharp(data, { raw: decoded.info }).png().toBuffer()
}

export async function buildAtlas(source, destination) {
  const meta = await sharp(source).metadata()
  const slotW = Math.floor((meta.width ?? 1536) / 3)
  const slotH = Math.floor((meta.height ?? 1536) / 3)
  const poses = []
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 3; column++) {
      const pose = await sharp(source)
        .extract({ left: column * slotW, top: row * slotH, width: slotW, height: slotH })
        .toBuffer()
      poses.push(await removeMagenta(pose))
    }
  }
  const composites = []
  for (let row = 0; row < 9; row++) {
    for (let frame = 0; frame < COUNTS[row]; frame++) {
      const [dx, dy, scale] = MOTION_PHASES[row][frame]
      const width = Math.round(174 * scale)
      const height = Math.round(188 * scale)
      const rendered = await sharp(poses[row])
        .trim({ background: { r: 255, g: 0, b: 255, alpha: 0 }, threshold: 8 })
        .resize({ width, height, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer()
      composites.push({
        input: rendered,
        left: frame * CELL_W + Math.round((CELL_W - width) / 2 + dx),
        top: row * CELL_H + Math.round((CELL_H - height) / 2 + dy),
      })
    }
  }
  await sharp({ create: { width: ATLAS_W, height: ATLAS_H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(composites)
    .png({ compressionLevel: 9 })
    .toFile(destination)
}

if (process.argv[1] && basename(process.argv[1]) === basename(new URL(import.meta.url).pathname)) {
  const inputDirectory = process.argv[2]
  if (!inputDirectory) throw new Error('usage: build-preset-sprites.mjs <pose-sheet-directory>')
  await mkdir(OUTPUT, { recursive: true })
  for (const id of ['deepseek-whale', 'yellow-heart', 'whale-yellow-hug', 'whale-thinking', 'whale-white-hug']) {
    const source = await readFile(join(inputDirectory, `${id}.png`))
    await buildAtlas(source, fileURLToPath(new URL(`${id}-atlas.png`, OUTPUT)))
  }
}
