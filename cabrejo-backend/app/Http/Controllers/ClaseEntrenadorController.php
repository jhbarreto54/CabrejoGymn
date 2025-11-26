<?php

namespace App\Http\Controllers;

use App\Models\Clase;
use App\Models\Asistencia;
use App\Models\Inscripcion;
use App\Models\Entrenador;
use Illuminate\Http\Request;

class ClaseEntrenadorController extends Controller
{
    // Ver mis clases (entrenador only)
    public function misClases(Request $request)
    {
        $usuario = $request->user();

        $entrenador = Entrenador::where('usuario_id', $usuario->id)->first();

        if (!$entrenador) {
            return response()->json(['message' => 'No eres entrenador'], 403);
        }

        $clases = Clase::where('entrenador_id', $entrenador->id)
            ->orderBy('horario')
            ->get();

        return response()->json($clases->map(function ($clase) {
            $inscritos = Inscripcion::where('clase_id', $clase->id)->count();
            return [
                'id' => $clase->id,
                'nombre' => $clase->nombre,
                'descripcion' => $clase->descripcion,
                'horario' => $clase->horario,
                'capacidad' => $clase->capacidad,
                'inscritos' => $inscritos,
                'lugares_disponibles' => max($clase->capacidad - $inscritos, 0),
            ];
        }), 200);
    }

    // Ver inscritos en una clase (entrenador only)
    public function inscritos(Request $request, $claseId)
    {
        $usuario = $request->user();
        $entrenador = Entrenador::where('usuario_id', $usuario->id)->first();

        if (!$entrenador) {
            return response()->json(['message' => 'No eres entrenador'], 403);
        }

        $clase = Clase::where('id', $claseId)
            ->where('entrenador_id', $entrenador->id)
            ->first();

        if (!$clase) {
            return response()->json(['message' => 'Clase no encontrada o no tienes permisos'], 404);
        }

        $inscritos = Inscripcion::where('clase_id', $claseId)
            ->with('usuario')
            ->get();

        return response()->json($inscritos->map(function ($i) {
            $asistencia = Asistencia::where('inscripcion_id', $i->id)
                ->orderBy('created_at', 'desc')
                ->first();

            return [
                'id' => $i->id,
                'usuario' => [
                    'id' => $i->usuario->id,
                    'nombre' => $i->usuario->nombre,
                    'email' => $i->usuario->email,
                ],
                'fecha_inscripcion' => $i->fecha_inscripcion,
                'asistencia' => $asistencia ? [
                    'id' => $asistencia->id,
                    'presente' => $asistencia->presente,
                    'fecha' => $asistencia->created_at,
                ] : null,
            ];
        }), 200);
    }

    // Marcar asistencia (entrenador only)
    public function marcarAsistencia(Request $request)
    {
        $usuario = $request->user();
        $entrenador = Entrenador::where('usuario_id', $usuario->id)->first();

        if (!$entrenador) {
            return response()->json(['message' => 'No eres entrenador'], 403);
        }

        $validated = $request->validate([
            'inscripcion_id' => 'required|exists:inscripciones,id',
            'presente' => 'required|boolean',
            'notas' => 'nullable|string',
        ]);

        $inscripcion = Inscripcion::with('clase')->find($validated['inscripcion_id']);

        // Verificar que la clase pertenece a este entrenador
        if ($inscripcion->clase->entrenador_id != $entrenador->id) {
            return response()->json(['message' => 'No tienes permiso para marcar asistencia en esta clase'], 403);
        }

        // Eliminar asistencia anterior si existe
        Asistencia::where('inscripcion_id', $validated['inscripcion_id'])->delete();

        $asistencia = Asistencia::create([
            'inscripcion_id' => $validated['inscripcion_id'],
            'presente' => $validated['presente'],
            'notas' => $validated['notas'] ?? null,
        ]);

        return response()->json([
            'message' => 'Asistencia marcada correctamente',
            'asistencia' => [
                'id' => $asistencia->id,
                'inscripcion_id' => $asistencia->inscripcion_id,
                'presente' => $asistencia->presente,
                'notas' => $asistencia->notas,
            ],
        ], 201);
    }

