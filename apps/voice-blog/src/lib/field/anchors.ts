// 波源在畫面上的位置：場的引擎（或靜態退路）每一格投影一次，nav 的信標照著擺。
// 每一格都會變（鏡頭在飄、在轉場），所以不走 React state，信標直接改自己的 style。

import type { ClearRect } from './clear'
import type { Zone } from './zones'

export interface ZoneAnchor {
  zone: Zone
  /** 螢幕座標（px，跟 clientX/Y 同一套） */
  x: number
  y: number
  /** 在鏡頭前面、而且在畫面裡（留一點邊） */
  visible: boolean
  /** 離鏡頭多遠（越遠信標越小、越淡） */
  depth: number
}

export interface AnchorFrame {
  anchors: ZoneAnchor[]
  /** 內容欄（字）在畫面上的範圍：信標落在裡面就藏起來，免得壓到字 */
  clear?: ClearRect | null
  /** 轉場進行中：信標先淡出，到了再淡入，免得字跟著鏡頭亂飄 */
  moving: boolean
}

type Listener = (f: AnchorFrame) => void
const listeners = new Set<Listener>()
let lastFrame: AnchorFrame | null = null

export function publishAnchors(f: AnchorFrame) {
  lastFrame = f
  for (const l of listeners) l(f)
}

/** 沒有場（還沒載入、或已經拆掉）時清掉，信標全部藏起來 */
export function clearAnchors() {
  publishAnchors({ anchors: [], moving: false })
}

export function subscribeAnchors(l: Listener) {
  listeners.add(l)
  if (lastFrame) l(lastFrame)
  return () => {
    listeners.delete(l)
  }
}

/** 世界座標 (x, 0, z) → 螢幕；鏡頭用 pos/right/up/fwd 表示（引擎與靜態退路共用的算法） */
export function projectGround(
  x: number,
  z: number,
  cam: { pos: [number, number, number]; fwd: [number, number, number]; right: [number, number, number]; up: [number, number, number] },
  f: number,
  w: number,
  h: number,
  rect: { left: number; top: number },
) {
  const d: [number, number, number] = [x - cam.pos[0], -cam.pos[1], z - cam.pos[2]]
  const dot = (a: [number, number, number]) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2]
  const depth = dot(cam.fwd)
  if (depth < 1) return { x: 0, y: 0, depth, visible: false }
  const sx = ((dot(cam.right) * f) / (w / h) / depth + 1) * 0.5 * w
  const sy = (1 - ((dot(cam.up) * f) / depth + 1) * 0.5) * h
  const m = 24
  return { x: rect.left + sx, y: rect.top + sy, depth, visible: sx > m && sx < w - m && sy > 64 && sy < h - m }
}
