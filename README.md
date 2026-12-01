# Red Solidaria

Aplicación web responsiva para la gestión de donaciones de ropa en buen estado.  
**Proyecto Integrador · Formulación de Proyectos de TI · Universidad Tecnológica de Morelia (2026)**

## Funciones implementadas

1. **Inicio (`/inicio`)**: Presentación de la plataforma con accesos rápidos a ver donaciones y registrar donación.
2. **Registrar donación (`/donar`)**: Formulario sin cuentas ni inicio de sesión para capturar tipo de prenda, talla, cantidad, estado de la prenda y descripción opcional.
3. **Donaciones disponibles (`/donaciones`)**: Catálogo con filtros por tipo de prenda y talla, tarjetas visuales y modal para registrar una solicitud.
4. **Seguimiento de donaciones (`/seguimiento`)**: Tabla con el estado en tiempo real de cada donación (`Disponible`, `Solicitada`, `En proceso`, `Entregada`) y control para actualizar su avance.

## Requisitos (XAMPP)

- XAMPP con **Apache** y **MySQL** activos (PHP 8.0+).

## Puesta en marcha rápida

1. Abre el **Panel de Control de XAMPP** e inicia **Apache** y **MySQL**.
2. La base de datos `red_solidaria`, sus tablas y los datos de ejemplo se crean **automáticamente** en la primera petición a la API.  
   *(Opcional)* También puedes importar manualmente `database/schema.sql` y `database/seed.sql` en **phpMyAdmin**, o ejecutar:
   ```powershell
   php scripts/init_db.php
   ```
3. Abre en tu navegador:
   - `http://localhost/proyecto/inicio`
   - `http://localhost/proyecto/donar`
   - `http://localhost/proyecto/donaciones`
   - `http://localhost/proyecto/seguimiento`

## Modo demostración (prototipo)

Si la API PHP/MySQL no responde (XAMPP apagado, MySQL detenido o los HTML abiertos con doble clic), el frontend cambia solo a **modo demostración**: usa los datos de ejemplo de `frontend/js/mock.js` y guarda los cambios en el `localStorage` del navegador. Un banner amarillo lo indica, con un botón **Reiniciar datos** que restaura los datos de ejemplo.

Contenido estático del prototipo: estadísticas de impacto, testimonios, organizaciones aliadas, preguntas frecuentes, puntos de acopio y el boletín (simulado). Las fotos de la donación solo se previsualizan y no se envían.

Para ver el detalle técnico de los errores de la API, define la variable de entorno `RS_DEBUG=1`.

## Equipo

- **Product Owner:** Fernando Bautista Paniagua
- **Scrum Master:** Emmanuel Rodriguez Alanis
- **Developers:** Derek Antuan Juarez Vargas, Jose Manuel Avalos Salto, Lisandro Vences Suarez
