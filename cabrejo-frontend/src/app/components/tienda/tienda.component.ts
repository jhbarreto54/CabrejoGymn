import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { CarritoService, ProductoCarrito } from '../../services/tienda/carrito.service';
import { VentaTiendaService } from '../../services/tienda/venta-tienda.service';
import { ProductoService } from '../../services/productos/producto.service';
import { MonedaColombianaaPipe } from '../../shared/pipes/moneda-colombiana.pipe';
import { AuthService } from '../../services/auth/auth.service';
import { SidebarService } from '../../services/core/sidebar.service';
import { Subject } from 'rxjs';
import { takeUntil, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

interface Producto {
  id: number;
  nombre: string;
  precio: number;
  descripcion: string;
  categoria: string;
  imagen: string;
  stock?: number;
}

@Component({
  selector: 'app-tienda',
  templateUrl: './tienda.component.html',
  styleUrls: ['./tienda.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, NavbarComponent, MonedaColombianaaPipe]
})
export class TiendaComponent implements OnInit, OnDestroy {
  Math = Math;

  productos: Producto[] = [];
  cantidadesProductos: { [key: number]: number } = {};
  cantidadItemsCarrito = 0;
  totalCarrito = 0;
  sidebarCollapsed = false;
  mostrarCarrito = false;
  carritoItems: ProductoCarrito[] = [];
  
  // Estado de carga
  isLoading = true;
  loadingError: string | null = null;

  private destroy$ = new Subject<void>();
  
  // Servicios inyectados
  private carritoService = inject(CarritoService);
  private ventaTiendaService = inject(VentaTiendaService);
  private productoService = inject(ProductoService);
  private authService = inject(AuthService);
  private sidebarService = inject(SidebarService);

  ngOnInit(): void {
    // Cargar productos del backend
    this.cargarProductos();

    // Suscribirse a cambios del carrito
    this.carritoService.cantidadItems$
      .pipe(takeUntil(this.destroy$))
      .subscribe(cantidad => {
        this.cantidadItemsCarrito = cantidad;
      });

    this.carritoService.totalCarrito$
      .pipe(takeUntil(this.destroy$))
      .subscribe(total => {
        this.totalCarrito = total;
      });

    this.carritoService.carrito$
      .pipe(takeUntil(this.destroy$))
      .subscribe(carrito => {
        this.carritoItems = carrito;
      });

    // Suscribirse a cambios del sidebar
    this.sidebarService.sidebarCollapsed$
      .pipe(takeUntil(this.destroy$))
      .subscribe(collapsed => {
        this.sidebarCollapsed = collapsed;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarProductos(): void {
    this.isLoading = true;
    this.loadingError = null;

    this.productoService.getAll()
      .pipe(
        catchError(err => {
          console.error('Error cargando productos', err);
          this.loadingError = 'Error al cargar productos de la tienda';
          this.isLoading = false;
          return of({ data: [] });
        }),
        takeUntil(this.destroy$)
      )
      .subscribe(res => {
        // Manejar respuesta del backend
        const productos = res.data || res || [];
        this.productos = Array.isArray(productos) ? productos.map(p => {
          // Extract filename from imagen path if it contains /storage/productos/
          const imagenUrl = typeof p.imagen === 'string' && p.imagen.includes('/storage/productos/')
            ? p.imagen.split('/').pop()
            : p.imagen;
          return {
            ...p,
            imagen: `/api/productos-imagen/${imagenUrl}`
          };
        }) : [];
        
        // Inicializar cantidades
        this.inicializarCantidades();
        this.isLoading = false;
      });
  }

  inicializarCantidades(): void {
    this.productos.forEach(producto => {
      this.cantidadesProductos[producto.id] = 1;
    });
  }

  incrementarCantidad(productoId: number): void {
    if (this.cantidadesProductos[productoId] < (this.productos.find(p => p.id === productoId)?.stock || 999)) {
      this.cantidadesProductos[productoId]++;
    }
  }

  decrementarCantidad(productoId: number): void {
    if (this.cantidadesProductos[productoId] > 1) {
      this.cantidadesProductos[productoId]--;
    }
  }

  agregarAlCarrito(producto: Producto): void {
    const cantidad = this.cantidadesProductos[producto.id] || 1;
    
    const productoCarrito: ProductoCarrito = {
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: cantidad,
      imagen: producto.imagen,
      categoria: producto.categoria
    };

    this.carritoService.agregarProducto(productoCarrito);
    this.cantidadesProductos[producto.id] = 1; // Resetear cantidad
  }

  abrirCarrito(): void {
    this.mostrarCarrito = !this.mostrarCarrito;
  }

  cerrarCarrito(): void {
    this.mostrarCarrito = false;
  }

  eliminarDelCarrito(productoId: number): void {
    this.carritoService.eliminarProducto(productoId);
  }

  actualizarCantidadCarrito(productoId: number, cantidad: number): void {
    this.carritoService.actualizarCantidad(productoId, cantidad);
  }

  vaciarCarrito(): void {
    if (confirm('¿Deseas vaciar el carrito?')) {
      this.carritoService.vaciarCarrito();
    }
  }

  procederAlPago(): void {
    // Validar datos antes de proceder
    const validacion = this.validarDatosCompra();
    if (!validacion.valido) {
      alert(validacion.mensaje);
      return;
    }

    // Crear la venta - NO enviar socio_id, el servidor lo obtiene del token
    const ventaData = {
      total: this.totalCarrito,
      detalles: this.carritoItems.map(item => ({
        producto_id: item.id,
        cantidad: item.cantidad,
        precio_unitario: item.precio
      }))
    };

    // Registrar la venta en el backend
    this.ventaTiendaService.agregarVenta(ventaData).subscribe({
      next: (response) => {
        // Limpiar carrito
        this.carritoService.vaciarCarrito();
        this.cerrarCarrito();
        
        alert('¡Compra realizada exitosamente! Gracias por tu compra en Cabrejo Gym.');
      },
      error: (err) => {
        console.error('Error al procesar la compra:', err);
        
        let mensajeError = 'Error al procesar la compra. Intenta nuevamente.';
        
        // Manejo de errores específicos según status code
        if (err.status === 422) {
          // Error de validación (stock insuficiente, datos inválidos, etc.)
          mensajeError = err.error?.message || 'Error de validación: Verifica la disponibilidad de productos y los datos de la compra.';
        } else if (err.status === 401) {
          // Error de autenticación
          mensajeError = 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
        } else if (err.status === 403) {
          // Error de autorización
          mensajeError = 'No tienes permiso para realizar esta compra.';
        } else if (err.status === 500) {
          // Error del servidor
          mensajeError = 'Error del servidor. Por favor, intenta más tarde.';
        } else if (!err.status) {
          // Error de conexión
          mensajeError = 'Error de conexión. Verifica tu conexión a internet e intenta nuevamente.';
        }
        
        alert(mensajeError);
      }
    });
  }

  validarDatosCompra(): { valido: boolean; mensaje: string } {
    // Validar que el carrito no esté vacío
    if (!this.carritoItems || this.carritoItems.length === 0) {
      return { valido: false, mensaje: 'El carrito está vacío. Agrega productos antes de proceder.' };
    }

    // Validar que el total sea mayor a 0
    if (this.totalCarrito <= 0) {
      return { valido: false, mensaje: 'El total de la compra debe ser mayor a 0.' };
    }

    // Validar que el usuario esté autenticado
    const usuarioActual = this.authService.currentUserValue;
    if (!usuarioActual || !usuarioActual.id) {
      return { valido: false, mensaje: 'Error: No se pudo identificar el usuario. Por favor, inicia sesión nuevamente.' };
    }

    // Validar que todos los productos tengan datos válidos
    for (const item of this.carritoItems) {
      if (!item.id || !item.nombre || item.cantidad <= 0 || item.precio <= 0) {
        return { valido: false, mensaje: 'Uno o más productos tienen datos inválidos. Por favor, revisa el carrito.' };
      }
    }

    // Si todas las validaciones pasaron
    return { valido: true, mensaje: '' };
  }

  refrescarProductos(): void {
    this.cargarProductos();
  }

  cerrarTienda(): void {
    // Solo cerrar el carrito, no navegar
    this.cerrarCarrito();
  }
}
