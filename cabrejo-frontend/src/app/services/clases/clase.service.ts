import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClaseService {
  private base = '/api/clases';
  private dashboard = '/api/dashboard';
  private inscripciones = '/api/inscripciones';
  private clasesCliente = '/api/clases-cliente';
  private misInscripciones = '/api/mis-inscripciones';

  constructor(private http: HttpClient) {}

  getClases(): Observable<any> {
    return this.http.get(this.base);
  }

  getClasesDelDia(): Observable<any> {
    return this.http.get(`${this.dashboard}/clases-del-dia`);
  }

  createClase(clase: any): Observable<any> {
    return this.http.post(this.base, clase);
  }

  updateClase(id: number, clase: any): Observable<any> {
    return this.http.put(`${this.base}/${id}`, clase);
  }

  deleteClase(id: number): Observable<any> {
    return this.http.delete(`${this.base}/${id}`);
  }

  inscribirseClase(claseId: number): Observable<any> {
    return this.http.post(this.inscripciones, { clase_id: claseId });
  }

  // Cliente - Ver clases disponibles
  obtenerClasesDisponibles(): Observable<any> {
    return this.http.get(`${this.clasesCliente}/`);
  }

  // Cliente - Inscribirse a una clase
  inscribirse(claseId: number): Observable<any> {
    return this.http.post(`${this.clasesCliente}/inscribirse`, { clase_id: claseId });
  }

  // Cliente - Ver mis inscripciones
  obtenerMisInscripciones(): Observable<any> {
    return this.http.get(`${this.misInscripciones}/`);
  }

  // Cliente - Desinscribirse de una clase
  desinscribirse(inscripcionId: number): Observable<any> {
    return this.http.delete(`${this.misInscripciones}/${inscripcionId}`);
  }
}
