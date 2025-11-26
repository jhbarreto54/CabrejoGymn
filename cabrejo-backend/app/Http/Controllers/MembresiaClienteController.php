<?php

namespace App\Http\Controllers;

use App\Models\Membresia;
use App\Models\Plan;
use Illuminate\Http\Request;

class MembresiaClienteController extends Controller
{
    // Ver membresía actual del usuario autenticado (socio only)
    public function miMembresia(Request $request)
    {
        $usuario = $request->user();

        $membresia = Membresia::where('usuario_id', $usuario->id)
            ->with('plan')
            ->orderBy('created_at', 'desc')
            ->first();

        if (!$membresia) {
            return response()->json([
                'message' => 'No tienes membresía activa',
                'membresia' => null,
            ], 200);
        }

        $ahora = now();
        $diasRestantes = $ahora->diffInDays($membresia->fecha_fin, false);

        return response()->json([
            'id' => $membresia->id,
            'plan' => [
                'id' => $membresia->plan->id,
                'nombre' => $membresia->plan->nombre,
                'descripcion' => $membresia->plan->descripcion,
                'precio' => $membresia->plan->precio,
                'duracion_meses' => $membresia->plan->duracion_meses,
            ],
            'fecha_inicio' => $membresia->fecha_inicio,
            'fecha_fin' => $membresia->fecha_fin,
            'dias_restantes' => max($diasRestantes, 0),
            'estado' => $membresia->estado,
            'esta_vencida' => $ahora->isAfter($membresia->fecha_fin),
            'por_vencer_en_dias' => $diasRestantes > 0 ? $diasRestantes : 0,
        ], 200);
    }

    // Historial de membresías del usuario autenticado (socio only)
    public function miHistorial(Request $request)
    {
        $usuario = $request->user();

        $membresias = Membresia::where('usuario_id', $usuario->id)
            ->with('plan')
            ->orderBy('fecha_fin', 'desc')
            ->get();

        return response()->json($membresias->map(function ($m) {
            $ahora = now();
            return [
                'id' => $m->id,
                'plan' => [
                    'nombre' => $m->plan->nombre,
                    'precio' => $m->plan->precio,
                ],
                'fecha_inicio' => $m->fecha_inicio,
                'fecha_fin' => $m->fecha_fin,
                'estado' => $m->estado,
                'esta_vencida' => $ahora->isAfter($m->fecha_fin),
            ];
        }), 200);
    }

    // Renovar membresía (socio only)
    public function renovar(Request $request)
    {
        $usuario = $request->user();

        $validated = $request->validate([
            'plan_id' => 'required|exists:planes,id',
        ]);

        // Verificar si tiene membresía actual
        $membresiaActual = Membresia::where('usuario_id', $usuario->id)
            ->orderBy('created_at', 'desc')
            ->first();

        $plan = Plan::find($validated['plan_id']);

        if (!$plan) {
            return response()->json(['message' => 'Plan no encontrado'], 404);
        }

        // Si hay membresía anterior, usar fecha_fin como fecha_inicio
        $fechaInicio = $membresiaActual && now()->isBefore($membresiaActual->fecha_fin) 
            ? $membresiaActual->fecha_fin 
            : now();

        $nuevaMembresia = Membresia::create([
            'usuario_id' => $usuario->id,
            'plan_id' => $plan->id,
            'fecha_inicio' => $fechaInicio,
            'fecha_fin' => $fechaInicio->copy()->addMonths($plan->duracion_meses),
            'estado' => 'activa',
        ]);

        return response()->json([
            'message' => 'Membresía renovada correctamente',
            'membresia' => [
                'id' => $nuevaMembresia->id,
                'plan' => $plan,
                'fecha_inicio' => $nuevaMembresia->fecha_inicio,
                'fecha_fin' => $nuevaMembresia->fecha_fin,
                'estado' => $nuevaMembresia->estado,
            ],
        ], 201);
    }
}
