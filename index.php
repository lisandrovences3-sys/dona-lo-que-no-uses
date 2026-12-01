<?php
declare(strict_types=1);

/**
 * Redirección de respaldo a la pantalla de inicio si .htaccess no está activo.
 */
header('Location: frontend/inicio.html');
exit;
