# Arquitectura Técnica — Red Solidaria

## Estructura de carpetas

- `frontend/`: Interfaz web responsiva (HTML5, CSS3, Bootstrap 5, JavaScript).
  - `inicio.html`, `donar.html`, `donaciones.html`, `seguimiento.html`
  - `css/styles.css`: Paleta institucional y estilos responsivos.
  - `js/`: Módulos separados por responsabilidad (`config.js`, `mock.js` (datos de demostración), `api.js`, `ui.js` (layout compartido y componentes), `inicio.js`, `donar.js`, `donaciones.js`, `seguimiento.js`).
  - `img/`: Recursos gráficos para portada y tarjetas del catálogo.
- `backend/`: API REST en Node.js (Express 5) con `mysql2` sobre el MySQL/MariaDB de XAMPP.
  - `server.js`: Servidor HTTP; expone la API en `/api` y sirve el frontend con URLs limpias.
  - `config/config.js` y `config/database.js`: Configuración (variables `RS_DB_*`, `PORT`, `RS_DEBUG`) y pool de conexiones con inicialización automática desde `database/*.sql`.
  - `models/donacion.js` y `models/solicitud.js`: Acceso a datos y transacciones.
  - `controllers/donacionController.js` y `controllers/solicitudController.js`: Validación y lógica de negocio.
  - `routes/api.js`: Enrutador de endpoints REST y manejo centralizado de errores.
  - `helpers/response.js`: Respuestas JSON de error y limpieza de datos de entrada.
- `database/`: Scripts SQL (`schema.sql`, `seed.sql`).
- `scripts/`: Utilidades de configuración (`init-db.js`).

## Endpoints REST

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica la conexión con MySQL. |
| `GET` | `/api/donaciones` | Lista donaciones (filtros: `tipo_prenda`, `talla`, `estado`, `solo_disponibles=1`). |
| `POST` | `/api/donaciones` | Registra una nueva donación en estado `Disponible`. |
| `POST` / `PATCH` | `/api/donaciones/{id}/estado` | Actualiza el estado (`Disponible`, `Solicitada`, `En proceso`, `Entregada`). |
| `GET` | `/api/solicitudes` | Lista solicitudes registradas. |
| `POST` | `/api/solicitudes` | Registra una solicitud sobre una donación disponible y actualiza su estado. |
