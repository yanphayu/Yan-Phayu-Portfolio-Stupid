import { memo } from 'react';
import { PROJECT_ART_MAP } from '../data/projectArtworks.js';

function renderOrbital(v, g, d1, d2) {
  switch (v) {
    case 0: // rings (original)
      return (
        <g stroke={g}>
          <circle cx="240" cy="150" r="108" strokeWidth="1" strokeOpacity="0.35" strokeDasharray="4 6" />
          <circle cx="240" cy="150" r="78" strokeWidth="1.4" strokeOpacity="0.85" />
          <circle cx="240" cy="150" r="46" strokeWidth="1" strokeOpacity="0.55" />
          <ellipse cx="240" cy="150" rx="138" ry="44" strokeWidth="1" strokeOpacity="0.45" transform="rotate(-18 240 150)" />
          <circle cx="312" cy="120" r="4" fill={d1} stroke="none" />
          <circle cx="168" cy="180" r="3" fill={d2} stroke="none" />
        </g>
      );
    case 1: // eclipse
      return (
        <g stroke={g}>
          <circle cx="232" cy="150" r="82" strokeWidth="1.5" strokeOpacity="0.9" />
          <circle cx="256" cy="150" r="76" strokeWidth="1" strokeOpacity="0.45" strokeDasharray="3 5" />
          <line x1="70" y1="150" x2="410" y2="150" strokeWidth="0.9" strokeOpacity="0.35" />
          <circle cx="150" cy="150" r="4" fill={d1} stroke="none" />
          <circle cx="332" cy="150" r="3.5" fill={d2} stroke="none" />
        </g>
      );
    case 2: // astrolabe
      return (
        <g stroke={g}>
          {[112, 86, 56, 26].map((r, i) => (
            <circle key={r} cx="240" cy="150" r={r} strokeWidth={i === 1 ? 1.5 : 0.9} strokeOpacity={0.35 + i * 0.16} strokeDasharray={i === 2 ? '3 5' : undefined} />
          ))}
          <line x1="240" y1="26" x2="240" y2="274" strokeWidth="0.8" strokeOpacity="0.32" />
          <line x1="116" y1="150" x2="364" y2="150" strokeWidth="0.8" strokeOpacity="0.32" />
          <line x1="162" y1="72" x2="318" y2="228" strokeWidth="1.1" strokeOpacity="0.65" />
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
          <circle cx="318" cy="228" r="3" fill={d2} stroke="none" />
        </g>
      );
    case 3: // comet
      return (
        <g stroke={g}>
          {[0, 1, 2, 3, 4].map((k) => (
            <path key={k} d={`M ${70 + k * 14} ${230 - k * 8} Q 220 ${160 - k * 14} 360 ${72 + k * 8}`} strokeWidth={1.6 - k * 0.22} strokeOpacity={0.9 - k * 0.14} />
          ))}
          <circle cx="360" cy="72" r="6" fill={d1} stroke="none" />
          <circle cx="360" cy="72" r="18" strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="360" cy="72" r="34" strokeWidth="0.8" strokeOpacity="0.28" strokeDasharray="3 5" />
        </g>
      );
    case 4: // constellation
      return (
        <g stroke={g} strokeWidth="1.1">
          <polyline points="90,210 156,144 218,176 268,94 334,132 392,76" strokeOpacity="0.72" />
          <polyline points="156,144 210,82 268,94 294,204 334,132" strokeOpacity="0.38" strokeDasharray="3 4" />
          {[[90, 210, 3], [156, 144, 4.5], [218, 176, 3.5], [268, 94, 5], [334, 132, 4], [392, 76, 3.5], [210, 82, 2.8], [294, 204, 3]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={i % 2 === 0 ? d1 : d2} stroke="none" />
          ))}
        </g>
      );
    case 5: // pulsar
      return (
        <g stroke={g}>
          {[0, 30, 60, 90, 120, 150].map((a) => (
            <ellipse key={a} cx="240" cy="150" rx="126" ry="28" strokeWidth="0.9" strokeOpacity="0.48" transform={`rotate(${a} 240 150)`} />
          ))}
          <circle cx="240" cy="150" r="14" strokeWidth="1.4" strokeOpacity="0.9" />
          <circle cx="240" cy="150" r="5" fill={d1} stroke="none" />
        </g>
      );
    case 6: // binary-orbit
      return (
        <g stroke={g}>
          <circle cx="195" cy="150" r="76" strokeWidth="1.2" strokeOpacity="0.78" />
          <circle cx="285" cy="150" r="76" strokeWidth="1.2" strokeOpacity="0.78" />
          <circle cx="195" cy="150" r="38" strokeWidth="0.9" strokeOpacity="0.42" strokeDasharray="3 5" />
          <circle cx="285" cy="150" r="38" strokeWidth="0.9" strokeOpacity="0.42" strokeDasharray="3 5" />
          <circle cx="195" cy="150" r="4.5" fill={d1} stroke="none" />
          <circle cx="285" cy="150" r="4.5" fill={d2} stroke="none" />
        </g>
      );
    case 7: // solar-arc
      return (
        <g stroke={g}>
          {[44, 72, 100, 128, 156].map((r, i) => (
            <path key={r} d={`M ${240 - r} 225 A ${r} ${r} 0 0 1 ${240 + r} 225`} strokeWidth={i === 2 ? 1.8 : 1} strokeOpacity={0.32 + i * 0.13} />
          ))}
          <line x1="64" y1="225" x2="416" y2="225" strokeWidth="1" strokeOpacity="0.45" />
          <circle cx="240" cy="225" r="5" fill={d1} stroke="none" />
          <circle cx="240" cy="97" r="3.5" fill={d2} stroke="none" />
        </g>
      );
    case 8: // crescent-halo
      return (
        <g stroke={g}>
          <circle cx="240" cy="150" r="96" strokeWidth="1.4" strokeOpacity="0.88" />
          <path d="M 272 64 A 90 90 0 1 0 272 236 A 68 68 0 1 1 272 64 Z" strokeWidth="1.3" strokeOpacity="0.82" />
          <circle cx="240" cy="150" r="118" strokeWidth="0.8" strokeOpacity="0.32" strokeDasharray="2 7" />
          <circle cx="322" cy="110" r="4" fill={d1} stroke="none" />
        </g>
      );
    default: // zenith-compass
      return (
        <g stroke={g}>
          <circle cx="240" cy="150" r="98" strokeWidth="1.2" strokeOpacity="0.72" />
          <polygon points="240,36 254,136 354,150 254,164 240,264 226,164 126,150 226,136" strokeWidth="1.2" strokeOpacity="0.88" />
          <circle cx="240" cy="150" r="24" strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
  }
}

