// 100 Curated Architectural Project Card Artworks (10 design families x 10 unique compositions)
export const PROJECT_ART_CATEGORIES = [
  'All',
  'Orbital',
  'Waves',
  'Geometry',
  'Dials',
  'Data',
  'Spirals',
  'Networks',
  'Optics',
  'Interface',
  'Editorial',
];

export const PROJECT_ART_OPTIONS = [
  // 1. Orbital & Celestial (01-10)
  { id: 'rings', label: 'Orbital Rings', category: 'Orbital', family: 'orbital', v: 0 },
  { id: 'eclipse', label: 'Solar Eclipse', category: 'Orbital', family: 'orbital', v: 1 },
  { id: 'astrolabe', label: 'Astrolabe', category: 'Orbital', family: 'orbital', v: 2 },
  { id: 'comet', label: 'Comet Arc', category: 'Orbital', family: 'orbital', v: 3 },
  { id: 'constellation', label: 'Constellation', category: 'Orbital', family: 'orbital', v: 4 },
  { id: 'pulsar', label: 'Pulsar Core', category: 'Orbital', family: 'orbital', v: 5 },
  { id: 'binary-orbit', label: 'Binary Orbit', category: 'Orbital', family: 'orbital', v: 6 },
  { id: 'solar-arc', label: 'Solar Arcs', category: 'Orbital', family: 'orbital', v: 7 },
  { id: 'crescent-halo', label: 'Crescent Halo', category: 'Orbital', family: 'orbital', v: 8 },
  { id: 'zenith-compass', label: 'Zenith Compass', category: 'Orbital', family: 'orbital', v: 9 },

  // 2. Waves & Fluid Fields (11-20)
  { id: 'waves', label: 'Shader Waves', category: 'Waves', family: 'waves', v: 0 },
  { id: 'sine-ribbon', label: 'Sine Ribbon', category: 'Waves', family: 'waves', v: 1 },
  { id: 'interference', label: 'Interference', category: 'Waves', family: 'waves', v: 2 },
  { id: 'topo-contours', label: 'Topo Contours', category: 'Waves', family: 'waves', v: 3 },
  { id: 'ripple-pond', label: 'Ripple Rings', category: 'Waves', family: 'waves', v: 4 },
  { id: 'sound-spectrum', label: 'Sound Spectrum', category: 'Waves', family: 'waves', v: 5 },
  { id: 'aurora-curtain', label: 'Aurora Curtain', category: 'Waves', family: 'waves', v: 6 },
  { id: 'tide-strata', label: 'Tide Strata', category: 'Waves', family: 'waves', v: 7 },
  { id: 'drift-stream', label: 'Drift Stream', category: 'Waves', family: 'waves', v: 8 },
  { id: 'harmonic-crest', label: 'Harmonic Crest', category: 'Waves', family: 'waves', v: 9 },

  // 3. Architectural Geometry & Grids (21-30)
  { id: 'grid', label: 'Geometric Grid', category: 'Geometry', family: 'geometry', v: 0 },
  { id: 'isometric-cube', label: 'Isometric Cube', category: 'Geometry', family: 'geometry', v: 1 },
  { id: 'hex-lattice', label: 'Hex Lattice', category: 'Geometry', family: 'geometry', v: 2 },
  { id: 'diamond-mesh', label: 'Diamond Mesh', category: 'Geometry', family: 'geometry', v: 3 },
  { id: 'perspective-floor', label: 'Horizon Grid', category: 'Geometry', family: 'geometry', v: 4 },
  { id: 'voronoi-frame', label: 'Facet Frame', category: 'Geometry', family: 'geometry', v: 5 },
  { id: 'architect-blueprint', label: 'Blueprint', category: 'Geometry', family: 'geometry', v: 6 },
  { id: 'golden-rect', label: 'Golden Ratio', category: 'Geometry', family: 'geometry', v: 7 },
  { id: 'tessellation', label: 'Tessellation', category: 'Geometry', family: 'geometry', v: 8 },
  { id: 'monolith-gates', label: 'Monolith Gates', category: 'Geometry', family: 'geometry', v: 9 },

  // 4. Dials & Precision Instruments (31-40)
  { id: 'dial', label: 'Focus Dial', category: 'Dials', family: 'dials', v: 0 },
  { id: 'chronograph', label: 'Chronograph', category: 'Dials', family: 'dials', v: 1 },
  { id: 'radar-sweep', label: 'Radar Sweep', category: 'Dials', family: 'dials', v: 2 },
  { id: 'gyroscope', label: 'Gyroscope', category: 'Dials', family: 'dials', v: 3 },
  { id: 'sun-dial', label: 'Sun Dial', category: 'Dials', family: 'dials', v: 4 },
  { id: 'azimuth-gauge', label: 'Azimuth Gauge', category: 'Dials', family: 'dials', v: 5 },
  { id: 'pendulum-arc', label: 'Pendulum Arc', category: 'Dials', family: 'dials', v: 6 },
  { id: 'metronome', label: 'Metronome', category: 'Dials', family: 'dials', v: 7 },
  { id: 'sextant', label: 'Sextant Arc', category: 'Dials', family: 'dials', v: 8 },
  { id: 'calibrated-ring', label: 'Calibrated Ring', category: 'Dials', family: 'dials', v: 9 },

  // 5. Data, Finance & Analytics (41-50)
  { id: 'bars', label: 'Fintech Bars', category: 'Data', family: 'data', v: 0 },
  { id: 'candlestick', label: 'Candlesticks', category: 'Data', family: 'data', v: 1 },
  { id: 'area-curve', label: 'Area Growth', category: 'Data', family: 'data', v: 2 },
  { id: 'radial-chart', label: 'Radial Chart', category: 'Data', family: 'data', v: 3 },
  { id: 'scatter-matrix', label: 'Scatter Matrix', category: 'Data', family: 'data', v: 4 },
  { id: 'waterfall-bars', label: 'Waterfall Flow', category: 'Data', family: 'data', v: 5 },
  { id: 'pulse-monitor', label: 'Pulse Monitor', category: 'Data', family: 'data', v: 6 },
  { id: 'ledger-columns', label: 'Ledger Columns', category: 'Data', family: 'data', v: 7 },
  { id: 'treemap-blocks', label: 'Treemap Blocks', category: 'Data', family: 'data', v: 8 },
  { id: 'trend-channel', label: 'Trend Channel', category: 'Data', family: 'data', v: 9 },

  // 6. Spirals, Fractals & Math (51-60)
  { id: 'spiral', label: 'Golden Spiral', category: 'Spirals', family: 'spirals', v: 0 },
  { id: 'fibonacci-arcs', label: 'Fibonacci Arcs', category: 'Spirals', family: 'spirals', v: 1 },
  { id: 'lissajous', label: 'Lissajous Knot', category: 'Spirals', family: 'spirals', v: 2 },
  { id: 'rose-curve', label: 'Rose Curve', category: 'Spirals', family: 'spirals', v: 3 },
  { id: 'spirograph', label: 'Spirograph', category: 'Spirals', family: 'spirals', v: 4 },
  { id: 'vortex-tunnel', label: 'Vortex Tunnel', category: 'Spirals', family: 'spirals', v: 5 },
  { id: 'mobius-loop', label: 'Mobius Loop', category: 'Spirals', family: 'spirals', v: 6 },
  { id: 'torus-knot', label: 'Torus Wire', category: 'Spirals', family: 'spirals', v: 7 },
  { id: 'fractal-branch', label: 'Fractal Tree', category: 'Spirals', family: 'spirals', v: 8 },
  { id: 'hyperbolic-web', label: 'Hyperbolic Web', category: 'Spirals', family: 'spirals', v: 9 },

  // 7. Networks, Circuits & Systems (61-70)
  { id: 'circuit-trace', label: 'Circuit Trace', category: 'Networks', family: 'networks', v: 0 },
  { id: 'neural-mesh', label: 'Neural Mesh', category: 'Networks', family: 'networks', v: 1 },
  { id: 'node-cluster', label: 'Node Cluster', category: 'Networks', family: 'networks', v: 2 },
  { id: 'data-bus', label: 'Data Bus', category: 'Networks', family: 'networks', v: 3 },
  { id: 'server-rack', label: 'Server Stack', category: 'Networks', family: 'networks', v: 4 },
  { id: 'packet-stream', label: 'Packet Stream', category: 'Networks', family: 'networks', v: 5 },
  { id: 'logic-gate', label: 'Logic Gates', category: 'Networks', family: 'networks', v: 6 },
  { id: 'microchip-die', label: 'Silicon Die', category: 'Networks', family: 'networks', v: 7 },
  { id: 'fiber-bundle', label: 'Fiber Bundle', category: 'Networks', family: 'networks', v: 8 },
  { id: 'star-topology', label: 'Star Topology', category: 'Networks', family: 'networks', v: 9 },

  // 8. Optics, Prisms & Light (71-80)
  { id: 'prism-beam', label: 'Prism Beam', category: 'Optics', family: 'optics', v: 0 },
  { id: 'lens-flare', label: 'Optical Lens', category: 'Optics', family: 'optics', v: 1 },
  { id: 'caustic-ray', label: 'Caustic Rays', category: 'Optics', family: 'optics', v: 2 },
  { id: 'mirror-facets', label: 'Mirror Facets', category: 'Optics', family: 'optics', v: 3 },
  { id: 'aperture-blades', label: 'Aperture', category: 'Optics', family: 'optics', v: 4 },
  { id: 'crystal-shard', label: 'Crystal Shard', category: 'Optics', family: 'optics', v: 5 },
  { id: 'laser-fan', label: 'Light Fan', category: 'Optics', family: 'optics', v: 6 },
  { id: 'refraction-slab', label: 'Glass Slab', category: 'Optics', family: 'optics', v: 7 },
  { id: 'halo-burst', label: 'Halo Starburst', category: 'Optics', family: 'optics', v: 8 },
  { id: 'spectrum-slit', label: 'Spectrum Slit', category: 'Optics', family: 'optics', v: 9 },

  // 9. Code, UI & Interfaces (81-90)
  { id: 'window-cascade', label: 'Window Stack', category: 'Interface', family: 'interface', v: 0 },
  { id: 'terminal-frame', label: 'Terminal UI', category: 'Interface', family: 'interface', v: 1 },
  { id: 'wireframe-card', label: 'Card Bento', category: 'Interface', family: 'interface', v: 2 },
  { id: 'split-layout', label: 'Split Canvas', category: 'Interface', family: 'interface', v: 3 },
  { id: 'code-braces', label: 'Code Braces', category: 'Interface', family: 'interface', v: 4 },
  { id: 'timeline-track', label: 'Timeline Track', category: 'Interface', family: 'interface', v: 5 },
  { id: 'kanban-lanes', label: 'Kanban Lanes', category: 'Interface', family: 'interface', v: 6 },
  { id: 'mobile-frame', label: 'Mobile Frame', category: 'Interface', family: 'interface', v: 7 },
  { id: 'cursor-trail', label: 'Cursor Path', category: 'Interface', family: 'interface', v: 8 },
  { id: 'slider-deck', label: 'Slider Deck', category: 'Interface', family: 'interface', v: 9 },

  // 10. Minimal Editorial & Sculptures (91-100)
  { id: 'archway', label: 'Grand Archway', category: 'Editorial', family: 'editorial', v: 0 },
  { id: 'staircase', label: 'Ascent Steps', category: 'Editorial', family: 'editorial', v: 1 },
  { id: 'ribbon-fold', label: 'Silk Ribbon', category: 'Editorial', family: 'editorial', v: 2 },
  { id: 'pillar-colonade', label: 'Colonnade', category: 'Editorial', family: 'editorial', v: 3 },
  { id: 'balance-scale', label: 'Equilibrium', category: 'Editorial', family: 'editorial', v: 4 },
  { id: 'hourglass', label: 'Hourglass', category: 'Editorial', family: 'editorial', v: 5 },
  { id: 'infinity-band', label: 'Infinity Band', category: 'Editorial', family: 'editorial', v: 6 },
  { id: 'folded-plane', label: 'Folded Plane', category: 'Editorial', family: 'editorial', v: 7 },
  { id: 'eclipse-totem', label: 'Eclipse Totem', category: 'Editorial', family: 'editorial', v: 8 },
  { id: 'horizon-sun', label: 'Horizon Rise', category: 'Editorial', family: 'editorial', v: 9 },
];

export const PROJECT_ART_MAP = Object.fromEntries(PROJECT_ART_OPTIONS.map((o) => [o.id, o]));
