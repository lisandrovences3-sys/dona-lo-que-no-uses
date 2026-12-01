<?php
declare(strict_types=1);

/**
 * Script de inicialización de la base de datos MySQL de Red Solidaria.
 * Uso por consola: php scripts/init_db.php
 * Uso desde navegador: http://localhost/proyecto/scripts/init_db.php
 */

require_once __DIR__ . '/../backend/config/database.php';

$isCli = PHP_SAPI === 'cli';
if (!$isCli) {
    header('Content-Type: text/plain; charset=utf-8');
}

try {
    $pdo = Database::getConnection();
    $count = (int) $pdo->query("SELECT COUNT(*) FROM donaciones")->fetchColumn();
    echo "Base de datos 'red_solidaria' lista y verificada.\n";
    echo "Registros actuales en tabla donaciones: {$count}\n";
} catch (Throwable $e) {
    if (!$isCli) {
        http_response_code(500);
    }
    echo "Error al inicializar la base de datos: " . $e->getMessage() . "\n";
    echo "Asegúrate de que el servicio MySQL esté iniciado en XAMPP.\n";
    exit(1);
}
