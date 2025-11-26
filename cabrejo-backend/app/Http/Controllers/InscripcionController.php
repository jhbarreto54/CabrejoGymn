<?php

namespace App\Http\Controllers;

use App\Models\Inscripcion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class InscripcionController extends Controller
{
    public function store(Request $request)
    {
        $user = Auth::user();

        $request->validate([
            'clase_id' => 'required|exists:clases,id',
        ]);

        // Check if the user is already enrolled in this class
        $existingInscripcion = Inscripcion::where('usuario_id', $user->id)
                                        ->where('clase_id', $request->clase_id)
                                        ->first();

        if ($existingInscripcion) {
            return response()->json(['message' => 'Ya estás inscrito en esta clase.'], 409);
        }

        $inscripcion = Inscripcion::create([
            'usuario_id' => $user->id,
            'clase_id' => $request->clase_id,
            'fecha_inscripcion' => now(),
        ]);

        return response()->json(['message' => 'Inscripción exitosa', 'inscripcion' => $inscripcion], 201);
    }

    public function index()
    {
        $user = Auth::user();
        $inscripciones = Inscripcion::where('usuario_id', $user->id)->with('clase')->get();
        return response()->json($inscripciones);
    }

    public function show($id)
    {
        $user = Auth::user();
        $inscripcion = Inscripcion::where('id', $id)->where('usuario_id', $user->id)->first();

        if (!$inscripcion) {
            return response()->json(['message' => 'Inscripción no encontrada'], 404);
        }

        return response()->json($inscripcion);
    }

    public function destroy($id)
    {
        $user = Auth::user();
        $inscripcion = Inscripcion::where('id', $id)->where('usuario_id', $user->id)->first();

        if (!$inscripcion) {
            return response()->json(['message' => 'Inscripción no encontrada o no autorizada'], 404);
        }

        $inscripcion->delete();
        return response()->json(['message' => 'Inscripción cancelada exitosamente']);
    }
}
