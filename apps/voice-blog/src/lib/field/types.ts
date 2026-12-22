import type { FieldPlace, Zone } from './zones'

/** 一個脈衝：打在某一區的中心（共鳴），或打在畫面上的某一點（點擊） */
export type FieldPulse = { amp?: number } & ({ zone: Zone } | { clientX: number; clientY: number })

/**
 * 正在讀的那一篇／那一則（閱讀模式）。key 換了就是換篇：
 * 文章從這一圈傳一道波紋到那一圈，日記的湧浪推一道波峰；order 大的是比較新的（往內／往波源收）。
 */
export type FieldReading = { zone: 'posts' | 'notes'; key: string; order: number; ring: number | null }

/** 引擎（WebGL）與靜態退路共用的介面；頁面不直接拿，透過 field-store 發事件 */
export interface FieldHandle {
  /** 換區／換模式。instant：不走轉場，直接到 */
  go: (place: FieldPlace, opts?: { instant?: boolean }) => void
  /** 讀者按了、捲了、按鍵：轉場直接跳到結果 */
  skip: () => void
  setHoveredRing: (index: number | null) => void
  /** 文章有幾篇（場上畫幾圈，上限 RING_MAX） */
  setRingCount: (n: number) => void
  /** nav 滑過某一區的信標：那一區的波源亮起來 */
  setHoveredZone: (zone: Zone | null) => void
  /** 正在讀的那一篇（null：沒在讀） */
  setReading: (r: FieldReading | null) => void
  /** 換頁的資料還在載入：場裡起雜訊，載好了才對準（打一個脈衝） */
  setLoading: (on: boolean) => void
  pulse: (p: FieldPulse) => void
  /** 深淺色換了，重讀 token */
  refreshColors: () => void
  dispose: () => void
}

export interface FieldOptions {
  /** 一開始在哪 */
  place: FieldPlace
  /** 第一張畫好時呼叫（canvas 這時才淡入，避免閃一下空白） */
  onReady?: () => void
}
