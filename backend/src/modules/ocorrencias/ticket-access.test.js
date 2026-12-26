jest.mock('../../models', () => ({
  Chamado: { findOne: jest.fn() }
}));

const { Chamado } = require('../../models');
const { authorizeTicketAccess } = require('./ticket-access');

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn()
});

describe('ticket access authorization', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('allows the requester to read and update their own ticket within their entity', async () => {
    Chamado.findOne.mockResolvedValue({
      id: 'ticket-1',
      entidade_id: 'entity-1',
      solicitante_id: 'user-1',
      tecnico_responsavel_id: null
    });
    const req = {
      params: { id: 'ticket-1' },
      tenantId: null,
      user: { id: 'user-1', entidade_id: 'entity-1', roles: [] },
      permissions: []
    };
    const res = createResponse();
    const next = jest.fn();

    await authorizeTicketAccess('update')(req, res, next);

    expect(Chamado.findOne).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'ticket-1', entidade_id: 'entity-1' }
    }));
    expect(req.chamadoAutorizado.id).toBe('ticket-1');
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test('does not disclose a ticket to an unrelated user', async () => {
    Chamado.findOne.mockResolvedValue({
      id: 'ticket-1',
      entidade_id: 'entity-1',
      solicitante_id: 'owner',
      tecnico_responsavel_id: null
    });
    const req = {
      params: { id: 'ticket-1' },
      tenantId: 'entity-1',
      user: { id: 'other-user', entidade_id: 'entity-1', roles: [] },
      permissions: []
    };
    const res = createResponse();
    const next = jest.fn();

    await authorizeTicketAccess('read')(req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(next).not.toHaveBeenCalled();
  });

  test('allows the assigned technician to manage the ticket', async () => {
    Chamado.findOne.mockResolvedValue({
      id: 'ticket-1',
      entidade_id: 'entity-1',
      solicitante_id: 'owner',
      tecnico_responsavel_id: 'technician'
    });
    const req = {
      params: { id: 'ticket-1' },
      tenantId: 'entity-1',
      user: { id: 'technician', roles: [{ nivel: 3 }] },
      permissions: []
    };
    const res = createResponse();
    const next = jest.fn();

    await authorizeTicketAccess('manage')(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test('requires authentication before querying tickets', async () => {
    const req = { params: { id: 'ticket-1' } };
    const res = createResponse();
    const next = jest.fn();

    await authorizeTicketAccess('read')(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(Chamado.findOne).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });
});
