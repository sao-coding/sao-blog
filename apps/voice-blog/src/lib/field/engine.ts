// 共鳴場的 WebGL 引擎（從 demos/resonance-v3.html 移植）。
// 全站只有一個：<ResonanceField/> 在主執行緒空閒時動態 import 這個檔案（three.js 跟著分成另一個 chunk），
// 換頁時只改 uniform 與鏡頭，不重建。頁面不直接碰這裡，透過 field-store 發事件。

import * as THREE from 'three'
import { clearAnchors, publishAnchors, type ZoneAnchor } from './anchors'
import { CLEAR_KEEP, CLEAR_SOFT, measureClear } from './clear'
import { readFieldColors } from './colors'
import { fieldFragment, fieldVertex } from './shaders'
import type { FieldHandle, FieldOptions, FieldPulse, FieldReading } from './types'
import {
  DOTS_DESKTOP,
  DOTS_PHONE,
  FIELD_SIZE,
  FOV,
  MAX_ECHOES,
  MAX_SOURCES,
  NAV_ZONES,
  RING_DEFAULT,
  RING_MAX,
  ZONES,
  ringRadius,
  calmOf,
  dimOf,
  easeInOutCubic as ease,
  fogFor,
  flatSources,
  isWide,
  poseOf,
  shiftOf,
  smooth01,
  viewOf,
  wrapAngle,
  type FieldPlace,
  type Vec3,
  type View,
  type Zone,
} from './zones'

type Pose = { pos: THREE.Vector3; target: THREE.Vector3 }

interface Anim {
  t: number
  T: number
  a: View
  b: View
  /** ④ 移動波源：鏡頭沿著一條路走；沒有的話就是兩組鏡頭參數之間內插 */
  path: ((u: number) => Pose) | null
  /** 調頻：頻率不一樣時，中間經過一段雜訊 */
  tune: boolean
  noise: number
  /** 對準之後在目的地打一個脈衝 */
  lock: boolean
}

const v3 = (p: Vec3) => new THREE.Vector3(p[0], p[1], p[2])

/** 掉幀時一步一步降：先降解析度，再減點數 */
function qualityLevels(maxPr: number, n: number) {
  const prs = [...new Set([maxPr, Math.min(maxPr, 1.5), 1])]
  return [...prs.map((pr) => ({ pr, n })), { pr: 1, n: Math.round(n * 0.75) }, { pr: 1, n: Math.round(n * 0.55) }]
}

function buildGeometry(n: number) {
  const pos = new Float32Array(n * n * 3)
  const rnd = new Float32Array(n * n)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const k = i * n + j
      pos[k * 3] = (i / (n - 1) - 0.5) * FIELD_SIZE
      pos[k * 3 + 2] = (j / (n - 1) - 0.5) * FIELD_SIZE
      rnd[k] = Math.random()
    }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1))
  return geo
}

const INTERACTIVE = 'a,button,input,textarea,select,label,summary,[role="button"],[contenteditable]'

