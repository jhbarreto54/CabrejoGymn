import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

interface AuthResponse {
  token: string;
  user: {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    rol: string;
    // Add other user properties as needed
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = '/api'; // Ajusta si tu backend cambia de URL
  private currentUserSubject: BehaviorSubject<any>;
  public currentUser: Observable<any>;

  constructor(private http: HttpClient, private router: Router) {
    // NO cargar automáticamente de localStorage - dejar en null
    // La validación ocurrirá en AppComponent
    this.currentUserSubject = new BehaviorSubject<any>(null);
    this.currentUser = this.currentUserSubject.asObservable();
  }

  /**
   * Valida si el token es válido con el servidor
   * Si es válido, carga el usuario
   * Si es inválido o expirado, limpia localStorage
   */
  validateToken(): Observable<any> {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('currentUser');
    
    console.log('🔐 validateToken() iniciado. Token existe:', !!token, 'Usuario en storage:', !!storedUser);
    
    // Si no hay token Y no hay usuario, no hay nada que validar
    if (!token && !storedUser) {
      console.log('✓ Sin token ni usuario - estado limpio');
      this.clearAuth();
      return new Observable(obs => {
        obs.next(null);
        obs.complete();
      });
    }

    // Si hay token, validar contra el servidor
    if (token) {
      console.log('📡 Validando token contra servidor...');
      return this.http.get<any>(`${this.apiUrl}/user`).pipe(
        tap(response => {
          console.log('✅ Token VÁLIDO. Usuario:', response.email);
          localStorage.setItem('currentUser', JSON.stringify(response));
          this.currentUserSubject.next(response);
        }),
        catchError(err => {
          console.error('❌ Token INVÁLIDO o EXPIRADO (status:', err.status + ')');
          // Token inválido - limpiar TODO
          this.clearAuth();
          return new Observable(obs => {
            obs.next(null);
            obs.complete();
          });
        })
      );
    } else {
      // No hay token pero sí hay usuario en storage - datos residuales, limpiar
      console.log('⚠️ Usuario en storage pero SIN TOKEN - limpiando datos residuales');
      this.clearAuth();
      return new Observable(obs => {
        obs.next(null);
        obs.complete();
      });
    }
  }

  /**
   * Limpia la autenticación (localStorage y BehaviorSubject)
   */
  private clearAuth(): void {
    console.log('🗑️ Limpiando autenticación (localStorage y estado)');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/user`);
  }

  public get currentUserValue(): any {
    return this.currentUserSubject.value;
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        tap(response => {
          // Guarda usuario y token en localStorage
          localStorage.setItem('currentUser', JSON.stringify(response.user));
          localStorage.setItem('token', response.token);
          this.currentUserSubject.next(response.user);
        })
      );
  }

  register(endpoint: string, payload: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(endpoint, payload)
      .pipe(
        tap(response => {
          // Guarda usuario y token en localStorage
          localStorage.setItem('currentUser', JSON.stringify(response.user));
          localStorage.setItem('token', response.token);
          this.currentUserSubject.next(response.user);
        })
      );
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return this.currentUserValue !== null;
  }

  isAdmin(): boolean {
    return this.currentUserValue && this.currentUserValue.rol === 'admin';
  }

  isEntrenador(): boolean {
    return this.currentUserValue && this.currentUserValue.rol === 'entrenador';
  }

  isSocio(): boolean {
    return this.currentUserValue && this.currentUserValue.rol === 'socio';
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Additional methods or properties can be added here if needed

}
