const { Chamado } = require('../../models');

const hasPermission = (req, actions) => {
  const acceptedActions = new Set(actions);
  return (req.permissions || []).some((permission) =>
    permission.modulo === 'ocorrencias' &&
    permission.recurso === 'chamados' &&
    acceptedActions.has(permission.acao)
  );
};

const isManager = (req) =>
  req.isGlobalAdmin || req.user?.roles?.some((role) => role.nivel <= 2);

const canManageTicket = (req, chamado) =>
  isManager(req) ||
  chamado.tecnico_responsavel_id === req.user?.id ||
  hasPermission(req, ['update']);

const canAccessTicket = (req, chamado, action) => {
  const isOwner = chamado.solicitante_id === req.user?.id;
  const isAssignedTechnician = chamado.tecnico_responsavel_id === req.user?.id;

  if (action === 'read') {
    return isManager(req) ||
      isOwner ||
      isAssignedTechnician ||
      hasPermission(req, ['read', 'update', 'delete']);
  }

  if (action === 'update') {
    return isManager(req) ||
      isOwner ||
      isAssignedTechnician ||
      hasPermission(req, ['update']);
  }

  if (action === 'manage') {
    return canManageTicket(req, chamado);
  }

  if (action === 'delete') {
    return isManager(req) || hasPermission(req, ['delete']);
  }

  return false;
};

const authorizeTicketAccess = (action) => async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Usuário não autenticado' });
  }

  try {
    const where = { id: req.params.id };
    const tenantId = req.tenantId || req.user.entidade_id;
    if (tenantId) where.entidade_id = tenantId;

    const chamado = await Chamado.findOne({
      where,
      attributes: ['id', 'entidade_id', 'solicitante_id', 'tecnico_responsavel_id']
    });

    if (!chamado || !canAccessTicket(req, chamado, action)) {
      return res.status(404).json({ error: 'Chamado não encontrado' });
    }

    req.chamadoAutorizado = chamado;
    req.canManageTicket = canManageTicket(req, chamado);
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { authorizeTicketAccess, canAccessTicket, canManageTicket };
