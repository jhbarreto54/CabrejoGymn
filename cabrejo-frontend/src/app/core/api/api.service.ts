import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export const API_URL = '/api';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(private http: HttpClient) {}

  get(route: string) {
    return this.http.get(`${API_URL}/${route}`);
  }

  post(route: string, body: any) {
    return this.http.post(`${API_URL}/${route}`, body);
  }

  put(route: string, body: any) {
    return this.http.put(`${API_URL}/${route}`, body);
  }

  delete(route: string) {
    return this.http.delete(`${API_URL}/${route}`);
  }
}
