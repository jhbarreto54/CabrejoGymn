<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use App\Models\Usuario;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_returns_token_with_valid_credentials()
    {
        $user = Usuario::create([
            'nombre' => 'Test',
            'apellido' => 'User',
            'email' => 'test@example.com',
            'telefono' => '123',
            'direccion' => 'Calle 1',
            'fecha_nacimiento' => '1990-01-01',
            'password' => bcrypt('secret'),
            'rol' => 'socio'
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'test@example.com',
            'password' => 'secret'
        ]);

        $response->assertStatus(200);
        $response->assertJsonStructure(['token', 'user']);
    }

    public function test_protected_user_route_requires_token()
    {
        $user = Usuario::create([
            'nombre' => 'Test2',
            'apellido' => 'User2',
            'email' => 'test2@example.com',
            'telefono' => '123',
            'direccion' => 'Calle 2',
            'fecha_nacimiento' => '1990-01-01',
            'password' => bcrypt('secret'),
            'rol' => 'socio'
        ]);

        $token = $user->createToken('test-token')->plainTextToken;

        // request without token -> 401
        $this->getJson('/api/user')->assertStatus(401);

        // with token -> 200 and returns user
        $this->withHeader('Authorization', 'Bearer '.$token)
             ->getJson('/api/user')
             ->assertStatus(200)
             ->assertJsonFragment(['email' => 'test2@example.com']);
    }
}
