// 場上的地圖：每一區是場上的一個地方（VOICE-PLAN 第 2、4 節）。
// 筆畫只有三種：波源、波紋、干涉。這份檔案不碰 three.js，引擎與靜態退路共用。

export type Zone = 'home' | 'posts' | 'notes' | 'thoughts' | 'timeline' | 'friends' | 'lost'
/** 地圖（首頁，看得到整片場）／列表（站在某一區旁邊）／閱讀（俯身往下看，波變平靜） */
export type FieldMode = 'map' | 'list' | 'reading'

export interface FieldPlace {
  zone: Zone
  mode: FieldMode
}

export interface WaveSource {
  /** 波數 */
  k: number
  /** 角頻率 */
  w: number
  /** 振幅 */
  a: number
  /** 平面波的方向（時光：一年一道波前，往同一個方向走） */
  plane?: [number, number]
  /** 相對區中心的位置（友鏈：兩個波源干涉） */
  off?: [number, number]
}

export interface ZoneDef {
  /** 這一區的頻率（MHz），信標與島上顯示 */
  freq: number
  /** 場上的位置（x, z） */
  pos: [number, number]
  /** 鏡頭從哪個方位看這一區 */
  az: number
  src: WaveSource[]
}

export const ZONES: Record<Zone, ZoneDef> = {
  // 所有的波都傳到這裡交會
  home: { freq: 88.0, pos: [0, 0], az: 0.0, src: [{ k: 0.22, w: 1.2, a: 1.0 }] },
  // 一篇一圈：最新的在最裡面，滑過哪一篇，那一圈就亮（圈在 shader 裡另外畫）
  posts: { freq: 91.4, pos: [150, -70], az: 0.9, src: [] },
  // 一天一道長長的湧浪
  notes: { freq: 95.2, pos: [-140, -110], az: -0.8, src: [{ k: 0.07, w: 0.7, a: 1.6 }] },
  // 一則一滴，一直冒出來（水花在 shader 裡另外畫）
  thoughts: { freq: 99.7, pos: [-80, 150], az: -2.2, src: [{ k: 0.9, w: 3.2, a: 0.35 }] },
  // 一年一道波前，往同一個方向走
  timeline: { freq: 103.1, pos: [170, 130], az: 2.3, src: [{ k: 0.25, w: 1.4, a: 0.9, plane: [0.8, 0.6] }] },
  // 每位朋友是遠方的一個波源，和你的波干涉
  friends: {
    freq: 106.5,
    pos: [0, -210],
    az: 0.2,
    src: [
      { k: 0.35, w: 1.8, a: 0.8, off: [-22, 0] },
      { k: 0.35, w: 1.8, a: 0.8, off: [22, 0] },
    ],
  },
  // 沒有訊號：平的場
  lost: { freq: 108.0, pos: [-250, 250], az: 2.8, src: [] },
}

/** nav 上的區（照順序；lost 不在 nav 裡） */
export const NAV_ZONES = ['home', 'posts', 'notes', 'thoughts', 'timeline', 'friends'] as const satisfies readonly Zone[]
export type NavZone = (typeof NAV_ZONES)[number]

/** shader 裡波源與回聲的上限 */
export const MAX_SOURCES = 12
export const MAX_ECHOES = 10
/** 點陣的邊長（世界單位）與每邊的點數 */
export const FIELD_SIZE = 640
export const DOTS_DESKTOP = 340
/** 手機大約一半的點：340² / 2 ≈ 240² */
export const DOTS_PHONE = 240
/**
 * 文章：一篇一圈，最新的在最裡面。
 * 前 RING_CLEAR 圈間距 12、看得清楚；再舊的往外越擠越密、越淡（波傳遠了變弱），
 * 整組最外不超過約 92，不碰到別區。最多 RING_MAX 圈，再多的最舊幾篇共用最外圈。
 * shader（shaders.ts）與靜態退路用同一條式子。
 */
