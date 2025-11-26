<?php

namespace App\Http\Controllers;

use App\Models\Usuario;
use App\Models\Membresia;
use App\Models\Clase;
use App\Models\Inscripcion;
use App\Models\Venta;
use App\Models\Producto;
use Illuminate\Http\Request;
use Carbon\Carbon;

class DashboardController extends Controller
{
    // Usuarios activos
    public function usuariosActivos()
    {
        $usuarios = Usuario::where('activo', true)->get();
        return response()->json([
            'total' => $usuarios->count(),
            'data' => $usuarios
        ]);
    }

    // Membresías activas
    public function membresiasActivas()
    {
        $membresias = Membresia::where('estado', 'activa')->get();
        return response()->json([
            'total' => $membresias->count(),
            'data' => $membresias
        ]);
    }

    // Clases de hoy
    public function clasesDelDia()
    {
        $clases = Clase::all();
        
        return response()->json($clases->map(function ($clase) {
            return [
                'nombre' => $clase->nombre,
                'hora' => $clase->horario,
                'cupos' => $clase->capacidad,
            ];
        }));
    }

    // Ventas del mes
    public function ventasDelMes()
    {
        $inicioMes = Carbon::now()->startOfMonth();
        $finMes = Carbon::now()->endOfMonth();
        
        $ventasMes = Venta::whereBetween('fecha', [$inicioMes, $finMes])->sum('total');
        
        return response()->json([
            'total' => $ventasMes
        ]);
    }

    // Últimas inscripciones
    public function ultimasInscripciones()
    {
        $inscripciones = Inscripcion::with(['usuario'])
            ->latest('created_at')
            ->limit(5)
            ->get()
            ->map(function ($insc) {
                return [
                    'cliente' => $insc->usuario->nombre ?? 'N/A',
                    'fecha' => $insc->created_at
                ];
            });
        
        return response()->json($inscripciones);
    }

    // Membresías por vencer (próximas 30 días)
    public function membresiasPorVencer()
    {
        $hoy = Carbon::now();
        $treintaDias = Carbon::now()->addDays(30);
        
        $membresias = Membresia::with('usuario')
            ->whereBetween('fecha_fin', [$hoy, $treintaDias])
            ->where('estado', 'activa')
            ->get()
            ->map(function ($m) {
                return [
                    'cliente' => $m->usuario->nombre ?? 'N/A',
                    'fechaVencimiento' => $m->fecha_fin
                ];
            });
        
        return response()->json($membresias);
    }

    // Ventas mensuales (últimos 12 meses)
    public function ventasMensuales()
    {
        $ultimos12Meses = [];
        $labels = [];
        $data = [];
        
        for ($i = 11; $i >= 0; $i--) {
            $fecha = Carbon::now()->subMonths($i);
            $mes = $fecha->month;
            $año = $fecha->year;
            $label = $fecha->format('M');
            
            $total = Venta::whereMonth('fecha', $mes)
                ->whereYear('fecha', $año)
                ->sum('total');
            
            $labels[] = $label;
            $data[] = $total;
        }
        
        return response()->json([
            'labels' => $labels,
            'data' => $data
        ]);
    }

    // Productos más vendidos
    public function productosMasVendidos()
    {
        $productos = Producto::withCount('ventas')
            ->orderBy('ventas_count', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($p) {
                return [
                    'nombre' => $p->nombre,
                    'cantidad' => $p->ventas_count
                ];
            });
        
        return response()->json($productos->isEmpty() ? [] : $productos);
    }

    // Productos con mayor movimiento
    public function productosMayorMovimiento()
    {
        $productos = Producto::orderBy('stock', 'desc')
            ->limit(5)
            ->get()
            ->pluck('nombre')
            ->toArray();
        
        return response()->json($productos);
    }
}