function renderWaves(v, g, d1, d2) {
  switch (v) {
    case 0: // waves (original)
      return (
        <g stroke={g} strokeWidth="1.2">
          {[0, 1, 2, 3, 4, 5, 6].map((k) => (
            <path key={k} d={`M -20 ${95 + k * 18} C 110 ${50 + k * 14}, 210 ${225 - k * 10}, 340 ${110 + k * 12} S 450 ${195 - k * 8}, 500 ${120 + k * 14}`} strokeOpacity={0.22 + k * 0.1} />
          ))}
        </g>
      );
    case 1: // sine-ribbon
      return (
        <g stroke={g} strokeWidth="1.2">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
            <path key={k} d={`M 20 ${150 + (k - 3.5) * 14} C 130 ${40 + k * 16}, 240 ${260 - k * 16}, 350 ${90 + k * 12} S 430 ${220 - k * 12}, 460 ${150 + (k - 3.5) * 10}`} strokeOpacity={0.2 + k * 0.1} />
          ))}
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 2: // interference
      return (
        <g stroke={g} strokeWidth="1">
          {[28, 52, 76, 100, 124].map((r, i) => (
            <g key={r} strokeOpacity={0.78 - i * 0.12}>
              <circle cx="176" cy="150" r={r} />
              <circle cx="304" cy="150" r={r} />
            </g>
          ))}
          <circle cx="176" cy="150" r="3.5" fill={d1} stroke="none" />
          <circle cx="304" cy="150" r="3.5" fill={d2} stroke="none" />
        </g>
      );
    case 3: // topo-contours
      return (
        <g stroke={g} strokeWidth="1.15">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <ellipse key={k} cx={240 + k * 8} cy={150 - k * 4} rx={155 - k * 22} ry={96 - k * 14} transform={`rotate(${-14 + k * 5} 240 150)`} strokeOpacity={0.28 + k * 0.12} />
          ))}
          <circle cx="278" cy="130" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 4: // ripple-pond
      return (
        <g stroke={g}>
          {[22, 46, 74, 104, 138, 174].map((r, i) => (
            <ellipse key={r} cx="240" cy="166" rx={r} ry={r * 0.44} strokeWidth={i === 0 ? 1.5 : 1} strokeOpacity={0.9 - i * 0.13} />
          ))}
          <line x1="240" y1="42" x2="240" y2="162" strokeWidth="1" strokeDasharray="3 5" strokeOpacity="0.45" />
          <circle cx="240" cy="166" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 5: // sound-spectrum
      return (
        <g stroke={g} strokeLinecap="round">
          {Array.from({ length: 25 }, (_, i) => {
            const x = 60 + i * 15;
            const h = 16 + Math.round(Math.abs(Math.sin(i * 0.45) * 62 + Math.cos(i * 0.9) * 28));
            return <line key={i} x1={x} y1={150 - h} x2={x} y2={150 + h} strokeWidth="2" strokeOpacity={0.28 + (h / 105) * 0.7} />;
          })}
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 6: // aurora-curtain
      return (
        <g stroke={g}>
          {Array.from({ length: 18 }, (_, i) => {
            const x = 66 + i * 20.5;
            const top = 54 + Math.sin(i * 0.42) * 32;
            const bot = 224 + Math.cos(i * 0.35) * 24;
            return <line key={i} x1={x} y1={top} x2={x} y2={bot} strokeWidth="1.2" strokeOpacity={0.22 + (i % 5) * 0.15} />;
          })}
          <path d="M 60 80 Q 170 30 260 92 T 420 68" strokeWidth="1.5" strokeOpacity="0.9" />
          <circle cx="260" cy="92" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 7: // tide-strata
      return (
        <g stroke={g} strokeWidth="1.15">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
            const y = 52 + k * 28;
            return <path key={k} d={`M 36 ${y} Q 138 ${y - 22} 240 ${y} T 444 ${y}`} strokeOpacity={0.24 + k * 0.09} />;
          })}
        </g>
      );
    case 8: // drift-stream
      return (
        <g stroke={g} strokeWidth="1.2">
          {[-48, -32, -16, 0, 16, 32, 48].map((dy, i) => (
            <path key={dy} d={`M 24 ${150 + dy * 1.4} C 140 ${150 + dy * 0.2}, 220 ${150 - dy * 1.5}, 340 ${150 + dy * 0.4} S 420 ${150 + dy}, 456 ${150 - dy * 0.6}`} strokeOpacity={0.28 + (i % 4) * 0.18} />
          ))}
          <circle cx="340" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    default: // harmonic-crest
      return (
        <g stroke={g} strokeWidth="1.25">
          {[1, 2, 3, 4, 5].map((m) => (
            <path key={m} d={`M 40 150 Q 140 ${150 - m * 22} 240 150 T 440 150`} strokeOpacity={0.22 + m * 0.14} />
          ))}
          <line x1="40" y1="150" x2="440" y2="150" strokeWidth="0.9" strokeOpacity="0.4" />
          <circle cx="140" cy="95" r="3.5" fill={d1} stroke="none" />
          <circle cx="340" cy="205" r="3.5" fill={d2} stroke="none" />
        </g>
      );
  }
}

