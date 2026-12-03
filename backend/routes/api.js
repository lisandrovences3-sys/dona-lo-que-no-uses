/**
 * Enrutador de la API REST de Red Solidaria.
 *
 *   GET          /api/health
 *   GET          /api/donaciones
 *   POST         /api/donaciones
 *   PATCH|PUT|POST /api/donaciones/:id/estado
 *   GET          /api/solicitudes
 *   POST         /api/solicitudes
 */
const express = require('express');
const { getPool } = require('../config/database');
const donaciones = require('../controllers/donacionController');
const solicitudes = require('../controllers/solicitudController');
const { HttpError, jsonError, debugDetail } = require('../helpers/response');

const router = express.Router();

// Envuelve controladores async para que sus errores lleguen al manejador central.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const notAllowed = (req, res) => jsonError(res, 'Método HTTP no permitido.', 405);

const health = wrap(async (req, res) => {
  await getPool();
  res.json({ ok: true, service: 'Red Solidaria API', status: 'connected' });
});
router.get('/', health);
router.get('/health', health);

router.route('/donaciones').get(wrap(donaciones.index)).post(wrap(donaciones.store)).all(notAllowed);

router
  .route('/donaciones/:id/estado')
  .patch(wrap(donaciones.updateStatus))
  .put(wrap(donaciones.updateStatus))
  .post(wrap(donaciones.updateStatus))
  .all(notAllowed);

router.route('/solicitudes').get(wrap(solicitudes.index)).post(wrap(solicitudes.store)).all(notAllowed);

router.use((req, res) => jsonError(res, 'Ruta de API no encontrada.', 404));

// Manejador central de errores de la API.
// eslint-disable-next-line no-unused-vars
router.use((err, req, res, next) => {
  if (err instanceof HttpError) {
    return jsonError(res, err.message, err.status, err.errors);
  }
  if (err.type === 'entity.parse.failed') {
    return jsonError(res, 'El cuerpo de la petición no es JSON válido.', 400);
  }
  const dbDown = ['ECONNREFUSED', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR', 'PROTOCOL_CONNECTION_LOST', 'ETIMEDOUT'];
  if (dbDown.includes(err.code)) {
    return jsonError(
      res,
      'No se pudo conectar con la base de datos MySQL. Verifica que el servicio MySQL esté iniciado en XAMPP.',
      503,
      debugDetail(err)
    );
  }
  console.error(err);
  return jsonError(res, 'Error interno del servidor.', 500, debugDetail(err));
});

module.exports = router;
