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
uniform float uTheme;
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
  float centerGlow = exp(-dot(p * vec2(0.85, 1.15), p * vec2(0.85, 1.15)) * 2.3);

  vec3 darkCol = mix(vec3(0.022, 0.022, 0.026), vec3(0.16, 0.17, 0.21), smoothstep(0.18, 0.84, f));
  darkCol = mix(darkCol, vec3(0.30, 0.33, 0.38), smoothstep(0.32, 0.90, q.x) * 0.44);
  darkCol = mix(darkCol, vec3(0.46, 0.33, 0.11), smoothstep(0.30, 0.88, r.y) * 0.50);
  darkCol += vec3(0.52, 0.37, 0.12) * smoothstep(0.46, 0.90, q.y * r.x) * 0.52;
  darkCol += vec3(0.13, 0.11, 0.085) * centerGlow;

  // White x Soft Dark Blue silk liquid nebula
  vec3 lightCol = mix(vec3(0.965, 0.976, 0.994), vec3(0.76, 0.835, 0.925), smoothstep(0.16, 0.84, f));
  lightCol = mix(lightCol, vec3(0.36, 0.49, 0.67), smoothstep(0.34, 0.90, q.x) * 0.44);
  lightCol = mix(lightCol, vec3(0.12, 0.22, 0.39), smoothstep(0.38, 0.90, r.y) * 0.46);
  lightCol = mix(lightCol, vec3(0.09, 0.18, 0.34), smoothstep(0.52, 0.92, q.y * r.x) * 0.36);
  lightCol = mix(lightCol, vec3(0.97, 0.982, 0.998), centerGlow * 0.52);

  vec3 col = mix(darkCol, lightCol, uTheme);
  gl_FragColor = vec4(col, 1.0);
}`;

export const BG_BLIT_FS = `${PREC}
uniform sampler2D uBg;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uTheme;
varying vec2 vUV;
void main() {
  vec3 col = texture2D(uBg, vUV).rgb;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec2 m = (uMouse - 0.5 * uRes) / uRes.y;
  float glow = exp(-length(p - m) * 3.4);
  vec2 vc = vUV - 0.5;
  float vig = dot(vc, vc);

  vec3 darkOut = (col + vec3(0.25, 0.20, 0.12) * glow * 0.72) * (1.0 - 0.75 * vig);
  vec3 lightOut = mix(col, vec3(0.985, 0.992, 1.0), glow * 0.26);
  lightOut = mix(lightOut, vec3(0.15, 0.25, 0.42), vig * 0.42);

  gl_FragColor = vec4(mix(darkOut, lightOut, uTheme), 1.0);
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
uniform float uTheme;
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
  vec3 darkMetal = mix(silver, champagne, smoothstep(0.05, 0.52, sweep));
  darkMetal = mix(darkMetal, gold, smoothstep(0.48, 0.96, sweep));

  vec3 deepNavy = vec3(0.065, 0.135, 0.265);
  vec3 royalSlate = vec3(0.13, 0.255, 0.455);
  vec3 iceSteel = vec3(0.27, 0.43, 0.64);
  vec3 lightMetal = mix(deepNavy, royalSlate, smoothstep(0.05, 0.52, sweep));
  lightMetal = mix(lightMetal, iceSteel, smoothstep(0.48, 0.96, sweep));

  vec3 col = mix(darkMetal, lightMetal, uTheme);
  col *= mix(1.06, 0.84, smoothstep(0.24, 0.58, uv.y));
  float grain = texture2D(uNoise, vec2(uv.x * 0.8, uv.y * 12.0)).a;
  col *= 0.94 + grain * 0.12;
  float band = sin((uv.x * 3.8 - uv.y * 1.4) - uTime * 0.42);
  vec3 sheenCol = mix(vec3(1.0, 0.97, 0.90), vec3(0.82, 0.92, 1.0), uTheme);
  col += sheenCol * pow(max(band, 0.0), 7.0) * 0.24;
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
        vec3 bgTex = texture2D(uBg, bgUV).rgb;
        vec3 refractedBg = mix(
          bgTex * 1.45 + vec3(0.06, 0.055, 0.05),
          bgTex * 0.92 + vec3(0.08, 0.14, 0.24) * 0.18,
          uTheme
        );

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
        float specAccent = pow(max(dot(N, H2), 0.0), 18.0);
        float envSheen   = pow(max(dot(N, normalize(vec3(0.15, -0.85, 0.55))), 0.0), 7.0);

        vec3 glassCol = mix(refractedBg, crystalMetal, mix(0.42, 0.56, uTheme));
        vec3 accentHi = mix(vec3(1.0, 0.84, 0.42), vec3(0.45, 0.72, 1.0), uTheme);
        vec3 rimTint = mix(vec3(0.92, 0.96, 1.0), accentHi, 0.5 + 0.5 * N.x);
        glassCol += vec3(0.92, 0.95, 1.0) * envSheen * 0.16;
        glassCol += vec3(1.0, 0.99, 0.98) * specSilver * (0.85 + ripple * 0.25);
        glassCol += accentHi * specAccent * (0.58 + ripple * 0.20);
        glassCol += rimTint * (fresnel * 0.58 + meniscus * 0.48);
        glassCol += mix(vec3(0.85, 0.95, 1.0), accentHi, prismTint.r) * edgeBevel * 0.80;

        finalCol = mix(finalCol, glassCol, glassMask);
      }
    }
  }

  if (finalA < 0.004 && sh < 0.004) discard;

  float shadowA = clamp(sh - finalA, 0.0, 1.0) * mix(0.42, 0.16, uTheme);
  vec3 shadowCol = mix(vec3(0.015, 0.014, 0.014), vec3(0.10, 0.19, 0.34), uTheme);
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
uniform float uTheme;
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

  vec3 silver = mix(vec3(0.84, 0.88, 0.95), vec3(0.24, 0.39, 0.59), uTheme);
  vec3 gold = mix(vec3(0.98, 0.78, 0.36), vec3(0.10, 0.22, 0.42), uTheme);
  vec3 champagne = mix(vec3(0.96, 0.89, 0.74), vec3(0.44, 0.60, 0.80), uTheme);

  float outerWeight = (outerLine * arcMaskA * 0.42 + tickLine * 0.30 + innerLine * dashInner * 0.22) * cursorBoost;
  float midWeight = (midLine * arcMaskB * 0.55) * cursorBoost;
  float nodeAWeight = nodeA1 * 0.95 + nodeA2 * 0.75;
  float nodeBWeight = nodeB1 * 1.0 + nodeB2 * 0.80;

  // On mobile/tablet vertical layout, fade the lower arc cleanly behind shoulders so rings never bleed through lower chest
  float lowerHaloMask = mix(1.0, smoothstep(-rOuter * 0.55, -rOuter * 0.05, p.y), uBottomFade);
  float finalOp = uOpacity * lowerHaloMask;

  vec3 darkCol = champagne * coreAura
    + silver * (outerLine * arcMaskA * 0.38 + tickLine * 0.26 + innerLine * dashInner * 0.20) * cursorBoost
    + gold * (midLine * arcMaskB * 0.52) * cursorBoost
    + mix(silver, vec3(1.0), 0.5) * nodeAWeight
    + mix(gold, vec3(1.0, 0.96, 0.82), 0.45) * nodeBWeight;

  float darkAlpha = clamp(coreAura * 0.5 + outerWeight + midWeight + (nodeA1 + nodeA2 + nodeB1 + nodeB2) * 0.9, 0.0, 1.0) * finalOp;

  float lightSum = coreAura * 0.30 + outerWeight * 0.85 + midWeight * 1.05 + (nodeAWeight + nodeBWeight) * 0.95;
  vec3 lightCol = (
    champagne * coreAura * 0.30
    + silver * outerWeight * 0.85
    + gold * midWeight * 1.05
    + vec3(0.14, 0.34, 0.64) * nodeAWeight * 0.95
    + vec3(0.08, 0.20, 0.42) * nodeBWeight * 0.95
  ) / max(lightSum, 0.001);
  float lightAlpha = clamp(lightSum, 0.0, 0.92) * finalOp;

  gl_FragColor = vec4(mix(darkCol * finalOp, lightCol, uTheme), mix(darkAlpha, lightAlpha, uTheme));
}`;

export const SPIRAL_BG_FS = `${PREC}
uniform vec2 uRes;
uniform float uTime;
uniform float uOpacity;
uniform vec2 uMouse;
uniform float uTheme;
uniform float uMode;
uniform vec2 uCam;
uniform sampler2D uNoise;
varying vec2 vUV;

