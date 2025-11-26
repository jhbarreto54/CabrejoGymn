import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { VentaTiendaService, Venta, Producto } from '../../services/tienda/venta-tienda.service';
import { MonedaColombianaaPipe } from '../../shared/pipes/moneda-colombiana.pipe';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-admin-ventas',
  templateUrl: './admin-ventas.component.html',
  styleUrls: ['./admin-ventas.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, NavbarComponent, MonedaColombianaaPipe]
})
export class AdminVentasComponent implements OnInit, OnDestroy {
  ventas: Venta[] = [];
  productos: Producto[] = [];
  totalVentas = 0;
  ventasDelMes = 0;
  productosConBajoStock: Producto[] = [];
  
  tabActivo = 'ventas'; // 'ventas' o 'productos'
  filtroEstado = 'todos';
  filtroFecha = '';
  
  sidebarCollapsed = false;
  mostrarModalProducto = false;
  productoEditando: Producto | null = null;

  private destroy$ = new Subject<void>();

  constructor(private ventaTiendaService: VentaTiendaService) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarDatos(): void {
    this.ventaTiendaService.ventas$
      .pipe(takeUntil(this.destroy$))
      .subscribe(ventas => {
        this.ventas = ventas;
      });

    this.ventaTiendaService.productos$
      .pipe(takeUntil(this.destroy$))
      .subscribe(productos => {
        this.productos = productos;
        this.productosConBajoStock = this.ventaTiendaService.obtenerProductosConBajoStock();
      });

    this.ventaTiendaService.totalVentas$
      .pipe(takeUntil(this.destroy$))
      .subscribe(total => {
        this.totalVentas = total;
      });

    this.ventasDelMes = this.ventaTiendaService.obtenerVentasDelMes();
  }

  obtenerVentasFiltradas(): Venta[] {
    let ventasFiltradas = this.ventas;

    if (this.filtroEstado !== 'todos') {
      ventasFiltradas = ventasFiltradas.filter(v => v.estado === this.filtroEstado);
    }

    if (this.filtroFecha) {
      const fecha = new Date(this.filtroFecha);
      ventasFiltradas = ventasFiltradas.filter(v =>
        new Date(v.fecha).toDateString() === fecha.toDateString()
      );
    }

    return ventasFiltradas;
  }

  cambiarEstadoVenta(ventaId: number, nuevoEstado: string): void {
    this.ventaTiendaService.actualizarVenta(ventaId, {
      estado: nuevoEstado as 'pendiente' | 'completada' | 'cancelada'
    });
  }

  abrirModalProducto(producto?: Producto): void {
    if (producto) {
      this.productoEditando = { ...producto };
    } else {
      this.productoEditando = null;
    }
    this.mostrarModalProducto = true;
  }

  cerrarModalProducto(): void {
    this.mostrarModalProducto = false;
    this.productoEditando = null;
  }

  guardarProducto(): void {
    if (this.productoEditando) {
      if (this.productoEditando.id) {
        this.ventaTiendaService.actualizarProducto(this.productoEditando.id, this.productoEditando);
      }
      this.cerrarModalProducto();
    }
  }

  obtenerClaseEstado(estado: string): string {
    switch (estado) {
      case 'completada':
        return 'completada';
      case 'pendiente':
        return 'pendiente';
      case 'cancelada':
        return 'cancelada';
      default:
        return '';
    }
  }

  obtenerLabelEstado(estado: string): string {
    switch (estado) {
      case 'completada':
        return 'Completada';
      case 'pendiente':
        return 'Pendiente';
      case 'cancelada':
        return 'Cancelada';
      default:
        return estado;
    }
  }

  necesitaReorden(producto: Producto): boolean {
    return producto.stock < 10;
  }
}
