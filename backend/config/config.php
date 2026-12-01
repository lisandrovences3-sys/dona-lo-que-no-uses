<?php
declare(strict_types=1);

/**
 * Configuración general y de base de datos para Red Solidaria (XAMPP / MySQL).
 */

return [
    'app_name' => 'Red Solidaria',
    'db' => [
        'host' => getenv('RS_DB_HOST') ?: '127.0.0.1',
        'port' => getenv('RS_DB_PORT') ?: '3306',
        'name' => getenv('RS_DB_NAME') ?: 'red_solidaria',
        'user' => getenv('RS_DB_USER') ?: 'root',
        'pass' => getenv('RS_DB_PASS') !== false ? getenv('RS_DB_PASS') : '',
        'charset' => 'utf8mb4',
    ],
    'catalogos' => [
        'tipos_prenda' => [
            'Playeras',
            'Chamarras',
            'Suéteres',
            'Pantalones',
            'Vestidos',
            'Calzado',
            'Ropa infantil',
            'Accesorios',
        ],
        'tallas' => [
            'XS',
            'S',
            'M',
            'L',
            'G',
            'XL',
            'M, L',
            'M, G',
            'S, M, L',
            'Infantil',
            'Unitalla',
        ],
        'estados_prenda' => [
            'Nueva',
            'Como nueva',
            'Buen estado',
            'Usada (en buen estado)',
        ],
        'estados_seguimiento' => [
            'Disponible',
            'Solicitada',
            'En proceso',
            'Entregada',
        ],
    ],
];
