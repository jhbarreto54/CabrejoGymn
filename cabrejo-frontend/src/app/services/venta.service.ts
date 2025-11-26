import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private dashboard = '/api/dashboard';
  private base = '/api/ventas';

  constructor(private http: HttpClient) {}

  getVentasDelMes(): Observable<any> {
    return this.http.get(`${this.dashboard}/ventas-del-mes`);
  }

  getVentasMensuales(): Observable<any> {
    return this.http.get(`${this.dashboard}/ventas-mensuales`);
  }

  // Cliente - Obtener mis compras
  getVentasPorUsuario(usuarioId: number): Observable<any> {
    return this.http.get(`${this.base}?usuario_id=${usuarioId}`);
  }
}
