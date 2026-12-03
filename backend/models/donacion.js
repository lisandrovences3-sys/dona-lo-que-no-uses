/**
 * Modelo de datos para donaciones de ropa.
 */
const { getPool } = require('../config/database');

function normalizar(row) {
  return { ...row, id: Number(row.id), cantidad: Number(row.cantidad) };
}

async function listar(filtros = {}) {
  const pool = await getPool();
  let sql = `
    SELECT
      d.id, d.tipo_prenda, d.talla, d.cantidad, d.estado_prenda, d.descripcion,
      d.estado_seguimiento, d.fecha_registro, d.fecha_actualizacion,
      s.organizacion AS ultima_organizacion,
      s.fecha_solicitud AS ultima_fecha_solicitud
    FROM donaciones d
    LEFT JOIN solicitudes s ON s.id = (
      SELECT s2.id FROM solicitudes s2
      WHERE s2.donacion_id = d.id
      ORDER BY s2.fecha_solicitud DESC, s2.id DESC
      LIMIT 1
    )
    WHERE 1 = 1`;
  const params = [];

  if (filtros.solo_disponibles) {
    sql += " AND d.estado_seguimiento = 'Disponible' AND d.cantidad > 0";
  } else if (filtros.estado_seguimiento && filtros.estado_seguimiento !== 'Todos') {
    sql += ' AND d.estado_seguimiento = ?';
    params.push(filtros.estado_seguimiento);
  }

  if (filtros.tipo_prenda && filtros.tipo_prenda !== 'Todas') {
    sql += ' AND d.tipo_prenda = ?';
    params.push(filtros.tipo_prenda);
  }

  if (filtros.talla && filtros.talla !== 'Todas') {
    // Coincide con la talla exacta ("M, L") o con una talla contenida en la lista ("M").
    sql += " AND (d.talla = ? OR FIND_IN_SET(?, REPLACE(d.talla, ', ', ',')) > 0)";
    params.push(filtros.talla, filtros.talla);
  }

  sql += " ORDER BY FIELD(d.estado_seguimiento, 'Disponible', 'Solicitada', 'En proceso', 'Entregada'), d.id ASC";

  const [rows] = await pool.query(sql, params);
  return rows.map(normalizar);
}

async function obtenerPorId(id, conn = null) {
  const db = conn || (await getPool());
  const [rows] = await db.query(
    `SELECT id, tipo_prenda, talla, cantidad, estado_prenda, descripcion,
            estado_seguimiento, fecha_registro, fecha_actualizacion
     FROM donaciones WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows.length ? normalizar(rows[0]) : null;
}

async function crear(datos) {
  const pool = await getPool();
  const [result] = await pool.query(
    `INSERT INTO donaciones (tipo_prenda, talla, cantidad, estado_prenda, descripcion, estado_seguimiento)
     VALUES (?, ?, ?, ?, ?, 'Disponible')`,
    [datos.tipo_prenda, datos.talla, datos.cantidad, datos.estado_prenda, datos.descripcion || null]
  );
  return obtenerPorId(result.insertId);
}

async function actualizarEstado(id, nuevoEstado) {
  const pool = await getPool();
  await pool.query('UPDATE donaciones SET estado_seguimiento = ? WHERE id = ?', [nuevoEstado, id]);
  return obtenerPorId(id);
}

async function obtenerResumen() {
  const pool = await getPool();
  const [rows] = await pool.query(`
    SELECT
      COUNT(*) AS total_registros,
      COALESCE(SUM(cantidad), 0) AS total_prendas,
      COALESCE(SUM(estado_seguimiento = 'Disponible'), 0) AS disponibles,
      COALESCE(SUM(estado_seguimiento = 'Solicitada'), 0) AS solicitadas,
      COALESCE(SUM(estado_seguimiento = 'En proceso'), 0) AS en_proceso,
      COALESCE(SUM(estado_seguimiento = 'Entregada'), 0) AS entregadas
    FROM donaciones`);
  const resumen = {};
  for (const [key, value] of Object.entries(rows[0] || {})) resumen[key] = Number(value);
  return resumen;
}

module.exports = { listar, obtenerPorId, crear, actualizarEstado, obtenerResumen };
