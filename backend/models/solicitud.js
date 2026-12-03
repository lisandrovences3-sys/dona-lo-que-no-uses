/**
 * Modelo de datos para solicitudes de donaciones realizadas por organizaciones.
 */
const { getPool } = require('../config/database');
const { HttpError } = require('../helpers/response');

async function listar() {
  const pool = await getPool();
  const [rows] = await pool.query(`
    SELECT
      s.id, s.donacion_id, s.organizacion, s.cantidad_solicitada, s.comentarios, s.fecha_solicitud,
      d.tipo_prenda, d.talla, d.estado_seguimiento
    FROM solicitudes s
    INNER JOIN donaciones d ON d.id = s.donacion_id
    ORDER BY s.fecha_solicitud DESC, s.id DESC`);
  return rows;
}

/**
 * Registra una solicitud sobre una donación disponible.
 * Si se solicita una parte del lote, descuenta del lote disponible y crea un lote
 * "Solicitada" separado para reflejar ambos estados en Catálogo y Seguimiento.
 */
async function crear(donacionId, organizacion, cantidadSolicitada, comentarios = '') {
  const pool = await getPool();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      `SELECT id, tipo_prenda, talla, cantidad, estado_prenda, descripcion, estado_seguimiento
       FROM donaciones WHERE id = ? FOR UPDATE`,
      [donacionId]
    );
    const donacion = rows[0];

    if (!donacion) {
      throw new HttpError('La donación seleccionada no existe.', 404);
    }
    if (donacion.estado_seguimiento !== 'Disponible') {
      throw new HttpError('Esta donación ya no se encuentra disponible para solicitar.', 409);
    }

    const disponible = Number(donacion.cantidad);
    if (cantidadSolicitada < 1 || cantidadSolicitada > disponible) {
      throw new HttpError(`La cantidad solicitada debe estar entre 1 y ${disponible}.`, 422);
    }

    let targetDonacionId = donacionId;

    if (cantidadSolicitada === disponible) {
      await conn.query("UPDATE donaciones SET estado_seguimiento = 'Solicitada' WHERE id = ?", [donacionId]);
    } else {
      await conn.query('UPDATE donaciones SET cantidad = ? WHERE id = ?', [disponible - cantidadSolicitada, donacionId]);
      const [ins] = await conn.query(
        `INSERT INTO donaciones (tipo_prenda, talla, cantidad, estado_prenda, descripcion, estado_seguimiento)
         VALUES (?, ?, ?, ?, ?, 'Solicitada')`,
        [donacion.tipo_prenda, donacion.talla, cantidadSolicitada, donacion.estado_prenda, donacion.descripcion]
      );
      targetDonacionId = ins.insertId;
    }

    const [insSol] = await conn.query(
      `INSERT INTO solicitudes (donacion_id, organizacion, cantidad_solicitada, comentarios)
       VALUES (?, ?, ?, ?)`,
      [targetDonacionId, organizacion, cantidadSolicitada, comentarios || null]
    );

    await conn.commit();

    return {
      id: insSol.insertId,
      donacion_id: targetDonacionId,
      organizacion,
      cantidad_solicitada: cantidadSolicitada,
      comentarios,
      estado_seguimiento: 'Solicitada',
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { listar, crear };
