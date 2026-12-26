jest.mock('../../models', () => ({ User: {}, Role: {}, Permission: {} }));
jest.mock('../../middlewares/auth', () => {
  const actual = jest.requireActual('../../middlewares/auth');
  return { ...actual, authenticate: (req, res, next) => next() };
});
jest.mock('./conhecimento.controller', () => {
  const send = jest.fn((req, res) => res.status(200).json({ success: true }));
  return {
    listarCategorias: send,
    criarCategoria: send,
    atualizarCategoria: send,
    deletarCategoria: send,
    listarArtigos: send,
    buscarArtigos: send,
    obterArtigo: send,
    criarArtigo: send,
    atualizarArtigo: send,
    deletarArtigo: send,
    votarUtilidade: send,
    adicionarComentario: send,
    aprovarComentario: send,
    listarComentariosPendentes: send
  };
});

const express = require('express');
const request = require('supertest');
const router = require('./conhecimento.routes');
const controller = require('./conhecimento.controller');

const app = express();
app.use((req, res, next) => {
  req.user = { id: 'user-1', roles: [] };
  req.permissions = req.get('x-test-permission')
    ? [{
        modulo: 'conhecimento',
        recurso: 'artigos',
        acao: req.get('x-test-permission')
      }]
    : [];
  req.isGlobalAdmin = false;
  next();
});
app.use(router);

describe('knowledge base route permissions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('requires an article permission to create content', async () => {
    const denied = await request(app).post('/artigos').send({});
    expect(denied.status).toBe(403);
    expect(controller.criarArtigo).not.toHaveBeenCalled();

    const allowed = await request(app)
      .post('/artigos')
      .set('X-Test-Permission', 'create')
      .send({});
    expect(allowed.status).toBe(200);
    expect(controller.criarArtigo).toHaveBeenCalledTimes(1);
  });

  test('requires a comment permission to review pending comments', async () => {
    const response = await request(app).get('/comentarios/pendentes');
    expect(response.status).toBe(403);
    expect(controller.listarComentariosPendentes).not.toHaveBeenCalled();
  });
});
