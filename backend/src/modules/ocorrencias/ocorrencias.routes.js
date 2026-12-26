const express = require('express');
const router = express.Router();
const chamadoController = require('./chamados.controller');
const anexoController = require('./anexos.controller');
const { authorize } = require('../../middlewares/auth');
const { upload } = require('../../middlewares/upload');
const { authorizeTicketAccess } = require('./ticket-access');

// Rotas de chamados
router.get('/', chamadoController.list);
router.get('/metricas/sla', chamadoController.getMetricasSla);
router.get('/:id', authorizeTicketAccess('read'), chamadoController.getById);
router.post('/', chamadoController.create);
router.put('/:id', authorizeTicketAccess('update'), chamadoController.update);
router.delete(
  '/:id',
  authorize('ocorrencias', 'chamados', 'delete'),
  authorizeTicketAccess('delete'),
  chamadoController.delete
);

// Ações no chamado
router.post('/:id/atribuir', authorizeTicketAccess('manage'), chamadoController.atribuir);
router.post('/:id/transferir', authorizeTicketAccess('manage'), chamadoController.transferir);
router.post('/:id/pausar', authorizeTicketAccess('manage'), chamadoController.pausar);
router.post('/:id/retomar', authorizeTicketAccess('manage'), chamadoController.retomar);
router.post('/:id/resolver', authorizeTicketAccess('manage'), chamadoController.resolver);
router.post('/:id/fechar', authorizeTicketAccess('manage'), chamadoController.fechar);
router.post('/:id/reabrir', authorizeTicketAccess('manage'), chamadoController.reabrir);
router.post('/:id/comentar', authorizeTicketAccess('read'), chamadoController.comentar);

// Histórico e comentários
router.get('/:id/historico', authorizeTicketAccess('read'), chamadoController.getHistorico);
router.get('/:id/comentarios', authorizeTicketAccess('read'), chamadoController.getComentarios);
router.get('/:id/sla-eventos', authorizeTicketAccess('read'), chamadoController.getSlaEventos);

// Anexos
router.get('/:id/anexos', authorizeTicketAccess('read'), anexoController.list);
router.post('/:id/anexos', authorizeTicketAccess('update'), upload.single('arquivo'), anexoController.upload);
router.get('/anexos/:id/download', anexoController.download);
router.delete('/anexos/:id', anexoController.delete);

// Rotas de tipos, status e prioridades
router.get('/config/tipos', chamadoController.getTipos);
router.get('/config/status', chamadoController.getStatus);
router.get('/config/prioridades', chamadoController.getPrioridades);
router.get('/config/tecnicos', chamadoController.getTecnicos);
router.get('/config/areas', chamadoController.getAreas);

module.exports = router;
