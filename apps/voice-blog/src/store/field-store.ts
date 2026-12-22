// 共鳴場的狀態。頁面只在這裡發「事件」（滑過哪一圈、打一個脈衝），不直接碰 three.js；
// <ResonanceField/> 訂閱這裡，再轉給引擎。區與模式由路由決定（lib/field/route-zone.ts）。

import { create } from 'zustand'
import type { FieldPulse, FieldReading } from '#/lib/field/types'
import { RING_DEFAULT, type FieldMode, type FieldPlace, type Zone } from '#/lib/field/zones'

export type FieldRenderer = 'none' | 'webgl' | 'static'

interface FieldState {
  zone: Zone
  mode: FieldMode
  /** 文章區滑過的那一圈（0 = 最新、最內圈） */
  hoveredRing: number | null
  /** 文章有幾篇（場上畫幾圈）；文章列表載入時設定 */
  ringCount: number
  /** nav 滑過的那一區（信標、島上的清單） */
  hoveredZone: Zone | null
  /** 正在讀的那一篇／那一則（文章頁、日記頁設定；離開閱讀模式時清掉） */
  reading: FieldReading | null
  /** 換頁的資料還在載入（等超過一下下才算，見 resonance-field） */
  loading: boolean
  /** 還沒送進場的脈衝 */
  pulses: FieldPulse[]
  /** 場現在用哪一種畫法（給除錯與之後的 UI 用） */
  renderer: FieldRenderer
  setPlace: (place: FieldPlace) => void
  setHoveredRing: (index: number | null) => void
  setRingCount: (n: number) => void
  setHoveredZone: (zone: Zone | null) => void
  setLoading: (on: boolean) => void
  setReading: (r: FieldReading | null) => void
  pulse: (p: FieldPulse) => void
  /** 引擎取走脈衝 */
  takePulses: () => FieldPulse[]
  setRenderer: (r: FieldRenderer) => void
}

export const useFieldStore = create<FieldState>((set, get) => ({
  zone: 'home',
  mode: 'map',
  hoveredRing: null,
  ringCount: RING_DEFAULT,
  hoveredZone: null,
  loading: false,
  reading: null,
  pulses: [],
  renderer: 'none',
  setPlace: ({ zone, mode }) => {
    const s = get()
    if (s.zone === zone && s.mode === mode) return
    set({ zone, mode, hoveredRing: null, hoveredZone: null, ...(mode === 'reading' ? {} : { reading: null }) })
  },
  setHoveredRing: (hoveredRing) => set({ hoveredRing }),
  setRingCount: (ringCount) => set({ ringCount }),
  setHoveredZone: (hoveredZone) => set({ hoveredZone }),
  setLoading: (loading) => set({ loading }),
  setReading: (reading) => set({ reading }),
  pulse: (p) => set((s) => ({ pulses: [...s.pulses, p] })),
  takePulses: () => {
    const { pulses } = get()
    if (pulses.length) set({ pulses: [] })
    return pulses
  },
  setRenderer: (renderer) => set({ renderer }),
}))
