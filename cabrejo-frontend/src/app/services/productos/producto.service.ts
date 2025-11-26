import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private base = '/api/productos';
  private dashboard = '/api/dashboard';

  constructor(private http: HttpClient) {}

  // Obtener todos los productos (para la tienda)
  getAll(): Observable<any> {
    return this.http.get(this.base);
  }

  // Obtener un producto específico
  get(id: number): Observable<any> {
    return this.http.get(`${this.base}/${id}`);
  }

  // Crear producto (admin)
  create(payload: any): Observable<any> {
    return this.http.post(this.base, payload);
  }

  // Actualizar producto (admin)
  update(id: number, payload: any): Observable<any> {
    return this.http.put(`${this.base}/${id}`, payload);
  }

  // Eliminar producto (admin)
  delete(id: number): Observable<any> {
    return this.http.delete(`${this.base}/${id}`);
  }

  // Dashboard endpoints
  getProductosMasVendidos(): Observable<any> {
    return this.http.get(`${this.dashboard}/productos-mas-vendidos`);
  }

  getProductosMayorMovimiento(): Observable<any> {
    return this.http.get(`${this.dashboard}/productos-mayor-movimiento`);
  }
}

