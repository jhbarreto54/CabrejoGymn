<?php

namespace App\Http\Controllers;

use App\Models\Clase;
use App\Http\Requests\ClaseStoreRequest;
use App\Http\Requests\ClaseUpdateRequest;
use App\Http\Resources\ClaseResource;
use Illuminate\Http\Request;

class ClaseController extends Controller
{
    public function index()
    {
        return ClaseResource::collection(Clase::with('entrenador')->get());
    }

    public function store(ClaseStoreRequest $request)
    {
        $validated = $request->validated();

        $clase = Clase::create($validated);
        return new ClaseResource($clase);
    }

    public function show($id)
    {
        $clase = Clase::find($id);
        if (!$clase) {
            return response()->json(['message' => 'Clase no encontrada'], 404);
        }

        return new ClaseResource($clase);
    }

    public function update(ClaseUpdateRequest $request, $id)
    {
        $clase = Clase::find($id);
        if (!$clase) {
            return response()->json(['message' => 'Clase no encontrada'], 404);
        }

        $validated = $request->validated();

        $clase->update($validated);
        return new ClaseResource($clase);
    }

    public function destroy($id)
    {
        $clase = Clase::find($id);
        if (!$clase) {
            return response()->json(['message' => 'Clase no encontrada'], 404);
        }

        $clase->delete();
        return response()->json(['message' => 'Clase eliminada']);
    }
}
