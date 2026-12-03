/**
 * Configuración general y de base de datos para Red Solidaria (Node.js + MySQL de XAMPP).
 * Cada valor se puede sobrescribir con variables de entorno.
 */
const env = process.env;

module.exports = {
  appName: 'Red Solidaria',
  port: Number(env.PORT) || 3000,
  debug: env.RS_DEBUG === '1',
  db: {
    host: env.RS_DB_HOST || '127.0.0.1',
    port: Number(env.RS_DB_PORT) || 3306,
    name: env.RS_DB_NAME || 'red_solidaria',
    user: env.RS_DB_USER || 'root',
    password: env.RS_DB_PASS !== undefined ? env.RS_DB_PASS : '',
  },
  catalogos: {
    tipos_prenda: [
      'Playeras',
      'Chamarras',
      'Suéteres',
      'Pantalones',
      'Vestidos',
      'Calzado',
      'Ropa infantil',
      'Accesorios',
    ],
    tallas: ['XS', 'S', 'M', 'L', 'G', 'XL', 'M, L', 'M, G', 'S, M, L', 'Infantil', 'Unitalla'],
    estados_prenda: ['Nueva', 'Como nueva', 'Buen estado', 'Usada (en buen estado)'],
    estados_seguimiento: ['Disponible', 'Solicitada', 'En proceso', 'Entregada'],
  },
};
