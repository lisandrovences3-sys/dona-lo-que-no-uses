<?php
declare(strict_types=1);

require_once __DIR__ . '/../models/Donacion.php';
require_once __DIR__ . '/../helpers/response.php';

/**
 * Controlador REST para el recurso /api/donaciones.
 */
class DonacionController
{
    private Donacion $model;
    private array $catalogos;

    public function __construct()
    {
        $this->model = new Donacion();
        $config = require __DIR__ . '/../config/config.php';
        $this->catalogos = $config['catalogos'];
    }

    public function index(): void
    {
        $filtros = [
            'tipo_prenda' => isset($_GET['tipo_prenda']) ? clean_text((string) $_GET['tipo_prenda'], 80) : '',
            'talla' => isset($_GET['talla']) ? clean_text((string) $_GET['talla'], 40) : '',
            'estado_seguimiento' => isset($_GET['estado']) ? clean_text((string) $_GET['estado'], 40) : '',
            'solo_disponibles' => isset($_GET['solo_disponibles']) && $_GET['solo_disponibles'] === '1',
        ];

        $donaciones = $this->model->listar($filtros);
        $resumen = $this->model->obtenerResumen();

        json_response([
            'ok' => true,
            'data' => $donaciones,
            'resumen' => $resumen,
            'catalogos' => $this->catalogos,
        ]);
    }

    public function store(): void
    {
        $body = get_request_body();

        $tipoPrenda = clean_text($body['tipo_prenda'] ?? '', 80);
        $talla = clean_text($body['talla'] ?? '', 40);
        $cantidad = filter_var($body['cantidad'] ?? null, FILTER_VALIDATE_INT);
        $estadoPrenda = clean_text($body['estado_prenda'] ?? '', 50);
        $descripcion = clean_text($body['descripcion'] ?? '', 600);

        $errors = [];

        if ($tipoPrenda === '') {
            $errors['tipo_prenda'] = 'Selecciona el tipo de prenda.';
        }
        if ($talla === '') {
            $errors['talla'] = 'Selecciona la talla.';
        }
        if ($cantidad === false || $cantidad < 1 || $cantidad > 500) {
            $errors['cantidad'] = 'Ingresa una cantidad válida entre 1 y 500.';
        }
        if ($estadoPrenda === '') {
            $errors['estado_prenda'] = 'Selecciona el estado de la prenda.';
        }

        if (!empty($errors)) {
            json_error('Por favor revisa los campos obligatorios del formulario.', 422, $errors);
        }

        $creada = $this->model->crear([
            'tipo_prenda' => $tipoPrenda,
            'talla' => $talla,
            'cantidad' => $cantidad,
            'estado_prenda' => $estadoPrenda,
            'descripcion' => $descripcion,
        ]);

        json_response([
            'ok' => true,
            'message' => 'Donación registrada correctamente.',
            'data' => $creada,
        ], 201);
    }

    public function updateStatus(int $id): void
    {
        $donacion = $this->model->obtenerPorId($id);
        if (!$donacion) {
            json_error('Donación no encontrada.', 404);
        }

        $body = get_request_body();
        $nuevoEstado = clean_text($body['estado_seguimiento'] ?? '', 40);

        if (!in_array($nuevoEstado, $this->catalogos['estados_seguimiento'], true)) {
            json_error('Estado de seguimiento no válido.', 422, [
                'estado_seguimiento' => 'Los estados válidos son: ' . implode(', ', $this->catalogos['estados_seguimiento']),
            ]);
        }

        $actualizada = $this->model->actualizarEstado($id, $nuevoEstado);

        json_response([
            'ok' => true,
            'message' => 'Estado actualizado correctamente.',
            'data' => $actualizada,
        ]);
    }
}
