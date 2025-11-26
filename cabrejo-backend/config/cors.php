<?php
// ...existing code...
return [

    'paths' => ['api/*', 'sanctum/csrf-cookie'], // <<-- asegurar estas rutas

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'http://localhost:4200', // <-- pon aquí el origen de tu frontend
        // 'http://localhost:8000',
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true, // <<-- importante para que funcionen las cookies de Sanctum
];
// ...existing code...