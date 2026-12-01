# Arquitectura Técnica — Red Solidaria

## Estructura de carpetas

- `frontend/`: Interfaz web responsiva (HTML5, CSS3, Bootstrap 5, JavaScript).
  - `inicio.html`, `donar.html`, `donaciones.html`, `seguimiento.html`
  - `css/styles.css`: Paleta institucional y estilos responsivos.
  - `js/`: Módulos separados por responsabilidad (`config.js`, `mock.js` (datos de demostración), `api.js`, `ui.js` (layout compartido y componentes), `inicio.js`, `donar.js`, `donaciones.js`, `seguimiento.js`).
  - `img/`: Recursos gráficos para portada y tarjetas del catálogo.
- `backend/`: API REST en PHP 8+ con PDO MySQL.
  - `config/config.php` y `config/database.php`: Configuración y conexión PDO con inicialización automática.
  - `models/Donacion.php` y `models/Solicitud.php`: Acceso a datos y transacciones.
  - `controllers/DonacionController.php` y `controllers/SolicitudController.php`: Validación y lógica de negocio.
  - `api/index.php`: Enrutador de endpoints REST.
- `database/`: Scripts SQL (`schema.sql`, `seed.sql`).
- `scripts/`: Utilidades de configuración (`init_db.php`).

## Endpoints REST

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica la conexión con MySQL. |
| `GET` | `/api/donaciones` | Lista donaciones (filtros: `tipo_prenda`, `talla`, `estado`, `solo_disponibles=1`). |
| `POST` | `/api/donaciones` | Registra una nueva donación en estado `Disponible`. |
| `POST` / `PATCH` | `/api/donaciones/{id}/estado` | Actualiza el estado (`Disponible`, `Solicitada`, `En proceso`, `Entregada`). |
| `GET` | `/api/solicitudes` | Lista solicitudes registradas. |
| `POST` | `/api/solicitudes` | Registra una solicitud sobre una donación disponible y actualiza su estado. |
