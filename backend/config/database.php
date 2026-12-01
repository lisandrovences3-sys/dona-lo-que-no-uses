<?php
declare(strict_types=1);

/**
 * Conexión PDO a MySQL con inicialización automática del esquema si aún no existe.
 */
class Database
{
    private static ?PDO $instance = null;

    public static function getConnection(): PDO
    {
        if (self::$instance !== null) {
            return self::$instance;
        }

        $config = require __DIR__ . '/config.php';
        $db = $config['db'];

        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];

        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=%s',
            $db['host'],
            $db['port'],
            $db['name'],
            $db['charset']
        );

        try {
            self::$instance = new PDO($dsn, $db['user'], $db['pass'], $options);
            self::ensureTablesExist(self::$instance);
            return self::$instance;
        } catch (PDOException $e) {
            // Código 1049: Unknown database -> crear base de datos y tablas automáticamente
            if ((int) $e->getCode() === 1049 || str_contains($e->getMessage(), 'Unknown database')) {
                self::bootstrapDatabase($db, $options);
                self::$instance = new PDO($dsn, $db['user'], $db['pass'], $options);
                self::ensureTablesExist(self::$instance, true);
                return self::$instance;
            }
            throw $e;
        }
    }

    private static function bootstrapDatabase(array $db, array $options): void
    {
        $serverDsn = sprintf(
            'mysql:host=%s;port=%s;charset=%s',
            $db['host'],
            $db['port'],
            $db['charset']
        );

        $pdo = new PDO($serverDsn, $db['user'], $db['pass'], $options);
        $dbName = preg_replace('/[^a-zA-Z0-9_]/', '', $db['name']);
        $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    }

    private static function ensureTablesExist(PDO $pdo, bool $seedIfEmpty = false): void
    {
        $stmt = $pdo->query("SHOW TABLES LIKE 'donaciones'");
        $hasDonaciones = $stmt->fetch() !== false;

        if (!$hasDonaciones) {
            $pdo->exec("
                CREATE TABLE IF NOT EXISTS `donaciones` (
                  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                  `tipo_prenda` VARCHAR(80) NOT NULL,
                  `talla` VARCHAR(40) NOT NULL,
                  `cantidad` INT UNSIGNED NOT NULL DEFAULT 1,
                  `estado_prenda` VARCHAR(50) NOT NULL,
                  `descripcion` TEXT NULL,
                  `estado_seguimiento` ENUM('Disponible', 'Solicitada', 'En proceso', 'Entregada') NOT NULL DEFAULT 'Disponible',
                  `fecha_registro` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                  `fecha_actualizacion` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                  PRIMARY KEY (`id`),
                  INDEX `idx_tipo_prenda` (`tipo_prenda`),
                  INDEX `idx_talla` (`talla`),
                  INDEX `idx_estado_seguimiento` (`estado_seguimiento`)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            ");

            $pdo->exec("
                CREATE TABLE IF NOT EXISTS `solicitudes` (
                  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
                  `donacion_id` INT UNSIGNED NOT NULL,
                  `organizacion` VARCHAR(120) NOT NULL,
                  `cantidad_solicitada` INT UNSIGNED NOT NULL,
                  `comentarios` TEXT NULL,
                  `fecha_solicitud` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                  PRIMARY KEY (`id`),
                  INDEX `idx_donacion_id` (`donacion_id`),
                  CONSTRAINT `fk_solicitudes_donacion`
                    FOREIGN KEY (`donacion_id`) REFERENCES `donaciones` (`id`)
                    ON DELETE CASCADE
                    ON UPDATE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            ");

            $seedIfEmpty = true;
        }

        if ($seedIfEmpty) {
            $count = (int) $pdo->query("SELECT COUNT(*) FROM `donaciones`")->fetchColumn();
            if ($count === 0) {
                self::seedInitialData($pdo);
            }
        }
    }

    public static function seedInitialData(PDO $pdo): void
    {
        $donaciones = [
            ['Playeras', 'M, L', 12, 'Buen estado', 'Playeras de algodón en colores blanco y azul marino, limpias y listas para entregar.', 'Disponible'],
            ['Chamarras', 'M, G', 5, 'Como nueva', 'Chamarras acolchadas para temporada de frío en excelente estado.', 'Disponible'],
            ['Suéteres', 'S, M, L', 8, 'Buen estado', 'Suéteres tejidos de punto en tonos neutros, ideales para invierno.', 'Disponible'],
            ['Chamarras', 'G', 5, 'Buen estado', 'Lote de chamarras deportivas solicitadas para brigada comunitaria.', 'Solicitada'],
            ['Suéteres', 'M, L', 8, 'Como nueva', 'Suéteres abrigadores en proceso de coordinación para entrega.', 'En proceso'],
            ['Pantalones', 'M', 6, 'Buen estado', 'Pantalones de mezclilla en buen estado entregados a organización local.', 'Entregada'],
        ];

        $insertDonacion = $pdo->prepare("
            INSERT INTO `donaciones` (`tipo_prenda`, `talla`, `cantidad`, `estado_prenda`, `descripcion`, `estado_seguimiento`)
            VALUES (?, ?, ?, ?, ?, ?)
        ");

        $ids = [];
        foreach ($donaciones as $row) {
            $insertDonacion->execute($row);
            $ids[] = (int) $pdo->lastInsertId();
        }

        $insertSolicitud = $pdo->prepare("
            INSERT INTO `solicitudes` (`donacion_id`, `organizacion`, `cantidad_solicitada`, `comentarios`)
            VALUES (?, ?, ?, ?)
        ");

        $solicitudes = [
            [$ids[3], 'Fundación Abrigo Morelia', 5, 'Recolección programada para esta semana.'],
            [$ids[4], 'Casa Hogar Esperanza', 8, 'En coordinación de entrega con voluntariado.'],
            [$ids[5], 'Centro Comunitario Vasco de Quiroga', 6, 'Entrega confirmada y distribuida.'],
        ];

        foreach ($solicitudes as $sol) {
            $insertSolicitud->execute($sol);
        }
    }
}
