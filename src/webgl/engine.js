import {
  ABOUT_HALO_FS,
  BG_BLIT_FS,
  BG_NEBULA_FS,
  FULLSCREEN_UV_VS,
  INK_FS,
  META_BAKE_FS,
  PARTICLE_FS,
  PARTICLE_VS,
  PORTRAIT_FS,
  PORTRAIT_VS,
  SKILLS_BG_FS,
  SPIRAL_BG_FS,
  TEXT_FS,
  TEXT_VS,
} from './shaders.js';

const BG_AMBIENT = 130;
const FG_AMBIENT = 35;
const AMBIENT_PARTICLES = BG_AMBIENT + FG_AMBIENT;
const BG_W = 512;
const BG_H = 256;
const INK_W = 512;
const INK_H = 256;
const META_W = 512;
const META_H = 1024;

export function createPortfolioScene(
  canvas,
  {
    name = 'YAN PHAYU',
    portraitSrc = '/portrait.png',
    altPortraitSrc = '/portrait-gold-silver.png',
    sapphirePortraitSrc = '/portrait-blue-white.png',
    initialPage = 'home',
    initialTheme = 'gold',
    initialSkillsStyle = 'sphere',
    initialProjectsStyle = 'spiral',
  } = {}
) {
  const gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  let disposed = false;
  let rafId = 0;
  let resizeTimer = 0;

  const programs = [];
  const buffers = [];
  const textures = [];
  const framebuffers = [];

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error(log);
    }
    return s;
  }

  function createProgram(vs, fs) {
    const p = gl.createProgram();
    const vsObj = compile(gl.VERTEX_SHADER, vs);
    const fsObj = compile(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, vsObj);
    gl.attachShader(p, fsObj);
    gl.linkProgram(p);
    gl.deleteShader(vsObj);
    gl.deleteShader(fsObj);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(p);
      gl.deleteProgram(p);
      throw new Error(log);
    }
    programs.push(p);
    return p;
  }

  function createTrackedBuffer(data, usage = gl.STATIC_DRAW) {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    if (data) gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    buffers.push(buf);
    return buf;
  }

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
    textures.push(tex);
    framebuffers.push(fbo);
    return { tex, fbo };
  }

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
      const x0 = Math.floor(x);
      const y0 = Math.floor(y);
      const fx = x - x0;
      const fy = y - y0;
      const sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
      const sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
      const mask = period - 1;
      const ix0 = x0 & mask;
      const iy0 = y0 & mask;
      const ix1 = (x0 + 1) & mask;
      const iy1 = (y0 + 1) & mask;
      const a = hash2(ix0, iy0, seed);
      const b = hash2(ix1, iy0, seed);
      const c = hash2(ix0, iy1, seed);
      const d = hash2(ix1, iy1, seed);
      return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
    }

    function periodicFbm(u, v, basePeriod, octaves, seed) {
      let val = 0;
      let amp = 0.5;
      let norm = 0;
      let p = basePeriod;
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
        data[o] = (periodicFbm(u, v, 4, 4, 11) * 255) | 0;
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
    textures.push(tex);
    return tex;
  }

  // ---------- GPU resources ----------
  const quadBuf = createTrackedBuffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]));
  const portraitQuadBuf = createTrackedBuffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1]));
  const ptBuf = createTrackedBuffer(null);
  const noiseTex = buildNoiseTexture();

  const bgNebulaProg = createProgram(FULLSCREEN_UV_VS, BG_NEBULA_FS);
  const bgNebulaLoc = {
    aPos: gl.getAttribLocation(bgNebulaProg, 'aPos'),
    uNoise: gl.getUniformLocation(bgNebulaProg, 'uNoise'),
    uAspect: gl.getUniformLocation(bgNebulaProg, 'uAspect'),
    uTime: gl.getUniformLocation(bgNebulaProg, 'uTime'),
    uTheme: gl.getUniformLocation(bgNebulaProg, 'uTheme'),
  };
  const bgFBO = createFBO(BG_W, BG_H);

  const bgBlitProg = createProgram(FULLSCREEN_UV_VS, BG_BLIT_FS);
  const bgBlitLoc = {
    aPos: gl.getAttribLocation(bgBlitProg, 'aPos'),
    uBg: gl.getUniformLocation(bgBlitProg, 'uBg'),
    uRes: gl.getUniformLocation(bgBlitProg, 'uRes'),
    uMouse: gl.getUniformLocation(bgBlitProg, 'uMouse'),
    uTheme: gl.getUniformLocation(bgBlitProg, 'uTheme'),
  };

  const textProg = createProgram(TEXT_VS, TEXT_FS);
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
    uOpacity: gl.getUniformLocation(textProg, 'uOpacity'),
    uTheme: gl.getUniformLocation(textProg, 'uTheme'),
  };

  const aboutHaloProg = createProgram(FULLSCREEN_UV_VS, ABOUT_HALO_FS);
  const aboutHaloLoc = {
    aPos: gl.getAttribLocation(aboutHaloProg, 'aPos'),
    uRes: gl.getUniformLocation(aboutHaloProg, 'uRes'),
    uCenter: gl.getUniformLocation(aboutHaloProg, 'uCenter'),
    uScale: gl.getUniformLocation(aboutHaloProg, 'uScale'),
    uTime: gl.getUniformLocation(aboutHaloProg, 'uTime'),
    uOpacity: gl.getUniformLocation(aboutHaloProg, 'uOpacity'),
    uBottomFade: gl.getUniformLocation(aboutHaloProg, 'uBottomFade'),
    uMouse: gl.getUniformLocation(aboutHaloProg, 'uMouse'),
    uTheme: gl.getUniformLocation(aboutHaloProg, 'uTheme'),
  };

  const spiralBgProg = createProgram(FULLSCREEN_UV_VS, SPIRAL_BG_FS);
  const spiralBgLoc = {
    aPos: gl.getAttribLocation(spiralBgProg, 'aPos'),
    uRes: gl.getUniformLocation(spiralBgProg, 'uRes'),
    uTime: gl.getUniformLocation(spiralBgProg, 'uTime'),
    uOpacity: gl.getUniformLocation(spiralBgProg, 'uOpacity'),
    uMouse: gl.getUniformLocation(spiralBgProg, 'uMouse'),
    uTheme: gl.getUniformLocation(spiralBgProg, 'uTheme'),
    uMode: gl.getUniformLocation(spiralBgProg, 'uMode'),
    uCam: gl.getUniformLocation(spiralBgProg, 'uCam'),
    uNoise: gl.getUniformLocation(spiralBgProg, 'uNoise'),
  };

  const PROJECTS_STYLE_TO_MODE = {
    spiral: 0,
    'prism-deck': 1,
    'architect-planes': 2,
    'celestial-arc': 3,
    'liquid-ribbon': 4,
    'tesla-arc': 5,
    'museum-rotunda': 6,
  };
  let currentProjectsMode = PROJECTS_STYLE_TO_MODE[initialProjectsStyle] ?? 0;
  let projectsCamOrbit = 0;
  let projectsCamZoom = 0;

  const skillsBgProg = createProgram(FULLSCREEN_UV_VS, SKILLS_BG_FS);
  const skillsBgLoc = {
    aPos: gl.getAttribLocation(skillsBgProg, 'aPos'),
    uRes: gl.getUniformLocation(skillsBgProg, 'uRes'),
    uTime: gl.getUniformLocation(skillsBgProg, 'uTime'),
    uOpacity: gl.getUniformLocation(skillsBgProg, 'uOpacity'),
    uMouse: gl.getUniformLocation(skillsBgProg, 'uMouse'),
    uTheme: gl.getUniformLocation(skillsBgProg, 'uTheme'),
    uMode: gl.getUniformLocation(skillsBgProg, 'uMode'),
    uNoise: gl.getUniformLocation(skillsBgProg, 'uNoise'),
  };

  const SKILLS_STYLE_TO_MODE = {
    sphere: 0,
    'aurora-helix': 1,
    'cyber-grid': 2,
    'orbital-rings': 3,
    'liquid-wave': 4,
    'vortex-tunnel': 5,
  };
  let currentSkillsMode = SKILLS_STYLE_TO_MODE[initialSkillsStyle] ?? 0;
  const textTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, textTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  textures.push(textTex);

  const metaBakeProg = createProgram(FULLSCREEN_UV_VS, META_BAKE_FS);
  const metaBakeLoc = {
    aPos: gl.getAttribLocation(metaBakeProg, 'aPos'),
    uTex: gl.getUniformLocation(metaBakeProg, 'uTex'),
    uTexel: gl.getUniformLocation(metaBakeProg, 'uTexel'),
  };
  const portraitMetaFBO = createFBO(META_W, META_H);

  const inkProg = createProgram(FULLSCREEN_UV_VS, INK_FS);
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

  const ptProg = createProgram(PARTICLE_VS, PARTICLE_FS);
  const ptLoc = {
    aPos: gl.getAttribLocation(ptProg, 'aPos'),
    aSeed: gl.getAttribLocation(ptProg, 'aSeed'),
    uRes: gl.getUniformLocation(ptProg, 'uRes'),
    uDPR: gl.getUniformLocation(ptProg, 'uDPR'),
    uTime: gl.getUniformLocation(ptProg, 'uTime'),
    uAlphaScale: gl.getUniformLocation(ptProg, 'uAlphaScale'),
    uTheme: gl.getUniformLocation(ptProg, 'uTheme'),
  };

  const portraitProg = createProgram(PORTRAIT_VS, PORTRAIT_FS);
  const portraitLoc = {
    aUV: gl.getAttribLocation(portraitProg, 'aUV'),
    uRes: gl.getUniformLocation(portraitProg, 'uRes'),
    uRect: gl.getUniformLocation(portraitProg, 'uRect'),
    uAspect: gl.getUniformLocation(portraitProg, 'uAspect'),
    uInkTexel: gl.getUniformLocation(portraitProg, 'uInkTexel'),
    uLightDir: gl.getUniformLocation(portraitProg, 'uLightDir'),
    uTime: gl.getUniformLocation(portraitProg, 'uTime'),
    uReveal: gl.getUniformLocation(portraitProg, 'uReveal'),
    uBottomFade: gl.getUniformLocation(portraitProg, 'uBottomFade'),
    uTheme: gl.getUniformLocation(portraitProg, 'uTheme'),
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
    textures.push(tex);
    const image = new Image();
    image.onload = () => {
      if (disposed) return;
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

  const portrait = { ready: false, altReady: false, sapphireReady: false, w: 682, h: 1024, loadedAt: 0 };
  const portraitTex = loadPortraitTexture(portraitSrc, (image, tex) => {
    portrait.w = image.naturalWidth || 682;
    portrait.h = image.naturalHeight || 1024;
    bakePortraitMeta(tex, portrait.w, portrait.h);
    portrait.ready = true;
    portrait.loadedAt = performance.now();
  });
  const portraitAltTex = loadPortraitTexture(altPortraitSrc, () => {
    portrait.altReady = true;
  });
  const portraitSapphireTex = loadPortraitTexture(sapphirePortraitSrc, () => {
    portrait.sapphireReady = true;
  });

  // ---------- HiDPI typography & ambient dust ----------
  let W = 0;
  let H = 0;
  let DPR = 1;
  let ambX;
  let ambY;
  let ambVx;
  let ambVy;
  let ambSeed;
  let ambGpu;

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

    const cw = c.width;
    const ch = c.height;
    const isPortraitView = W / H < 0.85;
    const fontFamily = '"Jost", "Futura", "Century Gothic", "Montserrat", sans-serif';
    const font = (s) => `600 ${s}px ${fontFamily}`;

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isPortraitView) {
      const lines = name.split(' ');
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
      const baseW = measureTrackedWidth(ctx, name, track100) || 1;
      let size = (100 * cw * 0.92) / baseW;
      size = Math.min(size, ch * 0.38);

      ctx.save();
      const scaleY = 1.24;
      const centerY = ch * 0.395;
      ctx.translate(cw * 0.5, centerY);
      ctx.scale(1, scaleY);
      ctx.font = font(size);
      const track = size * 0.055;
      drawTrackedText(ctx, name, 0, 0, track);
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
    if (disposed) return;
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    gl.viewport(0, 0, canvas.width, canvas.height);
    buildTextTexture();
    buildAmbient();
  }

  const onResize = () => {
    inkCursor.hasPrev = false;
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      forceBgRedraw = true;
      requestFrame();
    }, 150);
  };
  window.addEventListener('resize', onResize);

  // ---------- interaction ----------
  const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999, active: false };
  const lightDir = { tx: 0, ty: 0, x: 0, y: 0 };
  const inkCursor = { u: -10, v: -10, pu: -10, pv: -10, hasPrev: false, splash: 0, liveFrames: 0 };

  function updateLightTarget(cx, cy) {
    lightDir.tx = (cx / Math.max(1, W) - 0.5) * 2.0;
    lightDir.ty = (cy / Math.max(1, H) - 0.5) * 2.0;
  }

  const onPointerMove = (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
    updateLightTarget(e.clientX, e.clientY);
  };

  const onPointerDown = (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
    updateLightTarget(e.clientX, e.clientY);
  };

  const onPointerLeave = () => {
    mouse.active = false;
    mouse.x = mouse.y = -9999;
    lightDir.tx = 0;
    lightDir.ty = 0;
    inkCursor.hasPrev = false;
  };

  const onPointerUp = (e) => {
    if (e.pointerType !== 'mouse') onPointerLeave();
  };

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('pointerup', onPointerUp);
  window.addEventListener('blur', onPointerLeave);

  // ---------- calm, instant, zero-fade, 60fps page stage (gentle portrait glide only between Home <-> About) ----------
  let currentPageName = initialPage;
  let currentThemeVal = initialTheme === 'sapphire' ? 1.0 : 0.0;
  let forceBgRedraw = true;
  let layout = initialPage === 'about' ? 1 : 0;
  let layoutFrom = layout;
  let layoutTo = layout;
  let layoutStart = 0;
  let layoutAnim = false;
  const LAYOUT_GLIDE_MS = 320;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  // ---------- responsive helpers ----------
  function getPortraitState(m) {
    const aspect = portrait.w / portrait.h;
    const homeH = Math.min(H * 0.90, W * 1.30);
    const homeW = homeH * aspect;
    const homeCx = W * 0.5;
    const homeCy = H * 1.08 - homeH * 0.5;

    const isSplitDesktop = W >= 920 && H >= 520;
    const isShortLandscape = W >= 620 && H < 520;
    let aboutH, aboutW, aboutCx, aboutCy, aboutBottomFade, haloScale, haloAlpha;

    if (isSplitDesktop || isShortLandscape) {
      // Align portrait & astrolabe cleanly inside the left half of the max-width 1240px container
      const padX = Math.max(24, Math.min(88, W * 0.06));
      const containerW = Math.min(W - padX * 2, 1240);
      const containerLeft = (W - containerW) * 0.5;
      aboutCx = containerLeft + containerW * 0.215;
      aboutH = Math.min(H * 0.88, (containerW * 0.48) / aspect);
      aboutW = aboutH * aspect;
      aboutCy = H * 1.07 - aboutH * 0.5;
      aboutBottomFade = 0;

      // Lock the astrolabe concentrically to the visual head center (uv.y = 0.335) at every monitor size
      const headCenterFromTop = (aboutCy - aboutH * 0.5) + aboutH * 0.335;
      const rightColumnLeft = containerLeft + containerW * 0.455;
      const desiredRingPx = aboutH * 0.36;
      const maxRingPx = Math.max(
        70,
        Math.min(desiredRingPx, aboutCx - 16, rightColumnLeft - aboutCx - 18, headCenterFromTop - 84)
      );
      haloScale = Math.max(0.42, Math.min(1.0, maxRingPx / Math.max(1, H * 0.335)));
      haloAlpha = 1.0;
    } else {
      // Tablet & Mobile Portrait: showcase portrait + compact astrolabe cleanly below navbar above open editorial copy
      const compactHeight = H < 700;
      aboutCx = W * 0.5;
      aboutH = Math.min(H * (compactHeight ? 0.48 : 0.51), W * 1.02);
      aboutW = aboutH * aspect;
      const topY = compactHeight ? 42 : 58;
      aboutCy = topY + aboutH * 0.5;
      aboutBottomFade = 1.0;

      const headCenterFromTop = topY + aboutH * 0.335;
      const navClearance = H < 640 ? 60 : 72;
      const maxRingPx = Math.max(60, Math.min(W * 0.35, aboutH * 0.33, headCenterFromTop - navClearance));
      haloScale = Math.max(0.28, Math.min(0.60, maxRingPx / Math.max(1, H * 0.335)));
      haloAlpha = 0.88;
    }

    const e = m * m * (3 - 2 * m);
    const w = homeW + (aboutW - homeW) * e;
    const h = homeH + (aboutH - homeH) * e;
    const cx = homeCx + (aboutCx - homeCx) * e;
    const cy = homeCy + (aboutCy - homeCy) * e;
    const liveHeadX = cx + w * 0.008;
    const liveHeadY = (cy - h * 0.5) + h * 0.335;
    return {
      cx,
      cy,
      w,
      h,
      opacity: 1,
      bottomFade: aboutBottomFade * e,
      haloX: liveHeadX / Math.max(1, W),
      haloY: 1.0 - liveHeadY / Math.max(1, H),
      haloScale,
      haloAlpha,
    };
  }

  function stepAmbient(time, dt) {
    for (let i = 0; i < AMBIENT_PARTICLES; i++) {
      let x = ambX[i];
      let y = ambY[i];
      let ux = ambVx[i];
      let uy = ambVy[i];
      const s = ambSeed[i];
      ux = (ux + Math.sin(time * 0.3 + s * 20) * 0.005) * 0.985;
      uy = (uy + Math.cos(time * 0.25 + s * 30) * 0.005 - 0.003) * 0.985;
      x += ux * dt;
      y += uy * dt;
      if (x < -10) x = W + 10;
      else if (x > W + 10) x = -10;
      if (y < -10) y = H + 10;
      else if (y > H + 10) y = -10;
      ambX[i] = x;
      ambY[i] = y;
      ambVx[i] = ux;
      ambVy[i] = uy;
      const o = i * 3;
      ambGpu[o] = x;
      ambGpu[o + 1] = y;
    }
  }

  function updateInkFBO(time, dt, viewAspect, allowPaint) {
    let active = 0;
    let speed = 0;
    if (allowPaint && mouse.active && W > 0 && H > 0) {
      const u = mouse.x / W;
      const v = mouse.y / H;
      if (u >= -0.15 && u <= 1.15 && v >= -0.15 && v <= 1.15) {
        active = 1;
        inkCursor.liveFrames = 320;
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
    if (!active) inkCursor.liveFrames -= dt;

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
    if (currentThemeVal > 0.5) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    } else {
      gl.blendFunc(gl.ONE, gl.ONE);
    }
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
    gl.uniform1f(ptLoc.uTheme, currentThemeVal);
    gl.drawArrays(gl.POINTS, offset, num);
    gl.disableVertexAttribArray(ptLoc.aPos);
    gl.disableVertexAttribArray(ptLoc.aSeed);
  }

  // ---------- render loop ----------
  const start = performance.now();
  let last = start;
  let frameIndex = 0;

  function frame(now) {
    if (disposed) return;
    const time = (now - start) / 1000;
    const dt = Math.min(2, (now - last) / 16.667);
    last = now;
    frameIndex++;

    stepAmbient(time, dt);

    if (mouse.active) {
      if (mouse.sx < -999) {
        mouse.sx = mouse.x;
        mouse.sy = mouse.y;
      }
      mouse.sx += (mouse.x - mouse.sx) * 0.08;
      mouse.sy += (mouse.y - mouse.sy) * 0.08;
    }
    lightDir.x += (lightDir.tx - lightDir.x) * 0.07 * dt;
    lightDir.y += (lightDir.ty - lightDir.y) * 0.07 * dt;

    // Gentle layout glide only when switching directly between Home <-> About
    if (layoutAnim) {
      const rawT = Math.min(1, (now - layoutStart) / LAYOUT_GLIDE_MS);
      layout = layoutFrom + (layoutTo - layoutFrom) * easeOutCubic(rawT);
      if (rawT >= 1) layoutAnim = false;
    }

    const viewAspect = W / Math.max(1, H);
    const isHome = currentPageName === 'home';
    const isAbout = currentPageName === 'about';
    const isProjects = currentPageName === 'projects';
    const isSkills = currentPageName === 'skills';
    const showPortrait = isHome || isAbout;
    const rect = showPortrait ? getPortraitState(layout) : null;
    const currentInkTex = updateInkFBO(time, dt, viewAspect, showPortrait);

    // 1a. Calm silky nebula updated into 512x256 FBO (every 2nd frame for locked 60fps, or immediately on theme switch!)
    if (forceBgRedraw || (frameIndex & 1) === 1) {
      forceBgRedraw = false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, bgFBO.fbo);
      gl.viewport(0, 0, BG_W, BG_H);
      gl.disable(gl.BLEND);
      gl.useProgram(bgNebulaProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.uniform1i(bgNebulaLoc.uNoise, 0);
      gl.uniform1f(bgNebulaLoc.uAspect, viewAspect);
      gl.uniform1f(bgNebulaLoc.uTime, time);
      gl.uniform1f(bgNebulaLoc.uTheme, currentThemeVal);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(bgNebulaLoc.aPos);
      gl.vertexAttribPointer(bgNebulaLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disableVertexAttribArray(bgNebulaLoc.aPos);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    // 1b. Full-screen composite of nebula + cursor glow + vignette
    gl.disable(gl.BLEND);
    gl.useProgram(bgBlitProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, bgFBO.tex);
    gl.uniform1i(bgBlitLoc.uBg, 0);
    gl.uniform2f(bgBlitLoc.uRes, canvas.width, canvas.height);
    const gx = mouse.sx < -999 ? canvas.width / 2 : mouse.sx * DPR;
    const gy = mouse.sy < -999 ? canvas.height / 2 : canvas.height - mouse.sy * DPR;
    gl.uniform2f(bgBlitLoc.uMouse, gx, gy);
    gl.uniform1f(bgBlitLoc.uTheme, currentThemeVal);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(bgBlitLoc.aPos);
    gl.vertexAttribPointer(bgBlitLoc.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(bgBlitLoc.aPos);

    // Upload ambient stardust slice
    gl.bindBuffer(gl.ARRAY_BUFFER, ptBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, ambGpu);

    // 2. Background ambient dust
    drawAmbientRange(0, BG_AMBIENT, time, 0.75);

    // 3. Solid monumental "YAN PHAYU" typography (Home only — clean instant cut, zero fade!)
    if (isHome) {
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
      gl.uniform1f(textLoc.uOpacity, 1.0);
      gl.uniform1f(textLoc.uTheme, currentThemeVal);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(textLoc.aPos);
      gl.vertexAttribPointer(textLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disableVertexAttribArray(textLoc.aPos);
    }

    // 3b. Precision WebGL orbital astrolabe halo (About only — clean, crisp, zero fade!)
    if (isAbout && rect) {
      gl.enable(gl.BLEND);
      if (currentThemeVal > 0.5) {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        gl.blendFunc(gl.ONE, gl.ONE);
      }
      gl.useProgram(aboutHaloProg);
      gl.uniform2f(aboutHaloLoc.uRes, canvas.width, canvas.height);
      gl.uniform2f(aboutHaloLoc.uCenter, rect.haloX, rect.haloY);
      gl.uniform1f(aboutHaloLoc.uScale, rect.haloScale);
      gl.uniform1f(aboutHaloLoc.uTime, time);
      gl.uniform1f(aboutHaloLoc.uOpacity, rect.haloAlpha);
      gl.uniform1f(aboutHaloLoc.uBottomFade, rect.bottomFade);
      gl.uniform2f(aboutHaloLoc.uMouse, gx, gy);
      gl.uniform1f(aboutHaloLoc.uTheme, currentThemeVal);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(aboutHaloLoc.aPos);
      gl.vertexAttribPointer(aboutHaloLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disableVertexAttribArray(aboutHaloLoc.aPos);
    }

    // 3c. Selectable WebGL GLSL Shaders for /projects (modes 0..6)
    if (isProjects) {
      gl.enable(gl.BLEND);
      if (currentThemeVal > 0.5 || currentProjectsMode >= 5.5) {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        gl.blendFunc(gl.ONE, gl.ONE);
      }
      gl.useProgram(spiralBgProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.uniform1i(spiralBgLoc.uNoise, 0);
      gl.uniform2f(spiralBgLoc.uRes, canvas.width, canvas.height);
      gl.uniform1f(spiralBgLoc.uTime, time);
      gl.uniform1f(spiralBgLoc.uOpacity, 1.0);
      gl.uniform2f(spiralBgLoc.uMouse, gx, gy);
      gl.uniform1f(spiralBgLoc.uTheme, currentThemeVal);
      gl.uniform1f(spiralBgLoc.uMode, currentProjectsMode);
      gl.uniform2f(spiralBgLoc.uCam, projectsCamOrbit, projectsCamZoom);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(spiralBgLoc.aPos);
      gl.vertexAttribPointer(spiralBgLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disableVertexAttribArray(spiralBgLoc.aPos);
    }

    // 3d. Selectable WebGL GLSL Shaders for /skills (modes 1..5; mode 0 keeps clean Sphere nebula)
    if (isSkills && currentSkillsMode > 0.5) {
      gl.enable(gl.BLEND);
      if (currentThemeVal > 0.5) {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        gl.blendFunc(gl.ONE, gl.ONE);
      }
      gl.useProgram(skillsBgProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.uniform1i(skillsBgLoc.uNoise, 0);
      gl.uniform2f(skillsBgLoc.uRes, canvas.width, canvas.height);
      gl.uniform1f(skillsBgLoc.uTime, time);
      gl.uniform1f(skillsBgLoc.uOpacity, 1.0);
      gl.uniform2f(skillsBgLoc.uMouse, gx, gy);
      gl.uniform1f(skillsBgLoc.uTheme, currentThemeVal);
      gl.uniform1f(skillsBgLoc.uMode, currentSkillsMode);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(skillsBgLoc.aPos);
      gl.vertexAttribPointer(skillsBgLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disableVertexAttribArray(skillsBgLoc.aPos);
    }

    // 4. Portrait with Liquid Glass Ink Hover (Home & About only)
    if (portrait.ready && showPortrait && rect) {
      const reveal = rect.opacity;
      const isSapphire = currentThemeVal > 0.5;
      const activeAltTex = isSapphire ? portraitSapphireTex : portraitAltTex;
      const activeAltReady = isSapphire ? portrait.sapphireReady : portrait.altReady;

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(portraitProg);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, portraitTex);
      gl.uniform1i(portraitLoc.uTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, activeAltTex);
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

      gl.uniform1f(portraitLoc.uAltReady, activeAltReady ? 1.0 : 0.0);
      gl.uniform2f(portraitLoc.uRes, W, H);
      gl.uniform4f(portraitLoc.uRect, rect.cx, rect.cy, rect.w * 0.5, rect.h * 0.5);
      gl.uniform1f(portraitLoc.uAspect, viewAspect);
      gl.uniform2f(portraitLoc.uInkTexel, 1 / INK_W, 1 / INK_H);
      gl.uniform2f(portraitLoc.uLightDir, lightDir.x, lightDir.y);
      gl.uniform1f(portraitLoc.uTime, time);
      gl.uniform1f(portraitLoc.uReveal, reveal);
      gl.uniform1f(portraitLoc.uBottomFade, rect.bottomFade);
      gl.uniform1f(portraitLoc.uTheme, currentThemeVal);

      gl.bindBuffer(gl.ARRAY_BUFFER, portraitQuadBuf);
      gl.enableVertexAttribArray(portraitLoc.aUV);
      gl.vertexAttribPointer(portraitLoc.aUV, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disableVertexAttribArray(portraitLoc.aUV);
    }

    // 5. Subtle foreground dust motes
    drawAmbientRange(BG_AMBIENT, FG_AMBIENT, time, 0.45);

    // Pause WebGL RAF loop completely on /admin after painting the static nebula frame -> 0% GPU/CPU contention for 60fps scrolling & editing!
    if (currentPageName === 'admin') {
      rafId = 0;
      return;
    }

    rafId = requestAnimationFrame(frame);
  }

  function requestFrame() {
    if (disposed || rafId) return;
    last = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  // Start rendering on frame 1 immediately (no black flash while Google Fonts load), then refresh typography when Jost is ready
  resize();
  requestFrame();

  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('600 120px "Jost"').catch(() => {}),
      document.fonts.ready,
    ]).then(() => {
      if (!disposed) buildTextTexture();
    });
  }

  return {
    setPage(nextPage) {
      if (nextPage === currentPageName) return;
      const prevPage = currentPageName;
      currentPageName = nextPage;
      inkCursor.hasPrev = false;
      inkCursor.splash = 0;

      if ((prevPage === 'home' && nextPage === 'about') || (prevPage === 'about' && nextPage === 'home')) {
        // Calm, subtle portrait glide between Home <-> About
        layoutFrom = layout;
        layoutTo = nextPage === 'about' ? 1 : 0;
        layoutStart = performance.now();
        layoutAnim = true;
      } else if (nextPage === 'home' || nextPage === 'about') {
        // Snap portrait cleanly into position without dizzying slide or slow ghosting fade
        layout = nextPage === 'about' ? 1 : 0;
        layoutFrom = layout;
        layoutTo = layout;
        layoutAnim = false;
      }

      forceBgRedraw = true;
      requestFrame();
    },
    setTheme(nextTheme) {
      const nextVal = nextTheme === 'sapphire' ? 1.0 : 0.0;
      if (nextVal === currentThemeVal) return;
      currentThemeVal = nextVal;
      forceBgRedraw = true;
      requestFrame();
    },
    setSkillsStyle(nextStyle) {
      const nextMode = SKILLS_STYLE_TO_MODE[nextStyle] ?? 0;
      if (nextMode === currentSkillsMode) return;
      currentSkillsMode = nextMode;
      requestFrame();
    },
    setProjectsStyle(nextStyle) {
      const nextMode = PROJECTS_STYLE_TO_MODE[nextStyle] ?? 0;
      if (nextMode === currentProjectsMode) return;
      currentProjectsMode = nextMode;
      requestFrame();
    },
    setProjectsCamera(orbit, zoom) {
      projectsCamOrbit = orbit;
      projectsCamZoom = zoom;
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('blur', onPointerLeave);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerup', onPointerUp);
      framebuffers.forEach((f) => gl.deleteFramebuffer(f));
      textures.forEach((t) => gl.deleteTexture(t));
      buffers.forEach((b) => gl.deleteBuffer(b));
      programs.forEach((p) => gl.deleteProgram(p));
    },
  };
}
