<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Hash;

// ========================
//       MODELOS
// ========================
use App\Models\Usuario;

// ========================
//     CONTROLADORES
// ========================
use App\Http\Controllers\UsuarioController;
use App\Http\Controllers\MembresiaController;
use App\Http\Controllers\PlanController;
use App\Http\Controllers\ClaseController;
use App\Http\Controllers\EntrenadorController;
use App\Http\Controllers\AsistenciaController;
use App\Http\Controllers\InscripcionController;
use App\Http\Controllers\ProductoController;
use App\Http\Controllers\VentaController;
use App\Http\Controllers\PagoController;
use App\Http\Controllers\DetalleVentaController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\RegisterController;
use App\Http\Controllers\InvitationCodeController;
use App\Http\Controllers\MembresiaClienteController;
use App\Http\Controllers\InscripcionClienteController;
use App\Http\Controllers\ClaseEntrenadorController;


// ========================
//       PRODUCT IMAGES
// ========================
Route::get('/productos-imagen/{imagen}', function ($imagen) {
    // Handle both cases: just filename or with /storage/productos/ prefix
    $filename = basename($imagen);
    $path = storage_path('app/public/productos/' . $filename);
    
    if (!file_exists($path)) {
        return response()->json(['message' => 'Imagen no encontrada'], 404);
    }
    
    return response()->file($path);
});


// ========================
//        SANCTUM AUTH
// ========================

Route::post('/login', function (Request $request) {
    $user = Usuario::where('email', $request->email)->first();

    if (!$user || !Hash::check($request->password, $user->password)) {
        return response()->json([
            'message' => 'Credenciales inválidas'
        ], 401);
    }

    return response()->json([
        'token' => $user->createToken('app-token')->plainTextToken,
        'user'  => $user
    ]);
});

// Rutas de registro (públicas)
Route::post('/register/socio', [RegisterController::class, 'registerSocio']);
Route::post('/register/entrenador', [RegisterController::class, 'registerEntrenador']);

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::middleware('auth:sanctum')->post('/logout', function (Request $request) {
    $request->user()->tokens()->delete();
    return response()->json(['message' => 'Sesión cerrada correctamente']);
});

// Cambiar contraseña (autenticado)
Route::middleware('auth:sanctum')->put('/usuarios/{id}/cambiar-password', [UsuarioController::class, 'cambiarPassword']);


// ========================
//       HEALTH CHECK
// ========================
Route::get('ping', fn() => response()->json(['status' => 'ok'], 200));


// ========================
//     DASHBOARD ROUTES
// ========================
Route::middleware('auth:sanctum')->prefix('dashboard')->group(function () {
    Route::get('/usuarios-activos', [DashboardController::class, 'usuariosActivos']);
    Route::get('/membresias-activas', [DashboardController::class, 'membresiasActivas']);
    Route::get('/clases-del-dia', [DashboardController::class, 'clasesDelDia']);
    Route::get('/ventas-del-mes', [DashboardController::class, 'ventasDelMes']);
    Route::get('/ultimas-inscripciones', [DashboardController::class, 'ultimasInscripciones']);
    Route::get('/membresias-por-vencer', [DashboardController::class, 'membresiasPorVencer']);
    Route::get('/ventas-mensuales', [DashboardController::class, 'ventasMensuales']);
    Route::get('/productos-mas-vendidos', [DashboardController::class, 'productosMasVendidos']);
    Route::get('/productos-mayor-movimiento', [DashboardController::class, 'productosMayorMovimiento']);
});


// ========================
//       ENTIDADES API
// ========================

// Usuarios
Route::prefix('usuarios')->middleware(['auth:sanctum', 'can:admin-only'])->group(function () {
    Route::get('/', [UsuarioController::class, 'index']);
    Route::post('/', [UsuarioController::class, 'store']);
    Route::get('/{id}', [UsuarioController::class, 'show']);
    Route::put('/{id}', [UsuarioController::class, 'update']);
    Route::delete('/{id}', [UsuarioController::class, 'destroy']);
});

// Membresías
Route::apiResource('membresias', MembresiaController::class)->middleware(['auth:sanctum', 'can:admin-only']);

// Planes
Route::prefix('planes')->middleware(['auth:sanctum', 'can:admin-only'])->group(function () {
    Route::get('/', [PlanController::class, 'index']);
    Route::post('/', [PlanController::class, 'store']);
    Route::get('/{id}', [PlanController::class, 'show']);
    Route::put('/{id}', [PlanController::class, 'update']);
    Route::delete('/{id}', [PlanController::class, 'destroy']);
});

// Clases
Route::apiResource('clases', ClaseController::class)->middleware(['auth:sanctum'])->except(['store', 'update', 'destroy']);
Route::apiResource('clases', ClaseController::class)->middleware(['auth:sanctum', 'can:admin-or-entrenador'])->only(['store', 'update', 'destroy']);

// Entrenadores
Route::prefix('entrenadores')->middleware(['auth:sanctum', 'can:admin-only'])->group(function () {
    Route::get('/', [EntrenadorController::class, 'index']);
    Route::post('/', [EntrenadorController::class, 'store']);
    Route::get('/{id}', [EntrenadorController::class, 'show']);
    Route::put('/{id}', [EntrenadorController::class, 'update']);
    Route::delete('/{id}', [EntrenadorController::class, 'destroy']);
});

