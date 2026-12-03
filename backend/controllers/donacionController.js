/**
 * Controlador REST para el recurso /api/donaciones.
 */
const Donacion = require('../models/donacion');
const { catalogos } = require('../config/config');
const { jsonError, cleanText, toInt } = require('../helpers/response');

async function index(req, res) {
  const q = req.query;
  const filtros = {
    tipo_prenda: q.tipo_prenda ? cleanText(q.tipo_prenda, 80) : '',
    talla: q.talla ? cleanText(q.talla, 40) : '',
    estado_seguimiento: q.estado ? cleanText(q.estado, 40) : '',
    solo_disponibles: q.solo_disponibles === '1',
  };

  const [data, resumen] = await Promise.all([Donacion.listar(filtros), Donacion.obtenerResumen()]);
  res.json({ ok: true, data, resumen, catalogos });
}

async function store(req, res) {
  const body = req.body || {};
  const tipoPrenda = cleanText(body.tipo_prenda, 80);
  const talla = cleanText(body.talla, 40);
  const cantidad = toInt(body.cantidad);
  const estadoPrenda = cleanText(body.estado_prenda, 50);
  const descripcion = cleanText(body.descripcion, 600);

  const errors = {};
  if (!tipoPrenda) errors.tipo_prenda = 'Selecciona el tipo de prenda.';
  if (!talla) errors.talla = 'Selecciona la talla.';
  if (cantidad === null || cantidad < 1 || cantidad > 500) errors.cantidad = 'Ingresa una cantidad válida entre 1 y 500.';
  if (!estadoPrenda) errors.estado_prenda = 'Selecciona el estado de la prenda.';

  if (Object.keys(errors).length) {
    return jsonError(res, 'Por favor revisa los campos obligatorios del formulario.', 422, errors);
  }

  const data = await Donacion.crear({
    tipo_prenda: tipoPrenda,
    talla,
    cantidad,
    estado_prenda: estadoPrenda,
    descripcion,
  });

  res.status(201).json({ ok: true, message: 'Donación registrada correctamente.', data });
}

async function updateStatus(req, res) {
  const id = /^\d+$/.test(req.params.id) ? Number(req.params.id) : null;
  const donacion = id ? await Donacion.obtenerPorId(id) : null;
  if (!donacion) {
    return jsonError(res, 'Donación no encontrada.', 404);
  }

  const nuevoEstado = cleanText((req.body || {}).estado_seguimiento, 40);
  if (!catalogos.estados_seguimiento.includes(nuevoEstado)) {
    return jsonError(res, 'Estado de seguimiento no válido.', 422, {
      estado_seguimiento: `Los estados válidos son: ${catalogos.estados_seguimiento.join(', ')}`,
    });
  }

  const data = await Donacion.actualizarEstado(id, nuevoEstado);
  res.json({ ok: true, message: 'Estado actualizado correctamente.', data });
}

module.exports = { index, store, updateStatus };
