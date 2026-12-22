// 場的 shader（從 demos/resonance-v3.html 移植，只留點陣與 ④ 移動波源）。
// 每個點的高度 = 各區波源 + 文章的圈 + 想法的水花 + 回聲 + 移動的波源。

import { MAX_ECHOES, MAX_SOURCES, RING_CLEAR, RING_MAX } from './zones'

export const fieldVertex = /* glsl */ `
  uniform float uTime, uNoise, uCalm, uPx, uHover, uHoverAmt, uRingSharp, uRingCount;
  uniform vec4 uSrcA[${MAX_SOURCES}], uSrcB[${MAX_SOURCES}], uEcho[${MAX_ECHOES}];
  uniform vec2 uSpark, uRing;
  uniform vec4 uMv; uniform vec2 uMvDir; uniform float uMvDur, uMvAmp; uniform vec3 uMvNow;
  uniform vec3 uZoneHot;
  uniform vec2 uFog;
  uniform vec2 uRead;   // 正在讀的那一圈（index）、亮度
  uniform vec4 uWave;   // 換篇的波紋：中心 xy、從半徑 z 走到半徑 w
  uniform vec2 uWaveT;  // 換篇的波紋：開始時間、長度（秒）
  attribute float aRand;
  varying float vH, vFog, vHot;
  float h1(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    vec3 p = position;
    float h = 0.0, hot = 0.0;
    // 各區的波源：圓波，或時光的平面波
    for (int i = 0; i < ${MAX_SOURCES}; i++) {
      vec4 a = uSrcA[i], b = uSrcB[i];
      if (b.x <= 0.0) continue;
      vec2 d = p.xz - a.xy;
      float r = length(d);
      float ph = b.y > 0.5 ? dot(d, b.zw) : r;
      float fall = b.y > 0.5 ? exp(-r * 0.014) : 1.0 / (1.0 + r * 0.035);
      h += b.x * sin(a.z * ph - a.w * uTime) * fall;
    }
    // 文章：一篇一圈，站著不走、慢慢地呼吸；滑過的那一圈亮。
    // 前幾圈間距 12；再舊的往外越擠越密、越淡（zones.ts ringRadius / ringAmp，同一條式子）
    float rr = length(p.xz - uRing);
    if (rr < 110.0) {
      for (int i = 0; i < ${RING_MAX}; i++) {
        float fi = float(i);
        if (fi >= uRingCount) break;
        float far = fi - ${RING_CLEAR}.0 + 1.0;
        float R = fi < ${RING_CLEAR}.0 ? 16.0 + fi * 12.0 : 64.0 + 28.0 * (1.0 - exp(-far * 0.18));
        float amp = fi < ${RING_CLEAR}.0 ? 1.0 : exp(-far * 0.12);
        float bump = exp(-(rr - R) * (rr - R) * uRingSharp); // 點少時圈放寬，才取樣得到
        float on = (abs(uHover - fi) < 0.5) ? uHoverAmt : 0.0;
        float rd = (abs(uRead.x - fi) < 0.5) ? uRead.y : 0.0; // 正在讀的這一篇：微微亮著
        h += bump * (1.2 + 0.4 * sin(uTime * 1.4 - fi * 0.7)) * (amp + on * 1.6 + rd * 0.8);
        hot = max(hot, max(bump * on, bump * rd * 0.75));
      }
    }
    // 換篇：一道波紋從這一圈傳到那一圈（日記：湧浪推一道波峰）。往內＝比較新，往外＝比較舊
    float wt = (uTime - uWaveT.x) / uWaveT.y;
    if (wt > 0.0 && wt < 1.0) {
      float we = wt * wt * (3.0 - 2.0 * wt);
      float wd = length(p.xz - uWave.xy) - mix(uWave.z, uWave.w, we);
      float wk = exp(-wd * wd * 0.05) * sin(3.14159 * wt);
      h += wk * 2.6;
      hot = max(hot, wk);
    }
    // 想法：一則一滴
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float cyc = floor(uTime * 0.45 + fi * 0.2);
      float age = fract(uTime * 0.45 + fi * 0.2) / 0.45;
      vec2 c = uSpark + (vec2(h1(cyc * 7.1 + fi), h1(cyc * 3.3 + fi * 5.0)) - 0.5) * 70.0;
      float dd = length(p.xz - c) - age * 14.0;
      h += 1.2 * exp(-dd * dd * 0.08) * cos(dd * 0.9) * exp(-age * 1.4);
    }
    // nav 滑過某一區的信標：那一區的波源放大、一圈一圈往外推（xy 位置、z 強度）
    if (uZoneHot.z > 0.001) {
      float d = length(p.xz - uZoneHot.xy);
      float k = uZoneHot.z * exp(-d * 0.018) * max(0.0, sin(d * 0.3 - uTime * 4.2)) * 2.4;
      h += k;
      hot = max(hot, clamp(k * 0.8, 0.0, 1.0));
    }
    // 回聲：游標、點擊、共鳴的脈衝
    for (int i = 0; i < ${MAX_ECHOES}; i++) {
      vec4 e = uEcho[i];
      float age = uTime - e.z;
      if (age < 0.0 || age > 5.0) continue;
      float dd = length(p.xz - e.xy) - age * 20.0;
      float k = e.w * exp(-dd * dd * 0.015) * cos(dd * 0.45) * exp(-age * 0.7);
      h += k;
      hot = max(hot, clamp(abs(k) * 0.6, 0.0, 1.0) * step(1.5, e.w));
    }
    // 移動的波源：一路發出波，前面擠、後面拉長，快過波速時變成馬赫錐
    if (uMvAmp > 0.0) {
      for (int k = 0; k < 24; k++) {
        float te = uTime - float(k) * 0.1;          // 這一圈是什麼時候發出的
        float s = (te - uMv.w) / uMvDur;
        if (s < 0.0 || s > 1.0) continue;
        float e = s < 0.5 ? 4.0 * s * s * s : 1.0 - pow(-2.0 * s + 2.0, 3.0) / 2.0;
        vec2 c = uMv.xy + uMvDir * uMv.z * e;      // 發出時波源在哪
        float age = uTime - te;
        float dd = length(p.xz - c) - age * 70.0;  // 波速 70
        float kk = uMvAmp * exp(-dd * dd * 0.07) * exp(-age * 0.85);
        h += kk;
        hot = max(hot, clamp(kk * 0.7, 0.0, 1.0));
      }
    }
    // 波源本身：不是另外貼一顆點，是場在這裡被頂起來、一跳一跳地震
    if (uMvNow.z > 0.0) {
      float d = length(p.xz - uMvNow.xy);
      float core = exp(-d * d * 0.018);
      h += uMvNow.z * core * (1.5 + 0.35 * sin(uTime * 14.0));
      hot = max(hot, core * uMvNow.z);
    }
    h *= 2.4 * uCalm;
    // 調頻：雜訊
    h += (h1(aRand * 917.0 + floor(uTime * 24.0)) - 0.5) * uNoise * 7.0;
    p.y = h;
    vH = h; vHot = hot;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(2.2 * uPx * (160.0 / -mv.z), 1.2 * uPx, 6.0 * uPx);
    vFog = smoothstep(uFog.x, uFog.y, -mv.z);
  }
`

export const fieldFragment = /* glsl */ `
  uniform vec3 uInk, uSignal;
  uniform float uLight, uDim;
  // 字底下的場退開：內容欄的範圍（畫素，左下為原點）、邊緣多軟、裡面留多少
  uniform vec4 uClear; uniform float uClearSoft, uClearKeep;
  varying float vH, vFog, vHot;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard; // 圓點，不要方塊
    vec2 lo = gl_FragCoord.xy - uClear.xy;
    vec2 hi = uClear.zw - gl_FragCoord.xy;
    float inside = smoothstep(-uClearSoft, uClearSoft * 0.5, min(min(lo.x, hi.x), min(lo.y, hi.y)));
    float hot = max(smoothstep(1.4, 3.4, vH), vHot);
    vec3 col = mix(uInk, uSignal, hot);
    float a = (0.22 + clamp(abs(vH) * 0.12, 0.0, 0.7) + hot * 0.35) * (1.0 - vFog);
    a *= mix(1.0, 1.25, uLight) * uDim * mix(1.0, uClearKeep, inside);
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
  }
`
