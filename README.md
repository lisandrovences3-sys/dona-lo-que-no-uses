# Red Solidaria

Aplicación web responsiva para la gestión de donaciones de ropa en buen estado.  
**Proyecto Integrador · Formulación de Proyectos de TI · Universidad Tecnológica de Morelia (2026)**

## Funciones implementadas

1. **Inicio (`/inicio`)**: Presentación de la plataforma con accesos rápidos a ver donaciones y registrar donación.
2. **Registrar donación (`/donar`)**: Formulario sin cuentas ni inicio de sesión para capturar tipo de prenda, talla, cantidad, estado de la prenda y descripción opcional.
3. **Donaciones disponibles (`/donaciones`)**: Catálogo con filtros por tipo de prenda y talla, tarjetas visuales y modal para registrar una solicitud.
4. **Seguimiento de donaciones (`/seguimiento`)**: Tabla con el estado en tiempo real de cada donación (`Disponible`, `Solicitada`, `En proceso`, `Entregada`) y control para actualizar su avance.

## Requisitos

- **Node.js 18+** (con npm).
- XAMPP con **MySQL** activo (Apache es opcional).

## Puesta en marcha rápida

1. Abre el **Panel de Control de XAMPP** e inicia **MySQL**.
2. Instala las dependencias (solo la primera vez):
   ```powershell
   npm install
   ```
3. Crea la base de datos `red_solidaria` con sus tablas y datos de ejemplo:
   ```powershell
   npm run db:init
   ```
   *(Si no lo haces, se crea automáticamente al arrancar la API. `npm run db:reset` la borra y la vuelve a crear con los datos de ejemplo.)*
4. Inicia el servidor:
   ```powershell
   npm start
   ```
5. Abre en tu navegador:
   - `http://localhost:3000/inicio`
   - `http://localhost:3000/donar`
   - `http://localhost:3000/donaciones`
   - `http://localhost:3000/seguimiento`

La conexión a MySQL usa `root` sin contraseña en `127.0.0.1:3306` (valores por defecto de XAMPP). Se puede cambiar con las variables de entorno `RS_DB_HOST`, `RS_DB_PORT`, `RS_DB_NAME`, `RS_DB_USER`, `RS_DB_PASS` y el puerto del servidor con `PORT`.

## Modo demostración (prototipo)

Si la API Node.js/MySQL no responde (servidor Node sin iniciar, MySQL detenido o los HTML abiertos con doble clic), el frontend cambia solo a **modo demostración**: usa los datos de ejemplo de `frontend/js/mock.js` y guarda los cambios en el `localStorage` del navegador. Un banner amarillo lo indica, con un botón **Reiniciar datos** que restaura los datos de ejemplo.

Contenido estático del prototipo: estadísticas de impacto, testimonios, organizaciones aliadas, preguntas frecuentes, puntos de acopio y el boletín (simulado). Las fotos de la donación solo se previsualizan y no se envían.

Para ver el detalle técnico de los errores de la API, define la variable de entorno `RS_DEBUG=1`.

## Equipo

- **Product Owner:** Fernando Bautista Paniagua
- **Scrum Master:** Emmanuel Rodriguez Alanis
- **Developers:** Derek Antuan Juarez Vargas, Jose Manuel Avalos Salto, Lisandro Vences Suarez
