(() => {
  const NAME = 'YAN PHAYU';
  const MAX_TEXT_PARTICLES = 7500;
  const BG_AMBIENT = 220;
  const FG_AMBIENT = 60;
  const AMBIENT_PARTICLES = BG_AMBIENT + FG_AMBIENT;
  const BG_W = 512;
  const BG_H = 256;
  const INK_W = 256;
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

  // ---------- pre-baked 256x256 seamless periodic FBM noise texture (replaces expensive per-pixel procedural FBM) ----------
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
        data[o]     = (periodicFbm(u, v, 4, 4, 11) * 255) | 0; // coarse smooth FBM A
        data[o + 1] = (periodicFbm(u, v, 4, 4, 57) * 255) | 0; // coarse smooth FBM B
        data[o + 2] = (periodicFbm(u, v, 8, 3, 97) * 255) | 0; // medium organic ink grain
        data[o + 3] = (periodicFbm(u, v, 16, 3, 151) * 255) | 0; // fine ink detail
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

  // ---------- 1. background nebula (rendered at 512x256 FBO using 4 noiseTex lookups -> 100x faster!) ----------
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

       // 2-stage silky domain-warped nebula using pre-baked seamless FBM (only 4 texture reads!)
       vec2 baseUV = p * 0.42;
       vec4 n1 = texture2D(uNoise, baseUV + vec2(t, -t * 0.65));
       vec2 q = n1.rg;
       vec4 n2 = texture2D(uNoise, baseUV * 1.15 + q * 0.42 + vec2(-t * 0.75 + 0.31, t * 0.55 + 0.17));
       vec2 r = n2.rg;
       vec4 n3 = texture2D(uNoise, baseUV * 1.3 + r * 0.38 + vec2(t * 0.4, t * 0.3));
       float f = n3.r * 0.72 + n3.b * 0.28;

       // Luxury Gold x Silver liquid nebula on deep onyx
       vec3 col = mix(vec3(0.022, 0.022, 0.026), vec3(0.16, 0.17, 0.21), smoothstep(0.18, 0.84, f));
       col = mix(col, vec3(0.30, 0.33, 0.38), smoothstep(0.32, 0.90, q.x) * 0.44);
       col = mix(col, vec3(0.46, 0.33, 0.11), smoothstep(0.30, 0.88, r.y) * 0.50);
       // warm 24k molten gold shimmer streaks
       col += vec3(0.52, 0.37, 0.12) * smoothstep(0.46, 0.90, q.y * r.x) * 0.52;

       // soft champagne-silver central aura behind portrait & name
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

  // Super-cheap full-screen composite (1 texture read + crisp cursor glow + click shockwave ring + vignette)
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

  // ---------- 2. one-time portrait metadata baker (silhouette normal + exterior shadow baked once on load!) ----------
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

  // ---------- 3. GPU ping-pong ink-fluid simulation (uses pre-baked noiseTex -> blazing fast!) ----------
  const inkProg = createProgram(
    `${PREC}attribute vec2 aPos; varying vec2 vUV;
     void main(){ vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`,
    `${PREC}
     uniform sampler2D uPrevInk;
     uniform sampler2D uNoise;
     uniform vec2 uTexel;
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
       vec2 aspect = vec2(0.666, 1.0);

       // Procedural curl-flow via 1 noise texture lookup (zero FBM loops!)
       vec4 nf = texture2D(uNoise, uv * vec2(0.95, 1.42) + vec2(uTime * 0.035, -uTime * 0.028));
       vec2 flow = (nf.rg - 0.5) * uTexel * 1.45 * uDt;

       vec2 sampleUV = clamp(uv - flow, 0.0, 1.0);
       vec4 c0 = texture2D(uPrevInk, sampleUV);
       vec4 cL = texture2D(uPrevInk, clamp(sampleUV - vec2(uTexel.x, 0.0) * 1.35, 0.0, 1.0));
       vec4 cR = texture2D(uPrevInk, clamp(sampleUV + vec2(uTexel.x, 0.0) * 1.35, 0.0, 1.0));
       vec4 cU = texture2D(uPrevInk, clamp(sampleUV - vec2(0.0, uTexel.y) * 1.35, 0.0, 1.0));
       vec4 cD = texture2D(uPrevInk, clamp(sampleUV + vec2(0.0, uTexel.y) * 1.35, 0.0, 1.0));

       float avgR = (c0.r * 2.4 + cL.r + cR.r + cU.r + cD.r) / 6.4;
       float maxNeighbor = max(max(cL.r, cR.r), max(cU.r, cD.r));
       float bleedR = mix(avgR, max(c0.r, maxNeighbor * 0.985), 0.34);
       float ink = bleedR * pow(0.974, uDt);
       float fresh = ((c0.g * 2.0 + cL.g + cR.g + cU.g + cD.g) / 6.0) * pow(0.925, uDt);

       if (uActive > 0.5) {
         float d = segDist(uv, uPrevMouseUV, uMouseUV, aspect);
         float blotNoise = texture2D(uNoise, uv * vec2(1.4, 2.1) + vec2(uTime * 0.08, -uTime * 0.06)).b;
         float radius = (0.145 + min(uSpeed * 0.25, 0.055) + uSplash * 0.13) * (0.76 + 0.52 * blotNoise);
         float drop = smoothstep(radius, radius * 0.18, d);
         float splatter = smoothstep(radius * 1.32, radius * 0.55, d) * smoothstep(0.58, 0.84, blotNoise) * (0.45 + uSplash * 0.7);
         float deposit = clamp(drop + splatter, 0.0, 1.0);
         ink = max(ink, deposit);
         fresh = max(fresh, drop * 0.95);
       }

       if (ink < 0.004) ink = 0.0;
       if (fresh < 0.004) fresh = 0.0;

       gl_FragColor = vec4(clamp(ink, 0.0, 1.0), clamp(fresh, 0.0, 1.0), 0.0, 1.0);
     }`
  );
  const inkLoc = {
    aPos: gl.getAttribLocation(inkProg, 'aPos'),
    uPrevInk: gl.getUniformLocation(inkProg, 'uPrevInk'),
    uNoise: gl.getUniformLocation(inkProg, 'uNoise'),
    uTexel: gl.getUniformLocation(inkProg, 'uTexel'),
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

  // ---------- 4. particles (idle organic motion offloaded to GPU vertex shader!) ----------
  const ptProg = createProgram(
    `${PREC}
     attribute vec2 aPos; attribute float aSeed; attribute float aVel;
     uniform vec2 uRes; uniform float uDPR; uniform float uTime; uniform vec2 uShift; uniform float uWobble;
     varying float vVel; varying float vX; varying float vSeed;
     void main(){
       vec2 wob = vec2(sin(uTime * 1.3 + aSeed * 50.0), cos(uTime * 1.1 + aSeed * 70.0)) * uWobble;
       vec2 pos = aPos + uShift + wob;
       vec2 c = pos / uRes * 2.0 - 1.0; c.y = -c.y;
       gl_Position = vec4(c, 0.0, 1.0);
       float tw = 0.82 + 0.18 * sin(uTime * 2.2 + aSeed * 40.0);
       gl_PointSize = ((2.8 + aSeed * 3.0) * tw + min(aVel, 12.0) * 0.35) * uDPR;
       vVel = aVel; vX = pos.x / uRes.x; vSeed = aSeed;
     }`,
    `${PREC}
     varying float vVel; varying float vX; varying float vSeed;
     uniform float uTime; uniform float uAlphaScale;
     void main(){
       vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d);
       if (r2 > 0.25) discard;
       float r = sqrt(r2);
       float core = smoothstep(0.32, 0.0, r);
       float halo = exp(-r * 5.0) * 0.55;
       float a = core * 0.85 + halo;
       float k = 0.5 + 0.5 * sin(vX * 4.2 + uTime * 0.55 + vSeed * 1.4);
       // Flowing brushed platinum-silver <-> gleaming 24k champagne gold
       vec3 col = mix(vec3(0.84, 0.88, 0.94), vec3(1.0, 0.79, 0.35), k);
       col = mix(col, vec3(1.0, 0.93, 0.68), clamp(vVel * 0.09, 0.0, 1.0));
       col += 0.38 * core * core;
       gl_FragColor = vec4(col * a * 0.92 * uAlphaScale, 1.0);
     }`
  );
  const ptLoc = {
    aPos: gl.getAttribLocation(ptProg, 'aPos'),
    aSeed: gl.getAttribLocation(ptProg, 'aSeed'),
    aVel: gl.getAttribLocation(ptProg, 'aVel'),
    uRes: gl.getUniformLocation(ptProg, 'uRes'),
    uDPR: gl.getUniformLocation(ptProg, 'uDPR'),
    uTime: gl.getUniformLocation(ptProg, 'uTime'),
    uShift: gl.getUniformLocation(ptProg, 'uShift'),
    uWobble: gl.getUniformLocation(ptProg, 'uWobble'),
    uAlphaScale: gl.getUniformLocation(ptProg, 'uAlphaScale'),
  };
  const ptBuf = gl.createBuffer();

  // ---------- 5. centered portrait with ultra-fast pre-baked meta + noiseTex ink reveal ----------
  const portraitProg = createProgram(
    `${PREC}
     attribute vec2 aUV;
     uniform vec2 uRes;
     uniform vec4 uRect;
     uniform vec2 uTilt;
     uniform float uTime;
     uniform float uReveal;
     varying vec2 vUV;
     void main(){
       vUV = aUV;
       vec2 local = aUV * 2.0 - 1.0;

       float breath = sin(uTime * 1.15) * 2.5 * (1.0 - aUV.y * 0.6);
       float yaw = uTilt.x * 0.07;
       float pitch = -uTilt.y * 0.045;
       float z = local.x * sin(yaw) + local.y * sin(pitch);
       float persp = 1.0 / (1.0 - z * 0.22);

       float moveFactor = mix(1.0, 0.45, aUV.y);
       vec2 parallax = uTilt * vec2(18.0, 9.0) * moveFactor;
       float rise = (1.0 - uReveal) * 34.0;

       vec2 px = uRect.xy + local * uRect.zw * persp + parallax + vec2(0.0, breath + rise);
       vec2 clip = px / uRes * 2.0 - 1.0;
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
     uniform vec2 uTilt;
     uniform float uTime;
     uniform float uReveal;
     uniform float uPulse;
     varying vec2 vUV;

     void main(){
       vec2 uv = vUV;
       vec4 centerTex = texture2D(uTex, uv);
       vec4 meta = texture2D(uMeta, uv);

       // Instant early-out for fully transparent headroom/side pixels!
       if (centerTex.a < 0.004 && meta.a < 0.008) discard;

       float lowerZone = smoothstep(0.64, 0.82, uv.y);
       float sideFade = smoothstep(0.0, 0.13, uv.x) * smoothstep(1.0, 0.87, uv.x);
       float edgeMask = mix(1.0, sideFade, lowerZone);
       float a = centerTex.a * edgeMask;

       vec4 inkSample = texture2D(uInk, uv);
       float rawInk = inkSample.r * uAltReady;
       float fresh = inkSample.g * uAltReady;

       vec3 col = centerTex.rgb;
       float inkMask = 0.0;

       // Only evaluate ink grain, refraction, and Gold x Silver texture where ink is actually present!
       if (rawInk > 0.005) {
         vec4 nSample = texture2D(uNoise, uv * vec2(0.85, 1.28) + vec2(uTime * 0.025, -uTime * 0.02));
         vec4 nFineSample = texture2D(uNoise, uv * vec2(1.9, 2.85) - vec2(uTime * 0.04, uTime * 0.03));
         float nCoarse = nSample.r;
         float nFine = nFineSample.b;
         float inkGrain = nCoarse * 0.64 + nFine * 0.36;

         float inkField = rawInk * 1.48 - (inkGrain - 0.30) * 0.66;
         inkMask = smoothstep(0.16, 0.32, inkField);

         float edgeOuter = smoothstep(0.07, 0.21, inkField) * (1.0 - smoothstep(0.21, 0.35, inkField));
         float edgeMolten = smoothstep(0.14, 0.25, inkField) * (1.0 - smoothstep(0.25, 0.40, inkField));

         vec2 sampleUV = clamp(uv + (vec2(nCoarse, nFine) - 0.5) * 0.011 * edgeMolten, 0.0, 1.0);
         vec3 realRGB = edgeMolten > 0.01 ? texture2D(uTex, sampleUV).rgb : col;
         float realLum = dot(realRGB, vec3(0.299, 0.587, 0.114));
         realRGB = mix(realRGB * vec3(0.96, 0.95, 0.94), realRGB, smoothstep(0.08, 0.45, realLum));

         vec3 altRGB = texture2D(uTexAlt, sampleUV).rgb;
         float altLum = dot(altRGB, vec3(0.299, 0.587, 0.114));
         float glintWave = 0.5 + 0.5 * sin((uv.x * 5.5 + uv.y * 3.5) - uTilt.x * 3.2 - uTime * 1.3);
         vec3 metallicGlint = mix(vec3(0.92, 0.96, 1.0), vec3(1.0, 0.84, 0.42), nCoarse);
         altRGB += metallicGlint * pow(glintWave, 5.0) * smoothstep(0.32, 0.85, altLum) * 0.24;

         col = mix(realRGB, altRGB, inkMask);
         col = mix(col, vec3(0.025, 0.022, 0.02), edgeOuter * 0.52);
         vec3 inkRimColor = mix(vec3(0.88, 0.92, 0.98), vec3(1.0, 0.82, 0.36), smoothstep(0.32, 0.70, nFine));
         col += inkRimColor * edgeMolten * (0.68 + fresh * 0.55);
       } else {
         if (uPulse > 0.01) {
           float ca = uPulse * 0.0045;
           col.r = texture2D(uTex, clamp(uv + vec2(ca, 0.0), 0.0, 1.0)).r;
           col.b = texture2D(uTex, clamp(uv - vec2(ca, 0.0), 0.0, 1.0)).b;
         }
         float realLum = dot(col, vec3(0.299, 0.587, 0.114));
         col = mix(col * vec3(0.96, 0.95, 0.94), col, smoothstep(0.08, 0.45, realLum));
       }

       // Pre-baked silhouette normal & Gold x Silver studio rim light
       vec2 nrm = meta.rg * 2.0 - 1.0;
       float silEdge = meta.b;
       if (silEdge > 0.01) {
         float leftRim = clamp(nrm.x, 0.0, 1.0);
         float rightRim = clamp(-nrm.x, 0.0, 1.0);
         float topRim = clamp(nrm.y, 0.0, 1.0);
         float cursorRim = clamp(dot(nrm, normalize(vec2(-uTilt.x, -uTilt.y) + vec2(0.001))), 0.0, 1.0);

         vec3 baseRim = vec3(0.84, 0.88, 0.95) * leftRim * 0.45
                      + vec3(1.0, 0.78, 0.34) * rightRim * 0.50
                      + vec3(0.95, 0.88, 0.72) * topRim * 0.28
                      + vec3(1.0, 0.82, 0.38) * cursorRim * (0.22 + uPulse * 0.55);
         vec3 goldSilverRim = vec3(0.94, 0.97, 1.0) * leftRim * 0.68
                            + vec3(1.0, 0.82, 0.36) * rightRim * 0.78
                            + vec3(1.0, 0.92, 0.66) * topRim * 0.48
                            + vec3(1.0, 0.86, 0.44) * cursorRim * (0.38 + uPulse * 0.62);
         col += mix(baseRim, goldSilverRim, inkMask) * silEdge * (0.72 + 0.15 * sin(uTime * 1.4 + uv.y * 5.0));
       }

       float bottomShade = smoothstep(0.80, 1.0, uv.y);
       col = mix(col, vec3(0.022, 0.020, 0.022), bottomShade * 0.68);

       float shadow = clamp(meta.a - centerTex.a, 0.0, 1.0) * 0.52 * edgeMask;
       vec3 shadowCol = vec3(0.016, 0.015, 0.016);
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
    uTilt: gl.getUniformLocation(portraitProg, 'uTilt'),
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

  // Compact 8x12 grid mesh (smooth 3D perspective tilt, 4x fewer vertices than 16x24)
  const COLS = 8, ROWS = 12;
  const meshVerts = [];
  for (let r = 0; r < ROWS; r++) {
    const v0 = r / ROWS, v1 = (r + 1) / ROWS;
    for (let c = 0; c < COLS; c++) {
      const u0 = c / COLS, u1 = (c + 1) / COLS;
      meshVerts.push(u0, v0, u1, v0, u0, v1, u1, v0, u1, v1, u0, v1);
    }
  }
  const portraitMeshCount = meshVerts.length / 2;
  const portraitBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, portraitBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(meshVerts), gl.STATIC_DRAW);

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

  // ---------- simulation state ----------
  let W = 0, H = 0, DPR = 1;
  let count = 0, textCount = 0;
  let px, py, vx, vy, tx, ty, seed;
  let gpu;

  function sampleText() {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const font = (s) => `900 ${s}px "Arial Black", "Helvetica Neue", Arial, sans-serif`;
    const isPortraitView = W / H < 0.85;
    const lines = isPortraitView ? NAME.split(' ') : [NAME];
    ctx.font = font(100);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width)) || 1;
    let size = (100 * W * 0.92) / widest;
    size = Math.min(size, (H * 0.38) / lines.length * (lines.length > 1 ? 1.55 : 1));
    ctx.font = font(size);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lh = size * 1.06;
    const centerY = isPortraitView ? H * 0.32 : H * 0.35;
    lines.forEach((l, i) => ctx.fillText(l, W / 2, centerY + (i - (lines.length - 1) / 2) * lh));

    const data = ctx.getImageData(0, 0, W, H).data;
    let gap = Math.max(3, Math.round(size / 44));
    let pts;
    for (;;) {
      pts = [];
      for (let y = 0; y < H; y += gap)
        for (let x = 0; x < W; x += gap)
          if (data[(y * W + x) * 4 + 3] > 128)
            pts.push(x + (Math.random() - 0.5) * gap * 0.55, y + (Math.random() - 0.5) * gap * 0.55);
      if (pts.length / 2 <= MAX_TEXT_PARTICLES) break;
      gap++;
    }
    return pts;
  }

  function build() {
    if (!W || !H) return;
    const pts = sampleText();
    const newText = pts.length / 2;
    const newCount = newText + AMBIENT_PARTICLES;
    const old = { px, py, vx, vy, count };
    px = new Float32Array(newCount); py = new Float32Array(newCount);
    vx = new Float32Array(newCount); vy = new Float32Array(newCount);
    tx = new Float32Array(newCount); ty = new Float32Array(newCount);
    seed = new Float32Array(newCount);
    gpu = new Float32Array(newCount * 4);

    const order = Array.from({ length: newText }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [order[i], order[j]] = [order[j], order[i]];
    }

    for (let i = 0; i < newCount; i++) {
      seed[i] = Math.random();
      if (i < newText) { tx[i] = pts[order[i] * 2]; ty[i] = pts[order[i] * 2 + 1]; }
      if (old.count && i < old.count) {
        px[i] = old.px[i]; py[i] = old.py[i]; vx[i] = old.vx[i]; vy[i] = old.vy[i];
      } else if (i < newText) {
        const a = Math.random() * Math.PI * 2, r = Math.max(W, H) * (0.6 + Math.random() * 0.5);
        px[i] = W / 2 + Math.cos(a) * r; py[i] = H / 2 + Math.sin(a) * r;
        vx[i] = -Math.sin(a) * 6; vy[i] = Math.cos(a) * 6;
      } else {
        px[i] = Math.random() * W; py[i] = Math.random() * H;
        vx[i] = (Math.random() - 0.5) * 0.35; vy[i] = (Math.random() - 0.5) * 0.35;
      }
      gpu[i * 4 + 2] = seed[i];
    }
    textCount = newText; count = newCount;
    gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
    gl.bufferData(gl.ARRAY_BUFFER, gpu.byteLength, gl.DYNAMIC_DRAW);
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
    gl.viewport(0, 0, canvas.width, canvas.height);
    build();
  }
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });

  // ---------- interaction ----------
  const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999, active: false };
  const tilt = { tx: 0, ty: 0, x: 0, y: 0 };
  const pulse = { val: 0, x: 0, y: 0 };
  const inkCursor = { u: -10, v: -10, pu: -10, pv: -10, hasPrev: false, splash: 0, liveFrames: 0 };

  function updateTiltTarget(cx, cy) {
    tilt.tx = (cx / Math.max(1, W) - 0.5) * 2.0;
    tilt.ty = (cy / Math.max(1, H) - 0.5) * 2.0;
  }
  canvas.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
    updateTiltTarget(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerdown', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
    updateTiltTarget(e.clientX, e.clientY);
    pulse.val = 1.0;
    pulse.x = e.clientX;
    pulse.y = e.clientY;
    inkCursor.splash = 1.0;
    inkCursor.liveFrames = 240;
    for (let i = 0; i < count; i++) {
      const dx = px[i] - e.clientX, dy = py[i] - e.clientY;
      const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
      const f = 28 * Math.exp(-d / 220);
      vx[i] += (dx / d) * f; vy[i] += (dy / d) * f;
    }
  });
  const leave = () => {
    mouse.active = false;
    mouse.x = mouse.y = -9999;
    tilt.tx = 0; tilt.ty = 0;
    inkCursor.hasPrev = false;
  };
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') leave(); });

  // ---------- helpers ----------
  function getPortraitRect() {
    const aspect = portrait.w / portrait.h;
    const drawH = Math.min(H * 0.92, W * 1.32);
    const drawW = drawH * aspect;
    const bottomY = H * 1.065;
    return { cx: W * 0.5, cy: bottomY - drawH * 0.5, w: drawW, h: drawH };
  }

  // Ultra-fast particle simulation: zero sin/cos/sqrt in inner loop!
  function stepParticles(time, dt) {
    const ramp = time < 2.3 ? time / 2.3 : 1;
    const k = 0.0045 + 0.0145 * ramp * ramp;
    const R = Math.min(W, H) * 0.14;
    const R2 = R * R;
    const invR = 1 / R;
    const mx = mouse.x, my = mouse.y;
    const mActive = mouse.active;
    const nText = textCount;
    const nTotal = count;

    // 1. Text particles (branch-light, zero trig/sqrt unless inside cursor radius)
    for (let i = 0; i < nText; i++) {
      let x = px[i], y = py[i], ux = vx[i], uy = vy[i];
      ux += (tx[i] - x) * k;
      uy += (ty[i] - y) * k;
      if (mActive) {
        const dx = x - mx, dy = y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) + 0.01;
          const invD = 1 / d;
          const f = (1 - d * invR) * 2.2;
          const fx = dx * invD * f, fy = dy * invD * f;
          ux += fx - fy * 0.35;
          uy += fy + fx * 0.35;
        }
      }
      ux *= 0.9; uy *= 0.9;
      x += ux * dt; y += uy * dt;
      px[i] = x; py[i] = y; vx[i] = ux; vy[i] = uy;
      const o = i << 2;
      gpu[o] = x;
      gpu[o + 1] = y;
      gpu[o + 3] = (ux < 0 ? -ux : ux) + (uy < 0 ? -uy : uy);
    }

    // 2. Only ~280 ambient particles (negligible cost)
    for (let i = nText; i < nTotal; i++) {
      let x = px[i], y = py[i], ux = vx[i], uy = vy[i];
      const s = seed[i];
      ux += Math.sin(time * 0.3 + s * 20) * 0.007;
      uy += Math.cos(time * 0.25 + s * 30) * 0.007 - 0.004;
      if (mActive) {
        const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) + 0.01, f = (1 - d * invR) * 2.2;
          ux += (dx / d) * f - (dy / d) * f * 0.35;
          uy += (dy / d) * f + (dx / d) * f * 0.35;
        }
      }
      ux *= 0.985; uy *= 0.985;
      x += ux * dt; y += uy * dt;
      if (x < -10) x = W + 10; else if (x > W + 10) x = -10;
      if (y < -10) y = H + 10; else if (y > H + 10) y = -10;
      px[i] = x; py[i] = y; vx[i] = ux; vy[i] = uy;
      const o = i << 2;
      gpu[o] = x;
      gpu[o + 1] = y;
      gpu[o + 3] = (ux < 0 ? -ux : ux) + (uy < 0 ? -uy : uy);
    }
  }

  function updateInkFBO(rect, time, dt) {
    let active = 0;
    let speed = 0;
    if (mouse.active && rect.w > 0 && rect.h > 0) {
      const top = rect.cy - rect.h * 0.5;
      const left = rect.cx - rect.w * 0.5;
      const vEst = Math.max(0, Math.min(1, (mouse.y - top) / rect.h));
      const moveFactor = 1.0 - 0.55 * vEst;
      const breath = Math.sin(time * 1.15) * 2.5 * (1.0 - vEst * 0.6);
      const u = (mouse.x - tilt.x * 18.0 * moveFactor - left) / rect.w;
      const v = (mouse.y - tilt.y * 9.0 * moveFactor - breath - top) / rect.h;

      if (u > -0.25 && u < 1.25 && v > -0.15 && v < 1.15) {
        active = 1;
        inkCursor.liveFrames = 240; // keep simulating until completely evaporated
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
        speed = Math.hypot(inkCursor.u - inkCursor.pu, inkCursor.v - inkCursor.pv);
      } else {
        inkCursor.hasPrev = false;
      }
    } else {
      inkCursor.hasPrev = false;
    }

    // Sleep FBO pass completely when ink has fully evaporated (zero GPU overhead at rest!)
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

  function drawParticleRange(offset, num, time, shiftX, shiftY, wobble, alphaScale) {
    if (num <= 0) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(ptProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
    gl.enableVertexAttribArray(ptLoc.aPos);
    gl.enableVertexAttribArray(ptLoc.aSeed);
    gl.enableVertexAttribArray(ptLoc.aVel);
    gl.vertexAttribPointer(ptLoc.aPos, 2, gl.FLOAT, false, 16, 0);
    gl.vertexAttribPointer(ptLoc.aSeed, 1, gl.FLOAT, false, 16, 8);
    gl.vertexAttribPointer(ptLoc.aVel, 1, gl.FLOAT, false, 16, 12);
    gl.uniform2f(ptLoc.uRes, W, H);
    gl.uniform1f(ptLoc.uDPR, DPR);
    gl.uniform1f(ptLoc.uTime, time);
    gl.uniform2f(ptLoc.uShift, shiftX, shiftY);
    gl.uniform1f(ptLoc.uWobble, wobble);
    gl.uniform1f(ptLoc.uAlphaScale, alphaScale);
    gl.drawArrays(gl.POINTS, offset, num);
    gl.disableVertexAttribArray(ptLoc.aPos);
    gl.disableVertexAttribArray(ptLoc.aSeed);
    gl.disableVertexAttribArray(ptLoc.aVel);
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

    stepParticles(time, dt);

    if (mouse.active) {
      if (mouse.sx < -999) { mouse.sx = mouse.x; mouse.sy = mouse.y; }
      mouse.sx += (mouse.x - mouse.sx) * 0.08;
      mouse.sy += (mouse.y - mouse.sy) * 0.08;
    }
    tilt.x += (tilt.tx - tilt.x) * 0.065 * dt;
    tilt.y += (tilt.ty - tilt.y) * 0.065 * dt;
    pulse.val = Math.max(0, pulse.val - 0.022 * dt);

    const rect = getPortraitRect();
    const currentInkTex = updateInkFBO(rect, time, dt);

    // 1a. Slow-moving silky nebula updated into tiny 512x256 FBO (every 2nd frame is visually identical & 2x cheaper!)
    if ((frameIndex & 1) === 1) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, bgFBO.fbo);
      gl.viewport(0, 0, BG_W, BG_H);
      gl.disable(gl.BLEND);
      gl.useProgram(bgNebulaProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.uniform1i(bgNebulaLoc.uNoise, 0);
      gl.uniform1f(bgNebulaLoc.uAspect, W / Math.max(1, H));
      gl.uniform1f(bgNebulaLoc.uTime, time);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(bgNebulaLoc.aPos);
      gl.vertexAttribPointer(bgNebulaLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disableVertexAttribArray(bgNebulaLoc.aPos);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    // 1b. Crisp full-screen composite of nebula + cursor glow + shockwave ring + vignette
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

    // Upload particle buffer once per frame
    gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, gpu);

    // 2. "YAN PHAYU" particles + background stardust
    drawParticleRange(0, textCount, time, -tilt.x * 7, -tilt.y * 4, 0.65, 1.0);
    drawParticleRange(textCount, BG_AMBIENT, time, -tilt.x * 7, -tilt.y * 4, 0.0, 1.0);

    // 3. Centered portrait with ultra-fast GPU ink-reveal Gold x Silver hover
    if (portrait.ready) {
      const rawReveal = Math.min(1, (now - portrait.loadedAt) / 1100);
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
      gl.uniform2f(portraitLoc.uTilt, tilt.x, tilt.y);
      gl.uniform1f(portraitLoc.uTime, time);
      gl.uniform1f(portraitLoc.uReveal, reveal);
      gl.uniform1f(portraitLoc.uPulse, pulse.val);

      gl.bindBuffer(gl.ARRAY_BUFFER, portraitBuf);
      gl.enableVertexAttribArray(portraitLoc.aUV);
      gl.vertexAttribPointer(portraitLoc.aUV, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, portraitMeshCount);
      gl.disableVertexAttribArray(portraitLoc.aUV);
    }

    // 4. Delicate foreground stardust drifting in front of portrait
    drawParticleRange(textCount + BG_AMBIENT, FG_AMBIENT, time, tilt.x * 22, tilt.y * 12, 0.0, 0.55);

    requestAnimationFrame(frame);
  }

  const go = () => { resize(); requestAnimationFrame(frame); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
})();