function renderGeometry(v, g, d1, d2) {
  switch (v) {
    case 0: // grid (original)
      return (
        <g stroke={g}>
          {[80, 160, 240, 320, 400].map((x) => (
            <line key={x} x1={x} y1="30" x2={x} y2="270" strokeWidth="0.8" strokeOpacity="0.22" />
          ))}
          {[70, 150, 230].map((y) => (
            <line key={y} x1="40" y1={y} x2="440" y2={y} strokeWidth="0.8" strokeOpacity="0.22" />
          ))}
          <rect x="160" y="70" width="160" height="160" strokeWidth="1.3" strokeOpacity="0.8" transform="rotate(45 240 150)" />
          <rect x="195" y="105" width="90" height="90" strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 1: // isometric-cube
      return (
        <g stroke={g} strokeWidth="1.3">
          <polygon points="240,42 336,96 336,204 240,258 144,204 144,96" strokeOpacity="0.88" />
          <polyline points="144,96 240,150 336,96" strokeOpacity="0.65" />
          <line x1="240" y1="150" x2="240" y2="258" strokeOpacity="0.65" />
          <polygon points="240,94 288,121 288,179 240,206 192,179 192,121" strokeWidth="0.9" strokeOpacity="0.45" strokeDasharray="3 4" />
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 2: // hex-lattice
      return (
        <g stroke={g} strokeWidth="1.15">
          {[[240, 150], [176, 114], [304, 114], [176, 186], [304, 186], [240, 78], [240, 222]].map(([cx, cy], i) => (
            <polygon
              key={i}
              points={`${cx},${cy - 36} ${cx + 31},${cy - 18} ${cx + 31},${cy + 18} ${cx},${cy + 36} ${cx - 31},${cy + 18} ${cx - 31},${cy - 18}`}
              strokeOpacity={i === 0 ? 0.95 : 0.42}
            />
          ))}
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 3: // diamond-mesh
      return (
        <g stroke={g} strokeWidth="1.1">
          {[36, 68, 100, 132].map((s, i) => (
            <polygon key={s} points={`240,${150 - s * 0.78} ${240 + s},150 240,${150 + s * 0.78} ${240 - s},150`} strokeOpacity={0.92 - i * 0.18} />
          ))}
          <line x1="80" y1="150" x2="400" y2="150" strokeOpacity="0.3" />
          <line x1="240" y1="36" x2="240" y2="264" strokeOpacity="0.3" />
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 4: // perspective-floor
      return (
        <g stroke={g} strokeWidth="1">
          <line x1="30" y1="120" x2="450" y2="120" strokeOpacity="0.7" />
          {[138, 160, 188, 222, 264].map((y, i) => (
            <line key={y} x1="30" y1={y} x2="450" y2={y} strokeOpacity={0.28 + i * 0.12} />
          ))}
          {[-200, -135, -75, -25, 25, 75, 135, 200].map((dx, i) => (
            <line key={i} x1="240" y1="120" x2={240 + dx * 1.4} y2="270" strokeOpacity="0.48" />
          ))}
          <circle cx="240" cy="120" r="5" fill={d1} stroke="none" />
        </g>
      );
    case 5: // voronoi-frame
      return (
        <g stroke={g} strokeWidth="1.15">
          <rect x="86" y="46" width="308" height="208" strokeOpacity="0.42" />
          <polyline points="86,120 180,96 266,144 394,108" strokeOpacity="0.82" />
          <polyline points="180,96 158,254" strokeOpacity="0.6" />
          <polyline points="266,144 294,254" strokeOpacity="0.6" />
          <polyline points="266,144 242,46" strokeOpacity="0.52" />
          <polyline points="180,96 242,46" strokeOpacity="0.45" />
          <circle cx="180" cy="96" r="3.8" fill={d2} stroke="none" />
          <circle cx="266" cy="144" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 6: // architect-blueprint
      return (
        <g stroke={g}>
          <rect x="76" y="48" width="328" height="204" strokeWidth="1.2" strokeOpacity="0.72" />
          <rect x="108" y="76" width="124" height="148" strokeWidth="1" strokeOpacity="0.5" />
          <rect x="248" y="76" width="124" height="68" strokeWidth="1" strokeOpacity="0.5" />
          <circle cx="310" cy="190" r="34" strokeWidth="1.2" strokeOpacity="0.82" />
          <line x1="76" y1="48" x2="404" y2="252" strokeWidth="0.7" strokeOpacity="0.24" strokeDasharray="4 4" />
          <circle cx="310" cy="190" r="3.5" fill={d1} stroke="none" />
        </g>
      );
    case 7: // golden-rect
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="76" y="48" width="328" height="204" strokeOpacity="0.78" />
          <line x1="278" y1="48" x2="278" y2="252" strokeOpacity="0.65" />
          <line x1="278" y1="174" x2="404" y2="174" strokeOpacity="0.65" />
          <line x1="326" y1="174" x2="326" y2="252" strokeOpacity="0.55" />
          <path d="M 76 252 A 204 204 0 0 1 278 48 A 126 126 0 0 1 404 174 A 78 78 0 0 1 326 252 A 48 48 0 0 1 278 204" strokeWidth="1.6" strokeOpacity="0.95" />
          <circle cx="278" cy="204" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 8: // tessellation
      return (
        <g stroke={g} strokeWidth="1.05">
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4].map((col) => {
              const x = 92 + col * 74 + (row % 2 ? 37 : 0);
              const y = 62 + row * 56;
              return <polygon key={`${row}-${col}`} points={`${x},${y - 22} ${x + 26},${y + 18} ${x - 26},${y + 18}`} strokeOpacity={0.26 + ((row + col) % 3) * 0.22} />;
            })
          )}
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    default: // monolith-gates
      return (
        <g stroke={g} strokeWidth="1.25">
          {[0, 1, 2, 3, 4].map((k) => (
            <rect key={k} x={100 + k * 28} y={44 + k * 16} width={280 - k * 56} height={212 - k * 32} strokeOpacity={0.3 + k * 0.16} />
          ))}
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
  }
}

function renderDials(v, g, d1, d2) {
  switch (v) {
    case 0: // dial (original)
      return (
        <g stroke={g}>
          <circle cx="240" cy="150" r="96" strokeWidth="1.3" strokeOpacity="0.7" />
          <circle cx="240" cy="150" r="76" strokeWidth="0.9" strokeOpacity="0.35" strokeDasharray="2 7" />
          <path d="M 240 54 A 96 96 0 0 1 336 150" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="240" y1="150" x2="292" y2="108" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="240" y1="150" x2="240" y2="92" strokeWidth="1" strokeOpacity="0.6" strokeLinecap="round" />
          <circle cx="240" cy="150" r="5" fill={d1} stroke="none" />
        </g>
      );
    case 1: // chronograph
      return (
        <g stroke={g}>
          <circle cx="240" cy="150" r="102" strokeWidth="1.4" strokeOpacity="0.86" />
          <circle cx="198" cy="156" r="28" strokeWidth="1" strokeOpacity="0.6" />
          <circle cx="282" cy="156" r="28" strokeWidth="1" strokeOpacity="0.6" />
          <circle cx="240" cy="108" r="22" strokeWidth="1" strokeOpacity="0.6" />
          <line x1="240" y1="150" x2="306" y2="104" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
          <circle cx="198" cy="156" r="2.5" fill={d2} stroke="none" />
          <circle cx="282" cy="156" r="2.5" fill={d2} stroke="none" />
        </g>
      );
    case 2: // radar-sweep
      return (
        <g stroke={g}>
          {[32, 64, 96].map((r) => (
            <circle key={r} cx="240" cy="150" r={r} strokeWidth="0.9" strokeOpacity="0.4" />
          ))}
          <line x1="136" y1="150" x2="344" y2="150" strokeWidth="0.8" strokeOpacity="0.3" />
          <line x1="240" y1="46" x2="240" y2="254" strokeWidth="0.8" strokeOpacity="0.3" />
          <path d="M 240 150 L 316 90 A 96 96 0 0 1 336 150 Z" fill={d1} fillOpacity="0.14" strokeWidth="1.4" />
          <circle cx="294" cy="122" r="3.5" fill={d1} stroke="none" />
          <circle cx="196" cy="186" r="3" fill={d2} stroke="none" />
        </g>
      );
    case 3: // gyroscope
      return (
        <g stroke={g} strokeWidth="1.25">
          <circle cx="240" cy="150" r="98" strokeOpacity="0.72" />
          <ellipse cx="240" cy="150" rx="98" ry="38" strokeOpacity="0.8" />
          <ellipse cx="240" cy="150" rx="38" ry="98" strokeOpacity="0.8" />
          <circle cx="240" cy="150" r="18" strokeOpacity="0.95" />
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 4: // sun-dial
      return (
        <g stroke={g}>
          <path d="M 122 204 A 118 118 0 0 1 358 204" strokeWidth="1.4" strokeOpacity="0.86" />
          <line x1="100" y1="204" x2="380" y2="204" strokeWidth="1.1" strokeOpacity="0.55" />
          {[-72, -48, -24, 0, 24, 48, 72].map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            return <line key={deg} x1="240" y1="204" x2={240 + Math.cos(rad) * 112} y2={204 + Math.sin(rad) * 112} strokeWidth={deg === 24 ? 1.8 : 0.85} strokeOpacity={deg === 24 ? 0.96 : 0.36} />;
          })}
          <circle cx="240" cy="204" r="5" fill={d1} stroke="none" />
        </g>
      );
    case 5: // azimuth-gauge
      return (
        <g stroke={g}>
          <path d="M 140 202 A 112 112 0 1 1 340 202" strokeWidth="1.3" strokeOpacity="0.62" />
          <path d="M 140 202 A 112 112 0 0 1 312 68" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="240" y1="164" x2="302" y2="86" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="240" cy="164" r="5.5" fill={d1} stroke="none" />
        </g>
      );
    case 6: // pendulum-arc
      return (
        <g stroke={g}>
          <path d="M 134 196 A 140 140 0 0 0 346 196" strokeWidth="1.1" strokeDasharray="4 6" strokeOpacity="0.55" />
          <line x1="240" y1="54" x2="306" y2="210" strokeWidth="1.5" strokeOpacity="0.92" />
          <line x1="240" y1="54" x2="174" y2="210" strokeWidth="0.9" strokeOpacity="0.32" />
          <circle cx="240" cy="54" r="4" fill={d2} stroke="none" />
          <circle cx="306" cy="210" r="14" strokeWidth="1.5" />
          <circle cx="306" cy="210" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 7: // metronome
      return (
        <g stroke={g} strokeWidth="1.3">
          <polygon points="200,244 226,56 254,56 280,244" strokeOpacity="0.65" />
          <line x1="240" y1="224" x2="306" y2="74" strokeWidth="1.7" strokeLinecap="round" />
          <rect x="274" y="122" width="18" height="12" transform="rotate(24 283 128)" fill={d1} fillOpacity="0.28" />
          <circle cx="240" cy="224" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 8: // sextant
      return (
        <g stroke={g}>
          <path d="M 140 218 A 148 148 0 0 0 340 218" strokeWidth="2" strokeOpacity="0.88" />
          <line x1="240" y1="76" x2="140" y2="218" strokeWidth="1.2" strokeOpacity="0.7" />
          <line x1="240" y1="76" x2="340" y2="218" strokeWidth="1.2" strokeOpacity="0.7" />
          <line x1="240" y1="76" x2="274" y2="236" strokeWidth="1.6" />
          <circle cx="240" cy="76" r="5" fill={d1} stroke="none" />
        </g>
      );
    default: // calibrated-ring
      return (
        <g stroke={g}>
          <circle cx="240" cy="150" r="96" strokeWidth="1.2" strokeOpacity="0.78" />
          <circle cx="240" cy="150" r="78" strokeWidth="0.9" strokeOpacity="0.45" />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i * 15 * Math.PI) / 180;
            const r1 = i % 3 === 0 ? 78 : 86;
            return <line key={i} x1={240 + Math.cos(a) * r1} y1={150 + Math.sin(a) * r1} x2={240 + Math.cos(a) * 96} y2={150 + Math.sin(a) * 96} strokeWidth={i % 3 === 0 ? 1.5 : 0.9} strokeOpacity={i % 3 === 0 ? 0.9 : 0.45} />;
          })}
          <circle cx="240" cy="150" r="5" fill={d1} stroke="none" />
        </g>
      );
  }
}

function renderData(v, g, d1, d2) {
  switch (v) {
    case 0: // bars (original)
      return (
        <g stroke={g}>
          <line x1="65" y1="224" x2="415" y2="224" strokeWidth="1" strokeOpacity="0.35" />
          {[58, 92, 74, 128, 108, 156, 142, 178].map((h, i) => (
            <line key={i} x1={100 + i * 40} y1="224" x2={100 + i * 40} y2={224 - h} strokeWidth="2" strokeOpacity={0.3 + i * 0.08} strokeLinecap="round" />
          ))}
          <path d="M 100 166 L 140 132 L 180 150 L 220 96 L 260 116 L 300 68 L 340 82 L 380 46" strokeWidth="1.5" strokeOpacity="0.95" />
          <circle cx="380" cy="46" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 1: // candlestick
      return (
        <g stroke={g}>
          <line x1="64" y1="232" x2="416" y2="232" strokeWidth="0.9" strokeOpacity="0.35" />
          {[[105, 130, 195, 148, 178], [150, 112, 184, 126, 166], [195, 138, 214, 152, 196], [240, 88, 170, 104, 148], [285, 72, 154, 92, 132], [330, 82, 160, 102, 138], [375, 52, 134, 68, 112]].map(([x, hi, lo, o, c], i) => (
            <g key={i}>
              <line x1={x} y1={hi} x2={x} y2={lo} strokeWidth="1" strokeOpacity="0.55" />
              <rect x={x - 9} y={o} width="18" height={c - o} fill={i % 2 === 0 ? d1 : 'none'} fillOpacity="0.22" strokeWidth="1.3" />
            </g>
          ))}
        </g>
      );
    case 2: // area-curve
      return (
        <g stroke={g}>
          <path d="M 64 226 C 130 218, 168 160, 224 166 S 314 96, 416 66 L 416 226 Z" fill={d1} fillOpacity="0.12" stroke="none" />
          <path d="M 64 226 C 130 218, 168 160, 224 166 S 314 96, 416 66" strokeWidth="1.8" strokeOpacity="0.95" />
          <line x1="64" y1="226" x2="416" y2="226" strokeWidth="1" strokeOpacity="0.4" />
          <circle cx="416" cy="66" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 3: // radial-chart
      return (
        <g stroke={g} strokeLinecap="round">
          {[42, 60, 78, 96].map((r, i) => (
            <g key={r}>
              <circle cx="240" cy="150" r={r} strokeWidth="1" strokeOpacity="0.2" />
              <path d={`M 240 ${150 - r} A ${r} ${r} 0 1 1 ${240 - r * (0.4 + i * 0.14)} ${150 + r * 0.6}`} strokeWidth="2.4" strokeOpacity={0.55 + i * 0.12} />
            </g>
          ))}
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 4: // scatter-matrix
      return (
        <g stroke={g}>
          <line x1="80" y1="234" x2="404" y2="234" strokeWidth="1" strokeOpacity="0.4" />
          <line x1="80" y1="54" x2="80" y2="234" strokeWidth="1" strokeOpacity="0.4" />
          <line x1="88" y1="222" x2="394" y2="72" strokeWidth="1" strokeDasharray="4 5" strokeOpacity="0.52" />
          {[[118, 198, 4], [148, 184, 5.5], [174, 192, 3.5], [202, 152, 6], [234, 162, 4], [268, 126, 6.5], [298, 134, 4], [336, 98, 5.5], [372, 82, 4.5]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? d1 : d2} fillOpacity="0.85" stroke="none" />
          ))}
        </g>
      );
    case 5: // waterfall-bars
      return (
        <g stroke={g} strokeWidth="1.25">
          {[[82, 168, 56], [134, 132, 36], [186, 108, 24], [238, 122, 32], [290, 82, 40], [342, 58, 166]].map(([x, y, h], i) => (
            <rect key={i} x={x} y={y} width="34" height={h} fill={i === 5 ? d1 : 'none'} fillOpacity="0.18" strokeOpacity={0.5 + i * 0.08} />
          ))}
          <line x1="68" y1="224" x2="408" y2="224" strokeOpacity="0.35" />
        </g>
      );
    case 6: // pulse-monitor
      return (
        <g stroke={g}>
          <line x1="48" y1="150" x2="432" y2="150" strokeWidth="0.8" strokeOpacity="0.26" strokeDasharray="3 5" />
          <polyline points="48,150 132,150 156,118 178,194 206,66 234,218 260,126 284,150 342,150 364,124 384,174 402,150 432,150" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="206" cy="66" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 7: // ledger-columns
      return (
        <g stroke={g} strokeWidth="1.15">
          <rect x="86" y="54" width="308" height="192" strokeOpacity="0.55" />
          {[96, 136, 176, 212].map((y) => (
            <line key={y} x1="86" y1={y} x2="394" y2={y} strokeOpacity="0.32" />
          ))}
          <line x1="176" y1="54" x2="176" y2="246" strokeOpacity="0.32" />
          <line x1="300" y1="54" x2="300" y2="246" strokeOpacity="0.32" />
          <rect x="300" y="96" width="94" height="40" fill={d1} fillOpacity="0.16" stroke="none" />
        </g>
      );
    case 8: // treemap-blocks
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="78" y="52" width="164" height="196" fill={d1} fillOpacity="0.10" />
          <rect x="250" y="52" width="152" height="112" />
          <rect x="250" y="172" width="84" height="76" />
          <rect x="342" y="172" width="60" height="76" fill={d2} fillOpacity="0.14" />
        </g>
      );
    default: // trend-channel
      return (
        <g stroke={g}>
          <line x1="68" y1="214" x2="404" y2="62" strokeWidth="1" strokeDasharray="4 5" strokeOpacity="0.45" />
          <line x1="68" y1="252" x2="404" y2="100" strokeWidth="1" strokeDasharray="4 5" strokeOpacity="0.45" />
          <polyline points="72,228 130,192 184,202 246,144 300,152 362,92 404,78" strokeWidth="1.7" />
          <circle cx="404" cy="78" r="4.5" fill={d1} stroke="none" />
        </g>
      );
  }
}

function renderSpirals(v, g, d1, d2) {
  switch (v) {
    case 0: // spiral (original)
      return (
        <g stroke={g} strokeWidth="1.3">
          <path d="M 240 150 m 0 -10 a 10 10 0 1 1 -10 10 a 20 20 0 1 1 20 20 a 36 36 0 1 1 -36 -36 a 58 58 0 1 1 58 58 a 88 88 0 1 1 -88 -88 a 124 124 0 0 1 138 78" strokeOpacity="0.88" strokeLinecap="round" />
          <circle cx="240" cy="150" r="3.5" fill={d1} stroke="none" />
          <circle cx="322" cy="130" r="3" fill={d2} stroke="none" />
        </g>
      );
    case 1: // fibonacci-arcs
      return (
        <g stroke={g} strokeWidth="1.2">
          {[16, 26, 42, 68, 110].map((r, i) => (
            <circle key={r} cx={240 + (i % 2 ? r * 0.28 : -r * 0.28)} cy={150 + (i < 2 ? -10 : 8)} r={r} strokeOpacity={0.35 + i * 0.14} />
          ))}
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 2: // lissajous
      return (
        <g stroke={g} strokeWidth="1.25">
          <path
            d={Array.from({ length: 81 }, (_, i) => {
              const t = (i / 80) * Math.PI * 2;
              const x = 240 + Math.sin(3 * t + 0.5) * 136;
              const y = 150 + Math.sin(2 * t) * 94;
              return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
            }).join(' ')}
            strokeOpacity="0.9"
          />
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 3: // rose-curve
      return (
        <g stroke={g} strokeWidth="1.15">
          <path
            d={Array.from({ length: 121 }, (_, i) => {
              const t = (i / 120) * Math.PI * 2;
              const r = 104 * Math.cos(4 * t);
              const x = 240 + r * Math.cos(t);
              const y = 150 + r * Math.sin(t);
              return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
            }).join(' ')}
            strokeOpacity="0.86"
          />
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 4: // spirograph
      return (
        <g stroke={g} strokeWidth="1">
          {[0, 20, 40, 60, 80, 100, 120, 140, 160].map((a) => (
            <ellipse key={a} cx="240" cy="150" rx="112" ry="44" transform={`rotate(${a} 240 150)`} strokeOpacity="0.42" />
          ))}
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 5: // vortex-tunnel
      return (
        <g stroke={g} strokeWidth="1.15">
          {[1, 2, 3, 4, 5, 6, 7].map((k) => (
            <rect key={k} x={240 - k * 21} y={150 - k * 14} width={k * 42} height={k * 28} transform={`rotate(${k * 11} 240 150)`} strokeOpacity={0.94 - k * 0.1} />
          ))}
          <circle cx="240" cy="150" r="3.5" fill={d1} stroke="none" />
        </g>
      );
    case 6: // mobius-loop
      return (
        <g stroke={g} strokeWidth="1.25">
          {[-12, -4, 4, 12].map((o, i) => (
            <path key={o} d={`M 108 ${150 + o} C 108 ${72 + o}, 216 ${72 - o}, 240 ${150} C 264 ${228 + o}, 372 ${228 - o}, 372 ${150 - o} C 372 ${72 - o}, 264 ${72 + o}, 240 ${150} C 216 ${228 - o}, 108 ${228 + o}, 108 ${150 + o}`} strokeOpacity={0.35 + i * 0.18} />
          ))}
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 7: // torus-knot
      return (
        <g stroke={g} strokeWidth="1">
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <circle key={i} cx={240 + Math.cos(a) * 58} cy={150 + Math.sin(a) * 42} r="48" strokeOpacity="0.34" />;
          })}
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 8: // fractal-branch
      return (
        <g stroke={g} strokeWidth="1.25" strokeLinecap="round">
          <line x1="240" y1="252" x2="240" y2="168" />
          <line x1="240" y1="168" x2="180" y2="116" />
          <line x1="240" y1="168" x2="300" y2="116" />
          <line x1="180" y1="116" x2="142" y2="78" strokeOpacity="0.72" />
          <line x1="180" y1="116" x2="206" y2="76" strokeOpacity="0.72" />
          <line x1="300" y1="116" x2="274" y2="76" strokeOpacity="0.72" />
          <line x1="300" y1="116" x2="338" y2="78" strokeOpacity="0.72" />
          <circle cx="240" cy="168" r="4" fill={d1} stroke="none" />
          <circle cx="142" cy="78" r="3" fill={d2} stroke="none" />
          <circle cx="338" cy="78" r="3" fill={d2} stroke="none" />
        </g>
      );
    default: // hyperbolic-web
      return (
        <g stroke={g} strokeWidth="1">
          {Array.from({ length: 11 }, (_, i) => {
            const t = i / 10;
            return (
              <g key={i} strokeOpacity="0.46">
                <line x1={80 + t * 160} y1="48" x2="240" y2={48 + t * 204} />
                <line x1={400 - t * 160} y1="48" x2="240" y2={48 + t * 204} />
              </g>
            );
          })}
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
  }
}

function renderNetworks(v, g, d1, d2) {
  switch (v) {
    case 0: // circuit-trace
      return (
        <g stroke={g} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="68,94 156,94 186,124 276,124 310,90 402,90" />
          <polyline points="68,150 198,150 228,180 338,180 368,150 412,150" strokeOpacity="0.72" />
          <polyline points="116,216 206,216 240,182 292,216 382,216" strokeOpacity="0.52" />
          {[[156, 94], [276, 124], [228, 180], [338, 180], [402, 90], [116, 216]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4" fill={i % 2 === 0 ? d1 : d2} stroke="none" />
          ))}
        </g>
      );
    case 1: // neural-mesh
      return (
        <g stroke={g}>
          {[96, 150, 204].map((y1) =>
            [74, 124, 176, 226].map((y2) => (
              <g key={`${y1}-${y2}`} strokeWidth="0.85" strokeOpacity="0.34">
                <line x1="112" y1={y1} x2="240" y2={y2} />
                <line x1="240" y1={y2} x2="368" y2={y1} />
              </g>
            ))
          )}
          {[96, 150, 204].map((y) => (
            <g key={y}>
              <circle cx="112" cy={y} r="5" fill={d2} stroke="none" />
              <circle cx="368" cy={y} r="5" fill={d1} stroke="none" />
            </g>
          ))}
          {[74, 124, 176, 226].map((y) => (
            <circle key={y} cx="240" cy={y} r="4.5" fill={d1} stroke="none" />
          ))}
        </g>
      );
    case 2: // node-cluster
      return (
        <g stroke={g} strokeWidth="1.15">
          {[[240, 150, 146, 96], [240, 150, 338, 92], [240, 150, 354, 196], [240, 150, 134, 206], [146, 96, 338, 92], [338, 92, 354, 196], [134, 206, 354, 196]].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity={i < 4 ? 0.8 : 0.35} />
          ))}
          {[[240, 150, 8], [146, 96, 5], [338, 92, 5.5], [354, 196, 5], [134, 206, 5]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={i === 0 ? d1 : d2} stroke="none" />
          ))}
        </g>
      );
    case 3: // data-bus
      return (
        <g stroke={g} strokeWidth="1.2">
          {[88, 118, 148, 178, 208].map((y, i) => (
            <g key={y}>
              <line x1="60" y1={y} x2="420" y2={y} strokeOpacity={0.3 + i * 0.12} />
              <rect x={110 + i * 54} y={y - 5} width="44" height="10" rx="5" fill={d1} fillOpacity="0.32" />
            </g>
          ))}
        </g>
      );
    case 4: // server-rack
      return (
        <g stroke={g} strokeWidth="1.25">
          {[68, 126, 184].map((y, i) => (
            <g key={y}>
              <rect x="116" y={y} width="248" height="44" rx="4" strokeOpacity={0.55 + i * 0.15} />
              <line x1="140" y1={y + 22} x2="292" y2={y + 22} strokeOpacity="0.45" />
              <circle cx="336" cy={y + 22} r="4" fill={i === 0 ? d1 : d2} stroke="none" />
            </g>
          ))}
        </g>
      );
    case 5: // packet-stream
      return (
        <g stroke={g}>
          <path d="M 62 150 Q 240 60 418 150" strokeWidth="1.2" strokeOpacity="0.6" strokeDasharray="5 6" />
          <path d="M 62 150 Q 240 240 418 150" strokeWidth="1.2" strokeOpacity="0.6" strokeDasharray="5 6" />
          <line x1="62" y1="150" x2="418" y2="150" strokeWidth="1.3" strokeOpacity="0.85" />
          <rect x="196" y="138" width="24" height="24" transform="rotate(45 208 150)" fill={d1} fillOpacity="0.22" />
          <rect x="260" y="138" width="24" height="24" transform="rotate(45 272 150)" fill={d2} fillOpacity="0.2" />
          <circle cx="62" cy="150" r="6" fill={d2} stroke="none" />
          <circle cx="418" cy="150" r="6" fill={d1} stroke="none" />
        </g>
      );
    case 6: // logic-gate
      return (
        <g stroke={g} strokeWidth="1.4">
          <line x1="76" y1="116" x2="176" y2="116" />
          <line x1="76" y1="184" x2="176" y2="184" />
          <path d="M 176 88 H 244 C 296 88 320 116 320 150 C 320 184 296 212 244 212 H 176 Z" />
          <line x1="320" y1="150" x2="404" y2="150" />
          <circle cx="404" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 7: // microchip-die
      return (
        <g stroke={g} strokeWidth="1.25">
          <rect x="168" y="78" width="144" height="144" rx="8" />
          <rect x="198" y="108" width="84" height="84" rx="4" strokeOpacity="0.6" />
          {[104, 134, 166, 196].map((y) => (
            <g key={y} strokeOpacity="0.68">
              <line x1="132" y1={y} x2="168" y2={y} />
              <line x1="312" y1={y} x2="348" y2={y} />
            </g>
          ))}
          {[194, 224, 256, 286].map((x) => (
            <g key={x} strokeOpacity="0.68">
              <line x1={x} y1="44" x2={x} y2="78" />
              <line x1={x} y1="222" x2={x} y2="256" />
            </g>
          ))}
          <circle cx="240" cy="150" r="5" fill={d1} stroke="none" />
        </g>
      );
    case 8: // fiber-bundle
      return (
        <g stroke={g} strokeWidth="1.15">
          {[-44, -26, -10, 10, 26, 44].map((o, i) => (
            <path key={o} d={`M 56 ${150 + o * 1.6} C 168 ${150 + o * 1.6}, 200 ${150 + o * 0.25}, 240 ${150 + o * 0.25} C 280 ${150 + o * 0.25}, 312 ${150 - o * 1.6}, 424 ${150 - o * 1.6}`} strokeOpacity={0.35 + (i % 3) * 0.24} />
          ))}
          <circle cx="240" cy="150" r="5" fill={d1} stroke="none" />
        </g>
      );
    default: // star-topology
      return (
        <g stroke={g} strokeWidth="1.15">
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * 45 * Math.PI) / 180;
            const x = 240 + Math.cos(a) * 102;
            const y = 150 + Math.sin(a) * 84;
            return (
              <g key={i}>
                <line x1="240" y1="150" x2={x} y2={y} strokeOpacity="0.58" />
                <circle cx={x} cy={y} r="4.5" fill={i % 2 === 0 ? d1 : d2} stroke="none" />
              </g>
            );
          })}
          <circle cx="240" cy="150" r="24" strokeOpacity="0.88" />
          <circle cx="240" cy="150" r="5" fill={d1} stroke="none" />
        </g>
      );
  }
}

