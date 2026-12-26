jest.mock('../../models', () => ({
  ConhecimentoArtigo: {
    findAndCountAll: jest.fn(),
    findOne: jest.fn(),
    findByPk: jest.fn()
  },
  ConhecimentoCategoria: {},
  ConhecimentoComentario: {},
  User: {}
}));

const { ConhecimentoArtigo } = require('../../models');
const controller = require('./conhecimento.controller');

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn()
});

describe('knowledge article visibility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('does not let an ordinary user request unpublished articles in the list', async () => {
    ConhecimentoArtigo.findAndCountAll.mockResolvedValue({ rows: [], count: 0 });
    const req = {
      query: { status: 'rascunho' },
      user: { id: 'user-1' },
      permissions: [],
      isGlobalAdmin: false
    };
    const res = createResponse();

    await controller.listarArtigos(req, res);

    expect(ConhecimentoArtigo.findAndCountAll).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ativo: true, status: 'publicado' } })
    );
  });

  test('does not disclose another author’s draft by ID', async () => {
    ConhecimentoArtigo.findOne.mockResolvedValue({
      id: 'article-1',
      status: 'rascunho',
      autor_id: 'other-user'
    });
    const req = {
      params: { id: 'article-1' },
      query: {},
      user: { id: 'user-1' },
      permissions: [],
      isGlobalAdmin: false
    };
    const res = createResponse();

    await controller.obterArtigo(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Artigo não encontrado'
    }));
  });

  test('allows the article author to view their own draft', async () => {
    const artigo = {
      id: 'article-1',
      status: 'rascunho',
      autor_id: 'user-1',
      increment: jest.fn()
    };
    ConhecimentoArtigo.findOne.mockResolvedValue(artigo);
    const req = {
      params: { id: 'article-1' },
      query: { incrementar_visualizacao: 'false' },
      user: { id: 'user-1' },
      permissions: [],
      isGlobalAdmin: false
    };
    const res = createResponse();

    await controller.obterArtigo(req, res);

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      data: artigo
    }));
  });
});
