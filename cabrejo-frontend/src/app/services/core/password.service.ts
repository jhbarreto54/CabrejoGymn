import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PasswordService {
  private apiUrl = '/api/usuarios';

  constructor(private http: HttpClient) {}

  cambiarPassword(usuarioId: number, data: {
    passwordActual: string;
    passwordNueva: string;
    passwordNueva_confirmation: string;
  }): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${usuarioId}/cambiar-password`,
      {
        passwordActual: data.passwordActual,
        passwordNueva: data.passwordNueva,
        passwordNueva_confirmation: data.passwordNueva_confirmation
      }
    );
  }
}
