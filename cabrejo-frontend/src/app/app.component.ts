import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth/auth.service';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit, OnDestroy {
  isLogged = false;
  private destroy$ = new Subject<void>();

  constructor(public authService: AuthService) {}

  ngOnInit(): void {
    // PASO 1: Validar el token con el servidor AL INICIAR LA APP
    // Esto asegura que no hay residuos de sesiones antiguas
    console.log('🔄 AppComponent: Iniciando validación de token...');
    
    this.authService.validateToken()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          console.log('✅ Token validado en AppComponent');
          // El estado se actualiza automáticamente vía BehaviorSubject
          const usuario = this.authService.currentUserValue;
          this.isLogged = !!usuario;
          console.log('   Usuario actual:', usuario ? usuario.email : 'NINGUNO');
        },
        error: (err) => {
          console.error('❌ Error durante validación:', err);
          this.isLogged = false;
        },
        complete: () => {
          console.log('✓ Validación completada');
        }
      });

    // PASO 2: Escuchar cambios de autenticación en tiempo real
    this.authService.currentUser
      .pipe(takeUntil(this.destroy$))
      .subscribe((usuario: any) => {
        console.log('👤 Cambio de usuario detectado:', usuario ? usuario.email : 'LOGOUT');
        this.isLogged = !!usuario;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  logout(): void {
    this.authService.logout();
  }
}

