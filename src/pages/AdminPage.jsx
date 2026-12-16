import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  adminLogin,
  adminLogout,
  adminMe,
  createProject,
  createSkill,
  deleteProject,
  deleteSkill,
  fetchProjects,
  fetchSettings,
  fetchSkills,
  getAdminToken,
  setAdminToken,
  updateProject,
  updateSettings,
  updateSkill,
} from '../api/portfolioApi.js';
import ArrowIcon from '../components/ArrowIcon.jsx';
import { ProjectArtwork } from '../components/ProjectArtwork.jsx';
import { SkillGlyph } from '../components/SkillGlyph.jsx';
import {
  PROJECT_ART_CATEGORIES,
  PROJECT_ART_MAP,
  PROJECT_ART_OPTIONS,
} from '../data/projects.js';
import {
  SKILL_CATEGORY_OPTIONS,
  SKILL_GLYPH_CATEGORIES,
  SKILL_GLYPH_MAP,
  SKILL_GLYPH_OPTIONS,
} from '../data/skills.js';
import { getProjectsStyleMeta, PROJECTS_STYLES } from '../data/projectStyles.js';
import { getSkillsStyleMeta, SKILLS_STYLES } from '../data/skillStyles.js';
import { useRouter } from '../router.jsx';
import { useTheme } from '../theme.jsx';

const EMPTY_SKILL = {
  name: '',
  category: 'Language',
  glyph: 'spark',
  focus: '',
  summary: '',
  capabilitiesText: '',
  toolsText: '',
  sortOrder: 0,
};

const EMPTY_PROJECT = {
  title: '',
  year: String(new Date().getFullYear()),
  art: 'rings',
  tagsText: '',
  summary: '',
  highlightsText: '',
  githubUrl: 'https://github.com/yanphayu',
  liveUrl: '',
  sortOrder: 0,
};

function skillToForm(skill) {
  return {
    name: skill.name || '',
    category: skill.category || 'Language',
    glyph: skill.glyph || 'spark',
    focus: skill.focus || '',
    summary: skill.summary || '',
    capabilitiesText: (skill.capabilities || []).join('\n'),
    toolsText: (skill.tools || []).join(', '),
    sortOrder: skill.sortOrder ?? 0,
  };
}

function projectToForm(project) {
  return {
    title: project.title || '',
    year: project.year || '2026',
    art: project.art || 'rings',
    tagsText: (project.tags || []).join(', '),
    summary: project.summary || '',
    highlightsText: (project.highlights || []).join('\n'),
    githubUrl: project.githubUrl || '',
    liveUrl: project.liveUrl || '',
    sortOrder: project.sortOrder ?? 0,
  };
}

