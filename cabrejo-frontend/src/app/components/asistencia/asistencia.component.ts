import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  selector: 'app-asistencia',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './asistencia.component.html',
  styleUrls: ['./asistencia.component.scss']
})
export class AsistenciaComponent implements OnInit {
  claseId: number | null = null;
  inscritos: any[] = [];
  claseInfo: any = null;
  loading = false;
  error = '';
  success = '';
  usuarioActual: any = null;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.cargarUsuarioActual();
    this.route.queryParams.subscribe(params => {
      if (params['claseId']) {
        this.claseId = params['claseId'];
        this.cargarInscritos();
      }
    });
  }

  cargarUsuarioActual(): void {
    const usuarioLocal = this.authService.currentUserValue;
    if (usuarioLocal) {
      this.usuarioActual = usuarioLocal;
    } else {
      this.authService.getCurrentUser().subscribe({
        next: (user: any) => {
          this.usuarioActual = user;
        },
        error: (err: any) => {
          console.error('Error al cargar usuario', err);
        }
      });
    }
  }

  cargarInscritos(): void {
    if (!this.claseId) return;
    
    this.loading = true;
    this.http.get(`/api/mis-clases/${this.claseId}/inscritos`).subscribe({
      next: (data: any) => {
        this.inscritos = data;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Error al cargar inscritos';
        this.loading = false;
      }
    });
  }

  marcarAsistencia(inscritoId: number, asistio: boolean): void {
    this.http.post('/api/mis-clases/marcar-asistencia', {
      inscripcion_id: inscritoId,
      asistio: asistio
    }).subscribe({
      next: () => {
        this.success = 'Asistencia registrada correctamente';
        this.cargarInscritos();
        setTimeout(() => this.success = '', 3000);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Error al registrar asistencia';
      }
    });
  }

  obtenerEstadoAsistencia(asistio: boolean | null): string {
    if (asistio === true) return 'Presente';
    if (asistio === false) return 'Ausente';
    return 'Sin marcar';
  }

  obtenerBadgeClass(asistio: boolean | null): string {
    if (asistio === true) return 'badge-success';
    if (asistio === false) return 'badge-danger';
    return 'badge-secondary';
  }
}