    // Ver estadísticas de una clase (entrenador only)
    public function estadisticas(Request $request, $claseId)
    {
        $usuario = $request->user();
        $entrenador = Entrenador::where('usuario_id', $usuario->id)->first();

        if (!$entrenador) {
            return response()->json(['message' => 'No eres entrenador'], 403);
        }

        $clase = Clase::where('id', $claseId)
            ->where('entrenador_id', $entrenador->id)
            ->first();

        if (!$clase) {
            return response()->json(['message' => 'Clase no encontrada'], 404);
        }

        $totalInscritos = Inscripcion::where('clase_id', $claseId)->count();
        $presentesCuenta = Asistencia::whereIn('inscripcion_id', 
            Inscripcion::where('clase_id', $claseId)->pluck('id')
        )->where('presente', true)->count();

        $ausentes = Asistencia::whereIn('inscripcion_id',
            Inscripcion::where('clase_id', $claseId)->pluck('id')
        )->where('presente', false)->count();

        return response()->json([
            'clase_id' => $clase->id,
            'nombre_clase' => $clase->nombre,
            'total_inscritos' => $totalInscritos,
            'presentes' => $presentesCuenta,
            'ausentes' => $ausentes,
            'sin_registrar' => $totalInscritos - $presentesCuenta - $ausentes,
            'porcentaje_asistencia' => $totalInscritos > 0 
                ? round(($presentesCuenta / $totalInscritos) * 100, 2) 
                : 0,
        ], 200);
    }

    // Resumen del entrenador (para dashboard)
    public function resumenDashboard(Request $request)
    {
        $usuario = $request->user();
        $entrenador = Entrenador::where('usuario_id', $usuario->id)->first();

        if (!$entrenador) {
            return response()->json(['message' => 'No eres entrenador'], 403);
        }

        $clases = Clase::where('entrenador_id', $entrenador->id)->get();
        
        $totalClases = $clases->count();
        $totalInscritos = 0;
        $inscripcionesRecientes = [];

        foreach ($clases as $clase) {
            $inscritos = Inscripcion::where('clase_id', $clase->id)->count();
            $totalInscritos += $inscritos;
            
            // Últimas inscripciones
            $inscritas = Inscripcion::where('clase_id', $clase->id)
                ->with('usuario')
                ->latest()
                ->take(3)
                ->get();
            
            foreach ($inscritas as $insc) {
                $inscripcionesRecientes[] = [
                    'id' => $insc->id,
                    'clase_nombre' => $clase->nombre,
                    'usuario_nombre' => $insc->usuario->nombre,
                    'fecha' => $insc->fecha_inscripcion,
                ];
            }
        }

        // Calcular asistencia promedio
        $totalAsistencias = Asistencia::whereIn('inscripcion_id',
            Inscripcion::whereIn('clase_id', $clases->pluck('id'))->pluck('id')
        )->count();
        
        $presentes = Asistencia::whereIn('inscripcion_id',
            Inscripcion::whereIn('clase_id', $clases->pluck('id'))->pluck('id')
        )->where('presente', true)->count();

        $asistenciaPromedio = $totalAsistencias > 0
            ? round(($presentes / $totalAsistencias) * 100, 2)
            : 0;

        return response()->json([
            'total_clases' => $totalClases,
            'total_inscritos' => $totalInscritos,
            'asistencia_promedio' => $asistenciaPromedio,
            'inscripciones_recientes' => array_slice($inscripcionesRecientes, 0, 5),
        ], 200);
    }

    // Clases de hoy del entrenador
    public function clasesHoy(Request $request)
    {
        $usuario = $request->user();
        $entrenador = Entrenador::where('usuario_id', $usuario->id)->first();

        if (!$entrenador) {
            return response()->json(['message' => 'No eres entrenador'], 403);
        }

        $clasesHoy = Clase::where('entrenador_id', $entrenador->id)
            ->orderBy('horario')
            ->get();

        return response()->json($clasesHoy->map(function ($clase) {
            $inscritos = Inscripcion::where('clase_id', $clase->id)->count();
            return [
                'id' => $clase->id,
                'nombre' => $clase->nombre,
                'horario' => $clase->horario,
                'capacidad' => $clase->capacidad,
                'inscritos' => $inscritos,
                'lugares_disponibles' => max($clase->capacidad - $inscritos, 0),
            ];
        }), 200);
    }

    // Obtener el ID del entrenador para el usuario autenticado
    public function obtenerMiEntrenadorId(Request $request)
    {
        $usuario = $request->user();
        $entrenador = Entrenador::where('usuario_id', $usuario->id)->first();

        if (!$entrenador) {
            return response()->json(['message' => 'No eres entrenador'], 403);
        }

        return response()->json(['entrenador_id' => $entrenador->id], 200);
    }
}
