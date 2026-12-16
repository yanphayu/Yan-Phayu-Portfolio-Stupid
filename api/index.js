import { issueAdminToken, verifyAdminCredentials, verifyBearerToken } from './_lib/auth.js';
import {
  DEFAULT_PROJECTS_STYLE,
  DEFAULT_SKILLS_STYLE,
  ensureDb,
  formatProject,
  formatSkill,
  getFallbackProjects,
  getFallbackSkills,
  hasDatabaseConfigured,
} from './_lib/db.js';
import {
  isValidProjectStyle,
  isValidSkillStyle,
  slugify,
  validateProjectInput,
  validateSettingsInput,
  validateSkillInput,
} from './_lib/validation.js';

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(req.body)) {
    try {
      return JSON.parse(req.body.toString('utf8'));
    } catch {
      return {};
    }
  }

  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) raw = raw.slice(0, 1_000_000);
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function resolveRoutePath(req) {
  const fromQuery = req.query?.path;
  if (Array.isArray(fromQuery)) {
    return '/' + fromQuery.join('/').replace(/^\/+|\/+$/g, '');
  }
  if (typeof fromQuery === 'string' && fromQuery.trim() !== '') {
    return '/' + fromQuery.replace(/^\/+|\/+$/g, '');
  }
  const urlPath = (req.url || '/').split('?')[0];
  const stripped = urlPath.replace(/^\/api(?:\/index)?\/?/i, '');
  return '/' + stripped.replace(/^\/+|\/+$/g, '');
}

async function uniqueSlug(pool, table, baseText, fallback, ignoreId = null) {
  const base = slugify(baseText, fallback);
  let slug = base;
  let n = 2;
  while (true) {
    const query = ignoreId
      ? `SELECT 1 FROM ${table} WHERE slug = $1 AND id <> $2 LIMIT 1`
      : `SELECT 1 FROM ${table} WHERE slug = $1 LIMIT 1`;
    const params = ignoreId ? [slug, ignoreId] : [slug];
    const { rowCount } = await pool.query(query, params);
    if (rowCount === 0) return slug;
    slug = `${base}-${n}`;
    n += 1;
  }
}

async function getPosition(pool, table, id) {
  const { rows } = await pool.query(`SELECT id FROM ${table} ORDER BY sort_order ASC, id ASC`);
  const idx = rows.findIndex((r) => Number(r.id) === Number(id));
  return idx >= 0 ? idx : 0;
}

async function readCurrentSettings(pool) {
  const { rows } = await pool.query(
    `SELECT key, value FROM portfolio_settings WHERE key IN ('skills_style', 'projects_style')`
  );
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const skillsStyle = isValidSkillStyle(map.skills_style)
    ? map.skills_style
    : DEFAULT_SKILLS_STYLE;
  const projectsStyle = isValidProjectStyle(map.projects_style)
    ? map.projects_style
    : DEFAULT_PROJECTS_STYLE;

  return { skillsStyle, projectsStyle };
}

function requireAuth(req, res) {
  const user = verifyBearerToken(req.headers?.authorization || req.headers?.Authorization);
  if (!user) {
    sendJson(res, 401, { message: 'Unauthenticated.' });
    return null;
  }
  return user;
}

function requireDatabase(res) {
  if (!hasDatabaseConfigured()) {
    sendJson(res, 503, {
      message:
        'Postgres database is not connected yet. In Vercel Dashboard → Storage → Create Database (Neon Postgres), connect it to this project and redeploy.',
    });
    return false;
  }
  return true;
}

