import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth/auth.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit, OnDestroy {
  usuarioActual: any = null;
  isLogged = false;
  menuOpen = false;
  private destroy$ = new Subject<void>();

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    // NO verificar usuario inmediatamente (el AppComponent lo hará)
    // Solo escuchar cambios del usuario en tiempo real
    console.log('📱 NavbarComponent: Inicializando...');
    
    this.authService.currentUser
      .pipe(takeUntil(this.destroy$))
      .subscribe((usuario: any) => {
        console.log('👤 NavbarComponent: Usuario cambió a:', usuario ? usuario.email : 'NINGUNO');
        if (usuario) {
          this.usuarioActual = usuario;
          this.isLogged = true;
        } else {
          this.usuarioActual = null;
          this.isLogged = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  verificarUsuario(): void {
    // Verificación legacy - puede ser removida después
    const usuario = this.authService.currentUserValue;
    console.log('🔍 Verificando usuario actual:', usuario ? usuario.email : 'NINGUNO');
    if (usuario) {
      this.usuarioActual = usuario;
      this.isLogged = true;
    }
  }

  logout(): void {
    this.authService.logout();
    this.menuOpen = false;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  getRolBadgeClass(rol: string): string {
    switch (rol) {
      case 'admin':
        return 'role-admin';
      case 'entrenador':
        return 'role-entrenador';
      case 'socio':
        return 'role-socio';
      default:
        return 'role-default';
    }
  }

  getRolLabel(rol: string): string {
    switch (rol) {
      case 'admin':
        return 'Administrador';
      case 'entrenador':
        return 'Entrenador';
      case 'socio':
        return 'Socio';
      default:
        return rol;
    }
  }
}
