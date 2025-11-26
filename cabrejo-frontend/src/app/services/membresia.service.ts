import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Membresia {
  id: number;
  nombre: string;
  precio: number;
  duracion?: number;   // en días/meses según tu modelo
  estado?: string;
}

@Injectable({ providedIn: 'root' })
export class MembresiaService {
  private base = '/api/membresias';
  private dashboard = '/api/dashboard';
  private miMembresia = '/api/mi-membresia';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Membresia[]> {
    return this.http.get<Membresia[]>(this.base);
  }

  getMembresiasActivas(): Observable<any> {
    return this.http.get(`${this.dashboard}/membresias-activas`);
  }

  getUltimasInscripciones(): Observable<any> {
    return this.http.get(`${this.dashboard}/ultimas-inscripciones`);
  }

  getMembresiasPorVencer(): Observable<any> {
    return this.http.get(`${this.dashboard}/membresias-por-vencer`);
  }

  // Cliente - Ver su membresía actual
  obtenerMiMembresia(): Observable<any> {
    return this.http.get(`${this.miMembresia}/`);
  }

  // Cliente - Ver historial de membresías
  obtenerHistorialMembresias(): Observable<any> {
    return this.http.get(`${this.miMembresia}/historial`);
  }

  // Cliente - Renovar membresía
  renovarMembresia(planId: number): Observable<any> {
    return this.http.post(`${this.miMembresia}/renovar`, { plan_id: planId });
  }
}
