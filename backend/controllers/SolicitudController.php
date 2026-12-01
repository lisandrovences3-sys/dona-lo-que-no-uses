<?php
declare(strict_types=1);

require_once __DIR__ . '/../models/Solicitud.php';
require_once __DIR__ . '/../helpers/response.php';

/**
 * Controlador REST para el recurso /api/solicitudes.
 */
class SolicitudController
{
    private Solicitud $model;

    public function __construct()
    {
        $this->model = new Solicitud();
    }

    public function index(): void
    {
        $solicitudes = $this->model->listar();
        json_response([
            'ok' => true,
            'data' => $solicitudes,
        ]);
    }

    public function store(): void
    {
        $body = get_request_body();

        $donacionId = filter_var($body['donacion_id'] ?? null, FILTER_VALIDATE_INT);
        $organizacion = clean_text($body['organizacion'] ?? '', 120);
        $cantidadSolicitada = filter_var($body['cantidad_solicitada'] ?? null, FILTER_VALIDATE_INT);
        $comentarios = clean_text($body['comentarios'] ?? '', 500);

        $errors = [];

        if ($donacionId === false || $donacionId < 1) {
            $errors['donacion_id'] = 'Donación inválida.';
        }
        if ($organizacion === '' || mb_strlen($organizacion, 'UTF-8') < 2) {
            $errors['organizacion'] = 'Indica el nombre de la organización receptora o solicitante.';
        }
        if ($cantidadSolicitada === false || $cantidadSolicitada < 1) {
            $errors['cantidad_solicitada'] = 'Ingresa una cantidad válida a solicitar.';
        }

        if (!empty($errors)) {
            json_error('Revisa los datos de la solicitud.', 422, $errors);
        }

        try {
            $creada = $this->model->crear($donacionId, $organizacion, $cantidadSolicitada, $comentarios);
            json_response([
                'ok' => true,
                'message' => 'Solicitud registrada correctamente. Puedes consultar su avance en Seguimiento.',
                'data' => $creada,
            ], 201);
        } catch (RuntimeException $e) {
            $code = $e->getCode() >= 400 && $e->getCode() < 600 ? (int) $e->getCode() : 400;
            json_error($e->getMessage(), $code);
        }
    }
}
