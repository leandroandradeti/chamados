const express = require('express');
const router = express.Router();
const {
  Chamado,
  ChamadoTipo,
  ChamadoStatus,
  ChamadoPrioridade,
  Ativo,
  User,
  Cliente,
  AreaAtendimento
} = require('../../models');
const { authenticateApiToken, requireApiScope } = require('./api-auth');

const UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const CREATE_FIELDS = new Set([
  'titulo',
  'descricao',
  'tipo_id',
  'prioridade_id',
  'solicitante_id',
  'cliente_id',
  'area_id'
]);

router.use(authenticateApiToken);

// Criar chamado via API externa
router.post('/chamados', requireApiScope('chamados:create'), async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Corpo da requisição inválido' });
    }

    const unsupportedFields = Object.keys(req.body).filter((field) => !CREATE_FIELDS.has(field));
    if (unsupportedFields.length > 0) {
      return res.status(400).json({
        error: 'A requisição contém campos não permitidos',
        fields: unsupportedFields
      });
    }

    const {
      titulo,
      descricao,
      tipo_id,
      prioridade_id,
      solicitante_id,
      cliente_id,
      area_id
    } = req.body;

    if (
      typeof titulo !== 'string' ||
      !titulo.trim() ||
      typeof descricao !== 'string' ||
      !descricao.trim() ||
      ![tipo_id, prioridade_id, solicitante_id].every((id) => typeof id === 'string' && UUID_PATTERN.test(id)) ||
      (cliente_id && (typeof cliente_id !== 'string' || !UUID_PATTERN.test(cliente_id))) ||
      (area_id && (typeof area_id !== 'string' || !UUID_PATTERN.test(area_id)))
    ) {
      return res.status(400).json({ error: 'Campos obrigatórios ou identificadores inválidos' });
    }

    const [tipo, prioridade, solicitante, statusAberto] = await Promise.all([
      ChamadoTipo.findOne({ where: { id: tipo_id, ativo: true } }),
      ChamadoPrioridade.findOne({ where: { id: prioridade_id, ativo: true } }),
      User.findOne({
        where: {
          id: solicitante_id,
          entidade_id: req.apiClient.entidadeId,
          ativo: true
        }
      }),
      ChamadoStatus.findOne({ where: { tipo: 'aberto', ativo: true } })
    ]);

    if (!tipo || !prioridade || !solicitante) {
      return res.status(400).json({ error: 'Tipo, prioridade ou solicitante inválido para a entidade autorizada' });
    }

    if (!statusAberto) {
      return res.status(409).json({ error: 'Status aberto não configurado' });
    }

    if (cliente_id) {
      const cliente = await Cliente.findOne({
        where: {
          id: cliente_id,
          entidade_id: req.apiClient.entidadeId,
          ativo: true
        }
      });
      if (!cliente) {
        return res.status(400).json({ error: 'Cliente inválido para a entidade autorizada' });
      }
    }

    if (area_id) {
      const area = await AreaAtendimento.findOne({ where: { id: area_id, ativo: true } });
      if (!area) {
        return res.status(400).json({ error: 'Área de atendimento inválida' });
      }
    }

    const chamado = await Chamado.create({
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      tipo_id,
      prioridade_id,
      status_id: statusAberto.id,
      solicitante_id,
      cliente_id: cliente_id || null,
      area_id: area_id || tipo.area_padrao_id || null,
      entidade_id: req.apiClient.entidadeId,
      origem: 'api'
    });

    res.status(201).json({
      success: true,
      chamado: {
        id: chamado.id,
        numero: chamado.numero
      }
    });
  } catch (error) {
    next(error);
  }
});

// Consultar status de chamado
router.get('/chamados/:numero', requireApiScope('chamados:read'), async (req, res, next) => {
  try {
    const chamado = await Chamado.findOne({
      where: {
        numero: req.params.numero,
        entidade_id: req.apiClient.entidadeId
      }
    });

    if (!chamado) {
      return res.status(404).json({ error: 'Chamado não encontrado' });
    }

    res.json({
      numero: chamado.numero,
      titulo: chamado.titulo,
      status: chamado.status,
      criado_em: chamado.created_at
    });
  } catch (error) {
    next(error);
  }
});

// Buscar ativos
router.get('/ativos', requireApiScope('ativos:read'), async (req, res, next) => {
  try {
    const { codigo, numero_serie } = req.query;
    const where = { entidade_id: req.apiClient.entidadeId };
    
    if (codigo) where.codigo = codigo;
    if (numero_serie) where.numero_serie = numero_serie;

    const ativos = await Ativo.findAll({
      where,
      attributes: [
        'id',
        'codigo',
        'nome',
        'descricao',
        'tipo_id',
        'status_id',
        'numero_serie',
        'numero_patrimonio',
        'localizacao_atual_id'
      ],
      limit: 10
    });
    res.json(ativos);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
