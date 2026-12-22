// 場的顏色從 styles.css 的 token 讀：墨（--wave）畫點，訊號（--signal）是「對準了／你在這裡」。
// token 是 oklch，three.js 讀不懂；畫到 1×1 的 canvas 上再讀回 sRGB。

export interface FieldColors {
  /** 0..1，直接當畫面上的顏色用（見 readFieldColors） */
  ink: [number, number, number]
  signal: [number, number, number]
  light: boolean
}

let probe: CanvasRenderingContext2D | null = null

function toRgb(css: string, fallback: [number, number, number]): [number, number, number] {
  probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', {
    willReadFrequently: true,
  })
  if (!probe || !css) return fallback
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = `rgb(${fallback.map((v) => Math.round(v * 255)).join(' ')})` // design-ok：讀 token 失敗時的預設值，不上畫面
  probe.fillStyle = css // 瀏覽器不認得這個顏色時會忽略，留著上一行的預設值
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}

// 場上的點比字退一階：token 轉成線性值再直接當輸出用（demo 裡 three.js 的色彩管理就是這樣做的，
// 站主看過的明暗就是這個樣子）。深色時底下的點暗一點，波峰的訊號色才跳得出來。
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const linear = (c: [number, number, number]) => c.map(toLinear) as [number, number, number]

export function readFieldColors(): FieldColors {
  const root = document.documentElement
  const light = !root.classList.contains('dark')
  const style = getComputedStyle(root)
  return {
    light,
    ink: linear(toRgb(style.getPropertyValue('--wave').trim(), light ? [0.13, 0.16, 0.2] : [0.91, 0.93, 0.95])),
    signal: linear(toRgb(style.getPropertyValue('--signal').trim(), light ? [0.05, 0.42, 0.62] : [0.45, 0.85, 0.9])),
  }
}

/** 深淺色切換時通知（ThemeProvider 改的是 <html> 的 class） */
export function onThemeChange(cb: () => void) {
  const obs = new MutationObserver(cb)
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => obs.disconnect()
}