export default async function handler(req, res) {
  const method = (req.method || 'GET').toUpperCase();
  const route = resolveRoutePath(req);

  if (method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  try {
    // Health check
    if (route === '/health' && method === 'GET') {
      const dbConnected = hasDatabaseConfigured();
      if (dbConnected) {
        await ensureDb();
      }
      return sendJson(res, 200, {
        ok: true,
        database: dbConnected ? 'connected' : 'not_configured',
      });
    }

    // ------------------------------------------------------------------
    // Public Read Endpoints (gracefully serve fallback data before DB setup)
    // ------------------------------------------------------------------
    if (route === '/skills' && method === 'GET') {
      if (!hasDatabaseConfigured()) {
        return sendJson(res, 200, { data: getFallbackSkills() });
      }
      const pool = await ensureDb();
      const { rows } = await pool.query(
        'SELECT * FROM portfolio_skills ORDER BY sort_order ASC, id ASC'
      );
      return sendJson(res, 200, { data: rows.map((row, idx) => formatSkill(row, idx)) });
    }

    if (route === '/projects' && method === 'GET') {
      if (!hasDatabaseConfigured()) {
        return sendJson(res, 200, { data: getFallbackProjects() });
      }
      const pool = await ensureDb();
      const { rows } = await pool.query(
        'SELECT * FROM portfolio_projects ORDER BY sort_order ASC, id ASC'
      );
      return sendJson(res, 200, { data: rows.map((row, idx) => formatProject(row, idx)) });
    }

    if (route === '/settings' && method === 'GET') {
      if (!hasDatabaseConfigured()) {
        return sendJson(res, 200, {
          data: {
            skillsStyle: DEFAULT_SKILLS_STYLE,
            projectsStyle: DEFAULT_PROJECTS_STYLE,
          },
        });
      }
      const pool = await ensureDb();
      const data = await readCurrentSettings(pool);
      return sendJson(res, 200, { data });
    }

    // ------------------------------------------------------------------
    // Admin Authentication
    // ------------------------------------------------------------------
    if (route === '/admin/login' && method === 'POST') {
      if (!requireDatabase(res)) return;
      await ensureDb();

      const body = await readJsonBody(req);
      const email = typeof body?.email === 'string' ? body.email.trim() : '';
      const password = typeof body?.password === 'string' ? body.password : '';
      if (!email || !password) {
        return sendJson(res, 422, {
          message: 'Email and password are required.',
          errors: {
            ...(email ? {} : { email: ['Email is required.'] }),
            ...(password ? {} : { password: ['Password is required.'] }),
          },
        });
      }

      const auth = verifyAdminCredentials(email, password);
      if (!auth.ok) {
        return sendJson(res, auth.status, { message: auth.message });
      }

      const token = issueAdminToken(auth.user);
      return sendJson(res, 200, { token, user: auth.user });
    }

    if (route === '/admin/me' && method === 'GET') {
      const user = requireAuth(req, res);
      if (!user) return;
      return sendJson(res, 200, { user });
    }

    if (route === '/admin/logout' && method === 'POST') {
      const user = requireAuth(req, res);
      if (!user) return;
      return sendJson(res, 200, { message: 'Logged out.' });
    }

    // ------------------------------------------------------------------
    // Protected Admin Endpoints (Settings, Skills CRUD, Projects CRUD)
    // ------------------------------------------------------------------
    if (route === '/admin/settings' && method === 'PUT') {
      const user = requireAuth(req, res);
      if (!user) return;
      if (!requireDatabase(res)) return;

      const body = await readJsonBody(req);
      const check = validateSettingsInput(body);
      if (!check.ok) {
        return sendJson(res, 422, { message: check.message, errors: check.errors });
      }

      const pool = await ensureDb();
      if (check.data.skillsStyle) {
        await pool.query(
          `
            INSERT INTO portfolio_settings (key, value, updated_at)
            VALUES ('skills_style', $1, NOW())
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW();
          `,
          [check.data.skillsStyle]
        );
      }
      if (check.data.projectsStyle) {
        await pool.query(
          `
            INSERT INTO portfolio_settings (key, value, updated_at)
            VALUES ('projects_style', $1, NOW())
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW();
          `,
          [check.data.projectsStyle]
        );
      }

      const data = await readCurrentSettings(pool);
      return sendJson(res, 200, { data });
    }

    // Skills: POST /admin/skills
    if (route === '/admin/skills' && method === 'POST') {
      const user = requireAuth(req, res);
      if (!user) return;
      if (!requireDatabase(res)) return;

      const body = await readJsonBody(req);
      const check = validateSkillInput(body);
      if (!check.ok) {
        return sendJson(res, 422, { message: check.message, errors: check.errors });
      }

      const pool = await ensureDb();
      const { rows: maxRows } = await pool.query(
        'SELECT COALESCE(MAX(sort_order), 0)::int AS max_order FROM portfolio_skills'
      );
      const nextOrder = (maxRows[0]?.max_order ?? 0) + 1;
      const slug = await uniqueSlug(pool, 'portfolio_skills', check.data.name, 'skill');

      const { rows } = await pool.query(
        `
          INSERT INTO portfolio_skills
            (slug, name, category, glyph, focus, summary, capabilities, tools, sort_order)
          VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9)
          RETURNING *;
        `,
        [
          slug,
          check.data.name,
          check.data.category,
          check.data.glyph,
          check.data.focus,
          check.data.summary,
          JSON.stringify(check.data.capabilities),
          JSON.stringify(check.data.tools),
          check.data.sortOrder ?? nextOrder,
        ]
      );

      const skill = rows[0];
      const pos = await getPosition(pool, 'portfolio_skills', skill.id);
      return sendJson(res, 201, { data: formatSkill(skill, pos) });
    }

    // Skills: PUT / DELETE /admin/skills/:id
    const skillMatch = route.match(/^\/admin\/skills\/(\d+)$/);
    if (skillMatch && (method === 'PUT' || method === 'DELETE')) {
      const user = requireAuth(req, res);
      if (!user) return;
      if (!requireDatabase(res)) return;

      const id = Number(skillMatch[1]);
      const pool = await ensureDb();

      if (method === 'DELETE') {
        const { rowCount } = await pool.query('DELETE FROM portfolio_skills WHERE id = $1', [id]);
        if (rowCount === 0) return sendJson(res, 404, { message: 'Skill not found.' });
        return sendJson(res, 200, { message: 'Skill deleted.' });
      }

      const { rows: existingRows } = await pool.query(
        'SELECT * FROM portfolio_skills WHERE id = $1',
        [id]
      );
      if (existingRows.length === 0) {
        return sendJson(res, 404, { message: 'Skill not found.' });
      }
      const existing = existingRows[0];

      const body = await readJsonBody(req);
      const check = validateSkillInput(body);
      if (!check.ok) {
        return sendJson(res, 422, { message: check.message, errors: check.errors });
      }

      const slug =
        existing.name !== check.data.name
          ? await uniqueSlug(pool, 'portfolio_skills', check.data.name, 'skill', id)
          : existing.slug;

      const { rows } = await pool.query(
        `
          UPDATE portfolio_skills
          SET slug = $1,
              name = $2,
              category = $3,
              glyph = $4,
              focus = $5,
              summary = $6,
              capabilities = $7::jsonb,
              tools = $8::jsonb,
              sort_order = $9,
              updated_at = NOW()
          WHERE id = $10
          RETURNING *;
        `,
        [
          slug,
          check.data.name,
          check.data.category,
          check.data.glyph,
          check.data.focus,
          check.data.summary,
          JSON.stringify(check.data.capabilities),
          JSON.stringify(check.data.tools),
          check.data.sortOrder ?? existing.sort_order,
          id,
        ]
      );

      const pos = await getPosition(pool, 'portfolio_skills', id);
      return sendJson(res, 200, { data: formatSkill(rows[0], pos) });
    }

    // Projects: POST /admin/projects
    if (route === '/admin/projects' && method === 'POST') {
      const user = requireAuth(req, res);
      if (!user) return;
      if (!requireDatabase(res)) return;

      const body = await readJsonBody(req);
      const check = validateProjectInput(body);
      if (!check.ok) {
        return sendJson(res, 422, { message: check.message, errors: check.errors });
      }

      const pool = await ensureDb();
      const { rows: maxRows } = await pool.query(
        'SELECT COALESCE(MAX(sort_order), 0)::int AS max_order FROM portfolio_projects'
      );
      const nextOrder = (maxRows[0]?.max_order ?? 0) + 1;
      const slug = await uniqueSlug(pool, 'portfolio_projects', check.data.title, 'project');

      const { rows } = await pool.query(
        `
          INSERT INTO portfolio_projects
            (slug, title, year, tags, summary, highlights, art, github_url, live_url, sort_order)
          VALUES ($1, $2, $3, $4::jsonb, $5, $6::jsonb, $7, $8, $9, $10)
          RETURNING *;
        `,
        [
          slug,
          check.data.title,
          check.data.year,
          JSON.stringify(check.data.tags),
          check.data.summary,
          JSON.stringify(check.data.highlights),
          check.data.art,
          check.data.githubUrl,
          check.data.liveUrl,
          check.data.sortOrder ?? nextOrder,
        ]
      );

      const project = rows[0];
      const pos = await getPosition(pool, 'portfolio_projects', project.id);
      return sendJson(res, 201, { data: formatProject(project, pos) });
    }

    // Projects: PUT / DELETE /admin/projects/:id
    const projectMatch = route.match(/^\/admin\/projects\/(\d+)$/);
    if (projectMatch && (method === 'PUT' || method === 'DELETE')) {
      const user = requireAuth(req, res);
      if (!user) return;
      if (!requireDatabase(res)) return;

      const id = Number(projectMatch[1]);
      const pool = await ensureDb();

      if (method === 'DELETE') {
        const { rowCount } = await pool.query('DELETE FROM portfolio_projects WHERE id = $1', [id]);
        if (rowCount === 0) return sendJson(res, 404, { message: 'Project not found.' });
        return sendJson(res, 200, { message: 'Project deleted.' });
      }

      const { rows: existingRows } = await pool.query(
        'SELECT * FROM portfolio_projects WHERE id = $1',
        [id]
      );
      if (existingRows.length === 0) {
        return sendJson(res, 404, { message: 'Project not found.' });
      }
      const existing = existingRows[0];

      const body = await readJsonBody(req);
      const check = validateProjectInput(body);
      if (!check.ok) {
        return sendJson(res, 422, { message: check.message, errors: check.errors });
      }

      const slug =
        existing.title !== check.data.title
          ? await uniqueSlug(pool, 'portfolio_projects', check.data.title, 'project', id)
          : existing.slug;

      const { rows } = await pool.query(
        `
          UPDATE portfolio_projects
          SET slug = $1,
              title = $2,
              year = $3,
              tags = $4::jsonb,
              summary = $5,
              highlights = $6::jsonb,
              art = $7,
              github_url = $8,
              live_url = $9,
              sort_order = $10,
              updated_at = NOW()
          WHERE id = $11
          RETURNING *;
        `,
        [
          slug,
          check.data.title,
          check.data.year,
          JSON.stringify(check.data.tags),
          check.data.summary,
          JSON.stringify(check.data.highlights),
          check.data.art,
          check.data.githubUrl,
          check.data.liveUrl,
          check.data.sortOrder ?? existing.sort_order,
          id,
        ]
      );

      const pos = await getPosition(pool, 'portfolio_projects', id);
      return sendJson(res, 200, { data: formatProject(rows[0], pos) });
    }

    return sendJson(res, 404, { message: 'API route not found.' });
  } catch (err) {
    console.error('[portfolio-api]', err);
    return sendJson(res, 500, {
      message: err?.message || 'Unexpected server error.',
    });
  }
}
