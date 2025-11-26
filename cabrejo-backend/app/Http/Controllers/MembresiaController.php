<?php

namespace App\Http\Controllers;

use App\Models\Membresia;
use Illuminate\Http\Request;

class MembresiaController extends Controller
{
    public function index()
    {
        return Membresia::all();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'usuario_id' => 'required|exists:usuarios,id',
            'plan_id' => 'required|exists:planes,id',
            'fecha_inicio' => 'required|date',
            'fecha_fin' => 'required|date|after_or_equal:fecha_inicio',
            'estado' => 'required|string|max:50',
        ]);

        $membresia = Membresia::create($validated);
        return response()->json($membresia, 201);
    }

    public function show($id)
    {
        $membresia = Membresia::find($id);
        if (!$membresia) {
            return response()->json(['message' => 'Membresía no encontrada'], 404);
        }

        return response()->json($membresia);
    }

    public function update(Request $request, $id)
    {
        $membresia = Membresia::find($id);
        if (!$membresia) {
            return response()->json(['message' => 'Membresía no encontrada'], 404);
        }

        $validated = $request->validate([
            'usuario_id' => 'sometimes|exists:usuarios,id',
            'plan_id' => 'sometimes|exists:planes,id',
            'fecha_inicio' => 'sometimes|date',
            'fecha_fin' => 'sometimes|date|after_or_equal:fecha_inicio',
            'estado' => 'sometimes|string|max:50',
        ]);

        $membresia->update($validated);
        return response()->json($membresia);
    }

    public function destroy($id)
    {
        $membresia = Membresia::find($id);
        if (!$membresia) {
            return response()->json(['message' => 'Membresía no encontrada'], 404);
        }

        $membresia->delete();
        return response()->json(['message' => 'Membresía eliminada']);
    }
}
