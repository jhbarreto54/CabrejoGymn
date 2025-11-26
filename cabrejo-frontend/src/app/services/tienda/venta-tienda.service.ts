import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export interface Venta {
  id: number;
  fecha: Date;
  cliente: string;
  productos: any[];
  total: number;
  estado: 'pendiente' | 'completada' | 'cancelada';
  metodoPago: string;
  socio_id?: number;
}

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  categoria: string;
  stock: number;
}

@Injectable({
  providedIn: 'root'
})
export class VentaTiendaService {
  private ventas = new BehaviorSubject<Venta[]>([]);
  private productos = new BehaviorSubject<Producto[]>([]);
  
  public ventas$ = this.ventas.asObservable();
  public productos$ = this.productos.asObservable();

  private totalVentas = new BehaviorSubject<number>(0);
  public totalVentas$ = this.totalVentas.asObservable();

  private apiUrl = '/api/ventas';
  private apiUrlProductos = '/api/productos';

  constructor(private http: HttpClient) {
    // No cargar automáticamente en el constructor
  }

  // ========== VENTAS ==========

  cargarVentas(): void {
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.ventas.next(data || []);
        this.calcularTotalVentas();
      },
      error: (err) => {
        console.error('Error cargando ventas:', err);
        this.ventas.next([]);
      }
    });
  }

  obtenerVentas(): Venta[] {
    return this.ventas.value;
  }

  // MEJORADO: Sin Observable innecesario
  agregarVenta(venta: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, venta).pipe(
      tap(() => {
        // Recargar ventas solo si es exitoso
        this.cargarVentas();
      }),
      catchError(err => {
        console.error('Error al registrar venta:', err);
        // Pasar el error al componente con información clara
        return throwError(() => ({
          message: err.error?.message || 'Error desconocido al registrar la venta',
          status: err.status,
          error: err.error
        }));
      })
    );
  }

  actualizarVenta(id: number, venta: Partial<Venta>): void {
    const ventasActuales = this.ventas.value;
    const index = ventasActuales.findIndex(v => v.id === id);
    if (index !== -1) {
      ventasActuales[index] = { ...ventasActuales[index], ...venta };
      this.ventas.next([...ventasActuales]);
      this.calcularTotalVentas();
    }
  }

  // ========== PRODUCTOS ==========

  cargarProductos(): void {
    this.http.get<any>(this.apiUrlProductos).subscribe({
      next: (response) => {
        const productos = response.data || response || [];
        this.productos.next(productos);
      },
      error: (err) => {
        console.error('Error cargando productos:', err);
        this.productos.next([]);
      }
    });
  }

  obtenerProductos(): Producto[] {
    return this.productos.value;
  }

  actualizarStock(productoId: number, cantidadVendida: number): void {
    const productosActuales = this.productos.value;
    const producto = productosActuales.find(p => p.id === productoId);
    if (producto && producto.stock >= cantidadVendida) {
      producto.stock -= cantidadVendida;
      this.productos.next([...productosActuales]);
    }
  }

  actualizarProducto(id: number, producto: Partial<Producto>): void {
    const productosActuales = this.productos.value;
    const index = productosActuales.findIndex(p => p.id === id);
    if (index !== -1) {
      productosActuales[index] = { ...productosActuales[index], ...producto };
      this.productos.next([...productosActuales]);
    }
  }

  // ========== CONSULTAS ==========

  obtenerVentasPorFecha(fecha: Date): Venta[] {
    return this.ventas.value.filter(v => 
      new Date(v.fecha).toDateString() === fecha.toDateString()
    );
  }

  obtenerTotalVentas(): number {
    return this.totalVentas.value;
  }

  obtenerVentasDelMes(): number {
    const hoy = new Date();
    const mesActual = hoy.getMonth();
    const anioActual = hoy.getFullYear();

    return this.ventas.value
      .filter(v => {
        const fecha = new Date(v.fecha);
        return fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual;
      })
      .reduce((sum, v) => sum + v.total, 0);
  }

  obtenerProductosConBajoStock(): Producto[] {
    return this.productos.value.filter(p => p.stock < 10);
  }

  private calcularTotalVentas(): void {
    const total = this.ventas.value.reduce((sum, v) => sum + v.total, 0);
    this.totalVentas.next(total);
  }
}
