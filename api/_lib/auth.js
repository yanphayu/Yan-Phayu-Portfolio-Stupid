import crypto from 'node:crypto';

const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function getAdminConfig() {
  const email = (process.env.ADMIN_EMAIL || 'yanphayu@gmail.com').trim().toLowerCase();
  const name = (process.env.ADMIN_NAME || 'Yan Phayu').trim();
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  const rawSecret = (
    process.env.AUTH_SECRET ||
    process.env.ADMIN_TOKEN_SECRET ||
    (password ? `yp-cms:${email}:${password}:${process.env.DATABASE_URL || process.env.POSTGRES_URL || ''}` : '')
  ).trim();

  const secret = rawSecret
    ? crypto.createHash('sha256').update(rawSecret).digest()
    : null;

  return { email, name, password, secret };
}

function safeEqualString(a, b) {
  const bufA = crypto.createHash('sha256').update(String(a)).digest();
  const bufB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(emailInput, passwordInput) {
  const cfg = getAdminConfig();
  if (!cfg.password) {
    return {
      ok: false,
      status: 503,
      message:
        'ADMIN_PASSWORD is not configured. Add ADMIN_PASSWORD in Vercel Project Settings → Environment Variables and redeploy.',
    };
  }

  const normalizedEmail = String(emailInput || '').trim().toLowerCase();
  const providedPass = String(passwordInput || '');

  if (!safeEqualString(normalizedEmail, cfg.email) || !safeEqualString(providedPass, cfg.password)) {
    return {
      ok: false,
      status: 401,
      message: 'Invalid email or password.',
    };
  }

  return {
    ok: true,
    user: { id: 1, name: cfg.name, email: cfg.email },
  };
}

function toBase64Url(input) {
  return Buffer.from(input).toString('base64url');
}

export function issueAdminToken(user) {
  const cfg = getAdminConfig();
  if (!cfg.secret) {
    throw new Error('Auth secret is not configured.');
  }

  const now = Date.now();
  const payload = {
    sub: 1,
    email: user.email,
    name: user.name,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', cfg.secret).update(encodedPayload).digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifyBearerToken(authHeader) {
  const cfg = getAdminConfig();
  if (!cfg.secret || !authHeader || typeof authHeader !== 'string') return null;

  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;

  const token = match[1].trim();
  const dot = token.indexOf('.');
  if (dot <= 0 || dot === token.length - 1) return null;

  const encodedPayload = token.slice(0, dot);
  const providedSig = token.slice(dot + 1);
  const expectedSig = crypto
    .createHmac('sha256', cfg.secret)
    .update(encodedPayload)
    .digest('base64url');

  const bufProvided = Buffer.from(providedSig);
  const bufExpected = Buffer.from(expectedSig);
  if (bufProvided.length !== bufExpected.length || !crypto.timingSafeEqual(bufProvided, bufExpected)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }
    if (String(payload.email || '').toLowerCase() !== cfg.email) {
      return null;
    }
    return {
      id: 1,
      name: payload.name || cfg.name,
      email: cfg.email,
    };
  } catch {
    return null;
  }
}
