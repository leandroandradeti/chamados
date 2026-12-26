jest.mock('../../models', () => {
  const model = () => ({ findOne: jest.fn(), findAll: jest.fn(), create: jest.fn() });
  return {
    Chamado: { ...model(), findAndCountAll: jest.fn() },
    ChamadoTipo: model(),
    ChamadoStatus: model(),
    ChamadoPrioridade: model(),
    SLA: model(),
    SlaRegra: model(),
    ChamadoHistorico: model(),
    ChamadoComentario: model(),
    LogSistema: model(),
    SlaEvento: model(),
    AreaAtendimento: model(),
    User: model(),
    Role: model()
  };
});

jest.mock('../../utils/audit', () => ({ auditLog: jest.fn() }));

const { Chamado, ChamadoComentario } = require('../../models');
const controller = require('./chamados.controller');

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn()
});

describe('ticket update field allowlist', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('rejects tenant and workflow fields instead of mass-assigning them', async () => {
    const chamado = { update: jest.fn() };
    Chamado.findOne.mockResolvedValue(chamado);
    const req = {
      params: { id: 'ticket-1' },
      user: { id: 'user-1' },
      body: {
        titulo: 'Título permitido',
        entidade_id: 'other-entity',
        status_id: 'closed-status'
      }
    };
    const res = createResponse();

    await controller.update(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(chamado.update).not.toHaveBeenCalled();
  });

  test('updates only explicitly editable fields and records the authenticated actor', async () => {
    const chamado = {
      sla_id: null,
      prazo_sla: null,
      sla_vencido: false,
      data_resolucao: null,
      data_fechamento: null,
      update: jest.fn().mockResolvedValue(undefined)
    };
    Chamado.findOne.mockResolvedValue(chamado);
    const req = {
      params: { id: 'ticket-1' },
      user: { id: 'user-1' },
      body: { titulo: 'Título atualizado' }
    };
    const res = createResponse();

    await controller.update(req, res, jest.fn());

    expect(chamado.update).toHaveBeenCalledWith({
      titulo: 'Título atualizado',
      atualizado_por: 'user-1'
    });
    expect(res.json).toHaveBeenCalledWith(chamado);
  });

  test('does not allow a requester to create an internal comment', async () => {
    Chamado.findOne.mockResolvedValue({ id: 'ticket-1' });
    const req = {
      params: { id: 'ticket-1' },
      user: { id: 'user-1' },
      canManageTicket: false,
      body: { comentario: 'Nota privada', tipo: 'interno' },
      tenantId: 'entity-1'
    };
    const res = createResponse();

    await controller.comentar(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(403);
    expect(ChamadoComentario.create).not.toHaveBeenCalled();
  });

  test('hides internal comments from users who can only read the ticket', async () => {
    Chamado.findOne.mockResolvedValue({ id: 'ticket-1' });
    ChamadoComentario.findAll.mockResolvedValue([]);
    const req = {
      params: { id: 'ticket-1' },
      user: { id: 'user-1' },
      canManageTicket: false,
      tenantId: 'entity-1'
    };
    const res = createResponse();

    await controller.getComentarios(req, res, jest.fn());

    expect(ChamadoComentario.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: { chamado_id: 'ticket-1', tipo: 'publico' }
    }));
  });

  test('limits requester history to entries visible to the requester', async () => {
    const { ChamadoHistorico } = require('../../models');
    Chamado.findOne.mockResolvedValue({ id: 'ticket-1' });
    ChamadoHistorico.findAll.mockResolvedValue([]);
    const req = {
      params: { id: 'ticket-1' },
      user: { id: 'user-1' },
      canManageTicket: false,
      tenantId: 'entity-1'
    };
    const res = createResponse();

    await controller.getHistorico(req, res, jest.fn());

    expect(ChamadoHistorico.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: { chamado_id: 'ticket-1', visivel_solicitante: true }
    }));
  });
});
