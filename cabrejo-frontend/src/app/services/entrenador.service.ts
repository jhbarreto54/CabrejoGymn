import { Injectable } from '@angular/core';
import { ApiService } from '../core/api/api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EntrenadorService {

  constructor(private api: ApiService) {}

  getEntrenadores(): Observable<any> {
    return this.api.get('entrenadores');
  }

  createEntrenador(entrenador: any): Observable<any> {
    return this.api.post('entrenadores', entrenador);
  }

  updateEntrenador(id: number, entrenador: any): Observable<any> {
    return this.api.put(`entrenadores/${id}`, entrenador);
  }

  deleteEntrenador(id: number): Observable<any> {
    return this.api.delete(`entrenadores/${id}`);
  }
}
