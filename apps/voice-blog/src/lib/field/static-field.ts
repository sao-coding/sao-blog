// 靜態的場：沒有 WebGL2、或讀者開了「減少動態效果」時用。
// 不載 three.js；用 Canvas 2D 照同一組波源與鏡頭畫一張靜止的點陣，換區時只淡出淡入（VOICE-PLAN 第 4、6 節）。

import { clearAnchors, projectGround, publishAnchors, type ZoneAnchor } from './anchors'
import { CLEAR_KEEP, CLEAR_SOFT, measureClear, type ClearRect } from './clear'
import { readFieldColors, type FieldColors } from './colors'
import type { FieldHandle, FieldOptions } from './types'
import {
  DOTS_DESKTOP,
  FIELD_SIZE,
  NAV_ZONES,
  FOV,
  RING_DEFAULT,
  ringAmp,
  ringRadius,
  ZONES,
  calmOf,
  dimOf,
  flatSources,
  fogFor,
  isWide,
  poseOf,
  shiftOf,
  viewOf,
  type FieldPlace,
  type Vec3,
} from './zones'

const T = 2 // 停在哪一個瞬間
const FADE_MS = 200
// 只畫一次，可以比引擎的手機版密一點；點少時圈放寬才取樣得到（同引擎）
const gridFor = (width: number) => (isWide(width) ? 300 : 220)
const ringSharp = (grid: number) => 0.09 * Math.min(1, (grid / DOTS_DESKTOP) ** 2)

const sources = flatSources()