function renderOptics(v, g, d1, d2) {
  switch (v) {
    case 0: // prism-beam
      return (
        <g stroke={g} strokeWidth="1.35">
          <polygon points="240,56 332,222 148,222" />
          <polygon points="240,94 298,200 182,200" strokeOpacity="0.4" />
          <line x1="56" y1="166" x2="184" y2="152" strokeOpacity="0.78" />
          <line x1="292" y1="146" x2="424" y2="108" strokeOpacity="0.95" />
          <line x1="296" y1="156" x2="424" y2="154" strokeOpacity="0.7" />
          <line x1="300" y1="166" x2="424" y2="198" strokeOpacity="0.48" />
          <circle cx="240" cy="160" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 1: // lens-flare
      return (
        <g stroke={g}>
          <path d="M 218 52 Q 268 150 218 248 Q 178 150 218 52 Z" strokeWidth="1.4" />
          <path d="M 262 66 Q 302 150 262 234 Q 232 150 262 66 Z" strokeWidth="1.1" strokeOpacity="0.6" />
          <line x1="60" y1="150" x2="420" y2="150" strokeWidth="1.1" strokeOpacity="0.62" />
          <circle cx="358" cy="150" r="5" fill={d1} stroke="none" />
        </g>
      );
    case 2: // caustic-ray
      return (
        <g stroke={g} strokeWidth="1.1">
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={68 + i * 31} y1="42" x2={150 + i * 16} y2="258" strokeOpacity={0.22 + (i % 4) * 0.18} />
          ))}
          <circle cx="240" cy="150" r="52" strokeOpacity="0.55" />
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 3: // mirror-facets
      return (
        <g stroke={g} strokeWidth="1.2">
          <polygon points="240,42 346,118 308,242 172,242 134,118" />
          <polyline points="240,42 240,150 346,118" strokeOpacity="0.55" />
          <polyline points="134,118 240,150 308,242" strokeOpacity="0.55" />
          <line x1="240" y1="150" x2="172" y2="242" strokeOpacity="0.55" />
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 4: // aperture-blades
      return (
        <g stroke={g} strokeWidth="1.2">
          <circle cx="240" cy="150" r="98" />
          <circle cx="240" cy="150" r="36" strokeOpacity="0.88" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <line key={a} x1="240" y1="114" x2="328" y2="114" transform={`rotate(${a} 240 150)`} strokeOpacity="0.72" />
          ))}
        </g>
      );
    case 5: // crystal-shard
      return (
        <g stroke={g} strokeWidth="1.3">
          <polygon points="240,36 306,138 240,264 174,138" />
          <line x1="240" y1="36" x2="240" y2="264" strokeOpacity="0.5" />
          <line x1="174" y1="138" x2="306" y2="138" strokeOpacity="0.5" />
          <polygon points="240,78 274,138 240,210 206,138" strokeOpacity="0.65" />
          <circle cx="240" cy="138" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 6: // laser-fan
      return (
        <g stroke={g}>
          {Array.from({ length: 13 }, (_, i) => {
            const x = 64 + i * 29.3;
            return <line key={i} x1="240" y1="244" x2={x} y2="54" strokeWidth={i === 6 ? 1.8 : 0.95} strokeOpacity={0.25 + (1 - Math.abs(i - 6) / 6) * 0.7} />;
          })}
          <circle cx="240" cy="244" r="5.5" fill={d1} stroke="none" />
        </g>
      );
    case 7: // refraction-slab
      return (
        <g stroke={g} strokeWidth="1.3">
          <rect x="174" y="64" width="132" height="172" transform="skewX(-12)" strokeOpacity="0.78" />
          <polyline points="62,188 186,164 294,136 418,112" strokeWidth="1.7" />
          <circle cx="186" cy="164" r="3.8" fill={d2} stroke="none" />
          <circle cx="294" cy="136" r="3.8" fill={d1} stroke="none" />
        </g>
      );
    case 8: // halo-burst
      return (
        <g stroke={g}>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i * 22.5 * Math.PI) / 180;
            const len = i % 2 === 0 ? 108 : 66;
            return <line key={i} x1="240" y1="150" x2={240 + Math.cos(a) * len} y2={150 + Math.sin(a) * len} strokeWidth={i % 2 === 0 ? 1.3 : 0.85} strokeOpacity={i % 2 === 0 ? 0.82 : 0.4} />;
          })}
          <circle cx="240" cy="150" r="16" strokeWidth="1.4" />
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    default: // spectrum-slit
      return (
        <g stroke={g}>
          {[140, 172, 204, 236, 268, 300, 332].map((x, i) => (
            <line key={x} x1={x} y1={52 + Math.abs(i - 3) * 18} x2={x} y2={248 - Math.abs(i - 3) * 18} strokeWidth={i === 3 ? 2.4 : 1.2} strokeOpacity={0.3 + (1 - Math.abs(i - 3) / 3) * 0.68} strokeLinecap="round" />
          ))}
          <circle cx="236" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
  }
}

