<?php

namespace App\Http\Controllers;

use App\Models\Inscripcion;
use App\Models\Clase;
use Illuminate\Http\Request;

class InscripcionClienteController extends Controller
{
    // Ver mis inscripciones (socio only)
    public function misInscripciones(Request $request)
    {
        $usuario = $request->user();

        $inscripciones = Inscripcion::where('usuario_id', $usuario->id)
            ->with(['clase.entrenador', 'clase.entrenador.usuario'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($inscripciones->map(function ($i) {
            return [
                'id' => $i->id,
                'clase' => [
                    'id' => $i->clase->id,
                    'nombre' => $i->clase->nombre,
                    'horario' => $i->clase->horario,
                    'descripcion' => $i->clase->descripcion,
                    'capacidad' => $i->clase->capacidad,
                    'entrenador' => $i->clase->entrenador ? [
                        'id' => $i->clase->entrenador->id,
                        'nombre' => $i->clase->entrenador->usuario->nombre,
                    ] : null,
                ],
                'fecha_inscripcion' => $i->fecha_inscripcion,
            ];
        }), 200);
    }

    // Ver todas las clases disponibles (socio only)
    public function clasesDisponibles(Request $request)
    {
        $clases = Clase::with('entrenador.usuario')
            ->orderBy('horario')
            ->get();

        return response()->json($clases->map(function ($clase) {
            $inscritos = Inscripcion::where('clase_id', $clase->id)->count();
            $lugaresDisponibles = $clase->capacidad - $inscritos;

            return [
                'id' => $clase->id,
                'nombre' => $clase->nombre,
                'descripcion' => $clase->descripcion,
                'horario' => $clase->horario,
                'capacidad' => $clase->capacidad,
                'inscritos' => $inscritos,
                'lugares_disponibles' => max($lugaresDisponibles, 0),
                'puede_inscribirse' => $lugaresDisponibles > 0,
                'entrenador' => $clase->entrenador && $clase->entrenador->usuario ? [
                    'id' => $clase->entrenador->id,
                    'nombre' => $clase->entrenador->usuario->nombre,
                ] : null,
            ];
        }), 200);
    }

    // Inscribirse a una clase (socio only)
    public function inscribirse(Request $request)
    {
        $usuario = $request->user();

        $validated = $request->validate([
            'clase_id' => 'required|exists:clases,id',
        ]);

        $clase = Clase::find($validated['clase_id']);

        // Verificar si ya está inscrito
        $yaInscrito = Inscripcion::where('usuario_id', $usuario->id)
            ->where('clase_id', $clase->id)
            ->exists();

        if ($yaInscrito) {
            return response()->json([
                'message' => 'Ya estás inscrito en esta clase',
            ], 422);
        }

        // Verificar capacidad
        $inscritos = Inscripcion::where('clase_id', $clase->id)->count();
        if ($inscritos >= $clase->capacidad) {
            return response()->json([
                'message' => 'La clase está llena',
            ], 422);
        }

        $inscripcion = Inscripcion::create([
            'usuario_id' => $usuario->id,
            'clase_id' => $clase->id,
            'fecha_inscripcion' => now(),
        ]);

        return response()->json([
            'message' => 'Inscripción realizada correctamente',
            'inscripcion' => [
                'id' => $inscripcion->id,
                'clase' => [
                    'id' => $clase->id,
                    'nombre' => $clase->nombre,
                    'horario' => $clase->horario,
                ],
                'fecha_inscripcion' => $inscripcion->fecha_inscripcion,
            ],
        ], 201);
    }

    // Desinscribirse de una clase (socio only)
    public function desinscribirse(Request $request, $inscripcionId)
    {
        $usuario = $request->user();

        $inscripcion = Inscripcion::find($inscripcionId);

        if (!$inscripcion) {
            return response()->json(['message' => 'Inscripción no encontrada'], 404);
        }

        if ($inscripcion->usuario_id != $usuario->id) {
            return response()->json(['message' => 'No tienes permiso para eliminar esta inscripción'], 403);
        }

        $inscripcion->delete();

        return response()->json(['message' => 'Desinscripción realizada correctamente'], 200);
    }
}
