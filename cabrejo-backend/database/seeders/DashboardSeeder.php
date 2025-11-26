<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Usuario;
use App\Models\Membresia;
use App\Models\Plan;
use App\Models\Clase;
use App\Models\Entrenador;
use App\Models\Inscripcion;
use App\Models\Producto;
use App\Models\Venta;
use App\Models\DetalleVenta;
use App\Models\InvitationCode;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;

class DashboardSeeder extends Seeder
{
    public function run()
    {
        // ========================
        // CREAR USUARIOS ADMIN (3 total)
        // ========================
        $admin1 = Usuario::firstOrCreate(
            ['email' => 'admin@cabrejogym.com'],
            [
                'nombre' => 'Admin',
                'apellido' => 'Cabrejo',
                'email' => 'admin@cabrejogym.com',
                'telefono' => '123456789',
                'direccion' => 'Av. Principal 123',
                'fecha_nacimiento' => '1990-01-01',
                'password' => Hash::make('password123'),
                'rol' => 'admin',
                'activo' => true,
            ]
        );

        $admin2 = Usuario::firstOrCreate(
            ['email' => 'admin2@cabrejogym.com'],
            [
                'nombre' => 'Carlos',
                'apellido' => 'Administrador',
                'email' => 'admin2@cabrejogym.com',
                'telefono' => '111222333',
                'direccion' => 'Av. Secundaria 456',
                'fecha_nacimiento' => '1992-05-15',
                'password' => Hash::make('password123'),
                'rol' => 'admin',
                'activo' => true,
            ]
        );

        $admin3 = Usuario::firstOrCreate(
            ['email' => 'admin3@cabrejogym.com'],
            [
                'nombre' => 'María',
                'apellido' => 'Directora',
                'email' => 'admin3@cabrejogym.com',
                'telefono' => '444555666',
                'direccion' => 'Calle Principal 789',
                'fecha_nacimiento' => '1988-08-20',
                'password' => Hash::make('password123'),
                'rol' => 'admin',
                'activo' => true,
            ]
        );

        // ========================
        // CREAR USUARIOS ENTRENADOR (3 total)
        // ========================
        $entrenador1 = Usuario::firstOrCreate(
            ['email' => 'entrenador@cabrejogym.com'],
            [
                'nombre' => 'Juan',
                'apellido' => 'Entrenador',
                'email' => 'entrenador@cabrejogym.com',
                'telefono' => '987654321',
                'direccion' => 'Calle Secundaria 456',
                'fecha_nacimiento' => '1988-05-15',
                'password' => Hash::make('password123'),
                'rol' => 'entrenador',
                'activo' => true,
            ]
        );

        $entrenador2 = Usuario::firstOrCreate(
            ['email' => 'entrenador2@cabrejogym.com'],
            [
                'nombre' => 'Diego',
                'apellido' => 'Fitness',
                'email' => 'entrenador2@cabrejogym.com',
                'telefono' => '777888999',
                'direccion' => 'Calle Deportiva 101',
                'fecha_nacimiento' => '1990-02-10',
                'password' => Hash::make('password123'),
                'rol' => 'entrenador',
                'activo' => true,
            ]
        );

        $entrenador3 = Usuario::firstOrCreate(
            ['email' => 'entrenador3@cabrejogym.com'],
            [
                'nombre' => 'Ana',
                'apellido' => 'Yoga',
                'email' => 'entrenador3@cabrejogym.com',
                'telefono' => '666777888',
                'direccion' => 'Calle Zen 202',
                'fecha_nacimiento' => '1989-09-25',
                'password' => Hash::make('password123'),
                'rol' => 'entrenador',
                'activo' => true,
            ]
        );

        // Crear registros en tabla entrenadores
        Entrenador::firstOrCreate(['usuario_id' => $entrenador1->id], ['especialidad' => 'Fitness General']);
        Entrenador::firstOrCreate(['usuario_id' => $entrenador2->id], ['especialidad' => 'Powerlifting']);
        Entrenador::firstOrCreate(['usuario_id' => $entrenador3->id], ['especialidad' => 'Yoga y Pilates']);

        // ========================
        // CREAR USUARIOS SOCIO (30 total)
        // ========================
        for ($i = 1; $i <= 30; $i++) {
            Usuario::firstOrCreate(
                ['email' => "socio{$i}@cabrejogym.com"],
                [
                    'nombre' => "Socio",
                    'apellido' => $i,
                    'email' => "socio{$i}@cabrejogym.com",
                    'telefono' => '555000' . str_pad($i, 3, '0', STR_PAD_LEFT),
                    'direccion' => "Calle {$i}, Piso 1",
                    'fecha_nacimiento' => '1995-03-' . str_pad($i % 28 + 1, 2, '0', STR_PAD_LEFT),
                    'password' => Hash::make('password123'),
                    'rol' => 'socio',
                    'activo' => true,
                ]
            );
        }

        // ========================
        // CREAR PLANES
        // ========================
        $planBasico = Plan::firstOrCreate(['nombre' => 'Plan Básico'], ['precio' => 30, 'duracion_meses' => 1]);
        $planPremium = Plan::firstOrCreate(['nombre' => 'Plan Premium'], ['precio' => 60, 'duracion_meses' => 1]);
        $planDiamante = Plan::firstOrCreate(['nombre' => 'Plan Diamante'], ['precio' => 100, 'duracion_meses' => 3]);

        // ========================
        // CREAR MEMBRESÍAS ACTIVAS
        // ========================
        $usuarios = Usuario::where('rol', 'socio')->get();
        foreach ($usuarios as $usuario) {
            Membresia::firstOrCreate(
                ['usuario_id' => $usuario->id],
                [
                    'plan_id' => collect([$planBasico->id, $planPremium->id, $planDiamante->id])->random(),
                    'fecha_inicio' => Carbon::now()->subDays(rand(5, 90)),
                    'fecha_fin' => Carbon::now()->addDays(rand(5, 120)),
                    'estado' => 'activa',
                ]
            );
        }

        // ========================
        // CREAR CLASES
        // ========================
        Clase::firstOrCreate(
            ['nombre' => 'Functional Training', 'horario' => '08:00'],
            [
                'descripcion' => 'Entrenamiento funcional intenso',
                'capacidad' => 8,
                'entrenador_id' => Entrenador::where('usuario_id', $entrenador1->id)->first()->id,
            ]
        );

        Clase::firstOrCreate(
            ['nombre' => 'Spinning', 'horario' => '11:00'],
            [
                'descripcion' => 'Clase de spinning energética',
                'capacidad' => 5,
                'entrenador_id' => Entrenador::where('usuario_id', $entrenador2->id)->first()->id,
            ]
        );

        Clase::firstOrCreate(
            ['nombre' => 'Yoga Matutino', 'horario' => '15:00'],
            [
                'descripcion' => 'Clase de yoga relajante',
                'capacidad' => 12,
                'entrenador_id' => Entrenador::where('usuario_id', $entrenador3->id)->first()->id,
            ]
        );

        Clase::firstOrCreate(
            ['nombre' => 'CrossFit', 'horario' => '17:00'],
            [
                'descripcion' => 'Entrenamiento de CrossFit',
                'capacidad' => 10,
                'entrenador_id' => Entrenador::where('usuario_id', $entrenador1->id)->first()->id,
            ]
        );

        Clase::firstOrCreate(
            ['nombre' => 'Pilates', 'horario' => '18:30'],
            [
                'descripcion' => 'Clase de pilates fortalecedor',
                'capacidad' => 15,
                'entrenador_id' => Entrenador::where('usuario_id', $entrenador3->id)->first()->id,
            ]
        );

        // ========================
        // CREAR CÓDIGOS DE INVITACIÓN
        // ========================
        // Códigos para entrenadores
        for ($i = 1; $i <= 5; $i++) {
            InvitationCode::firstOrCreate(
                ['code' => 'TRAINER' . strtoupper(uniqid())],
                [
                    'rol' => 'entrenador',
                    'valid_until' => Carbon::now()->addMonths(6),
                ]
            );
        }

        // Códigos para admins
        for ($i = 1; $i <= 3; $i++) {
            InvitationCode::firstOrCreate(
                ['code' => 'ADMIN' . strtoupper(uniqid())],
                [
                    'rol' => 'admin',
                    'valid_until' => Carbon::now()->addMonths(12),
                ]
            );
        }

        // ========================
        // CREAR PRODUCTOS
        // ========================
        $productos = [
            ['nombre' => 'Proteína Whey', 'descripcion' => 'Proteína de suero de leche', 'precio' => 45.00, 'stock' => 50, 'imagen' => '/storage/productos/proteina-whey.svg'],
            ['nombre' => 'Creatina Monohidrato', 'descripcion' => 'Suplemento de creatina', 'precio' => 35.00, 'stock' => 40, 'imagen' => '/storage/productos/creatina.svg'],
            ['nombre' => 'Pre-Entreno', 'descripcion' => 'Bebida energética', 'precio' => 25.00, 'stock' => 60, 'imagen' => '/storage/productos/pre-entreno.svg'],
            ['nombre' => 'BCAA', 'descripcion' => 'Aminoácidos de cadena ramificada', 'precio' => 30.00, 'stock' => 35, 'imagen' => '/storage/productos/bcaa.svg'],
            ['nombre' => 'Multivitamínico', 'descripcion' => 'Vitaminas y minerales', 'precio' => 20.00, 'stock' => 80, 'imagen' => '/storage/productos/multivitaminico.svg'],
            ['nombre' => 'Botella de Agua', 'descripcion' => 'Botella reutilizable 1L', 'precio' => 15.00, 'stock' => 100, 'imagen' => '/storage/productos/botella-agua.svg'],
            ['nombre' => 'Toalla de Gimnasio', 'descripcion' => 'Toalla microfiber', 'precio' => 12.00, 'stock' => 75, 'imagen' => '/storage/productos/toalla-gimnasio.svg'],
            ['nombre' => 'Mancuerna Ajustable', 'descripcion' => '2-10kg', 'precio' => 50.00, 'stock' => 20, 'imagen' => '/storage/productos/mancuerna-ajustable.svg'],
        ];

        foreach ($productos as $producto) {
            Producto::firstOrCreate(['nombre' => $producto['nombre']], $producto);
        }

        // ========================
        // CREAR VENTAS CON DETALLES
        // ========================
        $productosData = Producto::all();
        
        // Crear ventas para los últimos 90 días
        for ($i = 0; $i < 50; $i++) {
            $usuarioVenta = Usuario::where('rol', 'socio')->inRandomOrder()->first();
            
            if (!$usuarioVenta) continue;
            
            $fecha = Carbon::now()->subDays(rand(0, 90));
            
            // Crear venta
            $venta = Venta::create([
                'socio_id' => $usuarioVenta->id,
                'fecha' => $fecha,
                'total' => 0, // Se actualiza después
            ]);
            
            // Agregar 2-4 detalles de venta
            $totalVenta = 0;
            $productosEnVenta = $productosData->random(rand(2, 4));
            
            foreach ($productosEnVenta as $producto) {
                $cantidad = rand(1, 3);
                $precioUnitario = $producto->precio;
                $subtotal = $cantidad * $precioUnitario;
                
                DetalleVenta::create([
                    'venta_id' => $venta->id,
                    'producto_id' => $producto->id,
                    'cantidad' => $cantidad,
                    'precio_unitario' => $precioUnitario,
                    'subtotal' => $subtotal,
                ]);
                
                $totalVenta += $subtotal;
            }
            
            // Actualizar total de venta
            $venta->update(['total' => $totalVenta]);
        }
    }
}
