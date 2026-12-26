const {
  authenticateApiToken,
  getExternalApiConfig,
  requireApiScope
} = require('./api-auth');

const validEnv = {
  EXTERNAL_API_TOKEN: 'a'.repeat(32),
  EXTERNAL_API_ENTIDADE_ID: '11111111-1111-4111-8111-111111111111',
  EXTERNAL_API_SCOPES: 'chamados:read,ativos:read'
};

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn()
});

describe('external API authorization', () => {
  const originalEnv = {
    token: process.env.EXTERNAL_API_TOKEN,
    entidadeId: process.env.EXTERNAL_API_ENTIDADE_ID,
    scopes: process.env.EXTERNAL_API_SCOPES
  };

  afterEach(() => {
    for (const [key, value] of Object.entries({
      EXTERNAL_API_TOKEN: originalEnv.token,
      EXTERNAL_API_ENTIDADE_ID: originalEnv.entidadeId,
      EXTERNAL_API_SCOPES: originalEnv.scopes
    })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  test('requires a separate token, tenant, and valid configured scopes', () => {
    expect(getExternalApiConfig({})).toBeNull();
    expect(getExternalApiConfig(validEnv)).toEqual({
      token: validEnv.EXTERNAL_API_TOKEN,
      entidadeId: validEnv.EXTERNAL_API_ENTIDADE_ID,
      scopes: ['chamados:read', 'ativos:read']
    });
    expect(getExternalApiConfig({
      ...validEnv,
      EXTERNAL_API_SCOPES: '*'
    })).toBeNull();
    expect(getExternalApiConfig({
      ...validEnv,
      JWT_SECRET: validEnv.EXTERNAL_API_TOKEN
    })).toBeNull();
  });

  test('rejects an ordinary login token when external credentials are configured', () => {
    Object.assign(process.env, validEnv);
    const req = { get: jest.fn().mockReturnValue('user-jwt-token') };
    const res = createResponse();
    const next = jest.fn();

    authenticateApiToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('fails closed when the external API is not configured', () => {
    delete process.env.EXTERNAL_API_TOKEN;
    delete process.env.EXTERNAL_API_ENTIDADE_ID;
    delete process.env.EXTERNAL_API_SCOPES;
    const req = { get: jest.fn() };
    const res = createResponse();
    const next = jest.fn();

    authenticateApiToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(503);
    expect(next).not.toHaveBeenCalled();
  });

  test('rejects a request without the required scope', () => {
    const req = { apiClient: { scopes: ['chamados:read'] } };
    const res = createResponse();
    const next = jest.fn();

    requireApiScope('ativos:read')(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
