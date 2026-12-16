// Fallback & seed-matching Projects Collection — live edits come from the Laravel API (/api/projects).
export {
  PROJECT_ART_CATEGORIES,
  PROJECT_ART_MAP,
  PROJECT_ART_OPTIONS,
} from './projectArtworks.js';

export const PROJECTS_COLLECTION = [
  {
    id: 'liquid-glass-portfolio',
    slug: 'liquid-glass-portfolio',
    num: '01',
    title: 'Liquid Glass Portfolio',
    year: '2026',
    tags: ['WebGL', 'GLSL', 'React'],
    summary:
      'Real-time ping-pong FBO liquid-glass refraction, procedural Gold × Silver nebula, and a locked 60fps shader stage.',
    highlights: [
      'Custom GLSL liquid-glass hover with curved refraction & Fresnel rim',
      'Pre-baked periodic FBM noise & low-res nebula FBO for 60fps',
      'True multi-page zero-scroll architecture with persistent WebGL canvas',
    ],
    art: 'rings',
    githubUrl: 'https://github.com/yanphayu',
    liveUrl: '',
    sortOrder: 1,
  },
  {
    id: 'glsl-shader-lab',
    slug: 'glsl-shader-lab',
    num: '02',
    title: 'GLSL Shader Lab',
    year: '2026',
    tags: ['GLSL', 'WebGL', 'Math'],
    summary:
      'Interactive playground exploring fluid curl-noise, domain-warped FBM clouds, signed-distance geometry, and optical dispersion.',
    highlights: [
      'Real-time fragment shader experiments with live uniform tuning',
      'Signed-distance precision orbital rings and analytical anti-aliasing',
      'Zero external 3D engine overhead — pure WebGL 1/2 fundamentals',
    ],
    art: 'waves',
    githubUrl: 'https://github.com/yanphayu',
    liveUrl: '',
    sortOrder: 2,
  },
  {
    id: 'dev-utility-kit',
    slug: 'dev-utility-kit',
    num: '03',
    title: 'Dev Utility Kit',
    year: '2026',
    tags: ['JavaScript', 'Tools'],
    summary:
      'Fast, lightweight browser utilities crafted for everyday coding, formatting, and zero-friction unit conversions.',
    highlights: [
      'Instant client-side processing with zero page reloads',
      'Keyboard-first shortcuts designed for daily developer workflows',
      'Clean minimalist interface focused on speed and clarity',
    ],
    art: 'grid',
    githubUrl: 'https://github.com/yanphayu',
    liveUrl: '',
    sortOrder: 3,
  },
  {
    id: 'study-flow',
    slug: 'study-flow',
    num: '04',
    title: 'Study Flow Dial',
    year: '2026',
    tags: ['React', 'Productivity'],
    summary:
      'Distraction-free focus timer and session tracker designed around CS coursework, algorithms practice, and deep coding sprints.',
    highlights: [
      'Tactile circular dial display with calm visual pacing',
      'Lightweight session history stored locally in the browser',
      'Built to stay out of the way during long study blocks',
    ],
    art: 'dial',
    githubUrl: 'https://github.com/yanphayu',
    liveUrl: '',
    sortOrder: 4,
  },
  {
    id: 'fintrack-sandbox',
    slug: 'fintrack-sandbox',
    num: '05',
    title: 'FinTrack Sandbox',
    year: '2026',
    tags: ['React', 'Fintech UI'],
    summary:
      'Clean financial calculator and personal ledger interface inspired by modern digital banking systems and data clarity.',
    highlights: [
      'Real-time interest, savings, and cash-flow projections',
      'Clear numeric hierarchy inspired by modern banking dashboards',
      'Responsive non-cluttered layout built with modular React state',
    ],
    art: 'bars',
    githubUrl: 'https://github.com/yanphayu',
    liveUrl: '',
    sortOrder: 5,
  },
  {
    id: 'micro-tools-vault',
    slug: 'micro-tools-vault',
    num: '06',
    title: 'Micro-Tools Vault',
    year: '2026',
    tags: ['Web', 'Creative Coding'],
    summary:
      'An evolving collection of small, fun, and genuinely useful browser tools built from scratch to solve everyday problems.',
    highlights: [
      'Focused single-purpose micro-apps that load instantly',
      'Combines playful interactive details with practical utility',
      'Continuously growing alongside ongoing CS studies at RUPP',
    ],
    art: 'spiral',
    githubUrl: 'https://github.com/yanphayu',
    liveUrl: '',
    sortOrder: 6,
  },
];