function splitLines(text) {
  return text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitComma(text) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

const GlyphPicker = memo(function GlyphPicker({ value, isLight, onSelect }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILL_GLYPH_OPTIONS.filter((g) => {
      if (category !== 'All' && g.category !== category) return false;
      if (!q) return true;
      return (
        g.label.toLowerCase().includes(q) ||
        g.id.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const activeSpec = SKILL_GLYPH_MAP[value] || SKILL_GLYPH_OPTIONS[0];

  return (
    <div className="admin-picker-shell">
      <div className="admin-picker-head">
        <div className="admin-picker-current">
          <span className="admin-picker-preview">
            <SkillGlyph type={activeSpec.id} id="pick-cur-glyph" isLight={isLight} />
          </span>
          <div className="admin-picker-current-meta">
            <strong>{activeSpec.label}</strong>
            <span>{activeSpec.category}</span>
          </div>
        </div>
        <div className="admin-picker-search-wrap">
          <input
            type="search"
            className="admin-input admin-picker-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 100 icons..."
            aria-label="Search skill icon glyphs"
          />
          <span className="admin-picker-count">
            {filtered.length}/{SKILL_GLYPH_OPTIONS.length}
          </span>
        </div>
      </div>

      <div className="admin-picker-cats" role="tablist" aria-label="Skill icon categories">
        {SKILL_GLYPH_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            className={`admin-cat-pill${category === cat ? ' is-active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="admin-picker-empty">
          <span>No icon glyphs match &ldquo;{query}&rdquo;.</span>
          <button
            type="button"
            className="admin-ghost-btn admin-picker-reset"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
          >
            Reset
          </button>
        </div>
      ) : (
        <div className="admin-glyph-picker">
          {filtered.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`admin-glyph-btn${value === g.id ? ' is-active' : ''}`}
              onClick={() => onSelect(g.id)}
              title={`${g.label} (${g.category})`}
            >
              <SkillGlyph type={g.id} id={`pick-${g.id}`} isLight={isLight} />
              <span>{g.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

const ArtPicker = memo(function ArtPicker({ value, isLight, onSelect }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECT_ART_OPTIONS.filter((a) => {
      if (category !== 'All' && a.category !== category) return false;
      if (!q) return true;
      return (
        a.label.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const activeSpec = PROJECT_ART_MAP[value] || PROJECT_ART_OPTIONS[0];

  return (
    <div className="admin-picker-shell">
      <div className="admin-picker-head">
        <div className="admin-picker-current">
          <span className="admin-picker-preview admin-picker-preview--wide">
            <ProjectArtwork type={activeSpec.id} id="pick-cur-art" isLight={isLight} />
          </span>
          <div className="admin-picker-current-meta">
            <strong>{activeSpec.label}</strong>
            <span>{activeSpec.category}</span>
          </div>
        </div>
        <div className="admin-picker-search-wrap">
          <input
            type="search"
            className="admin-input admin-picker-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 100 artworks..."
            aria-label="Search project card artworks"
          />
          <span className="admin-picker-count">
            {filtered.length}/{PROJECT_ART_OPTIONS.length}
          </span>
        </div>
      </div>

      <div className="admin-picker-cats" role="tablist" aria-label="Project artwork categories">
        {PROJECT_ART_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            className={`admin-cat-pill${category === cat ? ' is-active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="admin-picker-empty">
          <span>No artworks match &ldquo;{query}&rdquo;.</span>
          <button
            type="button"
            className="admin-ghost-btn admin-picker-reset"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
          >
            Reset
          </button>
        </div>
      ) : (
        <div className="admin-art-picker">
          {filtered.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`admin-art-btn${value === a.id ? ' is-active' : ''}`}
              onClick={() => onSelect(a.id)}
              title={`${a.label} (${a.category})`}
            >
              <ProjectArtwork type={a.id} id={`pick-art-${a.id}`} isLight={isLight} />
              <span>{a.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

const SkillCardList = memo(function SkillCardList({
  skills,
  editingSkillId,
  confirmDeleteKey,
  saving,
  isLight,
  onEdit,
  onDelete,
}) {
  return (
    <div className="admin-card-list">
      {skills.map((skill) => {
        const selected = editingSkillId === skill.id;
        const confirming = confirmDeleteKey === `skill-${skill.id}`;
        return (
          <div key={skill.id} className={`admin-item-row${selected ? ' is-selected' : ''}`}>
            <button type="button" className="admin-item-main" onClick={() => onEdit(skill)}>
              <div className="admin-item-thumb">
                <SkillGlyph type={skill.glyph} id={`adm-s-${skill.id}`} isLight={isLight} />
              </div>
              <div className="admin-item-meta">
                <span className="admin-item-kicker">
                  {skill.num} · {skill.category}
                </span>
                <strong className="admin-item-title">{skill.name}</strong>
                <span className="admin-item-sub">{skill.focus}</span>
              </div>
            </button>
            <button
              type="button"
              className={`admin-danger-btn${confirming ? ' is-confirm' : ''}`}
              disabled={saving}
              onClick={() => onDelete(skill)}
            >
              {confirming ? 'Confirm?' : 'Delete'}
            </button>
          </div>
        );
      })}
    </div>
  );
});

const ProjectCardList = memo(function ProjectCardList({
  projects,
  editingProjectId,
  confirmDeleteKey,
  saving,
  isLight,
  onEdit,
  onDelete,
}) {
  return (
    <div className="admin-card-list">
      {projects.map((project) => {
        const selected = editingProjectId === project.id;
        const confirming = confirmDeleteKey === `project-${project.id}`;
        return (
          <div key={project.id} className={`admin-item-row${selected ? ' is-selected' : ''}`}>
            <button type="button" className="admin-item-main" onClick={() => onEdit(project)}>
              <div className="admin-item-thumb admin-item-thumb--wide">
                <ProjectArtwork type={project.art} id={`adm-p-${project.id}`} isLight={isLight} />
              </div>
              <div className="admin-item-meta">
                <span className="admin-item-kicker">
                  {project.num} · {project.year}
                </span>
                <strong className="admin-item-title">{project.title}</strong>
                <span className="admin-item-sub">{(project.tags || []).join(' · ')}</span>
              </div>
            </button>
            <button
              type="button"
              className={`admin-danger-btn${confirming ? ' is-confirm' : ''}`}
              disabled={saving}
              onClick={() => onDelete(project)}
            >
              {confirming ? 'Confirm?' : 'Delete'}
            </button>
          </div>
        );
      })}
    </div>
  );
});

function SidebarIcon({ name }) {
  switch (name) {
    case 'skills':
      return (
        <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <circle cx="10" cy="10" r="7.2" />
          <ellipse cx="10" cy="10" rx="7.2" ry="2.8" />
          <ellipse cx="10" cy="10" rx="2.8" ry="7.2" />
        </svg>
      );
    case 'projects':
      return (
        <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <rect x="3" y="4.2" width="10.5" height="8" rx="1.6" />
          <path d="M6.5 15.8 H15.4 A1.6 1.6 0 0 0 17 14.2 V7.8" strokeLinecap="round" />
        </svg>
      );
    case 'shader':
      return (
        <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <polygon points="10,2.6 17,15.8 3,15.8" strokeLinejoin="round" />
          <line x1="10" y1="2.6" x2="10" y2="15.8" strokeOpacity="0.65" />
          <circle cx="10" cy="11.2" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <path d="M3.5 9.2 L10 3.8 L16.5 9.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.5 8.5 V16 H14.5 V8.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'theme':
      return (
        <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <circle cx="10" cy="10" r="4" />
          <path d="M10 2.5 V4.4 M10 15.6 V17.5 M2.5 10 H4.4 M15.6 10 H17.5 M4.7 4.7 L6 6 M14 14 L15.3 15.3 M15.3 4.7 L14 6 M6 14 L4.7 15.3" strokeLinecap="round" />
        </svg>
      );
    case 'logout':
      return (
        <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <path d="M8.5 3.5 H4.8 A1.3 1.3 0 0 0 3.5 4.8 V15.2 A1.3 1.3 0 0 0 4.8 16.5 H8.5" strokeLinecap="round" />
          <path d="M12.5 6.8 L16 10 L12.5 13.2 M8 10 H15.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'menu':
      return (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <line x1="3" y1="6" x2="17" y2="6" strokeLinecap="round" />
          <line x1="3" y1="10" x2="17" y2="10" strokeLinecap="round" />
          <line x1="3" y1="14" x2="17" y2="14" strokeLinecap="round" />
        </svg>
      );
    case 'close':
      return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <line x1="5" y1="5" x2="15" y2="15" strokeLinecap="round" />
          <line x1="15" y1="5" x2="5" y2="15" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

function YpMark() {
  return (
    <svg viewBox="0 0 36 36" width="26" height="26" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="34" height="34" rx="8" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.45" />
      <path d="M9.5 11.5 L15 18.8 V25.5 M20.5 11.5 L15 18.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 25.5 V11.5 H25.2 C27.4 11.5 28.6 12.8 28.6 14.9 C28.6 17 27.4 18.3 25.2 18.3 H21" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const SkillStylePreview = memo(function SkillStylePreview({ styleId, isLight = false }) {
  const gradId = `st-${styleId}`;
  const s1 = isLight ? '#ffffff' : '#e4eaf6';
  const s2 = isLight ? '#c8e0fc' : '#f5e4bc';
  const s3 = isLight ? '#72aef2' : '#f4be4c';
  const accent = isLight ? '#9ac6fa' : '#f4be4c';
  const cardFill = isLight ? 'rgba(130, 184, 248, 0.22)' : 'rgba(244, 190, 76, 0.16)';

  return (
    <svg className="admin-style-svg" viewBox="0 0 320 176" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="320" y2="176">
          <stop offset="0%" stopColor={s1} stopOpacity="0.96" />
          <stop offset="50%" stopColor={s2} stopOpacity="0.88" />
          <stop offset="100%" stopColor={s3} stopOpacity="0.96" />
        </linearGradient>
        <radialGradient id={`${gradId}-bg`} cx="50%" cy="50%" r="58%">
          <stop offset="0%" stopColor={accent} stopOpacity={isLight ? '0.24' : '0.20'} />
          <stop offset="100%" stopColor={isLight ? '#0c1a30' : '#08080c'} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="176" fill={`url(#${gradId}-bg)`} />

      {styleId === 'sphere' && (
        <g stroke={`url(#${gradId})`}>
          <circle cx="160" cy="88" r="56" strokeWidth="0.9" strokeOpacity="0.28" strokeDasharray="3 5" />
          <ellipse cx="160" cy="88" rx="56" ry="22" strokeWidth="0.9" strokeOpacity="0.32" />
          <ellipse cx="160" cy="88" rx="22" ry="56" strokeWidth="0.9" strokeOpacity="0.32" />
          {[
            [114, 54, 22, 16, 0.55],
            [184, 48, 24, 17, 0.65],
            [98, 92, 24, 17, 0.72],
            [198, 90, 24, 17, 0.75],
            [128, 118, 22, 16, 0.6],
            [172, 120, 22, 16, 0.58],
            [144, 72, 32, 24, 1],
          ].map(([x, y, w, h, op], idx) => (
            <rect
              key={idx}
              x={x}
              y={y}
              width={w}
              height={h}
              rx="3"
              fill={idx === 6 ? cardFill : 'none'}
              strokeWidth={idx === 6 ? 1.4 : 1}
              strokeOpacity={op}
            />
          ))}
        </g>
      )}

      {styleId === 'aurora-helix' && (
        <g stroke={`url(#${gradId})`}>
          <path d="M18 92 C72 22, 134 152, 190 82 S266 26, 304 94" strokeWidth="1.4" strokeOpacity="0.88" />
          <path d="M18 82 C72 152, 134 22, 190 92 S266 150, 304 82" strokeWidth="1.2" strokeOpacity="0.58" />
          <path d="M18 68 C78 12, 140 130, 196 64 S270 16, 304 72" strokeWidth="0.8" strokeOpacity="0.32" />
          {[56, 108, 160, 212, 264].map((x, idx) => {
            const y = idx % 2 === 0 ? 60 : 104;
            return (
              <g key={x}>
                <line x1={x} y1="54" x2={x} y2="122" strokeWidth="0.7" strokeOpacity="0.28" />
                <rect x={x - 14} y={y - 10} width="28" height="20" rx="3" fill={idx === 2 ? cardFill : 'none'} strokeWidth={idx === 2 ? 1.35 : 1} strokeOpacity={idx === 2 ? 0.98 : 0.72} />
              </g>
            );
          })}
        </g>
      )}

      {styleId === 'cyber-grid' && (
        <g stroke={`url(#${gradId})`}>
          <line x1="16" y1="86" x2="304" y2="86" strokeWidth="1.2" strokeOpacity="0.72" />
          {[42, 92, 140, 180, 228, 278].map((x) => (
            <line key={x} x1="160" y1="86" x2={x} y2="170" strokeWidth="0.8" strokeOpacity="0.34" />
          ))}
          {[100, 118, 140, 164].map((y, idx) => (
            <line key={y} x1={38 - idx * 8} y1={y} x2={282 + idx * 8} y2={y} strokeWidth="0.8" strokeOpacity={0.22 + idx * 0.14} />
          ))}
          <rect x="64" y="64" width="32" height="24" rx="3" strokeWidth="1" strokeOpacity="0.5" />
          <rect x="224" y="64" width="32" height="24" rx="3" strokeWidth="1" strokeOpacity="0.5" />
          <rect x="102" y="56" width="38" height="30" rx="3" strokeWidth="1.15" strokeOpacity="0.78" />
          <rect x="180" y="56" width="38" height="30" rx="3" strokeWidth="1.15" strokeOpacity="0.78" />
          <rect x="137" y="48" width="46" height="36" rx="4" fill={cardFill} strokeWidth="1.5" strokeOpacity="0.98" />
        </g>
      )}

      {styleId === 'orbital-rings' && (
        <g stroke={`url(#${gradId})`}>
          <ellipse cx="160" cy="88" rx="122" ry="48" strokeWidth="1.1" strokeOpacity="0.45" strokeDasharray="4 4" />
          <ellipse cx="160" cy="88" rx="84" ry="34" strokeWidth="1.35" strokeOpacity="0.82" />
          <ellipse cx="160" cy="88" rx="46" ry="18" strokeWidth="1" strokeOpacity="0.5" />
          <circle cx="160" cy="88" r="4" fill={accent} stroke="none" />
          {[
            [68, 72, 26, 18, 0.72],
            [226, 70, 26, 18, 0.72],
            [118, 46, 24, 17, 0.6],
            [178, 114, 30, 22, 0.98],
            [102, 110, 26, 19, 0.85],
          ].map(([x, y, w, h, op], idx) => (
            <rect key={idx} x={x} y={y} width={w} height={h} rx="3" fill={idx === 3 ? cardFill : 'none'} strokeWidth={idx === 3 ? 1.4 : 1} strokeOpacity={op} />
          ))}
        </g>
      )}

      {styleId === 'liquid-wave' && (
        <g stroke={`url(#${gradId})`}>
          <path d="M16 54 Q96 28, 168 58 T304 52" strokeWidth="0.9" strokeOpacity="0.34" />
          <path d="M16 94 Q104 68, 172 98 T304 90" strokeWidth="1.1" strokeOpacity="0.48" />
          <path d="M16 134 Q96 108, 168 136 T304 128" strokeWidth="0.9" strokeOpacity="0.34" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const wave = Math.sin(c * 1.1 + r * 0.9) * 6;
              const isCenter = r === 1 && c === 2;
              return (
                <rect
                  key={`${r}-${c}`}
                  x={56 + c * 58}
                  y={36 + r * 40 + wave}
                  width="36"
                  height="24"
                  rx="3"
                  fill={isCenter ? cardFill : 'none'}
                  strokeWidth={isCenter ? 1.45 : 1}
                  strokeOpacity={isCenter ? 0.98 : 0.65}
                />
              );
            })
          )}
        </g>
      )}

      {styleId === 'vortex-tunnel' && (
        <g stroke={`url(#${gradId})`}>
          {[18, 36, 58, 84, 114].map((r, idx) => (
            <ellipse key={r} cx="160" cy="88" rx={r} ry={r * 0.62} strokeWidth={0.85 + idx * 0.14} strokeOpacity={0.22 + idx * 0.15} />
          ))}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={160 + Math.cos(rad) * 18}
                y1={88 + Math.sin(rad) * 11}
                x2={160 + Math.cos(rad) * 126}
                y2={88 + Math.sin(rad) * 78}
                strokeWidth="0.7"
                strokeOpacity="0.22"
              />
            );
          })}
          <rect x="148" y="80" width="24" height="16" rx="2.5" strokeWidth="0.9" strokeOpacity="0.52" />
          <rect x="92" y="54" width="32" height="22" rx="3" strokeWidth="1.15" strokeOpacity="0.78" />
          <rect x="196" y="98" width="38" height="26" rx="3.5" fill={cardFill} strokeWidth="1.45" strokeOpacity="0.98" />
          <circle cx="160" cy="88" r="3.5" fill={accent} stroke="none" />
        </g>
      )}
    </svg>
  );
});

const ProjectStylePreview = memo(function ProjectStylePreview({ styleId, isLight = false }) {
  const gradId = `pst-${styleId}`;
  const s1 = isLight ? '#ffffff' : '#e4eaf6';
  const s2 = isLight ? '#c8e0fc' : '#f5e4bc';
  const s3 = isLight ? '#72aef2' : '#f4be4c';
  const accent = isLight ? '#9ac6fa' : '#f4be4c';
  const cardFill = isLight ? 'rgba(130, 184, 248, 0.22)' : 'rgba(244, 190, 76, 0.16)';

  return (
    <svg className="admin-style-svg" viewBox="0 0 320 176" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="320" y2="176">
          <stop offset="0%" stopColor={s1} stopOpacity="0.96" />
          <stop offset="50%" stopColor={s2} stopOpacity="0.88" />
          <stop offset="100%" stopColor={s3} stopOpacity="0.96" />
        </linearGradient>
        <radialGradient id={`${gradId}-bg`} cx="50%" cy="50%" r="58%">
          <stop offset="0%" stopColor={accent} stopOpacity={isLight ? '0.24' : '0.20'} />
          <stop offset="100%" stopColor={isLight ? '#0c1a30' : '#08080c'} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="176" fill={`url(#${gradId}-bg)`} />

      {styleId === 'spiral' && (
        <g stroke={`url(#${gradId})`}>
          <path d="M160 88 m0 -8 a8 8 0 1 1 -8 8 a16 16 0 1 1 16 16 a28 28 0 1 1 -28 -28 a46 46 0 1 1 46 46 a70 70 0 1 1 -70 -70" strokeWidth="0.95" strokeOpacity="0.42" />
          <rect x="64" y="42" width="44" height="28" rx="3" strokeWidth="0.95" strokeOpacity="0.46" transform="rotate(-7 86 56)" />
          <rect x="212" y="102" width="46" height="30" rx="3" strokeWidth="1.05" strokeOpacity="0.62" transform="rotate(6 235 117)" />
          <rect x="122" y="64" width="76" height="48" rx="4" fill={cardFill} strokeWidth="1.45" strokeOpacity="0.98" />
        </g>
      )}

      {styleId === 'prism-deck' && (
        <g stroke={`url(#${gradId})`}>
          <polygon points="160,26 218,88 160,150 102,88" strokeWidth="0.9" strokeOpacity="0.32" />
          <line x1="20" y1="120" x2="300" y2="56" strokeWidth="0.85" strokeOpacity="0.34" />
          <line x1="20" y1="62" x2="300" y2="114" strokeWidth="0.85" strokeOpacity="0.28" />
          <polygon points="44,64 78,56 78,120 44,112" strokeWidth="0.95" strokeOpacity="0.48" />
          <polygon points="84,56 122,48 122,128 84,120" strokeWidth="1.1" strokeOpacity="0.74" />
          <polygon points="276,64 242,56 242,120 276,112" strokeWidth="0.95" strokeOpacity="0.48" />
          <polygon points="236,56 198,48 198,128 236,120" strokeWidth="1.1" strokeOpacity="0.74" />
          <rect x="126" y="54" width="68" height="68" rx="4" fill={cardFill} strokeWidth="1.5" strokeOpacity="0.98" />
        </g>
      )}

      {styleId === 'architect-planes' && (
        <g stroke={`url(#${gradId})`}>
          {[0, 1, 2, 3, 4].map((k) => (
            <line key={k} x1={20 + k * 56} y1="164" x2={140 + k * 56} y2="14" strokeWidth="0.7" strokeOpacity="0.22" />
          ))}
          <line x1="26" y1="138" x2="294" y2="34" strokeWidth="1.0" strokeOpacity="0.48" strokeDasharray="4 4" />
          <rect x="206" y="28" width="54" height="34" rx="3" strokeWidth="0.95" strokeOpacity="0.42" />
          <rect x="166" y="50" width="62" height="40" rx="3" strokeWidth="1.1" strokeOpacity="0.68" />
          <rect x="120" y="70" width="76" height="48" rx="4" fill={cardFill} strokeWidth="1.5" strokeOpacity="0.98" />
          <rect x="74" y="102" width="62" height="40" rx="3" strokeWidth="1.1" strokeOpacity="0.64" />
        </g>
      )}

      {styleId === 'celestial-arc' && (
        <g stroke={`url(#${gradId})`}>
          <circle cx="160" cy="88" r="56" strokeWidth="1.1" strokeOpacity="0.48" />
          <path d="M28 118 Q160 36 292 118" strokeWidth="0.95" strokeOpacity="0.38" strokeDasharray="3 5" />
          <circle cx="204" cy="52" r="3" fill={accent} stroke="none" />
          <rect x="44" y="84" width="44" height="28" rx="3" strokeWidth="0.95" strokeOpacity="0.48" transform="rotate(-14 66 98)" />
          <rect x="232" y="84" width="44" height="28" rx="3" strokeWidth="0.95" strokeOpacity="0.48" transform="rotate(14 254 98)" />
          <rect x="122" y="58" width="76" height="48" rx="4" fill={cardFill} strokeWidth="1.5" strokeOpacity="0.98" />
        </g>
      )}

      {styleId === 'liquid-ribbon' && (
        <g stroke={`url(#${gradId})`}>
          <path d="M12 66 C82 22, 146 122, 222 68 S286 38, 308 72" strokeWidth="0.9" strokeOpacity="0.34" />
          <path d="M12 96 C82 52, 146 152, 222 98 S286 68, 308 102" strokeWidth="1.15" strokeOpacity="0.52" />
          <path d="M12 126 C82 82, 146 172, 222 128 S286 98, 308 132" strokeWidth="0.9" strokeOpacity="0.34" />
          <rect x="48" y="48" width="48" height="30" rx="3" strokeWidth="1" strokeOpacity="0.58" transform="rotate(-8 72 63)" />
          <rect x="122" y="66" width="76" height="48" rx="4" fill={cardFill} strokeWidth="1.5" strokeOpacity="0.98" />
          <rect x="224" y="88" width="48" height="30" rx="3" strokeWidth="1" strokeOpacity="0.58" transform="rotate(8 248 103)" />
        </g>
      )}

      {styleId === 'tesla-arc' && (
        <g stroke={`url(#${gradId})`}>
          <polyline points="14,88 46,74 72,96 106,66 124,84" strokeWidth="1.45" strokeOpacity="0.95" strokeLinejoin="round" />
          <polyline points="196,84 222,64 248,98 278,72 306,88" strokeWidth="1.45" strokeOpacity="0.95" strokeLinejoin="round" />
          <polyline points="16,104 54,118 92,98 122,106" strokeWidth="0.95" strokeOpacity="0.52" strokeLinejoin="round" />
          <polyline points="198,106 232,118 268,94 304,104" strokeWidth="0.95" strokeOpacity="0.52" strokeLinejoin="round" />
          <polyline points="160,18 152,40 166,48 158,64" strokeWidth="1.1" strokeOpacity="0.72" strokeLinejoin="round" />
          <circle cx="18" cy="88" r="3.5" fill={accent} stroke="none" />
          <circle cx="302" cy="88" r="3.5" fill={accent} stroke="none" />
          <rect x="46" y="42" width="46" height="28" rx="3" strokeWidth="0.95" strokeOpacity="0.52" transform="rotate(-5 69 56)" />
          <rect x="228" y="106" width="46" height="28" rx="3" strokeWidth="0.95" strokeOpacity="0.52" transform="rotate(5 251 120)" />
          <rect x="122" y="64" width="76" height="48" rx="4" fill={cardFill} strokeWidth="1.55" strokeOpacity="0.98" />
        </g>
      )}

      {styleId === 'museum-rotunda' && (
        <g stroke={`url(#${gradId})`}>
          {/* Curved inner column on left + sweeping concave outer exhibition wall */}
          <path d="M16 18 C62 24, 80 42, 82 146" strokeWidth="1.1" strokeOpacity="0.48" />
          <path d="M82 146 Q160 118, 306 156" strokeWidth="0.9" strokeOpacity="0.42" />
          <path d="M82 32 Q165 44, 306 16" strokeWidth="0.85" strokeOpacity="0.32" />
          {/* Curved-wall framed artworks receding around the rotunda */}
          <polygon points="104,74 128,72 128,108 104,110" strokeWidth="0.95" strokeOpacity="0.48" />
          <polygon points="142,66 178,62 178,114 142,114" strokeWidth="1.15" strokeOpacity="0.72" />
          <polygon points="194,54 246,46 246,122 194,118" fill={cardFill} strokeWidth="1.45" strokeOpacity="0.98" />
          <polygon points="262,40 302,28 302,134 262,126" strokeWidth="1.1" strokeOpacity="0.78" />
        </g>
      )}
    </svg>
  );
});

export default function AdminPage({
  skillsStyle = 'sphere',
  onChangeSkillsStyle,
  projectsStyle = 'spiral',
  onChangeProjectsStyle,
}) {
  const { navigate } = useRouter();
  const { theme, setTheme } = useTheme();
  const isLight = theme === 'sapphire';
  const activeStyleMeta = getSkillsStyleMeta(skillsStyle);
  const activeProjectStyleMeta = getProjectsStyleMeta(projectsStyle);

  const [authState, setAuthState] = useState('checking'); // checking | guest | authed
  const [adminUser, setAdminUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('yanphayu@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [tab, setTab] = useState('skills'); // skills | projects | skills-style | projects-style
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [savingStyleId, setSavingStyleId] = useState('');

  const [editingSkillId, setEditingSkillId] = useState(null); // null = new
  const [skillForm, setSkillForm] = useState(EMPTY_SKILL);

  const [editingProjectId, setEditingProjectId] = useState(null); // null = new
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);

  const [confirmDeleteKey, setConfirmDeleteKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const showNotice = useCallback((type, text) => {
    setNotice({ type, text });
  }, []);

  const handleApiError = useCallback(
    (err, fallback) => {
      if (err?.status === 401) {
        setAdminToken('');
        setAdminUser(null);
        setAuthState('guest');
        setLoginError('Session expired. Please sign in again.');
        return;
      }
      showNotice('error', err?.message || fallback);
    },
    [showNotice]
  );

  useEffect(() => {
    if (!notice.text) return undefined;
    const t = window.setTimeout(() => setNotice({ type: '', text: '' }), 3200);
    return () => window.clearTimeout(t);
  }, [notice]);

  const loadCollections = useCallback(async () => {
    setLoadingData(true);
    try {
      const [sList, pList, settings] = await Promise.all([
        fetchSkills(),
        fetchProjects(),
        fetchSettings().catch(() => null),
      ]);
      setSkills(sList);
      setProjects(pList);
      if (settings?.skillsStyle) {
        onChangeSkillsStyle?.(settings.skillsStyle);
      }
      if (settings?.projectsStyle) {
        onChangeProjectsStyle?.(settings.projectsStyle);
      }
    } catch (err) {
      showNotice('error', err.message || 'Could not load collections from Laravel API.');
    } finally {
      setLoadingData(false);
    }
  }, [onChangeProjectsStyle, onChangeSkillsStyle, showNotice]);

  const handleSelectSkillsStyle = useCallback(
    async (style) => {
      if (savingStyleId) return;
      const prevStyle = skillsStyle;
      onChangeSkillsStyle?.(style.id);
      setSavingStyleId(`skills-${style.id}`);
      try {
        const saved = await updateSettings({ skillsStyle: style.id });
        if (saved?.skillsStyle) {
          onChangeSkillsStyle?.(saved.skillsStyle);
        }
        showNotice('ok', `Skills showcase switched to "${style.name}"`);
      } catch (err) {
        onChangeSkillsStyle?.(prevStyle);
        handleApiError(err, 'Could not save Skills WebGL style.');
      } finally {
        setSavingStyleId('');
      }
    },
    [handleApiError, onChangeSkillsStyle, savingStyleId, showNotice, skillsStyle]
  );

  const handleSelectProjectsStyle = useCallback(
    async (style) => {
      if (savingStyleId) return;
      const prevStyle = projectsStyle;
      onChangeProjectsStyle?.(style.id);
      setSavingStyleId(`projects-${style.id}`);
      try {
        const saved = await updateSettings({ projectsStyle: style.id });
        if (saved?.projectsStyle) {
          onChangeProjectsStyle?.(saved.projectsStyle);
        }
        showNotice('ok', `Projects showcase switched to "${style.name}"`);
      } catch (err) {
        onChangeProjectsStyle?.(prevStyle);
        handleApiError(err, 'Could not save Projects WebGL style.');
      } finally {
        setSavingStyleId('');
      }
    },
    [handleApiError, onChangeProjectsStyle, projectsStyle, savingStyleId, showNotice]
  );

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setAuthState('guest');
      return;
    }
    adminMe()
      .then((res) => {
        setAdminUser(res.user);
        setAuthState('authed');
        loadCollections();
      })
      .catch(() => {
        setAuthState('guest');
      });
  }, [loadCollections]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    try {
      const res = await adminLogin(loginEmail.trim(), loginPassword);
      setAdminUser(res.user);
      setLoginPassword('');
      setAuthState('authed');
      await loadCollections();
    } catch (err) {
      setLoginError(err.message || 'Sign in failed. Make sure Laravel API is running.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    setAdminUser(null);
    setAuthState('guest');
  };

  // ---------- Skills handlers ----------
  const startNewSkill = () => {
    setEditingSkillId(null);
    setConfirmDeleteKey('');
    setSkillForm({
      ...EMPTY_SKILL,
      sortOrder: skills.length + 1,
    });
  };

  const startEditSkill = useCallback((skill) => {
    setEditingSkillId(skill.id);
    setConfirmDeleteKey('');
    setSkillForm(skillToForm(skill));
  }, []);

  const handleSelectGlyph = useCallback((glyph) => {
    setSkillForm((f) => ({ ...f, glyph }));
  }, []);

  const handleSelectArt = useCallback((art) => {
    setProjectForm((f) => ({ ...f, art }));
  }, []);

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    const capabilities = splitLines(skillForm.capabilitiesText);
    const tools = splitComma(skillForm.toolsText);
    if (!skillForm.name.trim() || !skillForm.summary.trim()) {
      showNotice('error', 'Name and overview summary are required.');
      return;
    }
    if (capabilities.length === 0 || tools.length === 0) {
      showNotice('error', 'Add at least one capability line and one tool.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: skillForm.name.trim(),
        category: skillForm.category.trim() || 'Language',
        glyph: skillForm.glyph,
        focus: skillForm.focus.trim(),
        summary: skillForm.summary.trim(),
        capabilities,
        tools,
        sortOrder: Number(skillForm.sortOrder) || 0,
      };
      if (editingSkillId) {
        const updated = await updateSkill(editingSkillId, payload);
        await loadCollections();
        setEditingSkillId(updated.id);
        setSkillForm(skillToForm(updated));
        showNotice('ok', `Updated "${updated.name}"`);
      } else {
        const created = await createSkill(payload);
        await loadCollections();
        setEditingSkillId(created.id);
        setSkillForm(skillToForm(created));
        showNotice('ok', `Added "${created.name}"`);
      }
    } catch (err) {
      handleApiError(err, 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSkill = useCallback(
    async (skill) => {
      const key = `skill-${skill.id}`;
      if (confirmDeleteKey !== key) {
        setConfirmDeleteKey(key);
        return;
      }
      setSaving(true);
      try {
        await deleteSkill(skill.id);
        if (editingSkillId === skill.id) {
          setEditingSkillId(null);
          setSkillForm(EMPTY_SKILL);
        }
        setConfirmDeleteKey('');
        await loadCollections();
        showNotice('ok', `Deleted "${skill.name}"`);
      } catch (err) {
        handleApiError(err, 'Failed to delete skill.');
      } finally {
        setSaving(false);
      }
    },
    [confirmDeleteKey, editingSkillId, loadCollections, showNotice]
  );

  // ---------- Projects handlers ----------
  const startNewProject = () => {
    setEditingProjectId(null);
    setConfirmDeleteKey('');
    setProjectForm({
      ...EMPTY_PROJECT,
      sortOrder: projects.length + 1,
    });
  };

  const startEditProject = useCallback((project) => {
    setEditingProjectId(project.id);
    setConfirmDeleteKey('');
    setProjectForm(projectToForm(project));
  }, []);

  const handleSaveProject = async (e) => {
    e.preventDefault();
    const tags = splitComma(projectForm.tagsText);
    const highlights = splitLines(projectForm.highlightsText);
    if (!projectForm.title.trim() || !projectForm.summary.trim()) {
      showNotice('error', 'Title and overview summary are required.');
      return;
    }
    if (tags.length === 0 || highlights.length === 0) {
      showNotice('error', 'Add at least one stack tag and one highlight line.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: projectForm.title.trim(),
        year: projectForm.year.trim() || '2026',
        art: projectForm.art,
        tags,
        summary: projectForm.summary.trim(),
        highlights,
        githubUrl: projectForm.githubUrl.trim(),
        liveUrl: projectForm.liveUrl.trim(),
        sortOrder: Number(projectForm.sortOrder) || 0,
      };
      if (editingProjectId) {
        const updated = await updateProject(editingProjectId, payload);
        await loadCollections();
        setEditingProjectId(updated.id);
        setProjectForm(projectToForm(updated));
        showNotice('ok', `Updated "${updated.title}"`);
      } else {
        const created = await createProject(payload);
        await loadCollections();
        setEditingProjectId(created.id);
        setProjectForm(projectToForm(created));
        showNotice('ok', `Added "${created.title}"`);
      }
    } catch (err) {
      handleApiError(err, 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = useCallback(
    async (project) => {
      const key = `project-${project.id}`;
      if (confirmDeleteKey !== key) {
        setConfirmDeleteKey(key);
        return;
      }
      setSaving(true);
      try {
        await deleteProject(project.id);
        if (editingProjectId === project.id) {
          setEditingProjectId(null);
          setProjectForm(EMPTY_PROJECT);
        }
        setConfirmDeleteKey('');
        await loadCollections();
        showNotice('ok', `Deleted "${project.title}"`);
      } catch (err) {
        handleApiError(err, 'Failed to delete project.');
      } finally {
        setSaving(false);
      }
    },
    [confirmDeleteKey, editingProjectId, loadCollections, showNotice]
  );

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen]);

  const selectTab = (nextTab) => {
    setTab(nextTab);
    setConfirmDeleteKey('');
    setSidebarOpen(false);
  };

  return (
    <main
      className={`admin-page${authState === 'authed' ? ' admin-page--shell' : ''}`}
      aria-label="Portfolio CMS Admin"
    >
      {authState !== 'authed' && (
        <div className="admin-guest-bar">
          <button type="button" className="admin-ghost-btn" onClick={() => navigate('/')}>
            <ArrowIcon dir="left" size={12} />
            <span>Back to Portfolio</span>
          </button>
          <button
            type="button"
            className="admin-ghost-btn"
            onClick={() => setTheme(isLight ? 'gold' : 'sapphire')}
            title="Preview theme"
          >
            <SidebarIcon name="theme" />
            <span>{isLight ? 'Gold Theme' : 'White Theme'}</span>
          </button>
        </div>
      )}

      {authState === 'checking' && (
        <section className="admin-auth-wrap">
          <div className="admin-panel admin-auth-panel">
            <p className="admin-muted">Checking admin session...</p>
          </div>
        </section>
      )}

      {authState === 'guest' && (
        <section className="admin-auth-wrap">
          <form className="admin-panel admin-auth-panel" onSubmit={handleLogin}>
            <span className="editorial-eyebrow">Laravel Sanctum CMS</span>
            <h1 className="editorial-title admin-auth-title">ADMIN SIGN IN</h1>
            <p className="admin-muted">
              Sign in to add, edit, reorder, or delete your Skill and Project cards.
            </p>

            {loginError && <div className="admin-error">{loginError}</div>}

            <label className="admin-field">
              <span className="admin-label">Email</span>
              <input
                type="email"
                className="admin-input"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </label>

            <label className="admin-field">
              <span className="admin-label">Password</span>
              <input
                type="password"
                className="admin-input"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Enter admin password"
                required
              />
            </label>

            <button type="submit" className="admin-primary-btn" disabled={loginBusy}>
              {loginBusy ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </section>
      )}

      {authState === 'authed' && (
        <div className="admin-shell">
          <div
            className={`admin-sidebar-backdrop${sidebarOpen ? ' is-open' : ''}`}
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />

          <aside
            className={`admin-sidebar${sidebarOpen ? ' is-open' : ''}`}
            aria-label="Admin Navigation"
          >
            <div className="admin-sidebar-head">
              <div className="admin-sidebar-brand">
                <span className="admin-sidebar-logo">
                  <YpMark />
                </span>
                <div className="admin-sidebar-brand-text">
                  <strong>YP CMS</strong>
                  <span>Portfolio Studio</span>
                </div>
              </div>
              <button
                type="button"
                className="admin-sidebar-close"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
              >
                <SidebarIcon name="close" />
              </button>
            </div>

            <div className="admin-sidebar-scroll">
              <div className="admin-sidebar-group">
                <span className="admin-sidebar-label">Collections</span>
                <nav className="admin-sidebar-nav" aria-label="Collections">
                  <button
                    type="button"
                    className={`admin-nav-item${tab === 'skills' ? ' is-active' : ''}`}
                    onClick={() => selectTab('skills')}
                  >
                    <span className="admin-nav-left">
                      <SidebarIcon name="skills" />
                      <span>Skills</span>
                    </span>
                    <span className="admin-nav-badge">{skills.length}</span>
                  </button>
                  <button
                    type="button"
                    className={`admin-nav-item${tab === 'projects' ? ' is-active' : ''}`}
                    onClick={() => selectTab('projects')}
                  >
                    <span className="admin-nav-left">
                      <SidebarIcon name="projects" />
                      <span>Projects</span>
                    </span>
                    <span className="admin-nav-badge">{projects.length}</span>
                  </button>
                </nav>
              </div>

              <div className="admin-sidebar-group">
                <span className="admin-sidebar-label">Showcase</span>
                <nav className="admin-sidebar-nav" aria-label="WebGL Showcase Styles">
                  <button
                    type="button"
                    className={`admin-nav-item${tab === 'skills-style' ? ' is-active' : ''}`}
                    onClick={() => selectTab('skills-style')}
                  >
                    <span className="admin-nav-left">
                      <SidebarIcon name="shader" />
                      <span>Skills Style</span>
                    </span>
                    <span className="admin-nav-badge">{SKILLS_STYLES.length}</span>
                  </button>
                  <button
                    type="button"
                    className={`admin-nav-item${tab === 'projects-style' ? ' is-active' : ''}`}
                    onClick={() => selectTab('projects-style')}
                  >
                    <span className="admin-nav-left">
                      <SidebarIcon name="shader" />
                      <span>Projects Style</span>
                    </span>
                    <span className="admin-nav-badge">{PROJECTS_STYLES.length}</span>
                  </button>
                </nav>
              </div>

              <div className="admin-sidebar-group">
                <span className="admin-sidebar-label">Live Site</span>
                <nav className="admin-sidebar-nav" aria-label="Live Portfolio Links">
                  <button
                    type="button"
                    className="admin-nav-item admin-nav-item--subtle"
                    onClick={() => navigate('/')}
                  >
                    <span className="admin-nav-left">
                      <SidebarIcon name="home" />
                      <span>Home</span>
                    </span>
                    <ArrowIcon dir="upRight" size={11} />
                  </button>
                  <button
                    type="button"
                    className="admin-nav-item admin-nav-item--subtle"
                    onClick={() => navigate('/skills')}
                  >
                    <span className="admin-nav-left">
                      <SidebarIcon name="skills" />
                      <span>Skills Page</span>
                    </span>
                    <ArrowIcon dir="upRight" size={11} />
                  </button>
                  <button
                    type="button"
                    className="admin-nav-item admin-nav-item--subtle"
                    onClick={() => navigate('/projects')}
                  >
                    <span className="admin-nav-left">
                      <SidebarIcon name="projects" />
                      <span>Projects Page</span>
                    </span>
                    <ArrowIcon dir="upRight" size={11} />
                  </button>
                </nav>
              </div>
            </div>

            <div className="admin-sidebar-foot">
              <div className="admin-user-chip">
                <span className="admin-user-avatar" aria-hidden="true">
                  YP
                </span>
                <div className="admin-user-meta">
                  <strong>Yan Phayu</strong>
                  <span>{adminUser?.email}</span>
                </div>
              </div>

              <div className="admin-sidebar-actions">
                <button
                  type="button"
                  className="admin-foot-btn"
                  onClick={() => setTheme(isLight ? 'gold' : 'sapphire')}
                  title="Preview theme without leaving editor"
                >
                  <SidebarIcon name="theme" />
                  <span>{isLight ? 'Gold Theme' : 'White Theme'}</span>
                </button>
                <button
                  type="button"
                  className="admin-foot-btn admin-foot-btn--danger"
                  onClick={handleLogout}
                >
                  <SidebarIcon name="logout" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </aside>

          <div className="admin-main">
            <div className="admin-mobile-bar">
              <button
                type="button"
                className="admin-menu-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
              >
                <SidebarIcon name="menu" />
              </button>
              <span className="admin-mobile-title">
                YP CMS ·{' '}
                {tab === 'skills'
                  ? `Skills (${skills.length})`
                  : tab === 'projects'
                    ? `Projects (${projects.length})`
                    : tab === 'skills-style'
                      ? 'Skills Style'
                      : 'Projects Style'}
              </span>
              {tab === 'skills-style' || tab === 'projects-style' ? (
                <button
                  type="button"
                  className="admin-primary-btn admin-primary-btn--sm"
                  onClick={() => navigate(tab === 'skills-style' ? '/skills' : '/projects')}
                >
                  Preview
                </button>
              ) : (
                <button
                  type="button"
                  className="admin-primary-btn admin-primary-btn--sm"
                  onClick={tab === 'skills' ? startNewSkill : startNewProject}
                >
                  + New
                </button>
              )}
            </div>

            {notice.text && (
              <div className={`admin-toast admin-toast--${notice.type}`} role="status">
                {notice.text}
              </div>
            )}

            {tab === 'skills-style' ? (
              <section className="admin-panel admin-style-studio">
                <div className="admin-panel-head">
                  <div>
                    <h2 className="admin-panel-title">Skills WebGL Shader Styles</h2>
                    <span className="admin-muted-sm">
                      Active on /skills: {activeStyleMeta.name} ({activeStyleMeta.shaderTag})
                    </span>
                  </div>
                  <button
                    type="button"
                    className="admin-primary-btn admin-primary-btn--sm"
                    onClick={() => navigate('/skills')}
                  >
                    <span>Preview /skills</span>
                    <ArrowIcon dir="upRight" size={11} />
                  </button>
                </div>

                <div className="admin-style-grid">
                  {SKILLS_STYLES.map((style, idx) => {
                    const isActive = skillsStyle === style.id;
                    const isBusy = savingStyleId === `skills-${style.id}`;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        className={`admin-style-card${isActive ? ' is-active' : ''}`}
                        disabled={Boolean(savingStyleId)}
                        onClick={() => handleSelectSkillsStyle(style)}
                      >
                        <div className="admin-style-thumb">
                          <SkillStylePreview styleId={style.id} isLight={isLight} />
                          <span className="admin-style-num">
                            {String(idx + 1).padStart(2, '0')} · {style.badge}
                          </span>
                          {isActive && (
                            <span className="admin-style-active">
                              {isBusy ? 'Saving...' : 'Active'}
                            </span>
                          )}
                        </div>
                        <div className="admin-style-copy">
                          <strong className="admin-style-name">{style.name}</strong>
                          <span className="admin-style-tag">{style.shaderTag}</span>
                          <p className="admin-style-desc">{style.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : tab === 'projects-style' ? (
              <section className="admin-panel admin-style-studio">
                <div className="admin-panel-head">
                  <div>
                    <h2 className="admin-panel-title">Projects WebGL Shader Styles</h2>
                    <span className="admin-muted-sm">
                      Active on /projects: {activeProjectStyleMeta.name} ({activeProjectStyleMeta.shaderTag})
                    </span>
                  </div>
                  <button
                    type="button"
                    className="admin-primary-btn admin-primary-btn--sm"
                    onClick={() => navigate('/projects')}
                  >
                    <span>Preview /projects</span>
                    <ArrowIcon dir="upRight" size={11} />
                  </button>
                </div>

                <div className="admin-style-grid">
                  {PROJECTS_STYLES.map((style, idx) => {
                    const isActive = projectsStyle === style.id;
                    const isBusy = savingStyleId === `projects-${style.id}`;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        className={`admin-style-card${isActive ? ' is-active' : ''}`}
                        disabled={Boolean(savingStyleId)}
                        onClick={() => handleSelectProjectsStyle(style)}
                      >
                        <div className="admin-style-thumb">
                          <ProjectStylePreview styleId={style.id} isLight={isLight} />
                          <span className="admin-style-num">
                            {String(idx + 1).padStart(2, '0')} · {style.badge}
                          </span>
                          {isActive && (
                            <span className="admin-style-active">
                              {isBusy ? 'Saving...' : 'Active'}
                            </span>
                          )}
                        </div>
                        <div className="admin-style-copy">
                          <strong className="admin-style-name">{style.name}</strong>
                          <span className="admin-style-tag">{style.shaderTag}</span>
                          <p className="admin-style-desc">{style.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : (
            <div className="admin-workspace">
              {/* LEFT: Collection List */}
              <section className="admin-panel admin-list-panel">
                <div className="admin-panel-head">
                  <div>
                    <h2 className="admin-panel-title">
                      {tab === 'skills' ? 'Skill Cards' : 'Project Cards'}
                    </h2>
                    <span className="admin-muted-sm">
                      {tab === 'skills'
                        ? `${skills.length} items · ${activeStyleMeta.name}`
                        : `${projects.length} items · ${activeProjectStyleMeta.name}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="admin-primary-btn admin-primary-btn--sm"
                    onClick={tab === 'skills' ? startNewSkill : startNewProject}
                  >
                    + New {tab === 'skills' ? 'Skill' : 'Project'}
                  </button>
                </div>

            {loadingData && <p className="admin-muted">Loading...</p>}

            {tab === 'skills' && (
              <SkillCardList
                skills={skills}
                editingSkillId={editingSkillId}
                confirmDeleteKey={confirmDeleteKey}
                saving={saving}
                isLight={isLight}
                onEdit={startEditSkill}
                onDelete={handleDeleteSkill}
              />
            )}

            {tab === 'projects' && (
              <ProjectCardList
                projects={projects}
                editingProjectId={editingProjectId}
                confirmDeleteKey={confirmDeleteKey}
                saving={saving}
                isLight={isLight}
                onEdit={startEditProject}
                onDelete={handleDeleteProject}
              />
            )}
          </section>

          {/* RIGHT: Card Editor Form */}
          <section className="admin-panel admin-editor-panel">
            {tab === 'skills' ? (
              <form className="admin-form" onSubmit={handleSaveSkill}>
                <div className="admin-panel-head">
                  <h2 className="admin-panel-title">
                    {editingSkillId ? `Edit Skill: ${skillForm.name || '...'}` : 'Create New Skill'}
                  </h2>
                  {editingSkillId && (
                    <button type="button" className="admin-ghost-btn" onClick={startNewSkill}>
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="admin-grid-3">
                  <label className="admin-field">
                    <span className="admin-label">Skill Name</span>
                    <input
                      type="text"
                      className="admin-input"
                      value={skillForm.name}
                      onChange={(e) => setSkillForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. TypeScript"
                      required
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Category</span>
                    <select
                      className="admin-input"
                      value={skillForm.category}
                      onChange={(e) => setSkillForm((f) => ({ ...f, category: e.target.value }))}
                    >
                      {SKILL_CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Order</span>
                    <input
                      type="number"
                      min="0"
                      className="admin-input"
                      value={skillForm.sortOrder}
                      onChange={(e) => setSkillForm((f) => ({ ...f, sortOrder: e.target.value }))}
                    />
                  </label>
                </div>

                <label className="admin-field">
                  <span className="admin-label">Focus Subtitle</span>
                  <input
                    type="text"
                    className="admin-input"
                    value={skillForm.focus}
                    onChange={(e) => setSkillForm((f) => ({ ...f, focus: e.target.value }))}
                    placeholder="e.g. Full-Stack PHP Framework"
                  />
                </label>

                <div className="admin-field">
                  <span className="admin-label">Card Icon Glyph (100 Library)</span>
                  <GlyphPicker
                    value={skillForm.glyph}
                    isLight={isLight}
                    onSelect={handleSelectGlyph}
                  />
                </div>

                <label className="admin-field">
                  <span className="admin-label">Overview Summary</span>
                  <textarea
                    rows="3"
                    className="admin-input admin-textarea"
                    value={skillForm.summary}
                    onChange={(e) => setSkillForm((f) => ({ ...f, summary: e.target.value }))}
                    placeholder="Short overview shown when visitors click this skill..."
                    required
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Capabilities (one per line)</span>
                  <textarea
                    rows="4"
                    className="admin-input admin-textarea"
                    value={skillForm.capabilitiesText}
                    onChange={(e) =>
                      setSkillForm((f) => ({ ...f, capabilitiesText: e.target.value }))
                    }
                    placeholder={'First bullet point\nSecond bullet point\nThird bullet point'}
                    required
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Tools (comma separated)</span>
                  <input
                    type="text"
                    className="admin-input"
                    value={skillForm.toolsText}
                    onChange={(e) => setSkillForm((f) => ({ ...f, toolsText: e.target.value }))}
                    placeholder="e.g. Laravel, Eloquent ORM, Blade"
                    required
                  />
                </label>

                <div className="admin-form-actions">
                  <button type="submit" className="admin-primary-btn" disabled={saving}>
                    {saving ? 'Saving...' : editingSkillId ? 'Save Skill Changes' : 'Create Skill Card'}
                  </button>
                </div>
              </form>
            ) : (
              <form className="admin-form" onSubmit={handleSaveProject}>
                <div className="admin-panel-head">
                  <h2 className="admin-panel-title">
                    {editingProjectId
                      ? `Edit Project: ${projectForm.title || '...'}`
                      : 'Create New Project'}
                  </h2>
                  {editingProjectId && (
                    <button type="button" className="admin-ghost-btn" onClick={startNewProject}>
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="admin-grid-3">
                  <label className="admin-field admin-field--span2">
                    <span className="admin-label">Project Title</span>
                    <input
                      type="text"
                      className="admin-input"
                      value={projectForm.title}
                      onChange={(e) => setProjectForm((f) => ({ ...f, title: e.target.value }))}
                      placeholder="e.g. Bank Ledger App"
                      required
                    />
                  </label>

                  <div className="admin-grid-2-tight">
                    <label className="admin-field">
                      <span className="admin-label">Year</span>
                      <input
                        type="text"
                        className="admin-input"
                        value={projectForm.year}
                        onChange={(e) => setProjectForm((f) => ({ ...f, year: e.target.value }))}
                        placeholder="2026"
                        required
                      />
                    </label>
                    <label className="admin-field">
                      <span className="admin-label">Order</span>
                      <input
                        type="number"
                        min="0"
                        className="admin-input"
                        value={projectForm.sortOrder}
                        onChange={(e) =>
                          setProjectForm((f) => ({ ...f, sortOrder: e.target.value }))
                        }
                      />
                    </label>
                  </div>
                </div>

                <div className="admin-field">
                  <span className="admin-label">Spiral Card Artwork (100 Library)</span>
                  <ArtPicker
                    value={projectForm.art}
                    isLight={isLight}
                    onSelect={handleSelectArt}
                  />
                </div>

                <label className="admin-field">
                  <span className="admin-label">Stack Tags (comma separated)</span>
                  <input
                    type="text"
                    className="admin-input"
                    value={projectForm.tagsText}
                    onChange={(e) => setProjectForm((f) => ({ ...f, tagsText: e.target.value }))}
                    placeholder="e.g. Laravel, React, PostgreSQL"
                    required
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Overview Summary</span>
                  <textarea
                    rows="3"
                    className="admin-input admin-textarea"
                    value={projectForm.summary}
                    onChange={(e) => setProjectForm((f) => ({ ...f, summary: e.target.value }))}
                    placeholder="Describe what you built and why..."
                    required
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Highlights (one per line)</span>
                  <textarea
                    rows="4"
                    className="admin-input admin-textarea"
                    value={projectForm.highlightsText}
                    onChange={(e) =>
                      setProjectForm((f) => ({ ...f, highlightsText: e.target.value }))
                    }
                    placeholder={'Key highlight 1\nKey highlight 2\nKey highlight 3'}
                    required
                  />
                </label>

                <div className="admin-grid-2">
                  <label className="admin-field">
                    <span className="admin-label">GitHub URL (optional)</span>
                    <input
                      type="url"
                      className="admin-input"
                      value={projectForm.githubUrl}
                      onChange={(e) =>
                        setProjectForm((f) => ({ ...f, githubUrl: e.target.value }))
                      }
                      placeholder="https://github.com/yanphayu/..."
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label">Live Demo URL (optional)</span>
                    <input
                      type="url"
                      className="admin-input"
                      value={projectForm.liveUrl}
                      onChange={(e) => setProjectForm((f) => ({ ...f, liveUrl: e.target.value }))}
                      placeholder="https://..."
                    />
                  </label>
                </div>

                <div className="admin-form-actions">
                  <button type="submit" className="admin-primary-btn" disabled={saving}>
                    {saving
                      ? 'Saving...'
                      : editingProjectId
                        ? 'Save Project Changes'
                        : 'Create Project Card'}
                  </button>
                </div>
              </form>
            )}
          </section>
            </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
