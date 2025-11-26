<?php

namespace App\Http\Controllers;

use App\Models\InvitationCode;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class InvitationCodeController extends Controller
{
    // Listar todos los códigos de invitación (admin only)
    public function index()
    {
        $codes = InvitationCode::with('usedBy')->orderBy('created_at', 'desc')->get();
        
        return response()->json($codes->map(function ($code) {
            return [
                'id' => $code->id,
                'code' => $code->code,
                'rol' => $code->rol,
                'valid_until' => $code->valid_until,
                'used_at' => $code->used_at,
                'used_by' => $code->usedBy ? [
                    'id' => $code->usedBy->id,
                    'nombre' => $code->usedBy->nombre,
                    'email' => $code->usedBy->email,
                ] : null,
                'is_valid' => $code->isValid(),
                'status' => $code->used_at ? 'used' : ($code->isValid() ? 'valid' : 'expired'),
            ];
        }), 200);
    }

    // Generar nuevos códigos de invitación (admin only)
    public function store(Request $request)
    {
        $validated = $request->validate([
            'rol' => 'required|in:entrenador,admin',
            'cantidad' => 'required|integer|min:1|max:100',
            'valid_until_days' => 'nullable|integer|min:1|max:365',
        ]);

        $codes = [];
        $daysValid = $validated['valid_until_days'] ?? 180; // 6 meses por defecto
        $validUntil = now()->addDays($daysValid);

        for ($i = 0; $i < $validated['cantidad']; $i++) {
            $code = strtoupper(Str::random(12));
            
            // Asegurar que el código sea único
            while (InvitationCode::where('code', $code)->exists()) {
                $code = strtoupper(Str::random(12));
            }

            $invitation = InvitationCode::create([
                'code' => $code,
                'rol' => $validated['rol'],
                'valid_until' => $validUntil,
            ]);

            $codes[] = [
                'id' => $invitation->id,
                'code' => $invitation->code,
                'rol' => $invitation->rol,
                'valid_until' => $invitation->valid_until,
                'status' => 'valid',
            ];
        }

        return response()->json([
            'message' => 'Códigos generados correctamente',
            'codes' => $codes,
        ], 201);
    }

    // Ver detalles de un código específico (admin only)
    public function show($id)
    {
        $code = InvitationCode::with('usedBy')->find($id);
        
        if (!$code) {
            return response()->json(['message' => 'Código no encontrado'], 404);
        }

        return response()->json([
            'id' => $code->id,
            'code' => $code->code,
            'rol' => $code->rol,
            'valid_until' => $code->valid_until,
            'created_at' => $code->created_at,
            'used_at' => $code->used_at,
            'used_by' => $code->usedBy ? [
                'id' => $code->usedBy->id,
                'nombre' => $code->usedBy->nombre,
                'email' => $code->usedBy->email,
            ] : null,
            'is_valid' => $code->isValid(),
            'status' => $code->used_at ? 'used' : ($code->isValid() ? 'valid' : 'expired'),
        ], 200);
    }

    // Revocar/eliminar un código (admin only)
    public function destroy($id)
    {
        $code = InvitationCode::find($id);
        
        if (!$code) {
            return response()->json(['message' => 'Código no encontrado'], 404);
        }

        if ($code->used_at) {
            return response()->json(['message' => 'No se puede eliminar un código ya utilizado'], 422);
        }

        $code->delete();
        return response()->json(['message' => 'Código eliminado correctamente'], 200);
    }
}
