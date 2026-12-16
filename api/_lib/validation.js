import { PROJECT_ART_MAP } from '../../src/data/projectArtworks.js';
import { PROJECTS_STYLE_MAP } from '../../src/data/projectStyles.js';
import { SKILL_GLYPH_MAP } from '../../src/data/skillGlyphs.js';
import { SKILLS_STYLE_MAP } from '../../src/data/skillStyles.js';

function cleanStringList(list, maxItemLen) {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0 && item.length <= maxItemLen);
}

function isValidUrl(val) {
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function slugify(text, fallback = 'item') {
  const base = String(text || '')
    .replace(/\+\+/g, 'pp')
    .replace(/#/g, 'sharp')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || fallback;
}

export function validateSkillInput(body) {
  const errors = {};
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const category = typeof body?.category === 'string' ? body.category.trim() : '';
  const glyph = typeof body?.glyph === 'string' ? body.glyph.trim() : '';
  const focus = typeof body?.focus === 'string' ? body.focus.trim() : '';
  const summary = typeof body?.summary === 'string' ? body.summary.trim() : '';
  const capabilities = cleanStringList(body?.capabilities, 240);
  const tools = cleanStringList(body?.tools, 60);

  if (!name || name.length > 80) errors.name = ['Skill name is required (max 80 chars).'];
  if (!category || category.length > 40) errors.category = ['Category is required (max 40 chars).'];
  if (!glyph || !SKILL_GLYPH_MAP[glyph]) errors.glyph = ['Select a valid skill icon glyph.'];
  if (focus.length > 120) errors.focus = ['Focus subtitle must be 120 chars or less.'];
  if (!summary || summary.length > 1000) errors.summary = ['Summary is required (max 1000 chars).'];
  if (capabilities.length === 0) errors.capabilities = ['Add at least one capability bullet.'];
  if (tools.length === 0) errors.tools = ['Add at least one tool or keyword.'];

  let sortOrder;
  if (body?.sortOrder !== undefined && body?.sortOrder !== null && body?.sortOrder !== '') {
    const n = Number(body.sortOrder);
    if (!Number.isInteger(n) || n < 0 || n > 9999) {
      errors.sortOrder = ['Sort order must be an integer between 0 and 9999.'];
    } else {
      sortOrder = n;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, message: Object.values(errors)[0][0] };
  }

  return {
    ok: true,
    data: { name, category, glyph, focus, summary, capabilities, tools, sortOrder },
  };
}

export function validateProjectInput(body) {
  const errors = {};
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const year = typeof body?.year === 'string' ? body.year.trim() : '';
  const tags = cleanStringList(body?.tags, 40);
  const summary = typeof body?.summary === 'string' ? body.summary.trim() : '';
  const highlights = cleanStringList(body?.highlights, 260);
  const art = typeof body?.art === 'string' ? body.art.trim() : '';
  const githubUrl = typeof body?.githubUrl === 'string' ? body.githubUrl.trim() : '';
  const liveUrl = typeof body?.liveUrl === 'string' ? body.liveUrl.trim() : '';

  if (!title || title.length > 120) errors.title = ['Project title is required (max 120 chars).'];
  if (!year || year.length > 16) errors.year = ['Year is required (max 16 chars).'];
  if (tags.length === 0) errors.tags = ['Add at least one tag.'];
  if (!summary || summary.length > 1200) errors.summary = ['Summary is required (max 1200 chars).'];
  if (highlights.length === 0) errors.highlights = ['Add at least one highlight bullet.'];
  if (!art || !PROJECT_ART_MAP[art]) errors.art = ['Select a valid project artwork.'];
  if (githubUrl && (githubUrl.length > 255 || !isValidUrl(githubUrl))) {
    errors.githubUrl = ['GitHub URL must be a valid http(s) URL.'];
  }
  if (liveUrl && (liveUrl.length > 255 || !isValidUrl(liveUrl))) {
    errors.liveUrl = ['Live Demo URL must be a valid http(s) URL.'];
  }

  let sortOrder;
  if (body?.sortOrder !== undefined && body?.sortOrder !== null && body?.sortOrder !== '') {
    const n = Number(body.sortOrder);
    if (!Number.isInteger(n) || n < 0 || n > 9999) {
      errors.sortOrder = ['Sort order must be an integer between 0 and 9999.'];
    } else {
      sortOrder = n;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, message: Object.values(errors)[0][0] };
  }

  return {
    ok: true,
    data: {
      title,
      year,
      tags,
      summary,
      highlights,
      art,
      githubUrl: githubUrl || null,
      liveUrl: liveUrl || null,
      sortOrder,
    },
  };
}

export function validateSettingsInput(body) {
  const errors = {};
  const data = {};

  if (body?.skillsStyle !== undefined) {
    const s = String(body.skillsStyle).trim();
    if (!SKILLS_STYLE_MAP[s]) {
      errors.skillsStyle = ['Select a valid skills showcase style.'];
    } else {
      data.skillsStyle = s;
    }
  }

  if (body?.projectsStyle !== undefined) {
    const p = String(body.projectsStyle).trim();
    if (!PROJECTS_STYLE_MAP[p]) {
      errors.projectsStyle = ['Select a valid projects showcase style.'];
    } else {
      data.projectsStyle = p;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, message: Object.values(errors)[0][0] };
  }

  return { ok: true, data };
}

export function isValidSkillStyle(val) {
  return Boolean(val && SKILLS_STYLE_MAP[val]);
}

export function isValidProjectStyle(val) {
  return Boolean(val && PROJECTS_STYLE_MAP[val]);
}
