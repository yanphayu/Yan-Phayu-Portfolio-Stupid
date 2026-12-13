export const PREC = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

export const FULLSCREEN_UV_VS = `${PREC}
attribute vec2 aPos;
varying vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export const BG_NEBULA_FS = `${PREC}
uniform sampler2D uNoise;
uniform float uAspect;
uniform float uTime;
varying vec2 vUV;
void main() {
  vec2 p = (vUV - 0.5) * vec2(uAspect, 1.0);
  float t = uTime * 0.022;

  vec2 baseUV = p * 0.42;
  vec4 n1 = texture2D(uNoise, baseUV + vec2(t, -t * 0.65));
  vec2 q = n1.rg;
  vec4 n2 = texture2D(uNoise, baseUV * 1.15 + q * 0.42 + vec2(-t * 0.75 + 0.31, t * 0.55 + 0.17));
  vec2 r = n2.rg;
  vec4 n3 = texture2D(uNoise, baseUV * 1.3 + r * 0.38 + vec2(t * 0.4, t * 0.3));
  float f = n3.r * 0.72 + n3.b * 0.28;

  vec3 col = mix(vec3(0.022, 0.022, 0.026), vec3(0.16, 0.17, 0.21), smoothstep(0.18, 0.84, f));
  col = mix(col, vec3(0.30, 0.33, 0.38), smoothstep(0.32, 0.90, q.x) * 0.44);
  col = mix(col, vec3(0.46, 0.33, 0.11), smoothstep(0.30, 0.88, r.y) * 0.50);
  col += vec3(0.52, 0.37, 0.12) * smoothstep(0.46, 0.90, q.y * r.x) * 0.52;

  float centerGlow = exp(-dot(p * vec2(0.85, 1.15), p * vec2(0.85, 1.15)) * 2.3);
  col += vec3(0.13, 0.11, 0.085) * centerGlow;

  gl_FragColor = vec4(col, 1.0);
}`;

export const BG_BLIT_FS = `${PREC}
uniform sampler2D uBg;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uPulse;
uniform vec2 uPulsePos;
varying vec2 vUV;
void main() {
  vec3 col = texture2D(uBg, vUV).rgb;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec2 m = (uMouse - 0.5 * uRes) / uRes.y;
  col += vec3(0.25, 0.20, 0.12) * exp(-length(p - m) * 3.4) * 0.72;

  if (uPulse > 0.001) {
    vec2 pp = (uPulsePos - 0.5 * uRes) / uRes.y;
    float dist = length(p - pp);
    float ring = exp(-pow((dist - (1.0 - uPulse) * 0.85) * 14.0, 2.0));
    col += vec3(1.0, 0.82, 0.40) * ring * uPulse * 0.48;
  }

  vec2 vc = vUV - 0.5;
  col *= 1.0 - 0.75 * dot(vc, vc);
  gl_FragColor = vec4(col, 1.0);
}`;

export const TEXT_VS = `${PREC}
attribute vec2 aPos;
varying vec2 vUV;
void main() {
  vUV = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export const TEXT_FS = `${PREC}
uniform sampler2D uTextTex;
uniform sampler2D uBg;
uniform sampler2D uInk;
uniform sampler2D uNoise;
uniform vec2 uInkTexel;
uniform vec2 uLightDir;
uniform float uAspect;
uniform float uTime;
uniform float uOpacity;
varying vec2 vUV;

float glassHeight(vec2 uv) {
  float h = texture2D(uInk, clamp(uv, 0.0, 1.0)).r;
  float n = texture2D(uNoise, uv * vec2(uAspect * 1.15, 1.15) + vec2(uTime * 0.025, -uTime * 0.02)).r;
  return max(0.0, h * 1.18 - (n - 0.45) * 0.22 * step(0.008, h));
}

vec3 brushedMetalColor(vec2 uv) {
  float sweep = clamp(uv.x * 1.08 - 0.04, 0.0, 1.0);
  vec3 silver = vec3(0.86, 0.89, 0.94);
  vec3 champagne = vec3(0.95, 0.89, 0.76);
  vec3 gold = vec3(0.96, 0.76, 0.34);
  vec3 col = mix(silver, champagne, smoothstep(0.05, 0.52, sweep));
  col = mix(col, gold, smoothstep(0.48, 0.96, sweep));
  col *= mix(1.06, 0.84, smoothstep(0.24, 0.58, uv.y));
  float grain = texture2D(uNoise, vec2(uv.x * 0.8, uv.y * 12.0)).a;
  col *= 0.94 + grain * 0.12;
  float band = sin((uv.x * 3.8 - uv.y * 1.4) - uTime * 0.42);
  col += vec3(1.0, 0.97, 0.90) * pow(max(band, 0.0), 7.0) * 0.24;
  return col;
}

void main() {
  vec2 uv = vUV;
  float a = texture2D(uTextTex, uv).a;
  float sh = texture2D(uTextTex, clamp(uv - vec2(0.0, 0.006), 0.0, 1.0)).a;
  vec4 inkSample = texture2D(uInk, uv);
  float rawInk = inkSample.r;

  if (a < 0.004 && sh < 0.004 && rawInk < 0.01) discard;

  vec3 baseCol = brushedMetalColor(uv);
  float finalA = a;
  vec3 finalCol = baseCol;

  if (rawInk > 0.008) {
    float hC = glassHeight(uv);
    vec2 eps = uInkTexel * vec2(2.6, 1.8);
    float hL = glassHeight(uv - vec2(eps.x, 0.0));
    float hR = glassHeight(uv + vec2(eps.x, 0.0));
    float hU = glassHeight(uv - vec2(0.0, eps.y));
    float hD = glassHeight(uv + vec2(0.0, eps.y));

    float glassMask = smoothstep(0.14, 0.21, hC);
    float outerContact = smoothstep(0.06, 0.15, hC) * (1.0 - glassMask);
    finalCol *= 1.0 - outerContact * 0.30;

    if (glassMask > 0.001) {
      float ripple = inkSample.g;
      vec2 slope = vec2(hR - hL, hD - hU);
      vec2 microN = (texture2D(uNoise, uv * vec2(uAspect * 2.4, 2.4) - vec2(uTime * 0.04, uTime * 0.03)).rg - 0.5) * 0.045;
      vec3 N = normalize(vec3(-(slope * 5.2 + microN), 1.0));
      float slopeMag = clamp(length(slope) * 4.2, 0.0, 1.0);

      vec2 refractDir = N.xy * vec2(1.0 / max(uAspect, 0.5), 1.0) * (0.016 + ripple * 0.005);
      vec2 dispVec = N.xy * vec2(1.0 / max(uAspect, 0.5), 1.0) * (0.0038 * (0.35 + slopeMag * 1.4));

      float aR = texture2D(uTextTex, clamp(uv + refractDir * 0.90 + dispVec, 0.0, 1.0)).a;
      float aG = texture2D(uTextTex, clamp(uv + refractDir, 0.0, 1.0)).a;
      float aB = texture2D(uTextTex, clamp(uv + refractDir * 1.10 - dispVec, 0.0, 1.0)).a;
      float glassLetterA = max(max(aR, aG), aB);

      finalA = mix(a, glassLetterA, glassMask);

      if (finalA > 0.004) {
        vec2 bgUV = clamp(vec2(uv.x, 1.0 - uv.y) + N.xy * 0.045, 0.0, 1.0);
        vec3 refractedBg = texture2D(uBg, bgUV).rgb * 1.45 + vec3(0.06, 0.055, 0.05);

        vec3 prismTint = vec3(aR, aG, aB);
        vec3 crystalMetal = baseCol * (0.62 + 0.55 * prismTint);
        float edgeBevel = clamp(glassLetterA - min(min(aR, aG), aB), 0.0, 1.0);

        float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.1);
        float meniscus = smoothstep(0.14, 0.19, hC) * (1.0 - smoothstep(0.21, 0.35, hC));

        vec3 V = vec3(0.0, 0.0, 1.0);
        vec3 L1 = normalize(vec3(-0.55 + uLightDir.x * 0.25, -0.65 + uLightDir.y * 0.2, 0.78));
        vec3 L2 = normalize(vec3( 0.62 - uLightDir.x * 0.2,   0.45 - uLightDir.y * 0.2, 0.66));
        vec3 H1 = normalize(L1 + V);
        vec3 H2 = normalize(L2 + V);

        float specSilver = pow(max(dot(N, H1), 0.0), 36.0);
        float specGold   = pow(max(dot(N, H2), 0.0), 18.0);
        float envSheen   = pow(max(dot(N, normalize(vec3(0.15, -0.85, 0.55))), 0.0), 7.0);

        vec3 glassCol = mix(refractedBg, crystalMetal, 0.42);
        vec3 rimTint = mix(vec3(0.92, 0.96, 1.0), vec3(1.0, 0.85, 0.48), 0.5 + 0.5 * N.x);
        glassCol += vec3(0.92, 0.95, 1.0) * envSheen * 0.16;
        glassCol += vec3(1.0, 0.99, 0.97) * specSilver * (0.85 + ripple * 0.25);
        glassCol += vec3(1.0, 0.84, 0.42) * specGold * (0.58 + ripple * 0.20);
        glassCol += rimTint * (fresnel * 0.62 + meniscus * 0.52);
        glassCol += mix(vec3(0.85, 0.95, 1.0), vec3(1.0, 0.82, 0.42), prismTint.r) * edgeBevel * 0.85;

        finalCol = mix(finalCol, glassCol, glassMask);
      }
    }
  }

  if (finalA < 0.004 && sh < 0.004) discard;

  float shadowA = clamp(sh - finalA, 0.0, 1.0) * 0.42;
  vec3 shadowCol = vec3(0.015, 0.014, 0.014);
  float outA = (finalA + shadowA * (1.0 - finalA)) * uOpacity;
  vec3 outRGB = (finalA + shadowA * (1.0 - finalA)) > 0.001
    ? (finalCol * finalA + shadowCol * shadowA * (1.0 - finalA)) / (finalA + shadowA * (1.0 - finalA))
    : vec3(0.0);

  gl_FragColor = vec4(outRGB, outA);
}`;

export const ABOUT_HALO_FS = `${PREC}
uniform vec2 uRes;
uniform vec2 uCenter;   // normalized [0,1] bottom-up screen space
uniform float uScale;   // responsive radius multiplier
uniform float uTime;
uniform float uOpacity;
uniform float uBottomFade;
uniform vec2 uMouse;    // pixel coords bottom-up
varying vec2 vUV;

float ringSDF(float r, float radius, float thickness, float aa) {
  return smoothstep(thickness + aa, thickness * 0.25, abs(r - radius));
}

void main() {
  if (uOpacity < 0.004) discard;

  float refDim = max(uRes.y, 1.0);
  float px = 1.0 / refDim;
  vec2 p = (gl_FragCoord.xy - uCenter * uRes) / refDim;
  float r = length(p);
  float ang = atan(p.y, p.x);

  // Subtle ambient warm champagne radial aura behind portrait
  float coreAura = exp(-r * r * (7.5 / max(uScale * uScale, 0.15))) * 0.20;

  // Outer rotating precision silver compass ring
  float rOuter = 0.335 * uScale;
  float outerLine = ringSDF(r, rOuter, px * 1.05, px * 1.4);
  float rotA = ang + uTime * 0.065;
  float arcMaskA = smoothstep(-0.15, 0.45, sin(rotA * 2.0)) * 0.65 + 0.35;

  // Fine radial compass tick marks along the outer ring
  float tickFreq = 48.0;
  float tickAng = abs(fract((rotA / 6.2831853) * tickFreq + 0.5) - 0.5) / tickFreq * 6.2831853 * r;
  float tickLine = smoothstep(px * 1.45, px * 0.3, tickAng) * smoothstep(0.012 * uScale, 0.002, abs(r - (rOuter + 0.007 * uScale)));

  // Middle counter-rotating 24k gold orbital ring
  float rMid = 0.268 * uScale;
  float midLine = ringSDF(r, rMid, px * 1.2, px * 1.5);
  float rotB = ang - uTime * 0.105;
  float arcMaskB = smoothstep(-0.35, 0.55, cos(rotB * 3.0 + 0.6)) * 0.78 + 0.22;

  // Inner ultra-delicate dashed platinum halo
  float rInner = 0.205 * uScale;
  float innerLine = ringSDF(r, rInner, px * 0.85, px * 1.4);
  float dashInner = smoothstep(0.1, 0.3, sin((ang + uTime * 0.05) * 32.0));

  // Orbiting liquid-gold & silver star nodes traveling on the rings
  float nodeTight = 60.0 / max(uScale, 0.45);
  float nodeA1 = exp(-length(p - vec2(cos(-uTime * 0.17), sin(-uTime * 0.17)) * rOuter) * nodeTight);
  float nodeA2 = exp(-length(p - vec2(cos(-uTime * 0.17 + 3.14159), sin(-uTime * 0.17 + 3.14159)) * rOuter) * (nodeTight * 1.12));
  float nodeB1 = exp(-length(p - vec2(cos(uTime * 0.23 + 1.1), sin(uTime * 0.23 + 1.1)) * rMid) * (nodeTight * 0.9));
  float nodeB2 = exp(-length(p - vec2(cos(uTime * 0.23 + 4.2), sin(uTime * 0.23 + 4.2)) * rMid) * (nodeTight * 1.06));

  // Cursor proximity highlight along the rings
  vec2 mp = (uMouse - uCenter * uRes) / max(uRes.y, 1.0);
  float cursorBoost = 1.0 + exp(-length(p - mp) * 3.8) * 0.85;

  vec3 silver = vec3(0.84, 0.88, 0.95);
  vec3 gold = vec3(0.98, 0.78, 0.36);
  vec3 champagne = vec3(0.96, 0.89, 0.74);

  vec3 col = vec3(0.0);
  col += champagne * coreAura;
  col += silver * (outerLine * arcMaskA * 0.38 + tickLine * 0.26 + innerLine * dashInner * 0.20) * cursorBoost;
  col += gold * (midLine * arcMaskB * 0.52) * cursorBoost;
  col += mix(silver, vec3(1.0), 0.5) * (nodeA1 * 0.95 + nodeA2 * 0.75);
  col += mix(gold, vec3(1.0, 0.96, 0.82), 0.45) * (nodeB1 * 1.0 + nodeB2 * 0.80);

  // On mobile/tablet vertical layout, fade the lower arc cleanly behind shoulders so rings never bleed through lower chest
  float lowerHaloMask = mix(1.0, smoothstep(-rOuter * 0.55, -rOuter * 0.05, p.y), uBottomFade);
  float finalOp = uOpacity * lowerHaloMask;

  float alpha = clamp(
    coreAura * 0.5 +
    (outerLine * arcMaskA * 0.42 + tickLine * 0.30 + midLine * arcMaskB * 0.55 + innerLine * dashInner * 0.22) * cursorBoost +
    (nodeA1 + nodeA2 + nodeB1 + nodeB2) * 0.9,
    0.0,
    1.0
  ) * finalOp;

  gl_FragColor = vec4(col * finalOp, alpha);
}`;

export const SPIRAL_BG_FS = `${PREC}
uniform vec2 uRes;
uniform float uTime;
uniform float uOpacity;
uniform vec2 uMouse;
varying vec2 vUV;

void main() {
  if (uOpacity < 0.004) discard;

  float refDim = max(uRes.y, 1.0);
  float px = 1.0 / refDim;
  vec2 p = (gl_FragCoord.xy - vec2(0.5, 0.5) * uRes) / refDim;
  float r = length(p);
  float ang = atan(p.y, p.x);

  // Dual logarithmic golden spiral arms sweeping subtly in the background of /projects
  float logR = log(max(r, 0.015));
  float phaseA = fract((ang - uTime * 0.14) / 6.2831853 + logR * 0.58);
  float distA = abs(phaseA - 0.5) * 6.2831853 * r;
  float spiralA = smoothstep(px * 2.2, px * 0.35, distA);

  float phaseB = fract((ang + 3.1415926 - uTime * 0.14) / 6.2831853 + logR * 0.58);
  float distB = abs(phaseB - 0.5) * 6.2831853 * r;
  float spiralB = smoothstep(px * 1.9, px * 0.35, distB);

  // Subtle concentric depth rings for 3D spatial grounding
  float rings = smoothstep(px * 1.6, px * 0.3, abs(fract(r * 4.5 - uTime * 0.03) - 0.5) / 4.5);
  float fadeMask = smoothstep(0.05, 0.22, r) * (1.0 - smoothstep(0.55, 0.96, r));

  vec2 mp = (uMouse - 0.5 * uRes) / refDim;
  float cursorBoost = 1.0 + exp(-length(p - mp) * 3.0) * 0.8;

  vec3 silver = vec3(0.84, 0.88, 0.95);
  vec3 gold = vec3(0.98, 0.78, 0.36);

  vec3 col = (gold * spiralA * 0.28 + silver * spiralB * 0.22 + silver * rings * 0.09) * fadeMask * cursorBoost;
  float alpha = clamp((spiralA * 0.30 + spiralB * 0.24 + rings * 0.10) * fadeMask * cursorBoost, 0.0, 1.0) * uOpacity;

  gl_FragColor = vec4(col * uOpacity, alpha);
}`;

export const META_BAKE_FS = `${PREC}
uniform sampler2D uTex;
uniform vec2 uTexel;
varying vec2 vUV;
void main() {
  vec2 uv = vUV;
  float a0 = texture2D(uTex, uv).a;
  vec2 s1 = uTexel * 2.2;
  float aL = texture2D(uTex, clamp(uv - vec2(s1.x, 0.0), 0.0, 1.0)).a;
  float aR = texture2D(uTex, clamp(uv + vec2(s1.x, 0.0), 0.0, 1.0)).a;
  float aU = texture2D(uTex, clamp(uv - vec2(0.0, s1.y), 0.0, 1.0)).a;
  float aD = texture2D(uTex, clamp(uv + vec2(0.0, s1.y), 0.0, 1.0)).a;
  vec2 grad = vec2(aR - aL, aD - aU);
  float silEdge = smoothstep(0.12, 0.78, length(grad)) * smoothstep(0.35, 0.90, a0);
  vec2 nrm = length(grad) > 0.001 ? normalize(grad) : vec2(0.0);

  vec2 s2 = uTexel * 18.0;
  float blurA = 0.0;
  blurA += texture2D(uTex, clamp(uv + vec2( s2.x, 0.0), 0.0, 1.0)).a;
  blurA += texture2D(uTex, clamp(uv + vec2(-s2.x, 0.0), 0.0, 1.0)).a;
  blurA += texture2D(uTex, clamp(uv + vec2(0.0,  s2.y), 0.0, 1.0)).a;
  blurA += texture2D(uTex, clamp(uv + vec2(0.0, -s2.y), 0.0, 1.0)).a;
  blurA += texture2D(uTex, clamp(uv + s2 * 0.7, 0.0, 1.0)).a;
  blurA += texture2D(uTex, clamp(uv - s2 * 0.7, 0.0, 1.0)).a;
  blurA += texture2D(uTex, clamp(uv + vec2(s2.x, -s2.y) * 0.7, 0.0, 1.0)).a;
  blurA += texture2D(uTex, clamp(uv + vec2(-s2.x, s2.y) * 0.7, 0.0, 1.0)).a;
  blurA *= 0.125;

  gl_FragColor = vec4(nrm * 0.5 + 0.5, silEdge, blurA);
}`;

export const INK_FS = `${PREC}
uniform sampler2D uPrevInk;
uniform sampler2D uNoise;
uniform vec2 uTexel;
uniform float uAspect;
uniform vec2 uMouseUV;
uniform vec2 uPrevMouseUV;
uniform float uActive;
uniform float uSpeed;
uniform float uSplash;
uniform float uTime;
uniform float uDt;
varying vec2 vUV;

float segDist(vec2 p, vec2 a, vec2 b, vec2 aspect) {
  vec2 pa = (p - a) * aspect;
  vec2 ba = (b - a) * aspect;
  float denom = dot(ba, ba);
  float h = denom > 1e-6 ? clamp(dot(pa, ba) / denom, 0.0, 1.0) : 0.0;
  return length(pa - ba * h);
}

void main() {
  vec2 uv = vUV;
  vec2 aspect = vec2(uAspect, 1.0);

  vec4 nf = texture2D(uNoise, uv * vec2(uAspect * 0.75, 0.75) + vec2(uTime * 0.03, -uTime * 0.025));
  vec2 flow = (nf.rg - 0.5) * uTexel * vec2(1.5, 1.15) * uDt;

  vec2 sUV = clamp(uv - flow, 0.0, 1.0);
  vec2 tx = uTexel * vec2(2.1, 1.45);
  vec4 c0 = texture2D(uPrevInk, sUV);
  float sN = texture2D(uPrevInk, clamp(sUV + vec2(0.0, -tx.y), 0.0, 1.0)).r;
  float sS = texture2D(uPrevInk, clamp(sUV + vec2(0.0,  tx.y), 0.0, 1.0)).r;
  float sW = texture2D(uPrevInk, clamp(sUV + vec2(-tx.x, 0.0), 0.0, 1.0)).r;
  float sE = texture2D(uPrevInk, clamp(sUV + vec2( tx.x, 0.0), 0.0, 1.0)).r;
  float sNW = texture2D(uPrevInk, clamp(sUV + vec2(-tx.x, -tx.y) * 0.72, 0.0, 1.0)).r;
  float sNE = texture2D(uPrevInk, clamp(sUV + vec2( tx.x, -tx.y) * 0.72, 0.0, 1.0)).r;
  float sSW = texture2D(uPrevInk, clamp(sUV + vec2(-tx.x,  tx.y) * 0.72, 0.0, 1.0)).r;
  float sSE = texture2D(uPrevInk, clamp(sUV + vec2( tx.x,  tx.y) * 0.72, 0.0, 1.0)).r;

  float smoothH = (c0.r * 3.0 + (sN + sS + sW + sE) * 1.0 + (sNW + sNE + sSW + sSE) * 0.6) / 9.4;
  float ink = smoothH * pow(0.972, uDt);
  float ripple = c0.g * pow(0.92, uDt);

  if (uActive > 0.5) {
    float d = segDist(uv, uPrevMouseUV, uMouseUV, aspect);
    float organic = texture2D(uNoise, uv * vec2(uAspect * 1.15, 1.15) + vec2(uTime * 0.06, -uTime * 0.05)).r;
    float radius = (0.140 + min(uSpeed * 0.22, 0.055) + uSplash * 0.12) * (0.84 + 0.34 * organic);
    float t = clamp(1.0 - d / radius, 0.0, 1.0);
    float dome = t * t * (3.0 - 2.0 * t);
    ink = clamp(max(ink, dome) + ink * dome * 0.18, 0.0, 1.0);
    ripple = max(ripple, dome * (0.7 + uSplash * 0.6));
  }

  if (ink < 0.004) ink = 0.0;
  if (ripple < 0.004) ripple = 0.0;

  gl_FragColor = vec4(ink, ripple, 0.0, 1.0);
}`;

export const PARTICLE_VS = `${PREC}
attribute vec2 aPos;
attribute float aSeed;
uniform vec2 uRes;
uniform float uDPR;
uniform float uTime;
varying float vX;
varying float vSeed;
void main() {
  vec2 c = aPos / uRes * 2.0 - 1.0;
  c.y = -c.y;
  gl_Position = vec4(c, 0.0, 1.0);
  float tw = 0.72 + 0.28 * sin(uTime * 1.9 + aSeed * 40.0);
  gl_PointSize = (1.8 + aSeed * 2.4) * tw * uDPR;
  vX = aPos.x / uRes.x;
  vSeed = aSeed;
}`;

export const PARTICLE_FS = `${PREC}
varying float vX;
varying float vSeed;
uniform float uTime;
uniform float uAlphaScale;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r2 = dot(d, d);
  if (r2 > 0.25) discard;
  float r = sqrt(r2);
  float core = smoothstep(0.32, 0.0, r);
  float halo = exp(-r * 5.2) * 0.45;
  float a = core * 0.8 + halo;
  float k = 0.5 + 0.5 * sin(vX * 4.2 + uTime * 0.55 + vSeed * 1.4);
  vec3 col = mix(vec3(0.86, 0.90, 0.96), vec3(1.0, 0.80, 0.36), k);
  gl_FragColor = vec4(col * a * 0.78 * uAlphaScale, 1.0);
}`;

export const PORTRAIT_VS = `${PREC}
attribute vec2 aUV;
uniform vec2 uRes;
uniform vec4 uRect;
varying vec2 vUV;
varying vec2 vScreenUV;
void main() {
  vUV = aUV;
  vec2 local = aUV * 2.0 - 1.0;
  vec2 px = uRect.xy + local * uRect.zw;
  vScreenUV = px / uRes;
  vec2 clip = vScreenUV * 2.0 - 1.0;
  clip.y = -clip.y;
  gl_Position = vec4(clip, 0.0, 1.0);
}`;

export const PORTRAIT_FS = `${PREC}
uniform sampler2D uTex;
uniform sampler2D uTexAlt;
uniform sampler2D uInk;
uniform sampler2D uMeta;
uniform sampler2D uNoise;
uniform float uAltReady;
uniform float uAspect;
uniform vec2 uInkTexel;
uniform vec2 uLightDir;
uniform float uTime;
uniform float uReveal;
uniform float uPulse;
uniform float uBottomFade;
varying vec2 vUV;
varying vec2 vScreenUV;

float glassHeight(vec2 suv) {
  float h = texture2D(uInk, clamp(suv, 0.0, 1.0)).r;
  float n = texture2D(uNoise, suv * vec2(uAspect * 1.15, 1.15) + vec2(uTime * 0.025, -uTime * 0.02)).r;
  return max(0.0, h * 1.18 - (n - 0.45) * 0.22 * step(0.008, h));
}

void main() {
  vec2 uv = vUV;
  vec2 suv = vScreenUV;
  vec4 centerTex = texture2D(uTex, uv);
  vec4 meta = texture2D(uMeta, uv);

  if (centerTex.a < 0.004 && meta.a < 0.008) discard;

  float lowerZone = smoothstep(0.64, 0.82, uv.y);
  float sideFade = smoothstep(0.0, 0.13, uv.x) * smoothstep(1.0, 0.87, uv.x);
  // Keep head, neck, and hoodie collar/eyelets 100% opaque; only dissolve the lower chest softly on vertical layouts
  float bottomAlphaFade = mix(1.0, smoothstep(0.95, 0.72, uv.y), uBottomFade);
  float edgeMask = mix(1.0, sideFade, lowerZone) * bottomAlphaFade;
  float a = centerTex.a * edgeMask;

  vec4 inkSample = texture2D(uInk, clamp(suv, 0.0, 1.0));
  float rawInk = inkSample.r * uAltReady;
  float ripple = inkSample.g * uAltReady;

  vec3 realRGB = centerTex.rgb;
  float realLum = dot(realRGB, vec3(0.299, 0.587, 0.114));
  realRGB = mix(realRGB * vec3(0.96, 0.95, 0.94), realRGB, smoothstep(0.08, 0.45, realLum));
  vec3 col = realRGB;
  float glassMask = 0.0;

  if (rawInk > 0.008) {
    float hC = glassHeight(suv);
    vec2 eps = uInkTexel * vec2(2.6, 1.8);
    float hL = glassHeight(suv - vec2(eps.x, 0.0));
    float hR = glassHeight(suv + vec2(eps.x, 0.0));
    float hU = glassHeight(suv - vec2(0.0, eps.y));
    float hD = glassHeight(suv + vec2(0.0, eps.y));

    glassMask = smoothstep(0.14, 0.21, hC);

    float outerContact = smoothstep(0.06, 0.15, hC) * (1.0 - glassMask);
    col *= 1.0 - outerContact * 0.28;

    if (glassMask > 0.001) {
      vec2 slope = vec2(hR - hL, hD - hU);
      vec2 microN = (texture2D(uNoise, suv * vec2(uAspect * 2.4, 2.4) - vec2(uTime * 0.04, uTime * 0.03)).rg - 0.5) * 0.045;
      vec3 N = normalize(vec3(-(slope * 5.2 + microN), 1.0));
      float slopeMag = clamp(length(slope) * 4.2, 0.0, 1.0);

      vec2 refractDir = N.xy * (0.018 + ripple * 0.005);
      float disp = 0.0036 * (0.30 + slopeMag * 1.35);
      vec2 rawR = clamp(uv + refractDir * 0.92 + N.xy * disp, 0.0, 1.0);
      vec2 rawG = clamp(uv + refractDir, 0.0, 1.0);
      vec2 rawB = clamp(uv + refractDir * 1.08 - N.xy * disp, 0.0, 1.0);

      vec4 sR = texture2D(uTexAlt, rawR);
      vec4 sG = texture2D(uTexAlt, rawG);
      vec4 sB = texture2D(uTexAlt, rawB);
      vec3 fallbackAlt = texture2D(uTexAlt, uv).rgb;
      vec3 altRGB = vec3(
        mix(fallbackAlt.r, sR.r, smoothstep(0.25, 0.95, sR.a)),
        mix(fallbackAlt.g, sG.g, smoothstep(0.25, 0.95, sG.a)),
        mix(fallbackAlt.b, sB.b, smoothstep(0.25, 0.95, sB.a))
      );

      float altLum = dot(altRGB, vec3(0.299, 0.587, 0.114));
      altRGB = mix(altRGB, altRGB * 1.05 + vec3(0.015, 0.015, 0.02), 0.40);

      float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.2);
      float meniscus = smoothstep(0.14, 0.19, hC) * (1.0 - smoothstep(0.21, 0.34, hC));

      vec3 V = vec3(0.0, 0.0, 1.0);
      vec3 L1 = normalize(vec3(-0.55 + uLightDir.x * 0.25, -0.65 + uLightDir.y * 0.2, 0.78));
      vec3 L2 = normalize(vec3( 0.62 - uLightDir.x * 0.2,   0.45 - uLightDir.y * 0.2, 0.66));
      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);

      float specSilver = pow(max(dot(N, H1), 0.0), 38.0);
      float specGold   = pow(max(dot(N, H2), 0.0), 20.0);
      float envSheen   = pow(max(dot(N, normalize(vec3(0.15, -0.85, 0.55))), 0.0), 8.0);

      vec3 rimTint = mix(vec3(0.92, 0.96, 1.0), vec3(1.0, 0.85, 0.48), 0.5 + 0.5 * N.x);
      vec3 glassSurface = altRGB;
      glassSurface += vec3(0.88, 0.92, 0.98) * envSheen * 0.09;
      glassSurface += vec3(1.0, 0.99, 0.97) * specSilver * (0.72 + ripple * 0.22);
      glassSurface += vec3(1.0, 0.84, 0.42) * specGold * (0.50 + ripple * 0.18);
      glassSurface += rimTint * (fresnel * 0.50 + meniscus * 0.42);
      glassSurface += vec3(1.0, 0.90, 0.65) * smoothstep(0.55, 0.95, altLum) * 0.07;

      col = mix(col, glassSurface, glassMask);
    }
  }

  vec2 nrm = meta.rg * 2.0 - 1.0;
  float silEdge = meta.b;
  if (silEdge > 0.01) {
    float leftRim = clamp(nrm.x, 0.0, 1.0);
    float rightRim = clamp(-nrm.x, 0.0, 1.0);
    float topRim = clamp(nrm.y, 0.0, 1.0);
    float cursorRim = clamp(dot(nrm, normalize(vec2(-uLightDir.x, -uLightDir.y) + vec2(0.001))), 0.0, 1.0);

    vec3 baseRim = vec3(0.84, 0.88, 0.95) * leftRim * 0.45
                 + vec3(1.0, 0.78, 0.34) * rightRim * 0.50
                 + vec3(0.95, 0.88, 0.72) * topRim * 0.28
                 + vec3(1.0, 0.82, 0.38) * cursorRim * (0.20 + uPulse * 0.50);
    vec3 glassRim = vec3(0.96, 0.98, 1.0) * leftRim * 0.70
                  + vec3(1.0, 0.84, 0.42) * rightRim * 0.76
                  + vec3(1.0, 0.94, 0.78) * topRim * 0.52
                  + vec3(1.0, 0.88, 0.50) * cursorRim * (0.35 + uPulse * 0.55);
    col += mix(baseRim, glassRim, glassMask) * silEdge * (0.72 + 0.12 * sin(uTime * 1.4 + uv.y * 5.0));
  }

  float bottomShade = smoothstep(0.80, 1.0, uv.y);
  col = mix(col, vec3(0.022, 0.020, 0.022), bottomShade * 0.68);

  float shadow = clamp(meta.a - centerTex.a, 0.0, 1.0) * 0.55 * edgeMask;
  vec3 shadowCol = vec3(0.014, 0.013, 0.014);
  float combA = a + shadow * (1.0 - a);
  float outA = combA * uReveal;
  vec3 outRGB = combA > 0.001
    ? (col * a + shadowCol * shadow * (1.0 - a)) / combA
    : vec3(0.0);

  gl_FragColor = vec4(outRGB, outA);
}`;
