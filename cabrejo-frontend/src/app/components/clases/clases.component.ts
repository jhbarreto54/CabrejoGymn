import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClaseService } from '../../services/clases/clase.service';

@Component({
  selector: 'app-clases',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './clases.component.html',
  styleUrls: ['./clases.component.scss']
})
export class ClasesComponent implements OnInit {
  clasesDisponibles: any[] = [];
  misInscripciones: any[] = [];
  loading = false;
  error = '';
  success = '';

  constructor(private claseService: ClaseService) {}

  ngOnInit(): void {
    this.cargarClases();
  }

  cargarClases(): void {
    this.loading = true;

    // Cargar clases disponibles
    this.claseService.obtenerClasesDisponibles().subscribe({
      next: (clases: any) => {
        this.clasesDisponibles = clases;
      },
      error: (err: any) => {
        console.error(err);
      }
    });

    // Cargar mis inscripciones
    this.claseService.obtenerMisInscripciones().subscribe({
      next: (inscripciones: any) => {
        this.misInscripciones = inscripciones;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Error al cargar clases';
        this.loading = false;
      }
    });
  }

  inscribirse(claseId: number): void {
    this.claseService.inscribirse(claseId).subscribe({
      next: (response: any) => {
        this.success = 'Inscripción realizada correctamente';
        this.cargarClases();
        setTimeout(() => this.success = '', 3000);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Error al inscribirse';
      }
    });
  }

  desinscribirse(inscripcionId: number): void {
    if (confirm('¿Estás seguro de que quieres desinscribirse?')) {
      this.claseService.desinscribirse(inscripcionId).subscribe({
        next: (response: any) => {
          this.success = 'Desinscripción realizada correctamente';
          this.cargarClases();
          setTimeout(() => this.success = '', 3000);
        },
        error: (err: any) => {
          this.error = err.error?.message || 'Error al desinscribirse';
        }
      });
    }
  }

  yaEstoyInscrito(claseId: number): boolean {
    return this.misInscripciones.some(insc => insc.clase.id === claseId);
  }

  obtenerClasesInscritas(): any[] {
    return this.misInscripciones.map(insc => insc.clase);
  }

  formatDate(date: any): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-ES');
  }
}