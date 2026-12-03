/**
 * Pool de conexiones MySQL (mysql2) con inicialización automática del esquema.
 *
 * Si la base de datos no existe, se crea a partir de database/schema.sql y,
 * si la tabla de donaciones está vacía, se cargan los datos de database/seed.sql.
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { db } = require('./config');

const SQL_DIR = path.join(__dirname, '..', '..', 'database');

let pool = null;
let initPromise = null;

function readSql(file) {
  // Se reemplaza el nombre de la base por el configurado, por si se cambia con RS_DB_NAME.
  const dbName = db.name.replace(/[^a-zA-Z0-9_]/g, '');
  return fs.readFileSync(path.join(SQL_DIR, file), 'utf8').replace(/`red_solidaria`/g, `\`${dbName}\``);
}

async function serverConnection() {
  return mysql.createConnection({
    host: db.host,
    port: db.port,
    user: db.user,
    password: db.password,
    charset: 'utf8mb4',
    multipleStatements: true,
  });
}

/**
 * Crea la base de datos y sus tablas (idempotente) y carga los datos de ejemplo
 * si no hay donaciones registradas. Con { reset: true } borra todo antes.
 */
async function inicializarBaseDatos({ reset = false } = {}) {
  const dbName = db.name.replace(/[^a-zA-Z0-9_]/g, '');
  const conn = await serverConnection();
  try {
    if (reset) {
      await conn.query(`DROP DATABASE IF EXISTS \`${dbName}\``);
    }
    await conn.query(readSql('schema.sql'));
    const [rows] = await conn.query(`SELECT COUNT(*) AS total FROM \`${dbName}\`.donaciones`);
    let seeded = false;
    if (Number(rows[0].total) === 0) {
      await conn.query(readSql('seed.sql'));
      seeded = true;
    }
    const [[{ total }]] = await conn.query(`SELECT COUNT(*) AS total FROM \`${dbName}\`.donaciones`);
    return { database: dbName, seeded, donaciones: Number(total) };
  } finally {
    await conn.end();
  }
}

/** Devuelve el pool listo para usar, inicializando la base la primera vez. */
async function getPool() {
  if (pool) return pool;
  if (!initPromise) {
    initPromise = inicializarBaseDatos()
      .then(() => {
        pool = mysql.createPool({
          host: db.host,
          port: db.port,
          user: db.user,
          password: db.password,
          database: db.name,
          charset: 'utf8mb4',
          waitForConnections: true,
          connectionLimit: 10,
          // Fechas como texto "YYYY-MM-DD HH:MM:SS", igual que la API anterior.
          dateStrings: true,
        });
        return pool;
      })
      .catch((err) => {
        initPromise = null; // permitir reintentar cuando MySQL se encienda
        throw err;
      });
  }
  return initPromise;
}

async function cerrar() {
  if (pool) {
    await pool.end();
    pool = null;
    initPromise = null;
  }
}

module.exports = { getPool, inicializarBaseDatos, cerrar };
