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

  vec3 silver = mix(vec3(0.84, 0.88, 0.95), vec3(0.28, 0.43, 0.64), uTheme);
  vec3 gold = mix(vec3(0.98, 0.78, 0.36), vec3(0.10, 0.22, 0.42), uTheme);

  float wA = spiralA * 0.30 * fadeMask * cursorBoost;
  float wB = spiralB * 0.24 * fadeMask * cursorBoost;
  float wR = rings * 0.10 * fadeMask * cursorBoost;
  float wSum = wA + wB + wR;

  vec3 darkCol = (gold * spiralA * 0.28 + silver * spiralB * 0.22 + silver * rings * 0.09) * fadeMask * cursorBoost;
  vec3 lightCol = (gold * wA + silver * (wB + wR)) / max(wSum, 0.001);
  float alpha = clamp(wSum, 0.0, 1.0) * uOpacity;

  gl_FragColor = vec4(mix(darkCol * uOpacity, lightCol, uTheme), alpha);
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
