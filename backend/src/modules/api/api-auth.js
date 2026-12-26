const crypto = require('crypto');

const ALLOWED_SCOPES = new Set([
  'chamados:read',
  'chamados:create',
  'ativos:read'
]);

const UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

const getExternalApiConfig = (env = process.env) => {
  const token = env.EXTERNAL_API_TOKEN;
  const entidadeId = env.EXTERNAL_API_ENTIDADE_ID;
  const scopes = (env.EXTERNAL_API_SCOPES || '')
    .split(',')
    .map((scope) => scope.trim())
    .filter(Boolean);

  if (
    typeof token !== 'string' ||
    token.length < 32 ||
    token.trim() !== token ||
    token === env.JWT_SECRET ||
    token === env.JWT_REFRESH_SECRET ||
    !UUID_PATTERN.test(entidadeId || '') ||
    scopes.length === 0 ||
    scopes.some((scope) => !ALLOWED_SCOPES.has(scope))
  ) {
    return null;
  }

  return { token, entidadeId, scopes };
};

const authenticateApiToken = (req, res, next) => {
  const config = getExternalApiConfig();
  if (!config) {
    return res.status(503).json({ error: 'API externa não configurada' });
  }

  const providedToken = req.get('x-api-token');
  if (typeof providedToken !== 'string') {
    return res.status(401).json({ error: 'API Token não fornecido' });
  }

  const expected = Buffer.from(config.token);
  const provided = Buffer.from(providedToken);
  if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
    return res.status(401).json({ error: 'API Token inválido' });
  }

  req.apiClient = {
    entidadeId: config.entidadeId,
    scopes: config.scopes
  };
  return next();
};

const requireApiScope = (requiredScope) => (req, res, next) => {
  if (!req.apiClient?.scopes.includes(requiredScope)) {
    return res.status(403).json({ error: 'API Token sem escopo para esta operação' });
  }

  return next();
};

module.exports = { authenticateApiToken, getExternalApiConfig, requireApiScope };
