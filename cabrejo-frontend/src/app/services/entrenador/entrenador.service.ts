import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EntrenadorService {
  private baseUrl = '/api';

  constructor(private http: HttpClient) {}

  /**
   * Obtener todas las clases del entrenador
   */
  misClases(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/mis-clases`);
  }

  /**
   * Obtener inscritos en una clase específica
   */
  obtenerInscritos(claseId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/mis-clases/${claseId}/inscritos`);
  }

  /**
   * Marcar asistencia de un inscrito
   */
  marcarAsistencia(inscripcionId: number, presente: boolean, notas?: string): Observable<any> {
    const body = {
      inscripcion_id: inscripcionId,
      presente: presente,
      notas: notas || null
    };
    return this.http.post(`${this.baseUrl}/mis-clases/marcar-asistencia`, body);
  }

  /**
   * Obtener estadísticas de una clase
   */
  obtenerEstadisticas(claseId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/mis-clases/${claseId}/estadisticas`);
  }

  /**
   * Obtener resumen del dashboard del entrenador
   */
  obtenerResumenDashboard(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/mis-clases/dashboard/resumen`);
  }

  /**
   * Obtener clases de hoy del entrenador
   */
  obtenerClasesHoy(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/mis-clases/hoy/clases`);
  }

  /**
   * Obtener mi ID de entrenador
   */
  obtenerMiEntrenadorId(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/mi-entrenador-id`);
  }
}
