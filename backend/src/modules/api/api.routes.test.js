jest.mock('../../models', () => ({
  Chamado: {
    create: jest.fn(),
    findOne: jest.fn()
  },
  ChamadoTipo: { findOne: jest.fn() },
  ChamadoStatus: { findOne: jest.fn() },
  ChamadoPrioridade: { findOne: jest.fn() },
  Ativo: { findAll: jest.fn() },
  User: { findOne: jest.fn() },
  Cliente: { findOne: jest.fn() },
  AreaAtendimento: { findOne: jest.fn() }
}));

const express = require('express');
const request = require('supertest');
const {
  Chamado,
  ChamadoTipo,
  ChamadoStatus,
  ChamadoPrioridade,
  Ativo,
  User
} = require('../../models');
const apiRoutes = require('./api.routes');

const apiToken = 'b'.repeat(32);
const entidadeId = '11111111-1111-4111-8111-111111111111';
const app = express();
app.use(express.json());
app.use(apiRoutes);

describe('external API tenant and field restrictions', () => {
  const originalEnv = {
    token: process.env.EXTERNAL_API_TOKEN,
    entidadeId: process.env.EXTERNAL_API_ENTIDADE_ID,
    scopes: process.env.EXTERNAL_API_SCOPES
  };

  beforeEach(() => {
    process.env.EXTERNAL_API_TOKEN = apiToken;
    process.env.EXTERNAL_API_ENTIDADE_ID = entidadeId;
    process.env.EXTERNAL_API_SCOPES = 'chamados:read,chamados:create,ativos:read';
    jest.clearAllMocks();
  });

  afterAll(() => {
    for (const [key, value] of Object.entries({
      EXTERNAL_API_TOKEN: originalEnv.token,
      EXTERNAL_API_ENTIDADE_ID: originalEnv.entidadeId,
      EXTERNAL_API_SCOPES: originalEnv.scopes
    })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  test('rejects tenant and workflow fields in external ticket creation', async () => {
    const response = await request(app)
      .post('/chamados')
      .set('X-API-Token', apiToken)
      .send({
        titulo: 'Solicitação',
        descricao: 'Descrição',
        tipo_id: '22222222-2222-4222-8222-222222222222',
        prioridade_id: '33333333-3333-4333-8333-333333333333',
        solicitante_id: '44444444-4444-4444-8444-444444444444',
        entidade_id: '55555555-5555-4555-8555-555555555555',
        status_id: '66666666-6666-4666-8666-666666666666'
      });

    expect(response.status).toBe(400);
    expect(Chamado.create).not.toHaveBeenCalled();
  });

  test('creates within the configured entity and forces the open status', async () => {
    const tipoId = '22222222-2222-4222-8222-222222222222';
    const prioridadeId = '33333333-3333-4333-8333-333333333333';
    const solicitanteId = '44444444-4444-4444-8444-444444444444';
    const openStatusId = '66666666-6666-4666-8666-666666666666';
    ChamadoTipo.findOne.mockResolvedValue({ id: tipoId, area_padrao_id: null });
    ChamadoPrioridade.findOne.mockResolvedValue({ id: prioridadeId });
    User.findOne.mockResolvedValue({ id: solicitanteId });
    ChamadoStatus.findOne.mockResolvedValue({ id: openStatusId });
    Chamado.create.mockResolvedValue({ id: 'ticket-1', numero: 123 });

    const response = await request(app)
      .post('/chamados')
      .set('X-API-Token', apiToken)
      .send({
        titulo: 'Solicitação',
        descricao: 'Descrição',
        tipo_id: tipoId,
        prioridade_id: prioridadeId,
        solicitante_id: solicitanteId
      });

    expect(response.status).toBe(201);
    expect(User.findOne).toHaveBeenCalledWith({
      where: { id: solicitanteId, entidade_id: entidadeId, ativo: true }
    });
    expect(Chamado.create).toHaveBeenCalledWith(expect.objectContaining({
      entidade_id: entidadeId,
      status_id: openStatusId,
      origem: 'api'
    }));
    expect(Chamado.create.mock.calls[0][0]).not.toHaveProperty('criado_por');
  });

  test('scopes asset queries to the configured entity', async () => {
    Ativo.findAll.mockResolvedValue([]);

    const response = await request(app)
      .get('/ativos?codigo=asset-1')
      .set('X-API-Token', apiToken);

    expect(response.status).toBe(200);
    expect(Ativo.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: { entidade_id: entidadeId, codigo: 'asset-1' }
    }));
  });
});
