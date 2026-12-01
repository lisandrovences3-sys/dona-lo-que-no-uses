<?php
declare(strict_types=1);

/**
 * Punto de entrada único (Front Controller) de la API REST de Red Solidaria.
 *
 * Rutas soportadas:
 *   GET    /api/health
 *   GET    /api/donaciones
 *   POST   /api/donaciones
 *   PATCH  /api/donaciones/{id}/estado  (también acepta POST para máxima compatibilidad)
 *   GET    /api/solicitudes
 *   POST   /api/solicitudes
 */

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../controllers/DonacionController.php';
require_once __DIR__ . '/../controllers/SolicitudController.php';

send_cors_headers();

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Obtener ruta relativa desde parámetro ?route=... (.htaccess) o PATH_INFO
$route = '';
if (isset($_GET['route'])) {
    $route = trim((string) $_GET['route'], '/');
} elseif (!empty($_SERVER['PATH_INFO'])) {
    $route = trim((string) $_SERVER['PATH_INFO'], '/');
}

$segments = $route === '' ? [] : explode('/', $route);

try {
    if ($route === '' || $route === 'health') {
        Database::getConnection();
        json_response([
            'ok' => true,
            'service' => 'Red Solidaria API',
            'status' => 'connected',
        ]);
    }

    // /api/donaciones
    if (($segments[0] ?? '') === 'donaciones') {
        $controller = new DonacionController();

        if (count($segments) === 1) {
            if ($method === 'GET') {
                $controller->index();
            }
            if ($method === 'POST') {
                $controller->store();
            }
            json_error('Método HTTP no permitido.', 405);
        }

        if (count($segments) === 3 && ctype_digit($segments[1]) && $segments[2] === 'estado') {
            if (in_array($method, ['PATCH', 'PUT', 'POST'], true)) {
                $controller->updateStatus((int) $segments[1]);
            }
            json_error('Método HTTP no permitido.', 405);
        }
    }

    // /api/solicitudes
    if (($segments[0] ?? '') === 'solicitudes' && count($segments) === 1) {
        $controller = new SolicitudController();
        if ($method === 'GET') {
            $controller->index();
        }
        if ($method === 'POST') {
            $controller->store();
        }
        json_error('Método HTTP no permitido.', 405);
    }

    json_error('Ruta de API no encontrada.', 404);
} catch (PDOException $e) {
    json_error(
        'No se pudo conectar con la base de datos MySQL. Verifica que el servicio MySQL esté iniciado en XAMPP.',
        503,
        rs_debug_detail($e)
    );
} catch (Throwable $e) {
    json_error('Error interno del servidor.', 500, rs_debug_detail($e));
}