export const RING_CLEAR = 5
export const RING_MAX = 24
/** 還不知道有幾篇時（還沒進過文章列表）先畫幾圈 */
export const RING_DEFAULT = 5
export function ringRadius(i: number) {
  return i < RING_CLEAR ? 16 + i * 12 : 64 + 28 * (1 - Math.exp(-(i - RING_CLEAR + 1) * 0.18))
}
export function ringAmp(i: number) {
  return i < RING_CLEAR ? 1 : Math.exp(-(i - RING_CLEAR + 1) * 0.12)
}
/** 第幾篇（0 = 最新）對到第幾圈 */
export const ringOf = (i: number) => Math.min(i, RING_MAX - 1)
export const FOV = 42

/** 攤平成 shader 用的波源表：[x, z, k, w] 與 [a, isPlane, dirX, dirZ] */
export function flatSources() {
  const a: number[][] = []
  const b: number[][] = []
  for (const z of Object.values(ZONES)) {
    for (const s of z.src) {
      const off = s.off ?? [0, 0]
      a.push([z.pos[0] + off[0], z.pos[1] + off[1], s.k, s.w])
      b.push([s.a, s.plane ? 1 : 0, s.plane?.[0] ?? 0, s.plane?.[1] ?? 0])
    }
  }
  return { a, b }
}

// ---------- 鏡頭 ----------

/** 一組鏡頭參數：看哪一點（fx, fz）、方位 az、仰角 el、距離 dist */
export interface View {
  fx: number
  fz: number
  az: number
  el: number
  dist: number
}

export function viewOf({ zone, mode }: FieldPlace): View {
  const z = ZONES[zone]
  const base = { fx: z.pos[0], fz: z.pos[1], az: z.az }
  if (mode === 'reading') return { ...base, el: 1.48, dist: 95 }
  if (zone === 'lost') return { ...base, el: 0.42, dist: 90 }
  if (zone === 'posts') return { ...base, el: 0.7, dist: 95 } // 從上面一點看，圈才讀得出來
  if (zone === 'home') return { ...base, el: 0.3, dist: 120 }
  return { ...base, el: 0.36, dist: 105 }
}

/** 波源放在畫面哪一側：列表時字在左，波源往右讓開 */
export function shiftOf({ zone, mode }: FieldPlace) {
  if (mode === 'reading') return 0
  if (zone === 'home' || zone === 'lost') return -0.05
  return -0.22
}

/** 波有多「動」：閱讀時波變平靜；沒有訊號時幾乎是平的 */
export function calmOf({ zone, mode }: FieldPlace) {
  if (mode === 'reading') return 0.35
  if (zone === 'lost') return 0.25
  return 1
}

/** 場的亮度：要讀字的地方場退暗，像內頁加一層底 */
export function dimOf({ mode }: FieldPlace) {
  if (mode === 'reading') return 0.45
  if (mode === 'list') return 0.8
  return 1
}

/** 霧：從多遠開始淡、多遠淡光。跟著鏡頭距離走（近看約 125–820，地圖那麼遠也不會整片被霧吃掉） */
export const fogFor = (camDist: number): [number, number] => [camDist + 20, camDist * 1.3 + 680]

export type Vec3 = [number, number, number]

/** 鏡頭參數 → 鏡頭位置與看的點。drift：閒著時繞 y 軸慢慢飄的角度 */
export function poseOf(v: View, shift: number, drift: number, wide: boolean): { pos: Vec3; target: Vec3 } {
  const s = shift * v.dist * (wide ? 1 : 0)
  const target: Vec3 = [v.fx + Math.cos(v.az) * s, 0, v.fz - Math.sin(v.az) * s]
  const az = v.az + drift
  const dir: Vec3 = [Math.cos(v.el) * Math.sin(az), Math.sin(v.el), Math.cos(v.el) * Math.cos(az)]
  return { pos: [target[0] + dir[0] * v.dist, target[1] + dir[1] * v.dist, target[2] + dir[2] * v.dist], target }
}

export const smooth01 = (x: number) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}
export const easeInOutCubic = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2)
export const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
/** 寬螢幕才把波源往旁邊讓（手機字是滿版，波源留在中間） */
export const isWide = (width: number) => width > 760
