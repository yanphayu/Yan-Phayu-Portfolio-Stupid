(() => {
  const NAME = 'YAN PHAYU';
  const BG_AMBIENT = 130;
  const FG_AMBIENT = 35;
  const AMBIENT_PARTICLES = BG_AMBIENT + FG_AMBIENT;
  const BG_W = 512;
  const BG_H = 256;
  const INK_W = 512;
  const INK_H = 256;
  const META_W = 256;
  const META_H = 512;

  const canvas = document.getElementById('gl');
  const gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: 'high-performance',
  });
  if (!gl) {
    document.body.innerHTML = '<h1 style="color:#fff;font-family:sans-serif;text-align:center;margin-top:45vh">Yan Phayu</h1>';
    return;
  }

  // ---------- shader helpers ----------
  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function createProgram(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  const PREC = `#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n`;

  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);

  const portraitQuadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, portraitQuadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1]), gl.STATIC_DRAW);

  function createFBO(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(w * h * 4));
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fbo };
  }

  // ---------- pre-baked 256x256 seamless periodic FBM noise texture ----------
  function buildNoiseTexture() {
    const N = 256;
    const data = new Uint8Array(N * N * 4);

    function hash2(ix, iy, seed) {
      let n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
      n = (n ^ (n >>> 13)) * 1274126177;
      n = n ^ (n >>> 16);
      return (n >>> 0) / 4294967295;
    }

    function periodicNoise(u, v, period, seed) {
      const x = u * period;
      const y = v * period;
      const x0 = Math.floor(x), y0 = Math.floor(y);
      const fx = x - x0, fy = y - y0;
      const sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
      const sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
      const mask = period - 1;
      const ix0 = x0 & mask, iy0 = y0 & mask;
      const ix1 = (x0 + 1) & mask, iy1 = (y0 + 1) & mask;
      const a = hash2(ix0, iy0, seed);
      const b = hash2(ix1, iy0, seed);
      const c = hash2(ix0, iy1, seed);
      const d = hash2(ix1, iy1, seed);
      return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
    }

    function periodicFbm(u, v, basePeriod, octaves, seed) {
      let val = 0, amp = 0.5, norm = 0, p = basePeriod;
      for (let o = 0; o < octaves; o++) {
        val += amp * periodicNoise(u, v, p, seed + o * 31);
        norm += amp;
        amp *= 0.5;
        p <<= 1;
      }
      return val / norm;
    }

    for (let y = 0; y < N; y++) {
      const v = y / N;
      for (let x = 0; x < N; x++) {
        const u = x / N;
        const o = (y * N + x) * 4;
        data[o]     = (periodicFbm(u, v, 4, 4, 11) * 255) | 0;
        data[o + 1] = (periodicFbm(u, v, 4, 4, 57) * 255) | 0;
        data[o + 2] = (periodicFbm(u, v, 8, 3, 97) * 255) | 0;
        data[o + 3] = (periodicFbm(u, v, 16, 3, 151) * 255) | 0;
      }
    }

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return tex;
  }
  const noiseTex = buildNoiseTexture();

  // ---------- 1. Gold x Silver liquid nebula (512x256 FBO) ----------
  const bgNebulaProg = createProgram(
    `${PREC}attribute vec2 aPos; varying vec2 vUV;
     void main(){ vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`,
    `${PREC}
     uniform sampler2D uNoise;
     uniform float uAspect;
     uniform float uTime;
     varying vec2 vUV;
     void main(){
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
     }`
  );
  const bgNebulaLoc = {
    aPos: gl.getAttribLocation(bgNebulaProg, 'aPos'),
    uNoise: gl.getUniformLocation(bgNebulaProg, 'uNoise'),
    uAspect: gl.getUniformLocation(bgNebulaProg, 'uAspect'),
    uTime: gl.getUniformLocation(bgNebulaProg, 'uTime'),
  };
  const bgFBO = createFBO(BG_W, BG_H);

  const bgBlitProg = createProgram(
    `${PREC}attribute vec2 aPos; varying vec2 vUV;
     void main(){ vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`,
    `${PREC}
     uniform sampler2D uBg;
     uniform vec2 uRes;
     uniform vec2 uMouse;
     uniform float uPulse;
     uniform vec2 uPulsePos;
     varying vec2 vUV;
     void main(){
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
     }`
  );
  const bgBlitLoc = {
    aPos: gl.getAttribLocation(bgBlitProg, 'aPos'),
    uBg: gl.getUniformLocation(bgBlitProg, 'uBg'),
    uRes: gl.getUniformLocation(bgBlitProg, 'uRes'),
    uMouse: gl.getUniformLocation(bgBlitProg, 'uMouse'),
    uPulse: gl.getUniformLocation(bgBlitProg, 'uPulse'),
    uPulsePos: gl.getUniformLocation(bgBlitProg, 'uPulsePos'),
  };

  // ---------- 2. solid monumental Gold x Silver "YAN PHAYU" with Liquid Glass Ink Hover ----------
  const textProg = createProgram(
    `${PREC}attribute vec2 aPos; varying vec2 vUV;
     void main(){
       vUV = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
       gl_Position = vec4(aPos, 0.0, 1.0);
     }`,
    `${PREC}
     uniform sampler2D uTextTex;
     uniform sampler2D uBg;
     uniform sampler2D uInk;
     uniform sampler2D uNoise;
     uniform vec2 uInkTexel;
     uniform vec2 uLightDir;
     uniform float uAspect;
     uniform float uTime;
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

     void main(){
       vec2 uv = vUV;
       float a = texture2D(uTextTex, uv).a;
       float sh = texture2D(uTextTex, clamp(uv - vec2(0.0, 0.006), 0.0, 1.0)).a;
       vec4 inkSample = texture2D(uInk, uv);
       float rawInk = inkSample.r;

       // Instant early-out on empty background pixels
       if (a < 0.004 && sh < 0.004 && rawInk < 0.01) discard;

       vec3 baseCol = brushedMetalColor(uv);
       float finalA = a;
       vec3 finalCol = baseCol;

       // Liquid Glass Ink Hover on "YAN PHAYU" typography!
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

           // Subtle optical glass refraction + jewel-like prismatic RGB edge split on the solid letters
           vec2 refractDir = N.xy * vec2(1.0 / max(uAspect, 0.5), 1.0) * (0.016 + ripple * 0.005);
           vec2 dispVec = N.xy * vec2(1.0 / max(uAspect, 0.5), 1.0) * (0.0038 * (0.35 + slopeMag * 1.4));

           float aR = texture2D(uTextTex, clamp(uv + refractDir * 0.90 + dispVec, 0.0, 1.0)).a;
           float aG = texture2D(uTextTex, clamp(uv + refractDir, 0.0, 1.0)).a;
           float aB = texture2D(uTextTex, clamp(uv + refractDir * 1.10 - dispVec, 0.0, 1.0)).a;
           float glassLetterA = max(max(aR, aG), aB);

           // Keep liquid glass cleanly clipped to the letterforms (no blobs floating in empty sky)
           finalA = mix(a, glassLetterA, glassMask);

           if (finalA > 0.004) {
             // Translucent crystal glass look: refracted obsidian-gold-silver nebula shining through clear glass letters!
             vec2 bgUV = clamp(vec2(uv.x, 1.0 - uv.y) + N.xy * 0.045, 0.0, 1.0);
             vec3 refractedBg = texture2D(uBg, bgUV).rgb * 1.45 + vec3(0.06, 0.055, 0.05);

             // Chromatic edge prism along refracted letter borders
             vec3 prismTint = vec3(aR, aG, aB);
             vec3 crystalMetal = baseCol * (0.62 + 0.55 * prismTint);

             // Carved crystal edge bevel inside the letter mask
             float edgeBevel = clamp(glassLetterA - min(min(aR, aG), aB), 0.0, 1.0);

             // Fresnel glass rim + dual studio specular highlights (platinum top-left + 24k gold lower-right)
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

             // Blend translucent refracted glass + liquid crystal metal + crisp highlights
             vec3 glassCol = mix(refractedBg, crystalMetal, 0.42);
             vec3 rimTint = mix(vec3(0.92, 0.96, 1.0), vec3(1.0, 0.85, 0.48), 0.5 + 0.5 * N.x);
             glassCol += vec3(0.92, 0.95, 1.0) * envSheen * 0.16;
             glassCol += vec3(1.0, 0.99, 0.97) * specSilver * (0.85 + ripple * 0.25);
             glassCol += vec3(1.0, 0.84, 0.42) * specGold * (0.58 + ripple * 0.20);
             glassCol += rimTint * (fresnel * 0.62 + meniscus * 0.52);
             // Prismatic crystal shimmer right on the refracted letter outline
             glassCol += mix(vec3(0.85, 0.95, 1.0), vec3(1.0, 0.82, 0.42), prismTint.r) * edgeBevel * 0.85;

             finalCol = mix(finalCol, glassCol, glassMask);
           }
         }
       }

       if (finalA < 0.004 && sh < 0.004) discard;

       float shadowA = clamp(sh - finalA, 0.0, 1.0) * 0.42;
       vec3 shadowCol = vec3(0.015, 0.014, 0.014);
       float outA = finalA + shadowA * (1.0 - finalA);
       vec3 outRGB = outA > 0.001
         ? (finalCol * finalA + shadowCol * shadowA * (1.0 - finalA)) / outA
         : vec3(0.0);

       gl_FragColor = vec4(outRGB, outA);
     }`
  );
  const textLoc = {
    aPos: gl.getAttribLocation(textProg, 'aPos'),
    uTextTex: gl.getUniformLocation(textProg, 'uTextTex'),
    uBg: gl.getUniformLocation(textProg, 'uBg'),
    uInk: gl.getUniformLocation(textProg, 'uInk'),
    uNoise: gl.getUniformLocation(textProg, 'uNoise'),
    uInkTexel: gl.getUniformLocation(textProg, 'uInkTexel'),
    uLightDir: gl.getUniformLocation(textProg, 'uLightDir'),
    uAspect: gl.getUniformLocation(textProg, 'uAspect'),
    uTime: gl.getUniformLocation(textProg, 'uTime'),
  };
  const textTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, textTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  // ---------- 3. one-time portrait silhouette metadata baker ----------
  const metaBakeProg = createProgram(
    `${PREC}attribute vec2 aPos; varying vec2 vUV;
     void main(){ vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`,
    `${PREC}
     uniform sampler2D uTex;
     uniform vec2 uTexel;
     varying vec2 vUV;
     void main(){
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
     }`
  );
  const metaBakeLoc = {
    aPos: gl.getAttribLocation(metaBakeProg, 'aPos'),
    uTex: gl.getUniformLocation(metaBakeProg, 'uTex'),
    uTexel: gl.getUniformLocation(metaBakeProg, 'uTexel'),
  };
  const portraitMetaFBO = createFBO(META_W, META_H);

  // ---------- 4. Unified screen-space GPU liquid-glass ink surface-tension simulation ----------
  const inkProg = createProgram(
    `${PREC}attribute vec2 aPos; varying vec2 vUV;
     void main(){ vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`,
    `${PREC}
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

     void main(){
       vec2 uv = vUV;
       vec2 aspect = vec2(uAspect, 1.0);

       vec4 nf = texture2D(uNoise, uv * vec2(uAspect * 0.75, 0.75) + vec2(uTime * 0.03, -uTime * 0.025));
       vec2 flow = (nf.rg - 0.5) * uTexel * vec2(1.5, 1.15) * uDt;

       // Isotropic 9-tap Laplacian diffusion -> silky liquid-glass metaball droplets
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
     }`
  );
  const inkLoc = {
    aPos: gl.getAttribLocation(inkProg, 'aPos'),
    uPrevInk: gl.getUniformLocation(inkProg, 'uPrevInk'),
    uNoise: gl.getUniformLocation(inkProg, 'uNoise'),
    uTexel: gl.getUniformLocation(inkProg, 'uTexel'),
    uAspect: gl.getUniformLocation(inkProg, 'uAspect'),
    uMouseUV: gl.getUniformLocation(inkProg, 'uMouseUV'),
    uPrevMouseUV: gl.getUniformLocation(inkProg, 'uPrevMouseUV'),
    uActive: gl.getUniformLocation(inkProg, 'uActive'),
    uSpeed: gl.getUniformLocation(inkProg, 'uSpeed'),
    uSplash: gl.getUniformLocation(inkProg, 'uSplash'),
    uTime: gl.getUniformLocation(inkProg, 'uTime'),
    uDt: gl.getUniformLocation(inkProg, 'uDt'),
  };
  const inkTargets = [createFBO(INK_W, INK_H), createFBO(INK_W, INK_H)];
  let inkPing = 0;

  // ---------- 5. subtle ambient Gold x Silver dust motes ----------
  const ptProg = createProgram(
    `${PREC}
     attribute vec2 aPos; attribute float aSeed;
     uniform vec2 uRes; uniform float uDPR; uniform float uTime;
     varying float vX; varying float vSeed;
     void main(){
       vec2 c = aPos / uRes * 2.0 - 1.0; c.y = -c.y;
       gl_Position = vec4(c, 0.0, 1.0);
       float tw = 0.72 + 0.28 * sin(uTime * 1.9 + aSeed * 40.0);
       gl_PointSize = (1.8 + aSeed * 2.4) * tw * uDPR;
       vX = aPos.x / uRes.x; vSeed = aSeed;
     }`,
    `${PREC}
     varying float vX; varying float vSeed;
     uniform float uTime; uniform float uAlphaScale;
     void main(){
       vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d);
       if (r2 > 0.25) discard;
       float r = sqrt(r2);
       float core = smoothstep(0.32, 0.0, r);
       float halo = exp(-r * 5.2) * 0.45;
       float a = core * 0.8 + halo;
       float k = 0.5 + 0.5 * sin(vX * 4.2 + uTime * 0.55 + vSeed * 1.4);
       vec3 col = mix(vec3(0.86, 0.90, 0.96), vec3(1.0, 0.80, 0.36), k);
       gl_FragColor = vec4(col * a * 0.78 * uAlphaScale, 1.0);
     }`
  );
  const ptLoc = {
    aPos: gl.getAttribLocation(ptProg, 'aPos'),
    aSeed: gl.getAttribLocation(ptProg, 'aSeed'),
    uRes: gl.getUniformLocation(ptProg, 'uRes'),
    uDPR: gl.getUniformLocation(ptProg, 'uDPR'),
    uTime: gl.getUniformLocation(ptProg, 'uTime'),
    uAlphaScale: gl.getUniformLocation(ptProg, 'uAlphaScale'),
  };
  const ptBuf = gl.createBuffer();

  // ---------- 6. rock-stable centered portrait sampling the same unified screen-space Liquid Glass Ink ----------
  const portraitProg = createProgram(
    `${PREC}
     attribute vec2 aUV;
     uniform vec2 uRes;
     uniform vec4 uRect;
     varying vec2 vUV;
     varying vec2 vScreenUV;
     void main(){
       vUV = aUV;
       vec2 local = aUV * 2.0 - 1.0;
       vec2 px = uRect.xy + local * uRect.zw;
       vScreenUV = px / uRes;
       vec2 clip = vScreenUV * 2.0 - 1.0;
       clip.y = -clip.y;
       gl_Position = vec4(clip, 0.0, 1.0);
     }`,
    `${PREC}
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
     varying vec2 vUV;
     varying vec2 vScreenUV;

     float glassHeight(vec2 suv) {
       float h = texture2D(uInk, clamp(suv, 0.0, 1.0)).r;
       float n = texture2D(uNoise, suv * vec2(uAspect * 1.15, 1.15) + vec2(uTime * 0.025, -uTime * 0.02)).r;
       return max(0.0, h * 1.18 - (n - 0.45) * 0.22 * step(0.008, h));
     }

     void main(){
       vec2 uv = vUV;
       vec2 suv = vScreenUV;
       vec4 centerTex = texture2D(uTex, uv);
       vec4 meta = texture2D(uMeta, uv);

       if (centerTex.a < 0.004 && meta.a < 0.008) discard;

       float lowerZone = smoothstep(0.64, 0.82, uv.y);
       float sideFade = smoothstep(0.0, 0.13, uv.x) * smoothstep(1.0, 0.87, uv.x);
       float edgeMask = mix(1.0, sideFade, lowerZone);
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
     }`
  );
  const portraitLoc = {
    aUV: gl.getAttribLocation(portraitProg, 'aUV'),
    uRes: gl.getUniformLocation(portraitProg, 'uRes'),
    uRect: gl.getUniformLocation(portraitProg, 'uRect'),
    uAspect: gl.getUniformLocation(portraitProg, 'uAspect'),
    uInkTexel: gl.getUniformLocation(portraitProg, 'uInkTexel'),
    uLightDir: gl.getUniformLocation(portraitProg, 'uLightDir'),
    uTime: gl.getUniformLocation(portraitProg, 'uTime'),
    uReveal: gl.getUniformLocation(portraitProg, 'uReveal'),
    uPulse: gl.getUniformLocation(portraitProg, 'uPulse'),
    uTex: gl.getUniformLocation(portraitProg, 'uTex'),
    uTexAlt: gl.getUniformLocation(portraitProg, 'uTexAlt'),
    uInk: gl.getUniformLocation(portraitProg, 'uInk'),
    uMeta: gl.getUniformLocation(portraitProg, 'uMeta'),
    uNoise: gl.getUniformLocation(portraitProg, 'uNoise'),
    uAltReady: gl.getUniformLocation(portraitProg, 'uAltReady'),
  };

  function bakePortraitMeta(tex, w, h) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, portraitMetaFBO.fbo);
    gl.viewport(0, 0, META_W, META_H);
    gl.disable(gl.BLEND);
    gl.useProgram(metaBakeProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(metaBakeLoc.uTex, 0);
    gl.uniform2f(metaBakeLoc.uTexel, 1 / w, 1 / h);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(metaBakeLoc.aPos);
    gl.vertexAttribPointer(metaBakeLoc.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(metaBakeLoc.aPos);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function loadPortraitTexture(src, onLoad) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    const image = new Image();
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      onLoad(image, tex);
    };
    image.src = src;
    return tex;
  }

  const portrait = { ready: false, altReady: false, w: 682, h: 1024, loadedAt: 0 };
  const portraitTex = loadPortraitTexture('portrait.png', (image, tex) => {
    portrait.w = image.naturalWidth || 682;
    portrait.h = image.naturalHeight || 1024;
    bakePortraitMeta(tex, portrait.w, portrait.h);
    portrait.ready = true;
    portrait.loadedAt = performance.now();
  });
  const portraitAltTex = loadPortraitTexture('portrait-gold-silver.png', () => {
    portrait.altReady = true;
  });

  // ---------- HiDPI solid editorial typography texture + lightweight ambient dust ----------
  let W = 0, H = 0, DPR = 1;
  let ambX, ambY, ambVx, ambVy, ambSeed, ambGpu;

  function drawTrackedText(ctx, str, cx, cy, tracking) {
    const chars = Array.from(str);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    let x = cx - totalW * 0.5;
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], x + widths[i] * 0.5, cy);
      x += widths[i] + tracking;
    }
  }

  function measureTrackedWidth(ctx, str, tracking) {
    const chars = Array.from(str);
    const w = chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0);
    return w + tracking * Math.max(0, chars.length - 1);
  }

  function buildTextTexture() {
    if (!canvas.width || !canvas.height) return;
    const c = document.createElement('canvas');
    c.width = canvas.width;
    c.height = canvas.height;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);

    const cw = c.width, ch = c.height;
    const isPortraitView = W / H < 0.85;
    const fontFamily = '"Jost", "Futura", "Century Gothic", "Montserrat", sans-serif';
    const font = (s) => `600 ${s}px ${fontFamily}`;

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isPortraitView) {
      const lines = NAME.split(' ');
      ctx.font = font(100);
      const track100 = 8;
      const widest = Math.max(...lines.map((l) => measureTrackedWidth(ctx, l, track100))) || 1;
      let size = (100 * cw * 0.90) / widest;
      size = Math.min(size, ch * 0.24);
      ctx.font = font(size);
      const track = size * 0.08;
      const lh = size * 1.02;
      const cy = ch * 0.36;
      lines.forEach((l, i) => drawTrackedText(ctx, l, cw * 0.5, cy + (i - 0.5) * lh, track));
    } else {
      ctx.font = font(100);
      const track100 = 5.5;
      const baseW = measureTrackedWidth(ctx, NAME, track100) || 1;
      let size = (100 * cw * 0.92) / baseW;
      size = Math.min(size, ch * 0.38);

      ctx.save();
      const scaleY = 1.24;
      const centerY = ch * 0.395;
      ctx.translate(cw * 0.5, centerY);
      ctx.scale(1, scaleY);
      ctx.font = font(size);
      const track = size * 0.055;
      drawTrackedText(ctx, NAME, 0, 0, track);
      ctx.restore();
    }

    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }

  function buildAmbient() {
    ambX = new Float32Array(AMBIENT_PARTICLES);
    ambY = new Float32Array(AMBIENT_PARTICLES);
    ambVx = new Float32Array(AMBIENT_PARTICLES);
    ambVy = new Float32Array(AMBIENT_PARTICLES);
    ambSeed = new Float32Array(AMBIENT_PARTICLES);
    ambGpu = new Float32Array(AMBIENT_PARTICLES * 3);

    for (let i = 0; i < AMBIENT_PARTICLES; i++) {
      ambX[i] = Math.random() * W;
      ambY[i] = Math.random() * H;
      ambVx[i] = (Math.random() - 0.5) * 0.22;
      ambVy[i] = (Math.random() - 0.5) * 0.22;
      ambSeed[i] = Math.random();
      const o = i * 3;
      ambGpu[o] = ambX[i];
      ambGpu[o + 1] = ambY[i];
      ambGpu[o + 2] = ambSeed[i];
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
    gl.bufferData(gl.ARRAY_BUFFER, ambGpu, gl.DYNAMIC_DRAW);
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
    gl.viewport(0, 0, canvas.width, canvas.height);
    buildTextTexture();
    buildAmbient();
  }
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });

  // ---------- interaction ----------
  const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999, active: false };
  const lightDir = { tx: 0, ty: 0, x: 0, y: 0 };
  const pulse = { val: 0, x: 0, y: 0 };
  const inkCursor = { u: -10, v: -10, pu: -10, pv: -10, hasPrev: false, splash: 0, liveFrames: 0 };

  function updateLightTarget(cx, cy) {
    lightDir.tx = (cx / Math.max(1, W) - 0.5) * 2.0;
    lightDir.ty = (cy / Math.max(1, H) - 0.5) * 2.0;
  }
  canvas.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
    updateLightTarget(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerdown', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
    updateLightTarget(e.clientX, e.clientY);
    pulse.val = 1.0;
    pulse.x = e.clientX;
    pulse.y = e.clientY;
    inkCursor.splash = 1.0;
    inkCursor.liveFrames = 240;
  });
  const leave = () => {
    mouse.active = false;
    mouse.x = mouse.y = -9999;
    lightDir.tx = 0; lightDir.ty = 0;
    inkCursor.hasPrev = false;
  };
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') leave(); });

  // ---------- helpers ----------
  function getPortraitRect() {
    const aspect = portrait.w / portrait.h;
    const drawH = Math.min(H * 0.90, W * 1.30);
    const drawW = drawH * aspect;
    const bottomY = H * 1.08;
    return { cx: W * 0.5, cy: bottomY - drawH * 0.5, w: drawW, h: drawH };
  }

  function stepAmbient(time, dt) {
    for (let i = 0; i < AMBIENT_PARTICLES; i++) {
      let x = ambX[i], y = ambY[i], ux = ambVx[i], uy = ambVy[i];
      const s = ambSeed[i];
      ux = (ux + Math.sin(time * 0.3 + s * 20) * 0.005) * 0.985;
      uy = (uy + Math.cos(time * 0.25 + s * 30) * 0.005 - 0.003) * 0.985;
      x += ux * dt; y += uy * dt;
      if (x < -10) x = W + 10; else if (x > W + 10) x = -10;
      if (y < -10) y = H + 10; else if (y > H + 10) y = -10;
      ambX[i] = x; ambY[i] = y; ambVx[i] = ux; ambVy[i] = uy;
      const o = i * 3;
      ambGpu[o] = x;
      ambGpu[o + 1] = y;
    }
  }

  function updateInkFBO(time, dt, viewAspect) {
    let active = 0;
    let speed = 0;
    if (mouse.active && W > 0 && H > 0) {
      const u = mouse.x / W;
      const v = mouse.y / H;
      if (u >= -0.15 && u <= 1.15 && v >= -0.15 && v <= 1.15) {
        active = 1;
        inkCursor.liveFrames = 240;
        if (inkCursor.hasPrev) {
          inkCursor.pu = inkCursor.u;
          inkCursor.pv = inkCursor.v;
        } else {
          inkCursor.pu = u;
          inkCursor.pv = v;
          inkCursor.hasPrev = true;
        }
        inkCursor.u = u;
        inkCursor.v = v;
        speed = Math.hypot((inkCursor.u - inkCursor.pu) * viewAspect, inkCursor.v - inkCursor.pv);
      } else {
        inkCursor.hasPrev = false;
      }
    } else {
      inkCursor.hasPrev = false;
    }

    if (!active && inkCursor.liveFrames <= 0) {
      return inkTargets[inkPing].tex;
    }
    if (!active) inkCursor.liveFrames--;

    const src = inkTargets[inkPing];
    const dst = inkTargets[1 - inkPing];
    inkPing = 1 - inkPing;

    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
    gl.viewport(0, 0, INK_W, INK_H);
    gl.disable(gl.BLEND);

    gl.useProgram(inkProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    gl.uniform1i(inkLoc.uPrevInk, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.uniform1i(inkLoc.uNoise, 1);

    gl.uniform2f(inkLoc.uTexel, 1 / INK_W, 1 / INK_H);
    gl.uniform1f(inkLoc.uAspect, viewAspect);
    gl.uniform2f(inkLoc.uMouseUV, inkCursor.u, inkCursor.v);
    gl.uniform2f(inkLoc.uPrevMouseUV, inkCursor.pu, inkCursor.pv);
    gl.uniform1f(inkLoc.uActive, active);
    gl.uniform1f(inkLoc.uSpeed, speed);
    gl.uniform1f(inkLoc.uSplash, inkCursor.splash);
    gl.uniform1f(inkLoc.uTime, time);
    gl.uniform1f(inkLoc.uDt, dt);

    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(inkLoc.aPos);
    gl.vertexAttribPointer(inkLoc.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(inkLoc.aPos);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);

    inkCursor.splash = Math.max(0, inkCursor.splash - 0.08 * dt);
    return dst.tex;
  }

  function drawAmbientRange(offset, num, time, alphaScale) {
    if (num <= 0) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(ptProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
    gl.enableVertexAttribArray(ptLoc.aPos);
    gl.enableVertexAttribArray(ptLoc.aSeed);
    gl.vertexAttribPointer(ptLoc.aPos, 2, gl.FLOAT, false, 12, 0);
    gl.vertexAttribPointer(ptLoc.aSeed, 1, gl.FLOAT, false, 12, 8);
    gl.uniform2f(ptLoc.uRes, W, H);
    gl.uniform1f(ptLoc.uDPR, DPR);
    gl.uniform1f(ptLoc.uTime, time);
    gl.uniform1f(ptLoc.uAlphaScale, alphaScale);
    gl.drawArrays(gl.POINTS, offset, num);
    gl.disableVertexAttribArray(ptLoc.aPos);
    gl.disableVertexAttribArray(ptLoc.aSeed);
  }

  // ---------- render loop ----------
  const start = performance.now();
  let last = start;
  let frameIndex = 0;

  function frame(now) {
    const time = (now - start) / 1000;
    const dt = Math.min(2, (now - last) / 16.667);
    last = now;
    frameIndex++;

    stepAmbient(time, dt);

    if (mouse.active) {
      if (mouse.sx < -999) { mouse.sx = mouse.x; mouse.sy = mouse.y; }
      mouse.sx += (mouse.x - mouse.sx) * 0.08;
      mouse.sy += (mouse.y - mouse.sy) * 0.08;
    }
    lightDir.x += (lightDir.tx - lightDir.x) * 0.07 * dt;
    lightDir.y += (lightDir.ty - lightDir.y) * 0.07 * dt;
    pulse.val = Math.max(0, pulse.val - 0.022 * dt);

    const viewAspect = W / Math.max(1, H);
    const rect = getPortraitRect();
    const currentInkTex = updateInkFBO(time, dt, viewAspect);

    // 1a. Slow-moving silky Gold x Silver nebula updated into 512x256 FBO
    if ((frameIndex & 1) === 1) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, bgFBO.fbo);
      gl.viewport(0, 0, BG_W, BG_H);
      gl.disable(gl.BLEND);
      gl.useProgram(bgNebulaProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.uniform1i(bgNebulaLoc.uNoise, 0);
      gl.uniform1f(bgNebulaLoc.uAspect, viewAspect);
      gl.uniform1f(bgNebulaLoc.uTime, time);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(bgNebulaLoc.aPos);
      gl.vertexAttribPointer(bgNebulaLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disableVertexAttribArray(bgNebulaLoc.aPos);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    // 1b. Full-screen composite of nebula + cursor glow + shockwave + vignette
    gl.disable(gl.BLEND);
    gl.useProgram(bgBlitProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, bgFBO.tex);
    gl.uniform1i(bgBlitLoc.uBg, 0);
    gl.uniform2f(bgBlitLoc.uRes, canvas.width, canvas.height);
    const gx = mouse.sx < -999 ? canvas.width / 2 : mouse.sx * DPR;
    const gy = mouse.sy < -999 ? canvas.height / 2 : canvas.height - mouse.sy * DPR;
    gl.uniform2f(bgBlitLoc.uMouse, gx, gy);
    gl.uniform1f(bgBlitLoc.uPulse, pulse.val);
    gl.uniform2f(bgBlitLoc.uPulsePos, pulse.x * DPR, canvas.height - pulse.y * DPR);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(bgBlitLoc.aPos);
    gl.vertexAttribPointer(bgBlitLoc.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(bgBlitLoc.aPos);

    // Upload tiny 2 KB ambient stardust slice
    gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, ambGpu);

    // 2. Background ambient dust
    drawAmbientRange(0, BG_AMBIENT, time, 0.75);

    // 3. Solid monumental Gold x Silver "YAN PHAYU" with unified Liquid Glass Ink Hover
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(textProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.uniform1i(textLoc.uTextTex, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, bgFBO.tex);
    gl.uniform1i(textLoc.uBg, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, currentInkTex);
    gl.uniform1i(textLoc.uInk, 2);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.uniform1i(textLoc.uNoise, 3);
    gl.uniform2f(textLoc.uInkTexel, 1 / INK_W, 1 / INK_H);
    gl.uniform2f(textLoc.uLightDir, lightDir.x, lightDir.y);
    gl.uniform1f(textLoc.uAspect, viewAspect);
    gl.uniform1f(textLoc.uTime, time);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(textLoc.aPos);
    gl.vertexAttribPointer(textLoc.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(textLoc.aPos);

    // 4. Rock-stable centered portrait with unified Liquid Glass Ink Hover revealing Gold x Silver
    if (portrait.ready) {
      const rawReveal = Math.min(1, (now - portrait.loadedAt) / 900);
      const reveal = 1 - Math.pow(1 - rawReveal, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(portraitProg);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, portraitTex);
      gl.uniform1i(portraitLoc.uTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, portraitAltTex);
      gl.uniform1i(portraitLoc.uTexAlt, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, currentInkTex);
      gl.uniform1i(portraitLoc.uInk, 2);

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, portraitMetaFBO.tex);
      gl.uniform1i(portraitLoc.uMeta, 3);

      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.uniform1i(portraitLoc.uNoise, 4);

      gl.uniform1f(portraitLoc.uAltReady, portrait.altReady ? 1.0 : 0.0);
      gl.uniform2f(portraitLoc.uRes, W, H);
      gl.uniform4f(portraitLoc.uRect, rect.cx, rect.cy, rect.w * 0.5, rect.h * 0.5);
      gl.uniform1f(portraitLoc.uAspect, viewAspect);
      gl.uniform2f(portraitLoc.uInkTexel, 1 / INK_W, 1 / INK_H);
      gl.uniform2f(portraitLoc.uLightDir, lightDir.x, lightDir.y);
      gl.uniform1f(portraitLoc.uTime, time);
      gl.uniform1f(portraitLoc.uReveal, reveal);
      gl.uniform1f(portraitLoc.uPulse, pulse.val);

      gl.bindBuffer(gl.ARRAY_BUFFER, portraitQuadBuf);
      gl.enableVertexAttribArray(portraitLoc.aUV);
      gl.vertexAttribPointer(portraitLoc.aUV, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disableVertexAttribArray(portraitLoc.aUV);
    }

    // 5. Subtle foreground dust motes
    drawAmbientRange(BG_AMBIENT, FG_AMBIENT, time, 0.45);

    requestAnimationFrame(frame);
  }

  const go = () => { resize(); requestAnimationFrame(frame); };
  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('600 120px "Jost"').catch(() => {}),
      document.fonts.ready,
    ]).then(go);
  } else {
    go();
  }
})();
