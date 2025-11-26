<?php

namespace App\Http\Controllers;

use App\Models\Usuario;
use App\Models\InvitationCode;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class RegisterController extends Controller
{
    // Registro de SOCIO (sin código)
    public function registerSocio(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'apellido' => 'required|string|max:255',
            'email' => 'required|email|unique:usuarios,email',
            'telefono' => 'required|string|max:20',
            'direccion' => 'required|string|max:255',
            'fecha_nacimiento' => 'required|date',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $usuario = Usuario::create([
            'nombre' => $validated['nombre'],
            'apellido' => $validated['apellido'],
            'email' => $validated['email'],
            'telefono' => $validated['telefono'],
            'direccion' => $validated['direccion'],
            'fecha_nacimiento' => $validated['fecha_nacimiento'],
            'password' => Hash::make($validated['password']),
            'rol' => 'socio',
            'activo' => true,
        ]);

        return response()->json([
            'message' => 'Registro exitoso como socio',
            'token' => $usuario->createToken('app-token')->plainTextToken,
            'user' => $usuario,
        ], 201);
    }

    // Registro de ENTRENADOR (con código de invitación)
    public function registerEntrenador(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'apellido' => 'required|string|max:255',
            'email' => 'required|email|unique:usuarios,email',
            'telefono' => 'required|string|max:20',
            'direccion' => 'required|string|max:255',
            'fecha_nacimiento' => 'required|date',
            'password' => 'required|string|min:8|confirmed',
            'invitation_code' => 'required|string',
        ]);

        // Verificar código de invitación
        $code = InvitationCode::where('code', $validated['invitation_code'])->first();

        if (!$code) {
            throw ValidationException::withMessages([
                'invitation_code' => 'Código de invitación inválido.',
            ]);
        }

        if (!$code->isValid()) {
            throw ValidationException::withMessages([
                'invitation_code' => 'Código de invitación expirado o ya utilizado.',
            ]);
        }

        if ($code->rol !== 'entrenador') {
            throw ValidationException::withMessages([
                'invitation_code' => 'Este código no es válido para registrarse como entrenador.',
            ]);
        }

        $usuario = Usuario::create([
            'nombre' => $validated['nombre'],
            'apellido' => $validated['apellido'],
            'email' => $validated['email'],
            'telefono' => $validated['telefono'],
            'direccion' => $validated['direccion'],
            'fecha_nacimiento' => $validated['fecha_nacimiento'],
            'password' => Hash::make($validated['password']),
            'rol' => 'entrenador',
            'activo' => true,
        ]);

        // Marcar código como usado
        $code->update([
            'used_at' => now(),
            'used_by' => $usuario->id,
        ]);

        return response()->json([
            'message' => 'Registro exitoso como entrenador',
            'token' => $usuario->createToken('app-token')->plainTextToken,
            'user' => $usuario,
        ], 201);
    }
}