export function createField(canvas: HTMLCanvasElement, opts: FieldOptions): FieldHandle {
  const phone = matchMedia('(max-width: 767px), (pointer: coarse)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !phone, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.5, 3000)

  // ---------- uniforms ----------
  const flat = flatSources()
  const srcA = Array.from({ length: MAX_SOURCES }, (_, i) => new THREE.Vector4(...((flat.a[i] ?? [0, 0, 0, 0]) as [number, number, number, number])))
  const srcB = Array.from({ length: MAX_SOURCES }, (_, i) => new THREE.Vector4(...((flat.b[i] ?? [0, 0, 0, 0]) as [number, number, number, number])))
  const echoes = Array.from({ length: MAX_ECHOES }, () => new THREE.Vector4(0, 0, -99, 0))
  let echoI = 0

  const U = {
    uTime: { value: 0 },
    uNoise: { value: 0 },
    uCalm: { value: 1 },
    uDim: { value: 1 },
    uPx: { value: 1 },
    uSrcA: { value: srcA },
    uSrcB: { value: srcB },
    uEcho: { value: echoes },
    uSpark: { value: new THREE.Vector2(...ZONES.thoughts.pos) },
    uRing: { value: new THREE.Vector2(...ZONES.posts.pos) },
    uHover: { value: -1 },
    uHoverAmt: { value: 0 },
    // 圈的銳利度：340² 時 0.09（demo 的值），點距變大就跟著放寬
    uRingSharp: { value: 0.09 },
    // 文章有幾篇就畫幾圈（上限 RING_MAX）
    uRingCount: { value: RING_DEFAULT },
    // 顏色由 colors.ts 從 token 算好，直接輸出（不經 three 的色彩管理）
    uInk: { value: new THREE.Vector3(1, 1, 1) },
    uSignal: { value: new THREE.Vector3(1, 1, 1) },
    uLight: { value: 0 },
    // 移動的波源：起點 xy、距離 z、出發時間 w
    uMv: { value: new THREE.Vector4(0, 0, 1, -99) },
    uMvDir: { value: new THREE.Vector2(1, 0) },
    uMvDur: { value: 1 },
    uMvAmp: { value: 0 },
    // 波源現在的位置與強度：場上的點在這裡隆起
    uMvNow: { value: new THREE.Vector3(0, 0, 0) },
    // 正在讀的那一圈與換篇的波紋（shader 的 uRead / uWave / uWaveT）
    uRead: { value: new THREE.Vector2(-1, 0) },
    uWave: { value: new THREE.Vector4(0, 0, 0, 0) },
    uWaveT: { value: new THREE.Vector2(-99, 1) },
    // nav 滑過的那一區：位置 xy、強度 z
    uZoneHot: { value: new THREE.Vector3(0, 0, 0) },
    // 霧的起訖（跟著鏡頭距離，見 zones.ts fogFor）
    uFog: { value: new THREE.Vector2(...fogFor(120)) },
    // 字底下的場退開（clear.ts）：畫素座標、左下為原點；沒有內容欄時放到畫面外
    uClear: { value: new THREE.Vector4(-1e5, -1e5, -1e5, -1e5) },
    uClearSoft: { value: CLEAR_SOFT },
    uClearKeep: { value: CLEAR_KEEP },
  }

  const material = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: fieldVertex,
    fragmentShader: fieldFragment,
    transparent: true,
    depthWrite: false,
  })

  // ---------- 品質 ----------
  const maxPr = Math.min(2, window.devicePixelRatio || 1)
  const levels = qualityLevels(maxPr, phone ? DOTS_PHONE : DOTS_DESKTOP)
  let level = 0
  const dots = new THREE.Points(buildGeometry(levels[0].n), material)
  dots.frustumCulled = false
  scene.add(dots)

  let width = 1
  let height = 1
  function resize() {
    width = canvas.clientWidth || window.innerWidth
    height = canvas.clientHeight || window.innerHeight
    renderer.setSize(width, height, false)
    cam.aspect = width / height
    cam.updateProjectionMatrix()
  }
  function applyLevel() {
    const { pr, n } = levels[level]
    renderer.setPixelRatio(pr)
    U.uPx.value = pr
    U.uRingSharp.value = 0.09 * Math.min(1, (n / DOTS_DESKTOP) ** 2)
    resize()
    const count = (dots.geometry.getAttribute('position') as THREE.BufferAttribute).count
    if (count !== n * n) {
      dots.geometry.dispose()
      dots.geometry = buildGeometry(n)
    }
    canvas.dataset.quality = `${level}:${pr}x/${n}²`
  }
  applyLevel()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  // ---------- 顏色 ----------
  function refreshColors() {
    const c = readFieldColors()
    U.uInk.value.set(...c.ink)
    U.uSignal.value.set(...c.signal)
    U.uLight.value = c.light ? 1 : 0
    // 深色：點是光，疊加；淺色：點是墨，正常疊
    material.blending = c.light ? THREE.NormalBlending : THREE.AdditiveBlending
  }
  refreshColors()

  // ---------- 狀態 ----------
  let place: FieldPlace = opts.place
  let camV = viewOf(place)
  let shift = shiftOf(place)
  let shiftT = shift
  let calmT = calmOf(place)
  let dimT = dimOf(place)
  U.uCalm.value = calmT
  // 從 0 淡入（在 shader 裡淡，canvas 不用 CSS opacity，少一層合成）
  U.uDim.value = 0
  let curFreq = ZONES[place.zone].freq
  let hoverTarget = -1
  let hotZone: Zone | null = null
  let time = 0
  let last = performance.now()

  const driftAt = (ms: number) => Math.sin(ms / 9000) * 0.06
  const poseNow = (v: View, sh: number, ms: number): Pose => {
    const p = poseOf(v, sh, driftAt(ms), isWide(width))
    return { pos: v3(p.pos), target: v3(p.target) }
  }

  function pulseAt(x: number, z: number, amp: number) {
    echoes[echoI % MAX_ECHOES].set(x, z, time, amp)
    echoI++
  }

  // ④ 移動的波源：一個隆起從這一區走到那一區，一路發出波（都卜勒、快時馬赫錐），鏡頭從斜後上方跟著它
  function movePath(a: View, b: View, A: Pose, B: Pose, T: number) {
    const d2 = new THREE.Vector2(b.fx - a.fx, b.fz - a.fz)
    const dist = d2.length()
    d2.normalize()
    const D = new THREE.Vector3(d2.x, 0, d2.y)
    const start = new THREE.Vector3(a.fx, 0, a.fz)
    const ARRIVE = 0.84
    U.uMv.value.set(a.fx, a.fz, dist, time)
    U.uMvDir.value.copy(d2)
    U.uMvDur.value = T * ARRIVE
    const src = new THREE.Vector3()
    const chasePos = new THREE.Vector3()
    const chaseT = new THREE.Vector3()
    const out: Pose = { pos: new THREE.Vector3(), target: new THREE.Vector3() }
    return (u: number): Pose => {
      U.uMvAmp.value = 1.3 * smooth01(u / 0.06) * (1 - smooth01((u - 0.9) / 0.1))
      src.copy(start).addScaledVector(D, dist * ease(Math.min(1, u / ARRIVE)))
      U.uMvNow.value.set(src.x, src.z, smooth01(u / 0.08) * (1 - smooth01((u - ARRIVE) / 0.12)))
      chasePos.copy(src).addScaledVector(D, -75).setY(46)
      chaseT.copy(src).addScaledVector(D, 18) // 波源放在畫面中下，前面留空間看擠在一起的波紋
      const w0 = smooth01(u / 0.22)
      const w1 = smooth01((u - 0.74) / 0.26)
      out.pos.copy(A.pos).lerp(chasePos, w0).lerp(B.pos, w1)
      out.target.copy(A.target).lerp(chaseT, w0).lerp(B.target, w1)
      return out
    }
  }

  // 載入：從雜訊裡對準這一區的頻率，鏡頭從高處降下來
  let anim: Anim | null = {
    t: 0,
    T: 2.0,
    a: { ...camV, dist: Math.max(260, camV.dist + 140), el: Math.max(0.75, Math.min(1.3, camV.el + 0.3)) },
    b: camV,
    path: null,
    tune: true,
    noise: 0.6,
    lock: place.zone !== 'lost',
  }

  // 載入：資料還沒回來時場裡起雜訊（loadV 平滑追 loadOn）；轉場走完了資料還沒到，就先不對準，等載好再打脈衝
  const LOAD_NOISE = 0.5
  let loadOn = false
  let loadV = 0
  let lockAt: [number, number] | null = null

  // 換篇：讀的那一圈先暗下去，波紋傳過去，到了目標那一圈再亮起來
  const WAVE_S = 0.8
  /** 日記的湧浪一道有多寬（k 0.07 → 波長約 90） */
  const SWELL = 90
  let reading: FieldReading | null = null
  let readAmtT = 0
  let readNext: number | null = null
  let readSwapAt = 0

  function setReading(r: FieldReading | null) {
    const prev = reading
    reading = r
    readNext = null
    if (!r) {
      readAmtT = 0
      return
    }
    const switched = prev && prev.key !== r.key && prev.zone === r.zone && place.mode === 'reading'
    if (!switched) {
      U.uRead.value.x = r.ring ?? -1
      readAmtT = r.ring == null ? 0 : 1
      return
    }
    const newer = r.order > prev.order
    if (r.zone === 'posts') {
      // 置頂的不在圈裡：從中間的波源出發／收進中間
      const from = prev.ring == null ? 0 : ringRadius(prev.ring)
      const to = r.ring == null ? 0 : ringRadius(r.ring)
      U.uWave.value.set(...ZONES.posts.pos, from, to === from ? from + (newer ? -12 : 12) : to)
    } else {
      // 湧浪：比較新的往波源收一道，比較舊的往外推一道
      U.uWave.value.set(...ZONES.notes.pos, newer ? 20 + SWELL : 20, newer ? 20 : 20 + SWELL)
    }
    U.uWaveT.value.set(time, WAVE_S)
    readAmtT = 0
    readNext = r.ring ?? -1
    readSwapAt = time + WAVE_S * 0.8
  }

  function finishWave() {
    if (readNext == null) return
    U.uWaveT.value.x = -99
    U.uRead.value.x = readNext
    readAmtT = readNext >= 0 ? 1 : 0
    readNext = null
  }

  function finish() {
    finishWave()
    if (!anim) return
    const done = anim
    anim = null
    delete canvas.dataset.moving
    camV = done.b
    if (done.path) shift = shiftT
    U.uNoise.value = 0
    U.uMvAmp.value = 0
    U.uMvNow.value.z = 0
    if (done.tune && done.lock) {
      if (loadOn) lockAt = [done.b.fx, done.b.fz]
      else pulseAt(done.b.fx, done.b.fz, 2.2)
    }
  }

  function go(to: FieldPlace, o?: { instant?: boolean }) {
    if (to.zone === place.zone && to.mode === place.mode) return
    finish()
    const from = place
    place = to
    const a = camV
    const b = viewOf(to)
    const shiftFrom = shift
    shiftT = shiftOf(to)
    calmT = calmOf(to)
    dimT = dimOf(to)
    const f1 = ZONES[to.zone].freq
    const tune = f1 !== curFreq
    curFreq = f1
    if (o?.instant) {
      camV = b
      shift = shiftT
      return
    }
    const d = Math.hypot(b.fx - a.fx, b.fz - a.fz)
    const between = to.mode !== 'reading' && from.mode !== 'reading' && d > 1
    let T = to.mode === 'reading' || from.mode === 'reading' ? 1.8 : 2.2 + Math.min(1.6, d / 250)
    let path: Anim['path'] = null
    if (between) {
      T = 3.2
      const now = performance.now()
      path = movePath(a, b, poseNow(a, shiftFrom, now), poseNow(b, shiftT, now + T * 1000), T)
    }
    anim = { t: 0, T, a, b, path, tune, noise: 0.35, lock: to.zone !== 'lost' }
    canvas.dataset.moving = path ? 'source' : 'camera' // 除錯用：轉場進行中
  }

  // ---------- 信標：各區波源投影到畫面上 ----------
  const proj = new THREE.Vector3()
  const anchorList: ZoneAnchor[] = NAV_ZONES.map((zone) => ({ zone, x: 0, y: 0, visible: false, depth: 0 }))
  function projectAnchors() {
    for (const a of anchorList) {
      const [x, z] = ZONES[a.zone].pos
      proj.set(x, 0, z).applyMatrix4(cam.matrixWorldInverse)
      a.depth = -proj.z
      proj.set(x, 0, z).project(cam)
      a.x = ((proj.x + 1) / 2) * width
      a.y = ((1 - proj.y) / 2) * height
      a.visible = a.depth > 1 && a.x > 24 && a.x < width - 24 && a.y > 64 && a.y < height - 24
    }
    return anchorList
  }

  // ---------- 每一格 ----------
  let raf = 0
  let readySent = false
  // 量 fps：暖機之後每 2 秒看一次每格時間的中位數（換頁、載資料時主執行緒偶爾卡一下不算），
  // 連續兩次都太慢才降一級（不回升，免得來回跳）
  let frameTimes: number[] = []
  let fpsStart = 0
  let slowWindows = 0
  let warmUntil = performance.now() + 2500

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    time += dt
    U.uTime.value = time

    if (hoverTarget >= 0) U.uHover.value = hoverTarget
    U.uHoverAmt.value += ((hoverTarget >= 0 ? 1 : 0) - U.uHoverAmt.value) * (1 - Math.exp(-dt * 6))
    if (hotZone) U.uZoneHot.value.set(ZONES[hotZone].pos[0], ZONES[hotZone].pos[1], U.uZoneHot.value.z)
    U.uZoneHot.value.z += ((hotZone ? 1 : 0) - U.uZoneHot.value.z) * (1 - Math.exp(-dt * 5))

    if (readNext != null && time >= readSwapAt) {
      U.uRead.value.x = readNext
      readAmtT = readNext >= 0 ? 1 : 0
      readNext = null
    }
    U.uRead.value.y += (readAmtT - U.uRead.value.y) * (1 - Math.exp(-dt * (readAmtT > U.uRead.value.y ? 4 : 10)))
    loadV += ((loadOn ? 1 : 0) - loadV) * (1 - Math.exp(-dt * (loadOn ? 5 : 7)))
    let animNoise = 0
    let v = camV
    let pathPose: Pose | null = null
    if (anim) {
      anim.t += dt
      const u = Math.min(1, anim.t / anim.T)
      const e = ease(u)
      const { a, b } = anim
      if (anim.path) pathPose = anim.path(u)
      else
        v = {
          fx: a.fx + (b.fx - a.fx) * e,
          fz: a.fz + (b.fz - a.fz) * e,
          az: a.az + wrapAngle(b.az - a.az) * e,
          el: a.el + (b.el - a.el) * e,
          dist: a.dist + (b.dist - a.dist) * e,
        }
      if (anim.tune) animNoise = Math.sin(Math.PI * u) ** 2 * anim.noise
      if (u >= 1) {
        finish()
        v = camV
        pathPose = null
      }
    }
    U.uNoise.value = Math.max(animNoise, loadV * LOAD_NOISE)
    const k = 1 - Math.exp(-dt * 2)
    U.uCalm.value += (calmT - U.uCalm.value) * k
    U.uDim.value += (dimT - U.uDim.value) * k

    let camDist: number
    if (pathPose) {
      cam.position.copy(pathPose.pos)
      cam.lookAt(pathPose.target)
      camDist = pathPose.pos.distanceTo(pathPose.target)
    } else {
      shift += (shiftT - shift) * (1 - Math.exp(-dt * 2.5))
      const P = poseNow(v, shift, now)
      cam.position.copy(P.pos)
      cam.lookAt(P.target)
      camDist = v.dist
    }
    U.uFog.value.set(...fogFor(camDist))
    const clear = measureClear()
    const pr = renderer.getPixelRatio()
    if (clear) U.uClear.value.set(clear.x0 * pr, (height - clear.y1) * pr, clear.x1 * pr, (height - clear.y0) * pr)
    else U.uClear.value.set(-1e5, -1e5, -1e5, -1e5)
    U.uClearSoft.value = CLEAR_SOFT * pr
    renderer.render(scene, cam)
    publishAnchors({ anchors: projectAnchors(), moving: anim !== null, clear })

    if (!readySent) {
      readySent = true
      opts.onReady?.()
    }

    if (now > warmUntil) {
      if (!fpsStart) fpsStart = now
      else frameTimes.push(dt)
      if (now - fpsStart > 2000 && frameTimes.length) {
        frameTimes.sort((x, y) => x - y)
        const fps = 1 / Math.max(1e-3, frameTimes[frameTimes.length >> 1])
        canvas.dataset.fps = fps.toFixed(0)
        slowWindows = fps < 42 ? slowWindows + 1 : 0
        if (slowWindows >= 2 && level < levels.length - 1) {
          level++
          applyLevel()
          slowWindows = 0
          warmUntil = now + 1500
        }
        frameTimes = []
        fpsStart = 0
      }
    }
  }

  function start() {
    if (raf) return
    last = performance.now()
    frameTimes = []
    fpsStart = 0
    slowWindows = 0
    warmUntil = last + 1500
    raf = requestAnimationFrame(frame)
  }
  function stop() {
    cancelAnimationFrame(raf)
    raf = 0
  }

  // ---------- 事件 ----------
  const onVisibility = () => (document.hidden ? stop() : start())
  document.addEventListener('visibilitychange', onVisibility)

  const ray = new THREE.Raycaster()
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const hit = new THREE.Vector3()
  const ndc = new THREE.Vector2()
  function echoAtScreen(x: number, y: number, amp: number) {
    const r = canvas.getBoundingClientRect()
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, cam)
    if (ray.ray.intersectPlane(ground, hit)) pulseAt(hit.x, hit.z, amp)
  }
  // 游標：你的聲音，滑過留下回聲；在空白處按一下是比較大的一聲
  let lastEcho = 0
  const onPointerMove = (e: PointerEvent) => {
    const n = performance.now()
    if (n - lastEcho < 220) return
    lastEcho = n
    echoAtScreen(e.clientX, e.clientY, 0.5)
  }
  const onPointerDown = (e: PointerEvent) => {
    if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return
    echoAtScreen(e.clientX, e.clientY, 1.6)
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })

  const onLost = (e: Event) => {
    e.preventDefault()
    stop()
  }
  const onRestored = () => start()
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  if (!document.hidden) start()

  return {
    go,
    skip: finish,
    setHoveredRing(i) {
      hoverTarget = i ?? -1
    },
    setRingCount(n) {
      U.uRingCount.value = Math.max(0, Math.min(RING_MAX, n))
    },
    setHoveredZone(z) {
      hotZone = z
    },
    setReading,
    setLoading(on) {
      if (on === loadOn) return
      loadOn = on
      if (on) return
      // 載好了：轉場已經走完、在等資料的，現在對準；雜訊有起來過（等得夠久）的，也在這一區打一下
      const at = lockAt ?? (loadV > 0.2 && !anim ? ([camV.fx, camV.fz] as [number, number]) : null)
      lockAt = null
      if (at && place.zone !== 'lost') pulseAt(at[0], at[1], 2.2)
    },
    pulse(p: FieldPulse) {
      if ('zone' in p) {
        const [x, z] = ZONES[p.zone].pos
        pulseAt(x, z, p.amp ?? 2.2)
      } else echoAtScreen(p.clientX, p.clientY, p.amp ?? 1.6)
    },
    refreshColors,
    dispose() {
      stop()
      clearAnchors()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      dots.geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
