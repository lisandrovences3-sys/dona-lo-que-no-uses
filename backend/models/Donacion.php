<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';

/**
 * Modelo de datos para donaciones de ropa.
 */
class Donacion
{
    private PDO $pdo;

    public function __construct(?PDO $pdo = null)
    {
        $this->pdo = $pdo ?? Database::getConnection();
    }

    public function listar(array $filtros = []): array
    {
        $sql = "
            SELECT
                d.id,
                d.tipo_prenda,
                d.talla,
                d.cantidad,
                d.estado_prenda,
                d.descripcion,
                d.estado_seguimiento,
                d.fecha_registro,
                d.fecha_actualizacion,
                s.organizacion AS ultima_organizacion,
                s.fecha_solicitud AS ultima_fecha_solicitud
            FROM donaciones d
            LEFT JOIN solicitudes s ON s.id = (
                SELECT s2.id
                FROM solicitudes s2
                WHERE s2.donacion_id = d.id
                ORDER BY s2.fecha_solicitud DESC, s2.id DESC
                LIMIT 1
            )
            WHERE 1 = 1
        ";

        $params = [];

        if (!empty($filtros['solo_disponibles'])) {
            $sql .= " AND d.estado_seguimiento = 'Disponible' AND d.cantidad > 0";
        } elseif (!empty($filtros['estado_seguimiento']) && $filtros['estado_seguimiento'] !== 'Todos') {
            $sql .= " AND d.estado_seguimiento = :estado_seguimiento";
            $params[':estado_seguimiento'] = $filtros['estado_seguimiento'];
        }

        if (!empty($filtros['tipo_prenda']) && $filtros['tipo_prenda'] !== 'Todas') {
            $sql .= " AND d.tipo_prenda = :tipo_prenda";
            $params[':tipo_prenda'] = $filtros['tipo_prenda'];
        }

        if (!empty($filtros['talla']) && $filtros['talla'] !== 'Todas') {
            // Permite coincidir tanto con talla exacta ("M, L") como con talla individual contenida ("M")
            $sql .= " AND (d.talla = :talla_exacta OR FIND_IN_SET(:talla_token, REPLACE(d.talla, ', ', ',')) > 0)";
            $params[':talla_exacta'] = $filtros['talla'];
            $params[':talla_token'] = $filtros['talla'];
        }

        $sql .= " ORDER BY FIELD(d.estado_seguimiento, 'Disponible', 'Solicitada', 'En proceso', 'Entregada'), d.id ASC";

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);

        $rows = $stmt->fetchAll();
        foreach ($rows as &$row) {
            $row['id'] = (int) $row['id'];
            $row['cantidad'] = (int) $row['cantidad'];
        }
        return $rows;
    }

    public function obtenerPorId(int $id): ?array
    {
        $stmt = $this->pdo->prepare("
            SELECT id, tipo_prenda, talla, cantidad, estado_prenda, descripcion,
                   estado_seguimiento, fecha_registro, fecha_actualizacion
            FROM donaciones
            WHERE id = :id
            LIMIT 1
        ");
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        $row['id'] = (int) $row['id'];
        $row['cantidad'] = (int) $row['cantidad'];
        return $row;
    }

    public function crear(array $datos): array
    {
        $stmt = $this->pdo->prepare("
            INSERT INTO donaciones (tipo_prenda, talla, cantidad, estado_prenda, descripcion, estado_seguimiento)
            VALUES (:tipo_prenda, :talla, :cantidad, :estado_prenda, :descripcion, 'Disponible')
        ");

        $stmt->execute([
            ':tipo_prenda' => $datos['tipo_prenda'],
            ':talla' => $datos['talla'],
            ':cantidad' => (int) $datos['cantidad'],
            ':estado_prenda' => $datos['estado_prenda'],
            ':descripcion' => $datos['descripcion'] !== '' ? $datos['descripcion'] : null,
        ]);

        $id = (int) $this->pdo->lastInsertId();
        return $this->obtenerPorId($id);
    }

    public function actualizarEstado(int $id, string $nuevoEstado): ?array
    {
        $stmt = $this->pdo->prepare("
            UPDATE donaciones
            SET estado_seguimiento = :estado
            WHERE id = :id
        ");
        $stmt->execute([
            ':estado' => $nuevoEstado,
            ':id' => $id,
        ]);

        return $this->obtenerPorId($id);
    }

    public function obtenerResumen(): array
    {
        $stmt = $this->pdo->query("
            SELECT
                COUNT(*) AS total_registros,
                COALESCE(SUM(cantidad), 0) AS total_prendas,
                SUM(CASE WHEN estado_seguimiento = 'Disponible' THEN 1 ELSE 0 END) AS disponibles,
                SUM(CASE WHEN estado_seguimiento = 'Solicitada' THEN 1 ELSE 0 END) AS solicitadas,
                SUM(CASE WHEN estado_seguimiento = 'En proceso' THEN 1 ELSE 0 END) AS en_proceso,
                SUM(CASE WHEN estado_seguimiento = 'Entregada' THEN 1 ELSE 0 END) AS entregadas
            FROM donaciones
        ");
        $row = $stmt->fetch() ?: [];
        return array_map('intval', $row);
    }
}
