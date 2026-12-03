/**
 * Servidor Node.js (Express) de Red Solidaria.
 * Sirve la API REST en /api y las pantallas del frontend con URLs limpias.
 *
 * Uso: npm start  →  http://localhost:3000
 */
const path = require('path');
const express = require('express');
const config = require('./config/config');
const apiRouter = require('./routes/api');

const app = express();
const FRONTEND = path.join(__dirname, '..', 'frontend');

app.disable('x-powered-by');

// CORS: permite consumir la API también desde Apache (http://localhost/proyecto/...).
app.use('/api', (req, res, next) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use('/api', express.json({ limit: '100kb' }), express.urlencoded({ extended: false }), apiRouter);

// Recursos estáticos (/css, /js, /img) y acceso directo a /frontend/*.html
app.use(express.static(FRONTEND, { index: false }));
app.use('/frontend', express.static(FRONTEND));

// Rutas limpias de las 4 pantallas principales
const pages = ['inicio', 'donar', 'donaciones', 'seguimiento'];
app.get('/', (req, res) => res.redirect('/inicio'));
app.get(new RegExp(`^/(${pages.join('|')})(\\.html)?/?$`), (req, res) => {
  res.sendFile(path.join(FRONTEND, `${req.params[0]}.html`));
});

app.use((req, res) => res.status(404).send('Página no encontrada'));

app.listen(config.port, () => {
  console.log(`${config.appName} escuchando en http://localhost:${config.port}`);
});
