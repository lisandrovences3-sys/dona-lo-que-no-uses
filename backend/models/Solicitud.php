<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';

/**
 * Modelo de datos para solicitudes de donaciones realizadas por organizaciones.
 */
class Solicitud
{
    private PDO $pdo;

    public function __construct(?PDO $pdo = null)
    {
        $this->pdo = $pdo ?? Database::getConnection();
    }

    public function listar(): array
    {
        $stmt = $this->pdo->query("
            SELECT
                s.id,
                s.donacion_id,
                s.organizacion,
                s.cantidad_solicitada,
                s.comentarios,
                s.fecha_solicitud,
                d.tipo_prenda,
                d.talla,
                d.estado_seguimiento
            FROM solicitudes s
            INNER JOIN donaciones d ON d.id = s.donacion_id
            ORDER BY s.fecha_solicitud DESC, s.id DESC
        ");
        return $stmt->fetchAll();
    }

    /**
     * Registra una solicitud sobre una donación disponible.
     * Si se solicita una parte del lote, descuenta del lote disponible y crea un lote solicitado
     * para reflejar ambos estados correctamente en Catálogo y Seguimiento.
     */
    public function crear(int $donacionId, string $organizacion, int $cantidadSolicitada, string $comentarios = ''): array
    {
        $this->pdo->beginTransaction();

        try {
            $stmt = $this->pdo->prepare("
                SELECT id, tipo_prenda, talla, cantidad, estado_prenda, descripcion, estado_seguimiento
                FROM donaciones
                WHERE id = :id
                FOR UPDATE
            ");
            $stmt->execute([':id' => $donacionId]);
            $donacion = $stmt->fetch();

            if (!$donacion) {
                $this->pdo->rollBack();
                throw new RuntimeException('La donación seleccionada no existe.', 404);
            }

            if ($donacion['estado_seguimiento'] !== 'Disponible') {
                $this->pdo->rollBack();
                throw new RuntimeException('Esta donación ya no se encuentra disponible para solicitar.', 409);
            }

            $disponible = (int) $donacion['cantidad'];
            if ($cantidadSolicitada < 1 || $cantidadSolicitada > $disponible) {
                $this->pdo->rollBack();
                throw new RuntimeException("La cantidad solicitada debe estar entre 1 y {$disponible}.", 422);
            }

            $targetDonacionId = $donacionId;

            if ($cantidadSolicitada === $disponible) {
                $upd = $this->pdo->prepare("
                    UPDATE donaciones
                    SET estado_seguimiento = 'Solicitada'
                    WHERE id = :id
                ");
                $upd->execute([':id' => $donacionId]);
            } else {
                // Restar cantidad disponible del lote original
                $restante = $disponible - $cantidadSolicitada;
                $upd = $this->pdo->prepare("
                    UPDATE donaciones
                    SET cantidad = :restante
                    WHERE id = :id
                ");
                $upd->execute([
                    ':restante' => $restante,
                    ':id' => $donacionId,
                ]);

                // Crear lote separado en estado Solicitada para su seguimiento
                $insLot = $this->pdo->prepare("
                    INSERT INTO donaciones (tipo_prenda, talla, cantidad, estado_prenda, descripcion, estado_seguimiento)
                    VALUES (:tipo_prenda, :talla, :cantidad, :estado_prenda, :descripcion, 'Solicitada')
                ");
                $insLot->execute([
                    ':tipo_prenda' => $donacion['tipo_prenda'],
                    ':talla' => $donacion['talla'],
                    ':cantidad' => $cantidadSolicitada,
                    ':estado_prenda' => $donacion['estado_prenda'],
                    ':descripcion' => $donacion['descripcion'],
                ]);
                $targetDonacionId = (int) $this->pdo->lastInsertId();
            }

            $insSol = $this->pdo->prepare("
                INSERT INTO solicitudes (donacion_id, organizacion, cantidad_solicitada, comentarios)
                VALUES (:donacion_id, :organizacion, :cantidad_solicitada, :comentarios)
            ");
            $insSol->execute([
                ':donacion_id' => $targetDonacionId,
                ':organizacion' => $organizacion,
                ':cantidad_solicitada' => $cantidadSolicitada,
                ':comentarios' => $comentarios !== '' ? $comentarios : null,
            ]);

            $solicitudId = (int) $this->pdo->lastInsertId();
            $this->pdo->commit();

            return [
                'id' => $solicitudId,
                'donacion_id' => $targetDonacionId,
                'organizacion' => $organizacion,
                'cantidad_solicitada' => $cantidadSolicitada,
                'comentarios' => $comentarios,
                'estado_seguimiento' => 'Solicitada',
            ];
        } catch (Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $e;
        }
    }
}
