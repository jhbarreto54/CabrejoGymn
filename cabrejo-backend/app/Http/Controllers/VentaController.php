<?php

namespace App\Http\Controllers;

use App\Models\Venta;
use App\Models\DetalleVenta;
use App\Models\Producto;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VentaController extends Controller
{
    public function index(Request $request)
    {
        // Si es admin, ver todas las ventas
        if ($request->user()->rol === 'admin') {
            return Venta::with(['socio', 'detalles.producto'])->latest()->get();
        }

        // Si es socio, solo ver sus propias ventas
        return Venta::where('socio_id', $request->user()->id)
            ->with(['socio', 'detalles.producto'])
            ->latest()
            ->get();
    }

    public function show($id)
    {
        $venta = Venta::with(['socio', 'detalles.producto'])->find($id);
        if (!$venta) {
            return response()->json(['message' => 'Venta no encontrada'], 404);
        }

        return response()->json($venta);
    }

    public function store(Request $request)
    {
        // Obtener el usuario autenticado
        $user = $request->user();
        
        \Log::info('VentaController::store', [
            'user_id' => $user?->id,
            'user_email' => $user?->email,
            'user_exists' => $user !== null
        ]);

        if (!$user) {
            return response()->json([
                'message' => 'Usuario no autenticado'
            ], 401);
        }

        $validated = $request->validate([
            'total' => 'required|numeric|min:0',
            'detalles' => 'required|array|min:1',
            'detalles.*.producto_id' => 'required|exists:productos,id',
            'detalles.*.cantidad' => 'required|integer|min:1',
            'detalles.*.precio_unitario' => 'required|numeric|min:0'
        ]);

        $socio_id = $user->id;

        // VALIDAR STOCK DISPONIBLE PRIMERO
        foreach ($validated['detalles'] as $detalle) {
            $producto = Producto::find($detalle['producto_id']);
            if (!$producto) {
                return response()->json([
                    'message' => 'Producto no encontrado',
                    'producto_id' => $detalle['producto_id']
                ], 422);
            }
            
            if ($producto->stock < $detalle['cantidad']) {
                return response()->json([
                    'message' => 'Stock insuficiente para: ' . $producto->nombre,
                    'producto_id' => $detalle['producto_id'],
                    'stock_disponible' => $producto->stock,
                    'stock_solicitado' => $detalle['cantidad']
                ], 422);
            }
        }

        try {
            // USAR TRANSACCIÓN PARA GARANTIZAR CONSISTENCIA
            $venta = DB::transaction(function () use ($validated, $socio_id) {
                // Crear la venta
                $venta = Venta::create([
                    'socio_id' => $socio_id,
                    'fecha' => now(),
                    'total' => $validated['total']
                ]);

                // Crear los detalles de venta y actualizar stock
                foreach ($validated['detalles'] as $detalle) {
                    // Crear detalle
                    DetalleVenta::create([
                        'venta_id' => $venta->id,
                        'producto_id' => $detalle['producto_id'],
                        'cantidad' => $detalle['cantidad'],
                        'precio_unitario' => $detalle['precio_unitario']
                    ]);

                    // Actualizar stock del producto
                    $producto = Producto::find($detalle['producto_id']);
                    if ($producto) {
                        $producto->stock -= $detalle['cantidad'];
                        $producto->save();
                    }
                }

                return $venta;
            });

            return response()->json([
                'message' => 'Venta registrada exitosamente',
                'venta' => $venta->load(['socio', 'detalles.producto'])
            ], 201);

        } catch (\Exception $e) {
            \Log::error('Error en VentaController::store', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'message' => 'Error al registrar la venta',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
