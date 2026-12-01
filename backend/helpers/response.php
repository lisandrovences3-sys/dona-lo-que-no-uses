<?php
declare(strict_types=1);

/**
 * Funciones auxiliares para respuestas JSON y lectura de peticiones HTTP.
 */

function send_cors_headers(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Accept');
}

function json_response(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function json_error(string $message, int $statusCode = 400, array $errors = []): void
{
    $response = [
        'ok' => false,
        'message' => $message,
    ];
    if (!empty($errors)) {
        $response['errors'] = $errors;
    }
    json_response($response, $statusCode);
}

function get_request_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return $_POST;
    }

    $decoded = json_decode($raw, true);
    if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
        return $decoded;
    }

    return $_POST;
}

function clean_text(?string $value, int $maxLength = 255): string
{
    $text = trim((string) $value);
    if (mb_strlen($text, 'UTF-8') > $maxLength) {
        $text = mb_substr($text, 0, $maxLength, 'UTF-8');
    }
    return $text;
}

/**
 * Detalle técnico de una excepción solo cuando RS_DEBUG=1, para no exponer
 * rutas, credenciales o SQL a los clientes en un despliegue real.
 */
function rs_debug_detail(Throwable $e): array
{
    return getenv('RS_DEBUG') === '1' ? ['detail' => $e->getMessage()] : [];
}