/** 跟 shader 同一條式子（不含回聲與轉場），停在 t = T */
function heightAt(x: number, z: number, calm: number, sharp: number, rings: number) {
  let h = 0
  sources.a.forEach(([sx, sz, k, w], i) => {
    const [amp, plane, px, pz] = sources.b[i]
    const dx = x - sx
    const dz = z - sz
    const r = Math.hypot(dx, dz)
    const ph = plane > 0.5 ? dx * px + dz * pz : r
    const fall = plane > 0.5 ? Math.exp(-r * 0.014) : 1 / (1 + r * 0.035)
    h += amp * Math.sin(k * ph - w * T) * fall
  })
  const rr = Math.hypot(x - ZONES.posts.pos[0], z - ZONES.posts.pos[1])
  if (rr < 110)
    for (let i = 0; i < rings; i++) {
      const R = ringRadius(i)
      h += Math.exp(-(rr - R) * (rr - R) * sharp) * (1.2 + 0.4 * Math.sin(T * 1.4 - i * 0.7)) * ringAmp(i)
    }
  return h * 2.4 * calm
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
const css = (c: [number, number, number]) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})` // design-ok：顏色從 token 讀來

function draw(canvas: HTMLCanvasElement, place: FieldPlace, colors: FieldColors, rings: number) {
  const w = canvas.clientWidth || window.innerWidth
  const h = canvas.clientHeight || window.innerHeight
  const pr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round(w * pr)
  canvas.height = Math.round(h * pr)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(pr, 0, 0, pr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const view = viewOf(place)
  const { pos, target } = poseOf(view, shiftOf(place), 0, isWide(w))
  const [fogNear, fogFar] = fogFor(view.dist)
  const fwd = norm(sub(target, pos))
  const right = norm(cross(fwd, [0, 1, 0]))
  const up = cross(right, fwd)
  const f = 1 / Math.tan(((FOV / 2) * Math.PI) / 180)
  const aspect = w / h
  const calm = calmOf(place)
  const dim = dimOf(place)
  const boost = colors.light ? 1.25 : 1
  const GRID = gridFor(w)
  const sharp = ringSharp(GRID)

  // 依透明度分桶，一桶一個 path，少換幾次 fillStyle
  const BUCKETS = 16
  const paths = Array.from({ length: BUCKETS * 2 }, () => new Path2D())
  for (let i = 0; i < GRID; i++)
    for (let j = 0; j < GRID; j++) {
      const x = (i / (GRID - 1) - 0.5) * FIELD_SIZE
      const z = (j / (GRID - 1) - 0.5) * FIELD_SIZE
      const y = heightAt(x, z, calm, sharp, rings)
      const d = sub([x, y, z], pos)
      const depth = dot(d, fwd)
      if (depth < 1) continue
      const sx = ((dot(d, right) * f) / aspect / depth + 1) * 0.5 * w
      const sy = (1 - ((dot(d, up) * f) / depth + 1) * 0.5) * h
      if (sx < -8 || sx > w + 8 || sy < -8 || sy > h + 8) continue
      const hot = smoothstep(1.4, 3.4, y)
      const fog = smoothstep(fogNear, fogFar, depth)
      const a = Math.min(1, (0.22 + Math.min(0.7, Math.abs(y) * 0.12) + hot * 0.35) * (1 - fog) * boost * dim)
      if (a < 0.02) continue
      const r = Math.min(6, Math.max(1.2, (2.2 * 160) / depth)) / 2
      const b = Math.min(BUCKETS - 1, Math.floor(a * BUCKETS)) + (hot > 0.5 ? BUCKETS : 0)
      paths[b].moveTo(sx + r, sy)
      paths[b].arc(sx, sy, r, 0, Math.PI * 2)
    }
  paths.forEach((p, b) => {
    ctx.fillStyle = css(b >= BUCKETS ? colors.signal : colors.ink)
    ctx.globalAlpha = ((b % BUCKETS) + 0.5) / BUCKETS
    ctx.fill(p)
  })
  ctx.globalAlpha = 1

  // 信標照這張圖的鏡頭擺
  const camInfo = { pos, fwd, right, up }
  return NAV_ZONES.map((zone) => ({ zone, ...projectGround(ZONES[zone].pos[0], ZONES[zone].pos[1], camInfo, f, w, h, { left: 0, top: 0 }) }))
}

/** 字底下的場退開：靜態版用 CSS mask（只分左右，捲動不用重畫） */
function applyClearMask(canvas: HTMLCanvasElement, c: ClearRect | null) {
  const keep = `rgb(0 0 0 / ${CLEAR_KEEP})` // design-ok：mask 只看透明度，不是顏色
  const full = 'rgb(0 0 0 / 1)' // design-ok：同上
  const mask = c
    ? `linear-gradient(to right, ${full} ${c.x0 - CLEAR_SOFT}px, ${keep} ${c.x0 + CLEAR_SOFT / 2}px, ${keep} ${c.x1 - CLEAR_SOFT / 2}px, ${full} ${c.x1 + CLEAR_SOFT}px)`
    : ''
  canvas.style.maskImage = mask
  canvas.style.webkitMaskImage = mask
}

export function createField(canvas: HTMLCanvasElement, opts: FieldOptions): FieldHandle {
  let place = opts.place
  let colors = readFieldColors()
  let timer = 0
  let rings = RING_DEFAULT
  let anchors: ZoneAnchor[] = []
  const publish = () => {
    const clear = measureClear()
    applyClearMask(canvas, clear)
    publishAnchors({ anchors, moving: false, clear })
  }
  const redraw = () => {
    const t0 = performance.now()
    anchors = draw(canvas, place, colors, rings) ?? []
    canvas.dataset.drawMs = (performance.now() - t0).toFixed(0)
    publish()
  }
  redraw()
  opts.onReady?.()
  // 捲動時內容欄的上下會變：信標重新判斷要不要藏
  let scrollRaf = 0
  const onScroll = () => {
    if (scrollRaf) return
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0
      publish()
    })
  }
  window.addEventListener('scroll', onScroll, { passive: true })

  let resizeTimer = 0
  const ro = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(redraw, 120)
  })
  ro.observe(canvas)

  return {
    go(to, o) {
      if (to.zone === place.zone && to.mode === place.mode) return
      place = to
      window.clearTimeout(timer)
      if (o?.instant) return redraw()
      // 只淡出淡入
      canvas.style.transition = `opacity ${FADE_MS}ms ease`
      canvas.style.opacity = '0'
      publishAnchors({ anchors: [], moving: true })
      timer = window.setTimeout(() => {
        redraw()
        canvas.style.opacity = ''
      }, FADE_MS)
    },
    skip() {},
    setHoveredRing() {},
    setHoveredZone() {},
    // 靜態版不畫正在讀的那一圈、也沒有換篇的波紋（只淡入淡出）
    setReading() {},
    // 靜態版沒有雜訊：載入時整張淡一點（styles.css 的 [data-loading]）
    setLoading(on) {
      if (on) canvas.dataset.loading = ''
      else delete canvas.dataset.loading
    },
    setRingCount(n) {
      if (n === rings) return
      rings = n
      redraw()
    },
    pulse() {},
    refreshColors() {
      colors = readFieldColors()
      redraw()
    },
    dispose() {
      clearAnchors()
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(scrollRaf)
      window.clearTimeout(timer)
      window.clearTimeout(resizeTimer)
      ro.disconnect()
    },
  }
}
