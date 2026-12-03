/**
 * Controlador REST para el recurso /api/solicitudes.
 */
const Solicitud = require('../models/solicitud');
const { jsonError, cleanText, toInt } = require('../helpers/response');

async function index(req, res) {
  const data = await Solicitud.listar();
  res.json({ ok: true, data });
}

async function store(req, res) {
  const body = req.body || {};
  const donacionId = toInt(body.donacion_id);
  const organizacion = cleanText(body.organizacion, 120);
  const cantidadSolicitada = toInt(body.cantidad_solicitada);
  const comentarios = cleanText(body.comentarios, 500);

  const errors = {};
  if (donacionId === null || donacionId < 1) errors.donacion_id = 'Donación inválida.';
  if (Array.from(organizacion).length < 2) errors.organizacion = 'Indica el nombre de la organización receptora o solicitante.';
  if (cantidadSolicitada === null || cantidadSolicitada < 1) errors.cantidad_solicitada = 'Ingresa una cantidad válida a solicitar.';

  if (Object.keys(errors).length) {
    return jsonError(res, 'Revisa los datos de la solicitud.', 422, errors);
  }

  const data = await Solicitud.crear(donacionId, organizacion, cantidadSolicitada, comentarios);
  res.status(201).json({
    ok: true,
    message: 'Solicitud registrada correctamente. Puedes consultar su avance en Seguimiento.',
    data,
  });
}

module.exports = { index, store };
