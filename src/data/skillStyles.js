// 6 WebGL Shader + 3D Spatial Showcase Styles for /skills (selectable in /admin)
const STORAGE_KEY = 'yan-phayu-skills-style';

export const SKILLS_STYLES = [
  {
    id: 'sphere',
    modeIndex: 0,
    name: 'Sphere Gallery',
    badge: 'Classic',
    shaderTag: 'Nebula + 3D Quaternion',
    description: 'Signature 360° Fibonacci sphere orbiting smoothly over the silky nebula stage.',
    hint: 'Drag to orbit · Click any skill for detail',
  },
  {
    id: 'aurora-helix',
    modeIndex: 1,
    name: 'Aurora DNA Helix',
    badge: 'WebGL Shader',
    shaderTag: 'GLSL Silk Aurora Ribbons',
    description: 'Flowing northern-lights shader curtains paired with a twin-strand 3D DNA skill helix.',
    hint: 'Scroll or drag helix · Click any skill for detail',
  },
  {
    id: 'cyber-grid',
    modeIndex: 2,
    name: 'Horizon Synth Grid',
    badge: 'WebGL Shader',
    shaderTag: 'GLSL Ray-Projected Plane',
    description: 'Infinite ray-projected perspective horizon grid with scan pulses and a 3D ring carousel.',
    hint: 'Scroll or drag ring · Click any skill for detail',
  },
  {
    id: 'orbital-rings',
    modeIndex: 3,
    name: 'Celestial Orrery',
    badge: 'WebGL Shader',
    shaderTag: 'GLSL Astrolabe & Gravity',
    description: 'Calibrated planetary astrolabe shader with skill cards revolving on twin tilted orbits.',
    hint: 'Drag or scroll orbits · Click any skill for detail',
  },
  {
    id: 'liquid-wave',
    modeIndex: 4,
    name: 'Liquid Caustic Matrix',
    badge: 'WebGL Shader',
    shaderTag: 'GLSL Water Caustics',
    description: 'Refractive liquid caustic interference shader beneath a floating 3D undulating wave matrix.',
    hint: 'Move cursor to ripple · Drag to tilt · Click any skill',
  },
  {
    id: 'vortex-tunnel',
    modeIndex: 5,
    name: 'Warp Vortex Tunnel',
    badge: 'WebGL Shader',
    shaderTag: 'GLSL Polar Hyperspace',
    description: 'Hypnotic polar warp-ring shader pulling skill cards through an endless 3D spiral tunnel.',
    hint: 'Scroll or drag to warp · Click any skill for detail',
  },
];

export const SKILLS_STYLE_MAP = Object.fromEntries(SKILLS_STYLES.map((s) => [s.id, s]));

export function isValidSkillsStyle(id) {
  return Boolean(id && SKILLS_STYLE_MAP[id]);
}

export function getSkillsStyleMeta(id) {
  return SKILLS_STYLE_MAP[id] || SKILLS_STYLES[0];
}

export function getCachedSkillsStyle() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isValidSkillsStyle(saved) ? saved : 'aurora-helix';
  } catch {
    return 'aurora-helix';
  }
}

export function setCachedSkillsStyle(id) {
  if (!isValidSkillsStyle(id)) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // ignore storage errors
  }
}
