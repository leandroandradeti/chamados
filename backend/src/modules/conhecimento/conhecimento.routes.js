const express = require('express');
const router = express.Router();
const controller = require('./conhecimento.controller');
const { authenticate, authorize } = require('../../middlewares/auth');

// ===== CATEGORIAS =====
router.get('/categorias', authenticate, controller.listarCategorias);
router.post('/categorias', authenticate, authorize('conhecimento', 'categorias', 'create'), controller.criarCategoria);
router.put('/categorias/:id', authenticate, authorize('conhecimento', 'categorias', 'update'), controller.atualizarCategoria);
router.delete('/categorias/:id', authenticate, authorize('conhecimento', 'categorias', 'delete'), controller.deletarCategoria);

// ===== ARTIGOS =====
router.get('/artigos', authenticate, controller.listarArtigos);
router.get('/artigos/buscar', authenticate, controller.buscarArtigos);
router.get('/artigos/:id', authenticate, controller.obterArtigo);
router.post('/artigos', authenticate, authorize('conhecimento', 'artigos', 'create'), controller.criarArtigo);
router.put('/artigos/:id', authenticate, authorize('conhecimento', 'artigos', 'update'), controller.atualizarArtigo);
router.delete('/artigos/:id', authenticate, authorize('conhecimento', 'artigos', 'delete'), controller.deletarArtigo);

// Votação de utilidade
router.post('/artigos/:id/votar', authenticate, controller.votarUtilidade);

// ===== COMENTÁRIOS =====
router.post('/artigos/:id/comentarios', authenticate, controller.adicionarComentario);
router.put(
  '/comentarios/:id/aprovar',
  authenticate,
  authorize('conhecimento', 'comentarios', 'update'),
  controller.aprovarComentario
);
router.get(
  '/comentarios/pendentes',
  authenticate,
  authorize('conhecimento', 'comentarios', 'read'),
  controller.listarComentariosPendentes
);

module.exports = router;