// Asistencias
Route::prefix('asistencias')->middleware(['auth:sanctum', 'can:admin-or-entrenador'])->group(function () {
    Route::get('/', [AsistenciaController::class, 'index']);
    Route::post('/', [AsistenciaController::class, 'store']);
    Route::get('/{id}', [AsistenciaController::class, 'show']);
    Route::put('/{id}', [AsistenciaController::class, 'update']);
    Route::delete('/{id}', [AsistenciaController::class, 'destroy']);
});

// Inscripciones
Route::prefix('inscripciones')->middleware('auth:sanctum')->group(function () {
    Route::get('/', [InscripcionController::class, 'index'])->middleware('can:admin-or-entrenador');
    Route::post('/', [InscripcionController::class, 'store'])->middleware('can:socio-only');
    Route::get('/{id}', [InscripcionController::class, 'show'])->middleware('can:admin-or-entrenador');
    Route::delete('/{id}', [InscripcionController::class, 'destroy'])->middleware('can:admin-or-entrenador');
});

// Productos
Route::prefix('productos')->middleware('auth:sanctum')->group(function () {
    Route::get('/', [ProductoController::class, 'index']);
    Route::post('/', [ProductoController::class, 'store'])->middleware('can:admin-only');
    Route::get('/{id}', [ProductoController::class, 'show']);
    Route::put('/{id}', [ProductoController::class, 'update'])->middleware('can:admin-only');
    Route::delete('/{id}', [ProductoController::class, 'destroy'])->middleware('can:admin-only');
});

// Ventas
Route::prefix('ventas')->middleware('auth:sanctum')->group(function () {
    Route::get('/', [VentaController::class, 'index']); // Admin y Socio pueden acceder
    Route::post('/', [VentaController::class, 'store'])->middleware('can:socio-only');
    Route::get('/{id}', [VentaController::class, 'show'])->middleware('can:admin-only');
});

// Pagos
Route::prefix('pagos')->middleware(['auth:sanctum', 'can:admin-only'])->group(function () {
    Route::get('/', [PagoController::class, 'index']);
    Route::post('/', [PagoController::class, 'store']);
    Route::get('/{id}', [PagoController::class, 'show']);
});

// Detalle Ventas
Route::prefix('detalle-ventas')->middleware(['auth:sanctum', 'can:admin-only'])->group(function () {
    Route::get('/', [DetalleVentaController::class, 'index']);
    Route::post('/', [DetalleVentaController::class, 'store']);
    Route::get('/{id}', [DetalleVentaController::class, 'show']);
    Route::delete('/{id}', [DetalleVentaController::class, 'destroy']);
});

// ========================
//    INVITATION CODES
// ========================
Route::prefix('invitation-codes')->middleware(['auth:sanctum', 'can:admin-only'])->group(function () {
    Route::get('/', [InvitationCodeController::class, 'index']);
    Route::post('/', [InvitationCodeController::class, 'store']);
    Route::get('/{id}', [InvitationCodeController::class, 'show']);
    Route::delete('/{id}', [InvitationCodeController::class, 'destroy']);
});

// ========================
//    MEMBRESIA CLIENTE
// ========================
Route::middleware(['auth:sanctum', 'can:socio-only'])->group(function () {
    Route::prefix('mi-membresia')->group(function () {
        Route::get('/', [MembresiaClienteController::class, 'miMembresia']);
        Route::get('/historial', [MembresiaClienteController::class, 'miHistorial']);
        Route::post('/renovar', [MembresiaClienteController::class, 'renovar']);
    });
});

// ========================
//    INSCRIPCION CLIENTE
// ========================
Route::middleware(['auth:sanctum', 'can:socio-only'])->group(function () {
    Route::prefix('clases-cliente')->group(function () {
        Route::get('/', [InscripcionClienteController::class, 'clasesDisponibles']);
        Route::post('/inscribirse', [InscripcionClienteController::class, 'inscribirse']);
    });

    Route::prefix('mis-inscripciones')->group(function () {
        Route::get('/', [InscripcionClienteController::class, 'misInscripciones']);
        Route::delete('/{inscripcionId}', [InscripcionClienteController::class, 'desinscribirse']);
    });
});

// ========================
//    CLASE ENTRENADOR
// ========================
Route::middleware(['auth:sanctum', 'can:entrenador-only'])->group(function () {
    Route::get('/mi-entrenador-id', [ClaseEntrenadorController::class, 'obtenerMiEntrenadorId']);
    
    Route::prefix('mis-clases')->group(function () {
        Route::get('/', [ClaseEntrenadorController::class, 'misClases']);
        Route::get('/dashboard/resumen', [ClaseEntrenadorController::class, 'resumenDashboard']);
        Route::get('/hoy/clases', [ClaseEntrenadorController::class, 'clasesHoy']);
        Route::get('/{claseId}/inscritos', [ClaseEntrenadorController::class, 'inscritos']);
        Route::post('/marcar-asistencia', [ClaseEntrenadorController::class, 'marcarAsistencia']);
        Route::get('/{claseId}/estadisticas', [ClaseEntrenadorController::class, 'estadisticas']);
    });
});

