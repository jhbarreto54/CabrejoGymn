import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ProductoCarrito {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen: string;
  categoria: string;
}

@Injectable({
  providedIn: 'root'
})
export class CarritoService {
  private carrito = new BehaviorSubject<ProductoCarrito[]>([]);
  public carrito$ = this.carrito.asObservable();

  private totalCarrito = new BehaviorSubject<number>(0);
  public totalCarrito$ = this.totalCarrito.asObservable();

  private cantidadItems = new BehaviorSubject<number>(0);
  public cantidadItems$ = this.cantidadItems.asObservable();

  constructor() {
    this.cargarCarritoDelLocalStorage();
  }

  agregarProducto(producto: ProductoCarrito): void {
    const carritoActual = this.carrito.value;
    const productoExistente = carritoActual.find(p => p.id === producto.id);

    if (productoExistente) {
      productoExistente.cantidad += producto.cantidad;
    } else {
      carritoActual.push(producto);
    }

    this.carrito.next([...carritoActual]);
    this.actualizarTotales();
    this.guardarCarritoEnLocalStorage();
  }

  eliminarProducto(productoId: number): void {
    const carritoActual = this.carrito.value.filter(p => p.id !== productoId);
    this.carrito.next(carritoActual);
    this.actualizarTotales();
    this.guardarCarritoEnLocalStorage();
  }

  actualizarCantidad(productoId: number, cantidad: number): void {
    const carritoActual = this.carrito.value;
    const producto = carritoActual.find(p => p.id === productoId);
    
    if (producto) {
      if (cantidad <= 0) {
        this.eliminarProducto(productoId);
      } else {
        producto.cantidad = cantidad;
        this.carrito.next([...carritoActual]);
        this.actualizarTotales();
        this.guardarCarritoEnLocalStorage();
      }
    }
  }

  vaciarCarrito(): void {
    this.carrito.next([]);
    this.totalCarrito.next(0);
    this.cantidadItems.next(0);
    this.guardarCarritoEnLocalStorage();
  }

  obtenerCarrito(): ProductoCarrito[] {
    return this.carrito.value;
  }

  obtenerTotal(): number {
    return this.totalCarrito.value;
  }

  obtenerCantidadItems(): number {
    return this.cantidadItems.value;
  }

  private actualizarTotales(): void {
    const carritoActual = this.carrito.value;
    const total = carritoActual.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
    const cantidad = carritoActual.reduce((sum, p) => sum + p.cantidad, 0);
    
    this.totalCarrito.next(total);
    this.cantidadItems.next(cantidad);
  }

  private guardarCarritoEnLocalStorage(): void {
    localStorage.setItem('carrito', JSON.stringify(this.carrito.value));
  }

  private cargarCarritoDelLocalStorage(): void {
    const carritoGuardado = localStorage.getItem('carrito');
    if (carritoGuardado) {
      const carrito = JSON.parse(carritoGuardado);
      this.carrito.next(carrito);
      this.actualizarTotales();
    }
  }
}