void main() {
  if (uOpacity < 0.004) discard;

  float refDim = max(uRes.y, 1.0);
  float px = 1.0 / refDim;
  vec2 p = (gl_FragCoord.xy - vec2(0.5, 0.5) * uRes) / refDim;
  vec2 mp = (uMouse - 0.5 * uRes) / refDim;
  float cursorNear = exp(-length(p - mp) * 2.9);
  float cursorBoost = 1.0 + cursorNear * 0.78;

  vec3 silver = mix(vec3(0.84, 0.88, 0.95), vec3(0.28, 0.43, 0.64), uTheme);
  vec3 gold = mix(vec3(0.98, 0.78, 0.36), vec3(0.10, 0.22, 0.42), uTheme);
  vec3 warm = mix(vec3(0.92, 0.62, 0.22), vec3(0.16, 0.32, 0.55), uTheme);

  if (uMode < 0.5) {
    // 0. Classic Spiral Gallery — dual logarithmic golden spiral arms + concentric depth rings
    float r = length(p);
    float ang = atan(p.y, p.x);
    float logR = log(max(r, 0.015));
    float phaseA = fract((ang - uTime * 0.14) / 6.2831853 + logR * 0.58);
    float distA = abs(phaseA - 0.5) * 6.2831853 * r;
    float spiralA = smoothstep(px * 2.2, px * 0.35, distA);

    float phaseB = fract((ang + 3.1415926 - uTime * 0.14) / 6.2831853 + logR * 0.58);
    float distB = abs(phaseB - 0.5) * 6.2831853 * r;
    float spiralB = smoothstep(px * 1.9, px * 0.35, distB);

    float rings = smoothstep(px * 1.6, px * 0.3, abs(fract(r * 4.5 - uTime * 0.03) - 0.5) / 4.5);
    float fadeMask = smoothstep(0.05, 0.22, r) * (1.0 - smoothstep(0.55, 0.96, r));

    float wA = spiralA * 0.30 * fadeMask * cursorBoost;
    float wB = spiralB * 0.24 * fadeMask * cursorBoost;
    float wR = rings * 0.10 * fadeMask * cursorBoost;
    float wSum = wA + wB + wR;

    vec3 darkCol = (gold * spiralA * 0.28 + silver * spiralB * 0.22 + silver * rings * 0.09) * fadeMask * cursorBoost;
    vec3 lightCol = (gold * wA + silver * (wB + wR)) / max(wSum, 0.001);
    float alpha = clamp(wSum, 0.0, 1.0) * uOpacity;

    gl_FragColor = vec4(mix(darkCol * uOpacity, lightCol, uTheme), alpha);
    return;
  }

  float wA = 0.0;
  float wB = 0.0;
  float wC = 0.0;

  if (uMode < 1.5) {
    // 1. Prism Horizon Deck — refractive optical prism diamond & dispersion light shafts
    vec2 lp = p - mp * 0.08;
    float diamond = abs(lp.x) * 0.85 + abs(lp.y) * 1.15;
    float facet1 = smoothstep(px * 2.6, px * 0.4, abs(diamond - 0.28));
    float facet2 = smoothstep(px * 2.2, px * 0.35, abs(diamond - 0.44));

    // Angled dispersion rays fanning left and right from the central prism
    float tilt = 0.32 + mp.y * 0.18 + sin(uTime * 0.35) * 0.04;
    float ray1 = exp(-abs(lp.y - lp.x * tilt) * 14.0) * smoothstep(0.05, 0.38, abs(lp.x));
    float ray2 = exp(-abs(lp.y + lp.x * (tilt * 0.72)) * 18.0) * smoothstep(0.05, 0.38, abs(lp.x));
    float ray3 = exp(-abs(lp.y - lp.x * (tilt * 1.55)) * 22.0) * smoothstep(0.08, 0.42, abs(lp.x));
    float horiz = smoothstep(px * 2.0, px * 0.35, abs(p.y + 0.16)) * smoothstep(0.95, 0.18, abs(p.x)) * 0.42;

    float env = smoothstep(1.05, 0.22, length(p * vec2(0.75, 1.0)));
    wA = (facet1 * 0.46 + ray1 * 0.34 + horiz) * env * cursorBoost;
    wB = (facet2 * 0.36 + ray2 * 0.32 + ray3 * 0.22) * env * cursorBoost;
    wC = exp(-diamond * 4.8) * 0.28;
  } else if (uMode < 2.5) {
    // 2. Architectural Planes — rotated isometric drafting lattice + diagonal laser scan pulse
    vec2 isoA = vec2(p.x * 0.866 + p.y * 0.5, -p.x * 0.5 + p.y * 0.866) * 5.2;
    vec2 isoB = vec2(p.x * 0.866 - p.y * 0.5,  p.x * 0.5 + p.y * 0.866) * 5.2;

    float lineA = smoothstep(0.055, 0.010, abs(fract(isoA.x + uTime * 0.04) - 0.5));
    float lineB = smoothstep(0.055, 0.010, abs(fract(isoA.y - uTime * 0.03) - 0.5));
    float lineC = smoothstep(0.045, 0.009, abs(fract(isoB.y + uTime * 0.02) - 0.5)) * 0.55;
    float lattice = max(max(lineA, lineB), lineC);

    // Sweeping diagonal precision laser scan line
    float diag = p.x * 0.78 - p.y * 0.62;
    float scanPos = sin(uTime * 0.42) * 0.58;
    float scanGlow = exp(-abs(diag - scanPos) * 16.0);
    float scanCore = smoothstep(px * 2.4, px * 0.4, abs(diag - scanPos));

    // Architectural drafting crosshair at viewport center
    float axis = (smoothstep(px * 1.6, px * 0.3, abs(p.x)) + smoothstep(px * 1.6, px * 0.3, abs(p.y))) * 0.14;
    float env = 1.0 - smoothstep(0.35, 0.96, length(p * vec2(0.76, 1.0)));

    wA = (lattice * (0.18 + scanGlow * 0.46) + scanCore * 0.42) * env * cursorBoost;
    wB = (lattice * 0.16 + axis + scanGlow * 0.22) * env * cursorBoost;
    wC = scanGlow * 0.18 * env;
  } else if (uMode < 3.5) {
    // 3. Celestial Ring Stage — solar eclipse corona halo + curved meridian arcs + orbital flares
    vec2 cp = p - mp * 0.06;
    float r = length(cp);
    float ang = atan(cp.y, cp.x);
    float nC = texture2D(uNoise, vec2(ang * 0.3183 + uTime * 0.03, r * 1.2 - uTime * 0.04)).r;

    float rSun = 0.33;
    float corona = exp(-abs(r - rSun) * 16.0) * (0.7 + 0.5 * nC);
    float innerRim = smoothstep(px * 2.6, px * 0.4, abs(r - rSun));
    float outerArc = smoothstep(px * 2.0, px * 0.35, abs(r - 0.50)) * smoothstep(-0.2, 0.55, sin(ang * 2.0 - uTime * 0.22));
    float merid = smoothstep(px * 1.8, px * 0.35, abs(length(vec2(cp.x * 0.65, cp.y + 0.18)) - 0.46)) * 0.45;

    float flare1 = exp(-length(cp - vec2(cos(uTime * 0.28), sin(uTime * 0.28)) * rSun) * 24.0);
    float flare2 = exp(-length(cp - vec2(cos(-uTime * 0.22 + 2.4), sin(-uTime * 0.22 + 2.4)) * 0.50) * 26.0);

    wA = (corona * 0.42 + innerRim * 0.48 + flare1 * 0.75) * cursorBoost;
    wB = (outerArc * 0.36 + merid + flare2 * 0.65) * cursorBoost;
    wC = exp(-abs(r - rSun) * 7.0) * 0.20;
  } else if (uMode < 4.5) {
    // 4. Liquid Silk Wave — domain-warped topographic contour bands + cursor fluid distortion
    float t = uTime * 0.18;
    float dM = length(p - mp);
    vec2 push = (p - mp) * exp(-dM * 3.8) * 0.12;
    vec2 uvT = (p + push) * 0.62;

    vec4 n1 = texture2D(uNoise, uvT + vec2(t * 0.35, -t * 0.22));
    vec4 n2 = texture2D(uNoise, uvT * 1.35 + n1.rg * 0.45 + vec2(-t * 0.25, t * 0.18));
    float field = n1.r * 0.55 + n2.g * 0.45 + sin(p.x * 2.6 + t * 2.2) * 0.14;

    float bands = abs(fract(field * 7.5) - 0.5);
    float contourA = smoothstep(0.075, 0.014, bands);
    float bandsB = abs(fract(field * 7.5 + 0.5) - 0.5);
    float contourB = smoothstep(0.055, 0.012, bandsB) * 0.55;

    // Gentle central ribbon guide highlight
    float ribbon = exp(-abs(p.y - sin(p.x * 2.4 + uTime * 0.65) * 0.12) * 10.0) * 0.22;
    float env = 1.0 - smoothstep(0.42, 1.02, length(p * vec2(0.75, 1.0)));

    wA = (contourA * 0.34 + ribbon) * env * cursorBoost;
    wB = (contourB * 0.32) * env * cursorBoost;
    wC = cursorNear * 0.18 * env;
  } else if (uMode < 5.5) {
    // 5. Tesla Arc Field — high-voltage procedural fractal lightning arcs & magnetic cursor discharge
    float snap = floor(uTime * 15.0) * 0.173;
    float tFlow = uTime * 0.85;
    float xSpan = smoothstep(0.92, 0.56, abs(p.x));

    // Magnetic attraction pulls the main arcs directly toward the live cursor
    float mPull = exp(-abs(p.x - mp.x) * 3.6);
    float mEnv = exp(-length(p - mp) * 2.6);

    // Multi-octave FBM noise sampled from uNoise for sharp jagged lightning kinks
    float j1a = texture2D(uNoise, vec2(p.x * 0.58 + tFlow * 0.22, snap * 0.31)).r - 0.5;
    float j1b = texture2D(uNoise, vec2(p.x * 1.95 - tFlow * 0.35, snap * 0.57 + 0.21)).g - 0.5;
    float j1c = texture2D(uNoise, vec2(p.x * 4.80 + snap * 0.43, snap * 0.83 + 0.47)).b - 0.5;
    float bolt1Y = mix(j1a * 0.34, mp.y, mPull * 0.72) + j1b * 0.11 + j1c * 0.038;
    float dBolt1 = abs(p.y - bolt1Y);

    // Secondary counter-phase braided silver/sapphire ion arc
    float j2a = texture2D(uNoise, vec2(p.x * 0.72 - tFlow * 0.26, snap * 0.41 + 0.63)).g - 0.5;
    float j2b = texture2D(uNoise, vec2(p.x * 2.45 + tFlow * 0.42, snap * 0.71 + 0.14)).r - 0.5;
    float j2c = texture2D(uNoise, vec2(p.x * 5.60 - snap * 0.51, snap * 0.29 + 0.78)).a - 0.5;
    float bolt2Y = mix(j2a * 0.42 + sin(p.x * 3.8 + uTime * 2.4) * 0.06, mp.y, mPull * 0.45) + j2b * 0.10 + j2c * 0.032;
    float dBolt2 = abs(p.y - bolt2Y);

    // Third crackling plasma tendril arcing between screen center and cursor
    vec2 seg = mp;
    float segLen = max(length(seg), 0.001);
    vec2 segDir = seg / segLen;
    vec2 segPerp = vec2(-segDir.y, segDir.x);
    float proj = clamp(dot(p, segDir) / segLen, 0.0, 1.0);
    float j3a = texture2D(uNoise, vec2(proj * 1.45 + snap * 0.37, snap * 0.61 + 0.33)).r - 0.5;
    float j3b = texture2D(uNoise, vec2(proj * 4.20 - snap * 0.67, snap * 0.49 + 0.81)).b - 0.5;
    float bow = sin(proj * 3.14159);
    vec2 bolt3Pt = segDir * (proj * segLen) + segPerp * ((j3a * 0.16 + j3b * 0.045) * bow);
    float dBolt3 = length(p - bolt3Pt);
    float bolt3Mask = smoothstep(0.05, 0.16, segLen);

    // Inverse-distance plasma core + luminous electric ion bloom
    float flicker1 = 0.72 + 0.28 * sin(uTime * 29.0 + snap * 7.0);
    float flicker2 = 0.68 + 0.32 * cos(uTime * 23.0 - snap * 5.0);
    float core1 = (0.0038 / (dBolt1 + 0.0038)) * xSpan * flicker1;
    float halo1 = exp(-dBolt1 * 18.0) * 0.42 * xSpan;
    float core2 = (0.0028 / (dBolt2 + 0.0032)) * xSpan * flicker2;
    float halo2 = exp(-dBolt2 * 22.0) * 0.32 * xSpan;
    float core3 = (0.0030 / (dBolt3 + 0.0034)) * bolt3Mask * (0.65 + 0.35 * flicker1);

    // Left & right high-voltage Tesla electrode corona nodes + live cursor spark
    float nodeL = exp(-length(p - vec2(-0.74, 0.0)) * 9.5) * 0.48;
    float nodeR = exp(-length(p - vec2( 0.74, 0.0)) * 9.5) * 0.48;
    float cursorSpark = exp(-length(p - mp) * 14.0) * 0.58;

    // Subtle electrified magnetic field rings pulsing around the center stage
    float rC = length(p);
    float fieldPulse = pow(0.5 + 0.5 * sin(rC * 28.0 - uTime * 4.2), 6.0) * exp(-rC * 2.8) * 0.22;

    wA = (core1 * 0.78 + halo1 + core3 * 0.62 + cursorSpark * 0.55 + nodeL + nodeR) * cursorBoost;
    wB = (core2 * 0.74 + halo2 + core1 * 0.45 + core3 * 0.58 + fieldPulse + cursorSpark * 0.42) * cursorBoost;
    wC = (halo1 * 0.45 + mEnv * 0.26 + fieldPulse * 0.6);
  } else {
    // 6. Museum Rotunda — analytical 3D ray-casted curved exhibition hall (outer concave wall + inner column + floor/ceiling)
    // uCam.y signed zoom: 0 = walk-round corridor, +1 = step closer to RIGHT outer wall, -1 = step closer to LEFT inner column wall
    float orbit = uCam.x;
    float aspect = uRes.x / max(1.0, uRes.y);
    float narrow = clamp((1.35 - aspect) / 0.85, 0.0, 1.0);
    float focal = mix(1.08, 0.64, narrow);
    float yawWalk = mix(-2.06, -2.20, narrow);

    float signedZoom = clamp(uCam.y, -1.0, 1.0);
    float outZoom = max(0.0, signedZoom);
    float inZoom = max(0.0, -signedZoom);
    float absZoom = abs(signedZoom);
    float camR = 3.22 + (2.48 - 3.22) * outZoom + (4.18 - 3.22) * inZoom;
    float yaw = yawWalk + (-yawWalk) * outZoom + (-3.1415926 - yawWalk) * inZoom;

    float cy = cos(yaw);
    float sy = sin(yaw);
    vec3 ro = vec3(0.0, 0.04, camR);
    vec3 rdCam = normalize(vec3(p.x, p.y, focal));
    vec3 rd = vec3(rdCam.x * cy + rdCam.z * sy, rdCam.y, -rdCam.x * sy + rdCam.z * cy);

    float rOut = 4.60;
    float rIn = 2.25;
    float yFloor = mix(-0.94, -1.16, narrow);
    float yCeil = mix(1.28, 1.52, narrow);

    // 1. Outer concave cylinder intersection (camera is always inside rOut)
    float a = max(dot(rd.xz, rd.xz), 0.00001);
    float b = dot(ro.xz, rd.xz);
    float cOut = dot(ro.xz, ro.xz) - rOut * rOut;
    float tHit = (-b + sqrt(max(0.0, b * b - a * cOut))) / a;
    int hitKind = 0; // 0 = outer wall, 1 = inner column, 2 = floor, 3 = ceiling

    // 2. Inner architectural column intersection (frames left ~28% in walk-round view)
    float cIn = dot(ro.xz, ro.xz) - rIn * rIn;
    float discIn = b * b - a * cIn;
    if (discIn > 0.0) {
      float tIn = (-b - sqrt(discIn)) / a;
      if (tIn > 0.01 && tIn < tHit) {
        tHit = tIn;
        hitKind = 1;
      }
    }

    // 3. Floor & Ceiling planes
    if (rd.y < -0.0005) {
      float tF = (yFloor - ro.y) / rd.y;
      if (tF > 0.01 && tF < tHit) {
        tHit = tF;
        hitKind = 2;
      }
    } else if (rd.y > 0.0005) {
      float tC = (yCeil - ro.y) / rd.y;
      if (tC > 0.01 && tC < tHit) {
        tHit = tC;
        hitKind = 3;
      }
    }

    vec3 hp = ro + rd * tHit;
    float hAng = atan(hp.x, hp.z) + orbit;
    float hRad = length(hp.xz);

    // Subtle gallery plaster & travertine floor grain
    float grain = texture2D(uNoise, vec2(hAng * 1.5, hp.y * 0.85)).r;
    float floorGrain = texture2D(uNoise, hp.xz * 0.28 + vec2(orbit * 0.12, 0.0)).g;

    // Periodic architectural gallery downlight pools along outer exhibition wall
    float spotPhase = fract((hAng / 0.28) + 0.5) - 0.5;
    float wallSpot = exp(-spotPhase * spotPhase * 10.0) * smoothstep(yFloor, 0.42, hp.y) * smoothstep(yCeil, 0.48, hp.y);
    float floorSpot = exp(-spotPhase * spotPhase * 7.5) * exp(-abs(hRad - 4.10) * 1.6);

    // Architectural ambient occlusion crevices where walls meet floor & ceiling
    float aoFloor = 1.0 - exp(-abs(hp.y - yFloor) * 4.8) * 0.34;
    float aoCeil = 1.0 - exp(-abs(yCeil - hp.y) * 3.4) * 0.22;
    float aoFloorOut = exp(-abs(hRad - rOut) * 3.2) * 0.24;
    float aoFloorIn = exp(-abs(hRad - rIn) * 3.6) * 0.30;
    float aoFloorEdge = 1.0 - (aoFloorOut + aoFloorIn);
    float skirtLine = smoothstep(0.022, 0.004, abs(hp.y - (yFloor + 0.042)));
    float corniceLine = smoothstep(0.022, 0.004, abs(hp.y - (yCeil - 0.042)));

    // Dual-theme architectural gallery palettes
    // Gold x Silver: sculpted dark obsidian-bronze walls, warm brushed floor, champagne spotlights
    vec3 wallDark = mix(vec3(0.095, 0.092, 0.108), vec3(0.165, 0.148, 0.130), grain * 0.55 + 0.25);
    wallDark += vec3(0.28, 0.21, 0.10) * wallSpot * 0.55;
    vec3 colDark = mix(vec3(0.13, 0.122, 0.136), vec3(0.21, 0.19, 0.165), smoothstep(-0.8, 1.0, hp.y)) * (0.84 + 0.24 * grain);
    vec3 floorDark = mix(vec3(0.062, 0.060, 0.072), vec3(0.125, 0.114, 0.104), floorGrain * 0.55) + vec3(0.20, 0.15, 0.08) * floorSpot * 0.42;
    vec3 ceilDark = mix(vec3(0.072, 0.072, 0.086), vec3(0.145, 0.128, 0.105), smoothstep(2.2, 4.6, hRad) * 0.55);
    vec3 fogDark = vec3(0.11, 0.102, 0.096);

    // White x Soft Dark Blue: sunlit porcelain-ivory museum walls, cool sapphire-slate floor & sculpted left column
    vec3 wallLight = mix(vec3(0.955, 0.968, 0.992), vec3(0.996, 0.998, 1.0), grain * 0.45 + 0.40);
    wallLight += vec3(0.03, 0.028, 0.02) * wallSpot;
    vec3 colLight = mix(vec3(0.845, 0.888, 0.950), vec3(0.965, 0.978, 0.996), smoothstep(-0.85, 0.95, hp.y));
    vec3 floorLight = mix(vec3(0.775, 0.835, 0.915), vec3(0.875, 0.916, 0.968), floorGrain * 0.45 + floorSpot * 0.45);
    vec3 ceilLight = mix(vec3(0.87, 0.915, 0.97), vec3(0.96, 0.978, 0.996), smoothstep(2.2, 4.6, hRad) * 0.6);
    vec3 fogLight = vec3(0.915, 0.945, 0.985);

    vec3 surfDark = wallDark * aoFloor * aoCeil;
    vec3 surfLight = wallLight * mix(0.86, 1.0, aoFloor) * mix(0.92, 1.0, aoCeil);

    if (hitKind == 1) {
      // Sculpted cylindrical inner museum column with soft gallery wall-wash spotlights & grazing rim light
      vec2 colN = normalize(hp.xz);
      float grazing = 1.0 - abs(dot(colN, normalize(rd.xz)));
      float colShade = 0.64 + 0.36 * clamp(dot(colN, normalize(vec2(-0.65, 0.76))), -0.2, 1.0);
      float colSpotPhase = fract((hAng / 0.44) + 0.5) - 0.5;
      float colSpot = exp(-colSpotPhase * colSpotPhase * 9.0) * smoothstep(yFloor, 0.42, hp.y) * smoothstep(yCeil, 0.48, hp.y);
      surfDark = (colDark * colShade + vec3(0.24, 0.185, 0.095) * colSpot * 0.42 + vec3(0.24, 0.19, 0.11) * pow(grazing, 2.2) * 0.48) * aoFloor * aoCeil;
      surfLight = (colLight * mix(0.84, 1.04, colShade) + vec3(0.025, 0.025, 0.02) * colSpot - vec3(0.09, 0.13, 0.21) * pow(grazing, 1.8) * 0.28) * mix(0.88, 1.0, aoFloor);
    } else if (hitKind == 2) {
      surfDark = floorDark * aoFloorEdge;
      surfLight = floorLight * mix(0.84, 1.0, aoFloorEdge);
    } else if (hitKind == 3) {
      surfDark = ceilDark;
      surfLight = ceilLight;
    }

    if (hitKind == 0 || hitKind == 1) {
      surfDark += vec3(0.50, 0.38, 0.18) * (skirtLine * 0.28 + corniceLine * 0.14);
      surfLight -= vec3(0.18, 0.25, 0.38) * (skirtLine * 0.18 + corniceLine * 0.09);
    }

    // Smooth atmospheric museum depth haze down the curved corridor
    float fog = 1.0 - exp(-max(0.0, tHit - 1.4) * mix(0.14, 0.06, absZoom));
    vec3 roomDark = mix(surfDark, fogDark, clamp(fog, 0.0, 0.84));
    vec3 roomLight = mix(surfLight, fogLight, clamp(fog * 0.78, 0.0, 0.80));

    roomDark += vec3(0.10, 0.08, 0.045) * cursorNear * 0.50;
    roomLight += vec3(0.025, 0.03, 0.04) * cursorNear * 0.35;

    vec2 vc = vUV - 0.5;
    float vig = dot(vc, vc);
    roomDark *= 1.0 - 0.34 * vig;
    roomLight = mix(roomLight, vec3(0.82, 0.88, 0.96), vig * 0.18);

    gl_FragColor = vec4(mix(roomDark, roomLight, uTheme), uOpacity);
    return;
  }

  float wSum = wA + wB + wC;
  vec3 darkCol = gold * wA + silver * wB + warm * wC;
  vec3 lightCol = (gold * wA + silver * wB + warm * wC) / max(wSum, 0.001);
  float lightAlpha = clamp(wSum * 0.92, 0.0, 0.86) * uOpacity;
  float darkAlpha = clamp(wSum, 0.0, 1.0) * uOpacity;

  gl_FragColor = vec4(mix(darkCol * uOpacity, lightCol, uTheme), mix(darkAlpha, lightAlpha, uTheme));
}`;

export const SKILLS_BG_FS = `${PREC}
uniform vec2 uRes;
uniform float uTime;
uniform float uOpacity;
uniform vec2 uMouse;
uniform float uTheme;
uniform float uMode;
uniform vec2 uCam;
uniform sampler2D uNoise;
varying vec2 vUV;

