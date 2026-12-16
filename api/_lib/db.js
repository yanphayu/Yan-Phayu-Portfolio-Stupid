import pg from 'pg';
import { PROJECTS_COLLECTION } from '../../src/data/projects.js';
import { SKILLS_COLLECTION } from '../../src/data/skills.js';

const { Pool } = pg;

export const DEFAULT_SKILLS_STYLE = 'aurora-helix';
export const DEFAULT_PROJECTS_STYLE = 'museum-rotunda';

export function getDatabaseUrl() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    ''
  ).trim();
}

export function hasDatabaseConfigured() {
  return Boolean(getDatabaseUrl());
}

export function getPool() {
  const connectionString = getDatabaseUrl();
  if (!connectionString) return null;

  if (!globalThis.__ypPgPool || globalThis.__ypPgPoolUrl !== connectionString) {
    const isLocal =
      /localhost|127\.0\.0\.1/i.test(connectionString) ||
      /sslmode=disable/i.test(connectionString);

    globalThis.__ypPgPool = new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 8000,
    });
    globalThis.__ypPgPoolUrl = connectionString;
  }

  return globalThis.__ypPgPool;
}

async function initSchemaAndSeed(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS portfolio_skills (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(120) UNIQUE NOT NULL,
      name VARCHAR(80) NOT NULL,
      category VARCHAR(40) NOT NULL,
      glyph VARCHAR(60) NOT NULL DEFAULT 'spark',
      focus VARCHAR(120) NOT NULL DEFAULT '',
      summary TEXT NOT NULL,
      capabilities JSONB NOT NULL DEFAULT '[]'::jsonb,
      tools JSONB NOT NULL DEFAULT '[]'::jsonb,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS portfolio_projects (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(140) UNIQUE NOT NULL,
      title VARCHAR(120) NOT NULL,
      year VARCHAR(16) NOT NULL,
      tags JSONB NOT NULL DEFAULT '[]'::jsonb,
      summary TEXT NOT NULL,
      highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
      art VARCHAR(60) NOT NULL DEFAULT 'rings',
      github_url VARCHAR(255),
      live_url VARCHAR(255),
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS portfolio_settings (
      key VARCHAR(80) PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Seed default showcase styles if not present
  await pool.query(
    `
      INSERT INTO portfolio_settings (key, value)
      VALUES ('skills_style', $1), ('projects_style', $2)
      ON CONFLICT (key) DO NOTHING;
    `,
    [DEFAULT_SKILLS_STYLE, DEFAULT_PROJECTS_STYLE]
  );

  // Seed 14 initial skills only when the table is completely empty
  const { rows: skillCountRows } = await pool.query(
    'SELECT COUNT(*)::int AS count FROM portfolio_skills'
  );
  if ((skillCountRows[0]?.count ?? 0) === 0) {
    for (let i = 0; i < SKILLS_COLLECTION.length; i += 1) {
      const s = SKILLS_COLLECTION[i];
      await pool.query(
        `
          INSERT INTO portfolio_skills
            (slug, name, category, glyph, focus, summary, capabilities, tools, sort_order)
          VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9)
          ON CONFLICT (slug) DO NOTHING;
        `,
        [
          s.slug || s.id,
          s.name,
          s.category,
          s.glyph || 'spark',
          s.focus || '',
          s.summary,
          JSON.stringify(Array.isArray(s.capabilities) ? s.capabilities : []),
          JSON.stringify(Array.isArray(s.tools) ? s.tools : []),
          i + 1,
        ]
      );
    }
  }

  // Seed 6 initial projects only when the table is completely empty
  const { rows: projectCountRows } = await pool.query(
    'SELECT COUNT(*)::int AS count FROM portfolio_projects'
  );
  if ((projectCountRows[0]?.count ?? 0) === 0) {
    for (let i = 0; i < PROJECTS_COLLECTION.length; i += 1) {
      const p = PROJECTS_COLLECTION[i];
      await pool.query(
        `
          INSERT INTO portfolio_projects
            (slug, title, year, tags, summary, highlights, art, github_url, live_url, sort_order)
          VALUES ($1, $2, $3, $4::jsonb, $5, $6::jsonb, $7, $8, $9, $10)
          ON CONFLICT (slug) DO NOTHING;
        `,
        [
          p.slug || p.id,
          p.title,
          p.year,
          JSON.stringify(Array.isArray(p.tags) ? p.tags : []),
          p.summary,
          JSON.stringify(Array.isArray(p.highlights) ? p.highlights : []),
          p.art || 'rings',
          p.githubUrl || null,
          p.liveUrl || null,
          p.sortOrder ?? i + 1,
        ]
      );
    }
  }
}

export async function ensureDb() {
  const pool = getPool();
  if (!pool) return null;

  if (!globalThis.__ypSchemaPromise) {
    globalThis.__ypSchemaPromise = initSchemaAndSeed(pool).catch((err) => {
      globalThis.__ypSchemaPromise = null;
      throw err;
    });
  }
  await globalThis.__ypSchemaPromise;
  return pool;
}

export function formatSkill(row, index = 0) {
  return {
    id: Number(row.id),
    slug: row.slug,
    num: String(index + 1).padStart(2, '0'),
    name: row.name,
    category: row.category,
    glyph: row.glyph,
    focus: row.focus || '',
    summary: row.summary,
    capabilities: Array.isArray(row.capabilities) ? row.capabilities : [],
    tools: Array.isArray(row.tools) ? row.tools : [],
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export function formatProject(row, index = 0) {
  return {
    id: Number(row.id),
    slug: row.slug,
    num: String(index + 1).padStart(2, '0'),
    title: row.title,
    year: row.year,
    tags: Array.isArray(row.tags) ? row.tags : [],
    summary: row.summary,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    art: row.art,
    githubUrl: row.github_url || '',
    liveUrl: row.live_url || '',
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export function getFallbackSkills() {
  return SKILLS_COLLECTION.map((s, i) => ({
    ...s,
    slug: s.slug || s.id,
    num: String(i + 1).padStart(2, '0'),
    sortOrder: i + 1,
  }));
}

export function getFallbackProjects() {
  return PROJECTS_COLLECTION.map((p, i) => ({
    ...p,
    slug: p.slug || p.id,
    num: String(i + 1).padStart(2, '0'),
    githubUrl: p.githubUrl || '',
    liveUrl: p.liveUrl || '',
    sortOrder: p.sortOrder ?? i + 1,
  }));
}
