// 6 WebGL Shader + 3D Spatial Showcase Styles for /projects (selectable in /admin)
const STORAGE_KEY = 'yan-phayu-projects-style';

export const PROJECTS_STYLES = [
  {
    id: 'spiral',
    modeIndex: 0,
    name: 'Spiral Gallery',
    badge: 'Classic',
    shaderTag: 'GLSL Golden Spiral Vortex',
    description: 'Signature logarithmic spiral shader paired with helical 3D floating project plates.',
    hint: 'Scroll or drag · Click front plate for detail',
  },
  {
    id: 'prism-deck',
    modeIndex: 1,
    name: 'Prism Horizon Deck',
    badge: 'WebGL Shader',
    shaderTag: 'GLSL Optical Prism Rays',
    description: 'Refractive crystal prism light beams behind a symmetrical 3D gallery coverflow deck.',
    hint: 'Scroll or drag deck · Click center plate for detail',
  },
  {
    id: 'architect-planes',
    modeIndex: 2,
    name: 'Architectural Planes',
    badge: 'WebGL Shader',
    shaderTag: 'GLSL Isometric Blueprint',
    description: 'Precision isometric drafting grid with laser scans and a diagonal 3D plate cascade.',
    hint: 'Scroll or drag cascade · Click front plate for detail',
  },
  {
    id: 'celestial-arc',
    modeIndex: 3,
    name: 'Celestial Ring Stage',
    badge: 'WebGL Shader',
    shaderTag: 'GLSL Solar Corona',
    description: 'Luminous eclipse corona and meridian arcs framing a sweeping 3D amphitheater arc.',
    hint: 'Scroll or drag arc · Click front plate for detail',
  },
  {
    id: 'liquid-ribbon',
    modeIndex: 4,
    name: 'Liquid Silk Wave',
    badge: 'WebGL Shader',
    shaderTag: 'GLSL Topographic Silk',
    description: 'Flowing domain-warped contour waves guiding project plates along a 3D sinusoidal ribbon.',
    hint: 'Scroll or drag wave · Click front plate for detail',
  },
  {
    id: 'tesla-arc',
    modeIndex: 5,
    name: 'Tesla Arc Field',
    badge: 'WebGL Shader',
    shaderTag: 'GLSL High-Voltage Lightning',
    description: 'Crackling magnetic lightning arcs pulled by your cursor across a 3D levitating showcase.',
    hint: 'Move cursor to bend lightning · Scroll or drag · Click front plate',
  },
  {
    id: 'museum-rotunda',
    modeIndex: 6,
    name: 'Museum Rotunda',
    badge: 'WebGL 3D Room',
    shaderTag: 'GLSL Ray-Cast Curved Gallery',
    description: 'Walk through a curved 3D museum corridor, click any work to step closer, then morph into detail.',
    hint: 'Scroll or drag to walk round · Click a plate to look closer',
  },
];

export const PROJECTS_STYLE_MAP = Object.fromEntries(PROJECTS_STYLES.map((s) => [s.id, s]));

export function isValidProjectsStyle(id) {
  return Boolean(id && PROJECTS_STYLE_MAP[id]);
}

export function getProjectsStyleMeta(id) {
  return PROJECTS_STYLE_MAP[id] || PROJECTS_STYLES[0];
}

export function getCachedProjectsStyle() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isValidProjectsStyle(saved) ? saved : 'museum-rotunda';
  } catch {
    return 'museum-rotunda';
  }
}

export function setCachedProjectsStyle(id) {
  if (!isValidProjectsStyle(id)) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // ignore storage errors
  }
}
