<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Usuario;
use Illuminate\Support\Facades\Log;
use Illuminate\Database\QueryException;

class UsuarioController extends Controller
{
    // Listar todos los usuarios
    public function index()
    {
        $usuarios = Usuario::all();
        return response()->json($usuarios, 200);
    }

    // Crear un nuevo usuario
public function store(Request $request)
{
    // Log incoming payload to debug missing fields
    Log::debug('Usuario store payload', $request->all());

    $validatedData = $request->validate([
        'nombre' => 'required|string|max:255',
        'apellido' => 'required|string|max:255',
        'email' => 'required|email|unique:usuarios,email',
        'password' => 'required|string|min:4',
        'rol' => 'required|in:admin,entrenador,socio', // 👈 roles permitidos   
        'telefono' => 'nullable|string|max:20',
        'direccion' => 'nullable|string|max:255',
        //'fecha_nacimiento' => 'nullable|date',
    ]);

    $validatedData['password'] = bcrypt($validatedData['password']); // Encripta contraseña

    try {
        $usuario = Usuario::create([
            'nombre' => $validatedData['nombre'],
            'apellido' => $validatedData['apellido'],
            'email' => $validatedData['email'],
            'password' => $validatedData['password'],
            'rol' => $validatedData['rol'],
            'telefono' => $validatedData['telefono'] ?? null,
            'direccion' => $validatedData['direccion'] ?? null,
        ]);
    } catch (QueryException $e) {
        // Log DB error with payload for debugging
        Log::error('Usuario create failed - QueryException', [
            'error' => $e->getMessage(),
            'payload' => $request->all(),
        ]);

        return response()->json([
            'message' => 'Database error creating usuario',
            'error' => $e->getMessage(),
        ], 422);
    } catch (\Exception $e) {
        Log::error('Usuario create failed - Exception', [
            'error' => $e->getMessage(),
            'payload' => $request->all(),
        ]);

        return response()->json([
            'message' => 'Unexpected error creating usuario',
            'error' => $e->getMessage(),
        ], 500);
    }

    // Crear un token para el nuevo usuario
    $token = $usuario->createToken('app-token')->plainTextToken;

    return response()->json([
        'message' => 'Usuario creado correctamente',
        'usuario' => $usuario,
        'token' => $token
    ], 201);
}

    // Mostrar un usuario específico
    public function show($id)
    {
        $usuario = Usuario::find($id);
        if (!$usuario) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        return response()->json($usuario, 200);
    }

    // Actualizar un usuario existente
    public function update(Request $request, $id)
    {
        $usuario = Usuario::find($id);
        if (!$usuario) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        $validatedData = $request->validate([
            'nombre' => 'sometimes|required|string|max:255',
            'apellido' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|unique:usuarios,email,' . $usuario->id,
            'telefono' => 'nullable|string|max:20',
            'direccion' => 'nullable|string|max:255',
            'fecha_nacimiento' => 'nullable|date',
        ]);

        $usuario->update($validatedData);

        return response()->json($usuario, 200);
    }

    // Eliminar un usuario
    public function destroy($id)
    {
        $usuario = Usuario::find($id);
        if (!$usuario) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        $usuario->delete();
        return response()->json(['message' => 'Usuario eliminado'], 200);
    }

    // Cambiar contraseña de un usuario
    public function cambiarPassword(Request $request, $id)
    {
        $usuario = Usuario::find($id);
        if (!$usuario) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        $validatedData = $request->validate([
            'passwordActual' => 'required|string|min:4',
            'passwordNueva' => 'required|string|min:4|confirmed',
        ]);

        // Verificar que la contraseña actual sea correcta
        if (!\Hash::check($validatedData['passwordActual'], $usuario->password)) {
            return response()->json(['message' => 'La contraseña actual es incorrecta'], 422);
        }

        // Actualizar la contraseña
        $usuario->password = \Hash::make($validatedData['passwordNueva']);
        $usuario->save();

        return response()->json(['message' => 'Contraseña cambiada correctamente'], 200);
    }
}