void main() {
  if (uOpacity < 0.004 || uMode < 0.5) discard;

  float refDim = max(uRes.y, 1.0);
  float px = 1.0 / refDim;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / refDim;
  vec2 mp = (uMouse - 0.5 * uRes) / refDim;
  float cursorNear = exp(-length(p - mp) * 2.8);
  float cursorBoost = 1.0 + cursorNear * 0.72;

  vec3 gold = mix(vec3(0.98, 0.78, 0.36), vec3(0.09, 0.21, 0.42), uTheme);
  vec3 silver = mix(vec3(0.84, 0.90, 0.98), vec3(0.24, 0.41, 0.64), uTheme);
  vec3 warm = mix(vec3(0.92, 0.62, 0.22), vec3(0.15, 0.31, 0.54), uTheme);

  float wA = 0.0;
  float wB = 0.0;
  float wC = 0.0;

  if (uMode < 1.5) {
    // 1. Aurora DNA Helix — flowing GLSL silk aurora curtains + twin harmonic guide strands
    float t = uTime * 0.34;
    float nx = texture2D(uNoise, vec2(p.x * 0.35 + t * 0.09, p.y * 0.25 - t * 0.04)).r;
    float n2 = texture2D(uNoise, vec2(p.x * 0.62 - t * 0.07, 0.35 + t * 0.05)).g;

    float wave1 = sin(p.x * 3.1 + t * 1.15 + nx * 2.1) * 0.16 + 0.05 * cos(p.x * 5.2 - t * 0.8);
    float wave2 = sin(p.x * 3.1 + t * 1.15 + 3.14159 + n2 * 1.8) * 0.16 - 0.04 * sin(p.x * 4.4 + t * 0.7);
    float d1 = abs(p.y - wave1);
    float d2 = abs(p.y - wave2);

    // Vertically draped silk aurora curtains above the twin strands
    float curtain1 = exp(-d1 * 7.5) * (0.55 + 0.45 * sin(p.x * 11.0 + t * 1.8 + nx * 4.5));
    float curtain2 = exp(-d2 * 8.2) * (0.55 + 0.45 * cos(p.x * 9.5 - t * 1.4 + n2 * 4.0));
    float veil = exp(-abs(p.y - (wave1 + wave2) * 0.5 - 0.08) * 3.6) * (0.4 + 0.6 * nx);

    // Crisp illuminated DNA filament spines
    float spine1 = smoothstep(px * 3.2, px * 0.4, d1);
    float spine2 = smoothstep(px * 3.0, px * 0.4, d2);

    // Subtle vertical DNA rung shimmer between strands
    float rungMask = step(min(wave1, wave2), p.y) * step(p.y, max(wave1, wave2));
    float rungLine = smoothstep(0.92, 0.995, abs(cos(p.x * 16.0 + t * 1.2))) * rungMask * 0.22;

    float env = smoothstep(0.95, 0.28, abs(p.x));
    wA = (curtain1 * 0.34 + spine1 * 0.46 + rungLine) * env * cursorBoost;
    wB = (curtain2 * 0.30 + spine2 * 0.40) * env * cursorBoost;
    wC = (veil * 0.20 + cursorNear * 0.14) * env;
  } else if (uMode < 2.5) {
    // 2. Horizon Synth Grid — analytical 3D ray-projected perspective plane + scan pulses
    float horizonY = -0.02 + mp.y * 0.04;
    float py = p.y - horizonY;
    float below = smoothstep(0.008, -0.022, py);
    float above = smoothstep(-0.008, 0.028, py) * 0.36;
    float planeMask = below + above;

    float ay = max(abs(py), 0.016);
    float z = 0.26 / ay;
    float xProj = p.x * z - mp.x * 0.45;
    float zScroll = z - uTime * 0.68;

    // Distance-compensated anti-aliased grid lines
    float gx = abs(fract(xProj * 1.35 + 0.5) - 0.5);
    float gz = abs(fract(zScroll * 0.85 + 0.5) - 0.5);
    float fwX = clamp(0.014 * z, 0.014, 0.14);
    float fwZ = clamp(0.016 * z, 0.016, 0.16);
    float lineX = 1.0 - smoothstep(fwX * 0.35, fwX * 1.45, gx);
    float lineZ = 1.0 - smoothstep(fwZ * 0.35, fwZ * 1.45, gz);
    float grid = max(lineX, lineZ);

    float distFade = exp(-z * 0.20) * smoothstep(0.016, 0.075, ay);
    float scanWave = exp(-abs(fract(z * 0.14 - uTime * 0.22) - 0.5) * 14.0);
    float horizonGlow = exp(-abs(py) * 26.0) * smoothstep(0.95, 0.05, abs(p.x));
    float horizonLine = smoothstep(px * 2.4, px * 0.35, abs(py)) * smoothstep(0.98, 0.2, abs(p.x));

    wA = (grid * distFade * planeMask * (0.28 + scanWave * 0.52) + horizonLine * 0.52) * cursorBoost;
    wB = (lineX * distFade * planeMask * 0.22 + horizonGlow * 0.36) * cursorBoost;
    wC = horizonGlow * 0.24 + scanWave * grid * distFade * planeMask * 0.25;
  } else if (uMode < 3.5) {
    // 3. Celestial Orrery — tilted precision elliptical orbital tracks + calibrated compass + star flares
    vec2 tiltP = vec2(p.x, p.y * 1.62);
    float re = length(tiltP);
    float ang = atan(tiltP.y, tiltP.x);

    float r1 = 0.26;
    float r2 = 0.44;
    float r3 = 0.61;
    float ring1 = smoothstep(px * 2.4, px * 0.4, abs(re - r1));
    float ring2 = smoothstep(px * 2.8, px * 0.45, abs(re - r2));
    float ring3 = smoothstep(px * 2.0, px * 0.35, abs(re - r3));

    float dash3 = smoothstep(0.1, 0.35, sin((ang + uTime * 0.08) * 44.0));
    float tickFreq = 60.0;
    float tickAng = abs(fract(((ang - uTime * 0.05) / 6.2831853) * tickFreq + 0.5) - 0.5) / tickFreq * 6.2831853 * re;
    float ticks = smoothstep(px * 1.9, px * 0.35, tickAng) * smoothstep(0.018, 0.003, abs(re - (r2 + 0.014)));

    // Subtle polar meridian hairlines
    float crossHair = (smoothstep(px * 1.6, px * 0.3, abs(p.x)) + smoothstep(px * 1.6, px * 0.3, abs(p.y)))
      * smoothstep(0.68, 0.12, re) * 0.12;

    // Orbiting star flares riding on the ellipses
    float tA = uTime * 0.42;
    float tB = -uTime * 0.28 + 1.8;
    float star1 = exp(-length(tiltP - vec2(cos(tA), sin(tA)) * r1) * 28.0);
    float star2 = exp(-length(tiltP - vec2(cos(tB), sin(tB)) * r2) * 24.0);
    float star3 = exp(-length(tiltP - vec2(cos(tB + 3.14159), sin(tB + 3.14159)) * r2) * 26.0);

    // Subtle gravitational ripple around cursor
    float grav = sin(length(p - mp) * 42.0 - uTime * 2.8) * 0.5 + 0.5;
    float gravRing = pow(grav, 5.0) * exp(-length(p - mp) * 4.5) * 0.24;

    wA = (ring2 * 0.52 + star2 * 0.85 + star1 * 0.55 + gravRing) * cursorBoost;
    wB = (ring1 * 0.40 + ring3 * dash3 * 0.34 + ticks * 0.34 + crossHair + star3 * 0.72) * cursorBoost;
    wC = exp(-re * re * 10.0) * 0.22;
  } else if (uMode < 4.5) {
    // 4. Liquid Caustic Matrix — domain-warped water caustics + cursor standing-wave ripples
    float t = uTime * 0.46;
    vec2 uvC = p * 2.35;
    vec2 warp = (texture2D(uNoise, p * 0.45 + vec2(t * 0.08, -t * 0.06)).rg - 0.5) * 0.85;
    vec2 q = uvC + warp;

    // 3-angle wave interference forming realistic optical water caustics
    float v1 = sin(q.x * 2.8 + t + sin(q.y * 2.3 - t * 0.85));
    float v2 = sin(q.y * 3.1 - t * 0.9 + cos(q.x * 2.5 + t * 0.75));
    float v3 = sin((q.x + q.y) * 2.2 + t * 0.7 + sin((q.x - q.y) * 2.4 - t * 0.6));
    float caustic = pow(clamp(1.0 - abs(v1 + v2 + v3) * 0.46, 0.0, 1.0), 3.4);

    // Secondary crisp shimmer web
    float c2 = pow(clamp(1.0 - abs(v1 - v2) * 0.65, 0.0, 1.0), 4.2) * 0.62;

    // Interactive circular ripple rings radiating from cursor
    float dM = length(p - mp);
    float ripple = pow(0.5 + 0.5 * sin(dM * 36.0 - uTime * 3.6), 4.0) * exp(-dM * 3.2);

    float env = 1.0 - smoothstep(0.45, 1.05, length(p * vec2(0.75, 1.0)));
    wA = (caustic * 0.36 + ripple * 0.38) * env * cursorBoost;
    wB = (c2 * 0.32 + ripple * 0.24) * env * cursorBoost;
    wC = caustic * c2 * 0.28 * env;
  } else {
    // 5. Warp Vortex Tunnel — polar logarithmic warp rings + twisting radial energy streaks
    vec2 vp = p - mp * 0.16;
    float r = length(vp);
    float ang = atan(vp.y, vp.x);
    float logR = log(max(r, 0.012));

    // Infinite zooming tunnel rings
    float ringPhase = fract(logR * 1.45 - uTime * 0.44);
    float ringDist = abs(ringPhase - 0.5);
    float warpRings = smoothstep(0.085, 0.012, ringDist);

    // Secondary offset silver depth rings
    float ringPhaseB = fract(logR * 1.45 - uTime * 0.44 + 0.5);
    float warpRingsB = smoothstep(0.055, 0.010, abs(ringPhaseB - 0.5)) * 0.62;

    // Spiraling radial hyperspace streaks
    float twist = ang * 12.0 + logR * 2.2 - uTime * 0.9;
    float streaks = pow(0.5 + 0.5 * cos(twist), 10.0) * smoothstep(0.04, 0.38, r);

    float tunnelMask = smoothstep(0.035, 0.16, r) * (1.0 - smoothstep(0.62, 1.08, r));
    float coreHalo = exp(-r * 6.5) * 0.32;

    wA = (warpRings * 0.38 + streaks * 0.34) * tunnelMask * cursorBoost;
    wB = (warpRingsB * 0.34 + streaks * 0.20) * tunnelMask * cursorBoost;
    wC = coreHalo;
  }

  float wSum = wA + wB + wC;
  vec3 darkCol = gold * wA + silver * wB + warm * wC;
  vec3 lightCol = (gold * wA + silver * wB + warm * wC) / max(wSum, 0.001);
  float lightAlpha = clamp(wSum * 0.92, 0.0, 0.86) * uOpacity;
  float darkAlpha = clamp(wSum, 0.0, 1.0) * uOpacity;

  gl_FragColor = vec4(mix(darkCol * uOpacity, lightCol, uTheme), mix(darkAlpha, lightAlpha, uTheme));
}`;

export const META_BAKE_FS = `${PREC}
uniform sampler2D uTex;
uniform vec2 uTexel;
varying vec2 vUV;
void main() {
  vec2 uv = vUV;
  float a0 = texture2D(uTex, uv).a;

  // Smooth 8-neighbor Sobel filter baked at high-res so diagonal shoulder curves have zero stair-stepping
  vec2 s1 = uTexel * 1.8;
  float aTL = texture2D(uTex, clamp(uv + vec2(-s1.x, -s1.y), 0.0, 1.0)).a;
  float aT  = texture2D(uTex, clamp(uv + vec2( 0.0,  -s1.y), 0.0, 1.0)).a;
  float aTR = texture2D(uTex, clamp(uv + vec2( s1.x, -s1.y), 0.0, 1.0)).a;
  float aL  = texture2D(uTex, clamp(uv + vec2(-s1.x,  0.0),  0.0, 1.0)).a;
  float aR  = texture2D(uTex, clamp(uv + vec2( s1.x,  0.0),  0.0, 1.0)).a;
  float aBL = texture2D(uTex, clamp(uv + vec2(-s1.x,  s1.y), 0.0, 1.0)).a;
  float aB  = texture2D(uTex, clamp(uv + vec2( 0.0,   s1.y), 0.0, 1.0)).a;
  float aBR = texture2D(uTex, clamp(uv + vec2( s1.x,  s1.y), 0.0, 1.0)).a;

  float gx = (aTR + 2.0 * aR + aBR) - (aTL + 2.0 * aL + aBL);
  float gy = (aBL + 2.0 * aB + aBR) - (aTL + 2.0 * aT + aTR);
  vec2 grad = vec2(gx, gy) * 0.25;
  float silEdge = smoothstep(0.10, 0.72, length(grad)) * smoothstep(0.45, 0.94, a0);
  vec2 nrm = length(grad) > 0.001 ? normalize(grad) : vec2(0.0);

  // Smooth multi-ring Gaussian shadow blur (eliminates ghost halo rings on light backgrounds)
  vec2 r1 = uTexel * 6.5;
  vec2 r2 = uTexel * 14.0;
  float innerBlur =
    texture2D(uTex, clamp(uv + vec2( r1.x,  0.0), 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + vec2(-r1.x,  0.0), 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + vec2( 0.0,  r1.y), 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + vec2( 0.0, -r1.y), 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + r1 * 0.71, 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv - r1 * 0.71, 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + vec2( r1.x, -r1.y) * 0.71, 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + vec2(-r1.x,  r1.y) * 0.71, 0.0, 1.0)).a;
  float outerBlur =
    texture2D(uTex, clamp(uv + vec2( r2.x,  0.0), 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + vec2(-r2.x,  0.0), 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + vec2( 0.0,  r2.y), 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + vec2( 0.0, -r2.y), 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + r2 * 0.71, 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv - r2 * 0.71, 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + vec2( r2.x, -r2.y) * 0.71, 0.0, 1.0)).a +
    texture2D(uTex, clamp(uv + vec2(-r2.x,  r2.y) * 0.71, 0.0, 1.0)).a;

  float blurA = a0 * 0.22 + (innerBlur * 0.125) * 0.48 + (outerBlur * 0.125) * 0.30;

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
uniform float uTheme;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r2 = dot(d, d);
  if (r2 > 0.25) discard;
  float r = sqrt(r2);
  float core = smoothstep(0.32, 0.0, r);
  float halo = exp(-r * 5.2) * 0.45;
  float a = core * 0.8 + halo;
  float k = 0.5 + 0.5 * sin(vX * 4.2 + uTime * 0.55 + vSeed * 1.4);
  vec3 darkCol = mix(vec3(0.86, 0.90, 0.96), vec3(1.0, 0.80, 0.36), k);
  vec3 lightCol = mix(vec3(0.11, 0.24, 0.46), vec3(0.32, 0.48, 0.68), k);
  float darkOut = a * 0.78 * uAlphaScale;
  float lightAlpha = clamp(a * 0.44 * uAlphaScale, 0.0, 1.0);
  gl_FragColor = vec4(mix(darkCol * darkOut, lightCol, uTheme), mix(1.0, lightAlpha, uTheme));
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
uniform float uBottomFade;
uniform float uTheme;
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

  // Seamless horizontal edge feather (reaches 0.0 strictly inside the quad edges so cropped shoulders & shadow NEVER show a straight vertical cut)
  float sideFade = smoothstep(0.014, 0.19, uv.x) * smoothstep(0.986, 0.81, uv.x);
  // Keep head, neck, and hoodie collar/eyelets 100% opaque; only dissolve the lower chest softly on vertical layouts
  float bottomAlphaFade = mix(1.0, smoothstep(0.95, 0.72, uv.y), uBottomFade);
  float edgeMask = sideFade * bottomAlphaFade;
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

      vec3 accentHi = mix(vec3(1.0, 0.84, 0.42), vec3(0.46, 0.74, 1.0), uTheme);
      vec3 rimTint = mix(vec3(0.92, 0.96, 1.0), accentHi, 0.5 + 0.5 * N.x);
      vec3 glassSurface = altRGB;
      glassSurface += vec3(0.88, 0.93, 1.0) * envSheen * 0.09;
      glassSurface += vec3(1.0, 0.99, 0.98) * specSilver * (0.72 + ripple * 0.22);
      glassSurface += accentHi * specGold * (0.50 + ripple * 0.18);
      glassSurface += rimTint * (fresnel * 0.50 + meniscus * 0.42);
      glassSurface += mix(vec3(1.0, 0.90, 0.65), vec3(0.74, 0.88, 1.0), uTheme) * smoothstep(0.55, 0.95, altLum) * 0.07;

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

    vec3 rimLeftCol = mix(vec3(0.84, 0.88, 0.95), vec3(0.92, 0.96, 1.0), uTheme);
    vec3 rimRightCol = mix(vec3(1.0, 0.78, 0.34), vec3(0.24, 0.48, 0.82), uTheme);
    vec3 rimTopCol = mix(vec3(0.95, 0.88, 0.72), vec3(0.76, 0.88, 1.0), uTheme);
    vec3 rimCursorCol = mix(vec3(1.0, 0.82, 0.38), vec3(0.36, 0.62, 0.96), uTheme);

    vec3 baseRim = rimLeftCol * leftRim * 0.45
                 + rimRightCol * rightRim * 0.50
                 + rimTopCol * topRim * 0.28
                 + rimCursorCol * cursorRim * 0.20;
    vec3 glassRim = vec3(0.96, 0.98, 1.0) * leftRim * 0.70
                  + mix(vec3(1.0, 0.84, 0.42), vec3(0.40, 0.68, 1.0), uTheme) * rightRim * 0.76
                  + mix(vec3(1.0, 0.94, 0.78), vec3(0.86, 0.94, 1.0), uTheme) * topRim * 0.52
                  + mix(vec3(1.0, 0.88, 0.50), vec3(0.55, 0.80, 1.0), uTheme) * cursorRim * 0.35;
    float rimStrength = mix(0.72, 0.28, uTheme) + 0.10 * sin(uTime * 1.4 + uv.y * 5.0);
    col += mix(baseRim, glassRim, glassMask) * silEdge * rimStrength * edgeMask;
  }

  float bottomShade = smoothstep(0.80, 1.0, uv.y);
  col = mix(col, mix(vec3(0.022, 0.020, 0.022), vec3(0.06, 0.10, 0.18), uTheme), bottomShade * mix(0.68, 0.12, uTheme));

  float shadow = clamp(meta.a - centerTex.a, 0.0, 1.0) * mix(0.55, 0.18, uTheme) * edgeMask;
  vec3 shadowCol = mix(vec3(0.014, 0.013, 0.014), vec3(0.08, 0.16, 0.30), uTheme);
  float combA = a + shadow * (1.0 - a);
  float outA = combA * uReveal;
  vec3 outRGB = combA > 0.001
    ? (col * a + shadowCol * shadow * (1.0 - a)) / combA
    : vec3(0.0);

  gl_FragColor = vec4(outRGB, outA);
}`;
