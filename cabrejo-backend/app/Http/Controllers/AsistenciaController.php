<?php

namespace App\Http\Controllers;

use App\Models\Asistencia;
use Illuminate\Http\Request;

class AsistenciaController extends Controller
{
    public function index()
    {
        return Asistencia::all();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'usuario_id' => 'required|exists:usuarios,id',
            'clase_id' => 'required|exists:clases,id',
            'fecha_asistencia' => 'required|date',
        ]);

        $asistencia = Asistencia::create($validated);
        return response()->json($asistencia, 201);
    }

    public function show($id)
    {
        $asistencia = Asistencia::find($id);
        if (!$asistencia) {
            return response()->json(['message' => 'Asistencia no encontrada'], 404);
        }

        return response()->json($asistencia);
    }

    public function update(Request $request, $id)
    {
        $asistencia = Asistencia::find($id);
        if (!$asistencia) {
            return response()->json(['message' => 'Asistencia no encontrada'], 404);
        }

        $validated = $request->validate([
            'usuario_id' => 'sometimes|required|exists:usuarios,id',
            'clase_id' => 'sometimes|required|exists:clases,id',
            'fecha_asistencia' => 'sometimes|required|date',
        ]);

        $asistencia->update($validated);
        return response()->json($asistencia);
    }

    public function destroy($id)
    {
        $asistencia = Asistencia::find($id);
        if (!$asistencia) {
            return response()->json(['message' => 'Asistencia no encontrada'], 404);
        }

        $asistencia->delete();
        return response()->json(['message' => 'Asistencia eliminada']);
    }
}
