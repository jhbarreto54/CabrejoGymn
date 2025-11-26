import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PlanService {
  private base = '/api/planes';

  constructor(private http: HttpClient) {}

  getAll(): Observable<any> {
    return this.http.get<any[]>(this.base);
  }

  getPlanes(): Observable<any> {
    return this.http.get<any[]>(this.base);
  }

  createPlan(plan: any): Observable<any> {
    return this.http.post(this.base, plan);
  }

  updatePlan(id: number, plan: any): Observable<any> {
    return this.http.put(`${this.base}/${id}`, plan);
  }

  deletePlan(id: number): Observable<any> {
    return this.http.delete(`${this.base}/${id}`);
  }
}
