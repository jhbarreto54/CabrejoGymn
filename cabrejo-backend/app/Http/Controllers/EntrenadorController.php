<?php

namespace App\Http\Controllers;

use App\Models\Entrenador;
use Illuminate\Http\Request;

class EntrenadorController extends Controller
{
    public function index()
    {
        return Entrenador::all();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'especialidad' => 'required|string|max:255',
        ]);

        $entrenador = Entrenador::create($validated);
        return response()->json($entrenador, 201);
    }

    public function show($id)
    {
        $entrenador = Entrenador::find($id);
        if (!$entrenador) {
            return response()->json(['message' => 'Entrenador no encontrado'], 404);
        }

        return response()->json($entrenador);
    }

    public function update(Request $request, $id)
    {
        $entrenador = Entrenador::find($id);
        if (!$entrenador) {
            return response()->json(['message' => 'Entrenador no encontrado'], 404);
        }

        $validated = $request->validate([
            'nombre' => 'sometimes|required|string|max:255',
            'especialidad' => 'sometimes|required|string|max:255',
        ]);

        $entrenador->update($validated);
        return response()->json($entrenador);
    }

    public function destroy($id)
    {
        $entrenador = Entrenador::find($id);
        if (!$entrenador) {
            return response()->json(['message' => 'Entrenador no encontrado'], 404);
        }

        $entrenador->delete();
        return response()->json(['message' => 'Entrenador eliminado']);
    }
}
