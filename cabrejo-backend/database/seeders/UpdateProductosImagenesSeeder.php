<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Producto;

class UpdateProductosImagenesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $productos = [
            ['nombre' => 'Proteína Whey', 'imagen' => '/storage/productos/proteina-whey.svg'],
            ['nombre' => 'Creatina Monohidrato', 'imagen' => '/storage/productos/creatina.svg'],
            ['nombre' => 'Pre-Entreno', 'imagen' => '/storage/productos/pre-entreno.svg'],
            ['nombre' => 'BCAA', 'imagen' => '/storage/productos/bcaa.svg'],
            ['nombre' => 'Multivitamínico', 'imagen' => '/storage/productos/multivitaminico.svg'],
            ['nombre' => 'Botella de Agua', 'imagen' => '/storage/productos/botella-agua.svg'],
            ['nombre' => 'Toalla de Gimnasio', 'imagen' => '/storage/productos/toalla-gimnasio.svg'],
            ['nombre' => 'Mancuerna Ajustable', 'imagen' => '/storage/productos/mancuerna-ajustable.svg'],
        ];

        foreach ($productos as $prod) {
            Producto::where('nombre', $prod['nombre'])->update(['imagen' => $prod['imagen']]);
            echo "✅ " . $prod['nombre'] . " actualizado\n";
        }
    }
}
