/**
 * Crea la base de datos MySQL de Red Solidaria a partir de database/schema.sql
 * y carga database/seed.sql si no hay datos.
 *
 *   npm run db:init     → crea lo que falte (no borra nada)
 *   npm run db:reset    → borra la base y la vuelve a crear con los datos de ejemplo
 */
const { inicializarBaseDatos } = require('../backend/config/database');

const reset = process.argv.includes('--reset');

inicializarBaseDatos({ reset })
  .then(({ database, seeded, donaciones }) => {
    console.log(`Base de datos '${database}' lista${reset ? ' (reiniciada)' : ''}.`);
    if (seeded) console.log('Se cargaron los datos de ejemplo de database/seed.sql.');
    console.log(`Registros actuales en la tabla donaciones: ${donaciones}`);
  })
  .catch((err) => {
    console.error(`Error al inicializar la base de datos: ${err.message}`);
    console.error('Asegúrate de que el servicio MySQL esté iniciado en XAMPP.');
    process.exit(1);
  });