function renderInterface(v, g, d1, d2) {
  switch (v) {
    case 0: // window-cascade
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="86" y="48" width="224" height="148" rx="6" strokeOpacity="0.4" />
          <rect x="128" y="76" width="224" height="148" rx="6" strokeOpacity="0.65" />
          <rect x="170" y="104" width="224" height="148" rx="6" strokeOpacity="0.92" />
          <line x1="170" y1="130" x2="394" y2="130" strokeOpacity="0.5" />
          <circle cx="186" cy="117" r="3" fill={d1} stroke="none" />
          <circle cx="198" cy="117" r="3" fill={d2} stroke="none" />
        </g>
      );
    case 1: // terminal-frame
      return (
        <g stroke={g} strokeWidth="1.3">
          <rect x="82" y="54" width="316" height="192" rx="8" />
          <line x1="82" y1="88" x2="398" y2="88" strokeOpacity="0.45" />
          <polyline points="114,124 134,140 114,156" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="150" y1="154" x2="254" y2="154" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="114" y1="190" x2="314" y2="190" strokeOpacity="0.45" />
          <line x1="114" y1="212" x2="236" y2="212" strokeOpacity="0.32" />
          <circle cx="104" cy="71" r="3" fill={d1} stroke="none" />
        </g>
      );
    case 2: // wireframe-card
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="82" y="50" width="150" height="122" rx="6" />
          <rect x="246" y="50" width="152" height="58" rx="6" />
          <rect x="246" y="120" width="152" height="130" rx="6" fill={d1} fillOpacity="0.1" />
          <rect x="82" y="184" width="150" height="66" rx="6" />
        </g>
      );
    case 3: // split-layout
      return (
        <g stroke={g} strokeWidth="1.25">
          <rect x="76" y="54" width="328" height="192" rx="6" strokeOpacity="0.58" />
          <line x1="204" y1="54" x2="204" y2="246" strokeOpacity="0.65" />
          <circle cx="140" cy="134" r="34" />
          <line x1="234" y1="102" x2="366" y2="102" strokeWidth="1.8" />
          <line x1="234" y1="138" x2="352" y2="138" strokeOpacity="0.55" />
          <line x1="234" y1="162" x2="332" y2="162" strokeOpacity="0.4" />
          <line x1="234" y1="198" x2="294" y2="198" strokeWidth="1.5" />
          <circle cx="140" cy="134" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 4: // code-braces
      return (
        <g stroke={g} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 164 68 C 142 68, 142 96, 142 124 C 142 142, 124 150, 114 150 C 124 150, 142 158, 142 176 C 142 204, 142 232, 164 232" />
          <path d="M 316 68 C 338 68, 338 96, 338 124 C 338 142, 356 150, 366 150 C 356 150, 338 158, 338 176 C 338 204, 338 232, 316 232" />
          <line x1="262" y1="84" x2="218" y2="216" strokeOpacity="0.72" />
          <circle cx="240" cy="150" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 5: // timeline-track
      return (
        <g stroke={g}>
          <line x1="68" y1="150" x2="412" y2="150" strokeWidth="1.3" />
          {[110, 196, 284, 370].map((x, i) => (
            <g key={x}>
              <line x1={x} y1="150" x2={x} y2={i % 2 === 0 ? 96 : 204} strokeWidth="1.1" strokeOpacity="0.68" />
              <circle cx={x} cy="150" r="5" fill={i === 2 ? d1 : d2} stroke="none" />
              <rect x={x - 28} y={i % 2 === 0 ? 68 : 204} width="56" height="24" rx="4" strokeWidth="1.1" strokeOpacity="0.7" />
            </g>
          ))}
        </g>
      );
    case 6: // kanban-lanes
      return (
        <g stroke={g} strokeWidth="1.2">
          {[88, 194, 300].map((x, col) => (
            <g key={x}>
              <rect x={x} y="54" width="92" height="192" rx="6" strokeOpacity="0.42" />
              <rect x={x + 10} y="74" width="72" height="36" rx="4" strokeOpacity="0.82" />
              <rect x={x + 10} y="120" width="72" height="44" rx="4" fill={col === 1 ? d1 : 'none'} fillOpacity="0.16" strokeOpacity="0.7" />
              {col !== 2 && <rect x={x + 10} y="174" width="72" height="36" rx="4" strokeOpacity="0.48" />}
            </g>
          ))}
        </g>
      );
    case 7: // mobile-frame
      return (
        <g stroke={g} strokeWidth="1.3">
          <rect x="176" y="38" width="128" height="224" rx="18" />
          <line x1="216" y1="54" x2="264" y2="54" strokeLinecap="round" strokeOpacity="0.6" />
          <rect x="192" y="76" width="96" height="62" rx="6" fill={d1} fillOpacity="0.12" />
          <line x1="194" y1="162" x2="286" y2="162" strokeOpacity="0.6" />
          <line x1="194" y1="184" x2="262" y2="184" strokeOpacity="0.4" />
          <line x1="218" y1="246" x2="262" y2="246" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 8: // cursor-trail
      return (
        <g stroke={g}>
          <path d="M 88 214 C 154 196, 178 102, 248 118 C 304 132, 316 84, 376 78" strokeWidth="1.2" strokeDasharray="4 6" strokeOpacity="0.68" />
          <polygon points="376,78 344,96 358,104 364,120" fill={d1} fillOpacity="0.28" strokeWidth="1.4" />
          <circle cx="248" cy="118" r="16" strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="88" cy="214" r="4" fill={d2} stroke="none" />
        </g>
      );
    default: // slider-deck
      return (
        <g stroke={g} strokeWidth="1.2">
          <rect x="64" y="88" width="96" height="124" rx="5" strokeOpacity="0.35" />
          <rect x="172" y="62" width="136" height="176" rx="6" strokeOpacity="0.95" />
          <rect x="320" y="88" width="96" height="124" rx="5" strokeOpacity="0.35" />
          <circle cx="240" cy="150" r="24" strokeOpacity="0.65" />
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
  }
}

function renderEditorial(v, g, d1, d2) {
  switch (v) {
    case 0: // archway
      return (
        <g stroke={g} strokeWidth="1.3">
          {[0, 1, 2, 3].map((k) => {
            const w = 104 - k * 20;
            return <path key={k} d={`M ${240 - w} 252 V 144 A ${w} ${w} 0 0 1 ${240 + w} 144 V 252`} strokeOpacity={0.32 + k * 0.2} />;
          })}
          <circle cx="240" cy="144" r="5" fill={d1} stroke="none" />
        </g>
      );
    case 1: // staircase
      return (
        <g stroke={g} strokeWidth="1.35">
          <polyline points="86,238 136,238 136,204 186,204 186,170 236,170 236,136 286,136 286,102 336,102 336,68 394,68" />
          <line x1="86" y1="238" x2="394" y2="68" strokeWidth="0.9" strokeDasharray="4 6" strokeOpacity="0.42" />
          <circle cx="394" cy="68" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 2: // ribbon-fold
      return (
        <g stroke={g} strokeWidth="1.3">
          <path d="M 76 196 C 146 66, 226 66, 240 150 C 254 234, 334 234, 404 104" strokeOpacity="0.92" />
          <path d="M 76 218 C 146 88, 226 88, 240 172 C 254 256, 334 256, 404 126" strokeOpacity="0.48" />
          <circle cx="240" cy="161" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    case 3: // pillar-colonade
      return (
        <g stroke={g} strokeWidth="1.2">
          <line x1="76" y1="68" x2="404" y2="68" strokeWidth="1.5" />
          <line x1="76" y1="232" x2="404" y2="232" strokeWidth="1.5" />
          {[116, 178, 240, 302, 364].map((x, i) => (
            <rect key={x} x={x - 12} y="78" width="24" height="144" strokeOpacity={0.35 + (i === 2 ? 0.58 : 0.25)} />
          ))}
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 4: // balance-scale
      return (
        <g stroke={g} strokeWidth="1.3">
          <line x1="240" y1="62" x2="240" y2="244" />
          <line x1="116" y1="112" x2="364" y2="112" />
          <circle cx="136" cy="164" r="28" strokeOpacity="0.72" />
          <circle cx="344" cy="164" r="28" strokeOpacity="0.72" />
          <line x1="136" y1="112" x2="136" y2="136" />
          <line x1="344" y1="112" x2="344" y2="136" />
          <circle cx="240" cy="112" r="5" fill={d1} stroke="none" />
        </g>
      );
    case 5: // hourglass
      return (
        <g stroke={g} strokeWidth="1.35">
          <line x1="158" y1="54" x2="322" y2="54" />
          <line x1="158" y1="246" x2="322" y2="246" />
          <path d="M 176 54 C 176 116, 240 132, 240 150 C 240 168, 176 184, 176 246" />
          <path d="M 304 54 C 304 116, 240 132, 240 150 C 240 168, 304 184, 304 246" />
          <circle cx="240" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 6: // infinity-band
      return (
        <g stroke={g} strokeWidth="1.5">
          <path d="M 240 150 C 194 84, 108 84, 108 150 C 108 216, 194 216, 240 150 C 286 84, 372 84, 372 150 C 372 216, 286 216, 240 150 Z" />
          <circle cx="154" cy="150" r="4" fill={d2} stroke="none" />
          <circle cx="326" cy="150" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 7: // folded-plane
      return (
        <g stroke={g} strokeWidth="1.25">
          <polygon points="84,218 176,72 256,218" strokeOpacity="0.62" />
          <polygon points="176,72 308,72 396,218 256,218" strokeOpacity="0.92" />
          <line x1="176" y1="72" x2="396" y2="218" strokeOpacity="0.35" strokeDasharray="4 4" />
          <circle cx="256" cy="218" r="4" fill={d1} stroke="none" />
        </g>
      );
    case 8: // eclipse-totem
      return (
        <g stroke={g} strokeWidth="1.25">
          <line x1="240" y1="36" x2="240" y2="264" strokeOpacity="0.45" />
          <circle cx="240" cy="96" r="34" />
          <polygon points="240,126 282,196 198,196" />
          <rect x="212" y="212" width="56" height="28" strokeOpacity="0.65" />
          <circle cx="240" cy="96" r="4.5" fill={d1} stroke="none" />
        </g>
      );
    default: // horizon-sun
      return (
        <g stroke={g}>
          <path d="M 156 178 A 84 84 0 0 1 324 178" strokeWidth="1.6" />
          <path d="M 192 178 A 48 48 0 0 1 288 178" strokeWidth="1" strokeOpacity="0.55" />
          <line x1="56" y1="178" x2="424" y2="178" strokeWidth="1.3" />
          {[196, 214, 232, 248].map((y, i) => (
            <line key={y} x1={96 + i * 32} y1={y} x2={384 - i * 32} y2={y} strokeWidth="1" strokeOpacity={0.58 - i * 0.12} />
          ))}
          <circle cx="240" cy="178" r="4.5" fill={d1} stroke="none" />
        </g>
      );
  }
}

export const ProjectArtwork = memo(function ProjectArtwork({ type, id, isLight = false }) {
  const gradId = `gs-${id}`;
  const stop1 = isLight ? '#ffffff' : '#e2e8f4';
  const stop2 = isLight ? '#cde3fc' : '#f5e6c4';
  const stop3 = isLight ? '#78b0f2' : '#f4be4c';
  const dotMain = isLight ? '#9ac6fa' : '#f4be4c';
  const dotAlt = isLight ? '#ffffff' : '#e6ecf6';
  const glow1 = isLight ? '#5a98e6' : '#f4be4c';
  const glow2 = isLight ? '#9ac4f5' : '#d8e2f0';
  const glowEnd = isLight ? '#0c1a30' : '#060608';

  const spec = PROJECT_ART_MAP[type] || PROJECT_ART_MAP.rings;
  const gRef = `url(#${gradId})`;

  let content = null;
  switch (spec.family) {
    case 'orbital':
      content = renderOrbital(spec.v, gRef, dotMain, dotAlt);
      break;
    case 'waves':
      content = renderWaves(spec.v, gRef, dotMain, dotAlt);
      break;
    case 'geometry':
      content = renderGeometry(spec.v, gRef, dotMain, dotAlt);
      break;
    case 'dials':
      content = renderDials(spec.v, gRef, dotMain, dotAlt);
      break;
    case 'data':
      content = renderData(spec.v, gRef, dotMain, dotAlt);
      break;
    case 'spirals':
      content = renderSpirals(spec.v, gRef, dotMain, dotAlt);
      break;
    case 'networks':
      content = renderNetworks(spec.v, gRef, dotMain, dotAlt);
      break;
    case 'optics':
      content = renderOptics(spec.v, gRef, dotMain, dotAlt);
      break;
    case 'interface':
      content = renderInterface(spec.v, gRef, dotMain, dotAlt);
      break;
    case 'editorial':
      content = renderEditorial(spec.v, gRef, dotMain, dotAlt);
      break;
    default:
      content = renderOrbital(0, gRef, dotMain, dotAlt);
  }

  return (
    <svg className="spiral-art" viewBox="0 0 480 300" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="480" y2="300">
          <stop offset="0%" stopColor={stop1} stopOpacity="0.96" />
          <stop offset="50%" stopColor={stop2} stopOpacity="0.90" />
          <stop offset="100%" stopColor={stop3} stopOpacity="0.96" />
        </linearGradient>
        <radialGradient id={`${gradId}-glow`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={glow1} stopOpacity={isLight ? '0.24' : '0.22'} />
          <stop offset="55%" stopColor={glow2} stopOpacity="0.06" />
          <stop offset="100%" stopColor={glowEnd} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="300" fill={`url(#${gradId}-glow)`} />
      {content}
    </svg>
  );
});

export default ProjectArtwork;
