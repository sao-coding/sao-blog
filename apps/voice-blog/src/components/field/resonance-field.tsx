// 全站只有一個的共鳴場（VOICE-PLAN 第 4 節）。掛在 __root，換頁不重建。
// - SSR 不輸出任何東西；client 掛上之後，等主執行緒空閒才動態載入引擎（three.js 在另一個 chunk）。
// - 沒有 WebGL2 或「減少動態效果」→ 靜態的場（Canvas 2D 畫一張），換區只淡出淡入。
// - 路由決定區與模式；頁面只透過 field-store 發事件。

import { useEffect, useRef, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { afterLoadIdle } from '#/lib/after-load'
import { onThemeChange } from '#/lib/field/colors'
import { placeForPath } from '#/lib/field/route-zone'
import type { FieldHandle } from '#/lib/field/types'
import { useFieldStore } from '#/store/field-store'
import { cn } from '#/lib/utils'

const REDUCED = '(prefers-reduced-motion: reduce)'
const LOAD_DELAY = 180

function hasWebGL2() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

/** 路由 → 區與模式，寫進 store */
function useRouteToField() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const pending = useRouterState({ select: (s) => s.status === 'pending' })
  const notFound = useRouterState({
    select: (s) => s.matches.some((m) => m.status === 'notFound'),
  })
  useEffect(() => {
    const place = notFound ? ({ zone: 'lost', mode: 'map' } as const) : placeForPath(pathname)
    // 不認得的路徑：還在載入就先不動；載完了還不認得就是沒有這一頁（沒對到任何路由時，
    // router 只剩 __root__，不會標 notFound），到「沒有訊號」那一區
    if (place) useFieldStore.getState().setPlace(place)
    else if (!pending) useFieldStore.getState().setPlace({ zone: 'lost', mode: 'map' })
  }, [pathname, pending, notFound])

  // 載入：換頁的資料等超過 LOAD_DELAY 才算在載入（快取命中、瞬間就好的不起雜訊）
  useEffect(() => {
    if (!pending) {
      useFieldStore.getState().setLoading(false)
      return
    }
    const id = window.setTimeout(() => useFieldStore.getState().setLoading(true), LOAD_DELAY)
    return () => window.clearTimeout(id)
  }, [pending])
}

export function ResonanceField() {
  useRouteToField()
  const [still, setStill] = useState<boolean | null>(null)

  useEffect(() => {
    const mq = window.matchMedia(REDUCED)
    // 除錯用：?field=still 強制走靜態退路（瀏覽器不好模擬「減少動態效果」時用）
    const forced = new URLSearchParams(window.location.search).get('field')
    const update = () => setStill(forced === 'still' || mq.matches || !hasWebGL2())
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // SSR 與 hydration 的第一次都不輸出
  if (still === null) return null
  // 換畫法要換一張新的 canvas（拿過 webgl2 的 canvas 不能再拿 2d）
  return <FieldCanvas key={still ? 'still' : 'gl'} still={still} />
}

function FieldCanvas({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let handle: FieldHandle | null = null
    let disposed = false
    const unsubs: (() => void)[] = []

    const cancelIdle = afterLoadIdle(() => {
      void (still ? import('#/lib/field/static-field') : import('#/lib/field/engine')).then(({ createField }) => {
        if (disposed) return
        const store = useFieldStore.getState()
        const h = createField(canvas, { place: { zone: store.zone, mode: store.mode }, onReady: () => setOn(true) })
        handle = h
        store.setRenderer(still ? 'static' : 'webgl')
        h.setHoveredRing(store.hoveredRing)
        h.setRingCount(store.ringCount)
        h.setLoading(store.loading)
        h.setReading(store.reading)

        unsubs.push(
          useFieldStore.subscribe((s, prev) => {
            if (s.zone !== prev.zone || s.mode !== prev.mode) h.go({ zone: s.zone, mode: s.mode })
            if (s.hoveredRing !== prev.hoveredRing) h.setHoveredRing(s.hoveredRing)
            if (s.hoveredZone !== prev.hoveredZone) h.setHoveredZone(s.hoveredZone)
            if (s.ringCount !== prev.ringCount) h.setRingCount(s.ringCount)
            if (s.loading !== prev.loading) h.setLoading(s.loading)
            if (s.reading !== prev.reading) h.setReading(s.reading)
            if (s.pulses.length) for (const p of s.takePulses()) h.pulse(p)
          }),
          onThemeChange(() => h.refreshColors()),
        )

        // 讀者按了、捲了、按鍵：轉場直接跳到結果，不擋操作
        const skip = () => h.skip()
        const types = ['pointerdown', 'wheel', 'touchmove', 'keydown'] as const
        for (const t of types) window.addEventListener(t, skip, { passive: true, capture: true })
        unsubs.push(() => {
          for (const t of types) window.removeEventListener(t, skip, { capture: true })
        })
      })
    }, 200)

    return () => {
      disposed = true
      cancelIdle()
      for (const u of unsubs) u()
      handle?.dispose()
      useFieldStore.getState().setRenderer('none')
    }
  }, [still])

  return (
    <canvas
      ref={ref}
      aria-hidden
      data-field={still ? 'static' : 'webgl'}
      data-on={on || undefined}
      // WebGL 版在 shader 裡自己淡入；靜態版用 CSS opacity 淡入淡出
      className={cn(
        'pointer-events-none fixed inset-0 z-0 h-full w-full',
        still && 'opacity-0 transition-opacity duration-700 data-on:opacity-100',
      )}
    />
  )
}
