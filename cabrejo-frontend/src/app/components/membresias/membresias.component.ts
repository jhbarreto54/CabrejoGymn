import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MembresiaService } from '../../services/membresia.service';
import { PlanService } from '../../services/plan.service';

@Component({
  selector: 'app-membresias',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './membresias.component.html',
  styleUrls: ['./membresias.component.scss']
})
export class MembresiasComponent implements OnInit {
  miMembresia: any = null;
  historialMembresias: any[] = [];
  planes: any[] = [];
  loading = false;
  error = '';
  success = '';
  showRenovarModal = false;

  constructor(
    private membresiaService: MembresiaService,
    private planService: PlanService
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.loading = true;
    
    this.membresiaService.obtenerMiMembresia().subscribe({
      next: (membresia: any) => {
        this.miMembresia = membresia;
      },
      error: (err: any) => {
        console.error(err);
      }
    });

    this.membresiaService.obtenerHistorialMembresias().subscribe({
      next: (historial: any) => {
        this.historialMembresias = historial;
      },
      error: (err: any) => {
        console.error(err);
      }
    });

    this.planService.getAll().subscribe({
      next: (planes: any) => {
        this.planes = planes;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Error al cargar datos';
        this.loading = false;
      }
    });
  }

  abrirRenovar(): void {
    this.showRenovarModal = true;
    this.error = '';
  }

  cerrarRenovar(): void {
    this.showRenovarModal = false;
  }

  renovar(planId: number): void {
    this.membresiaService.renovarMembresia(planId).subscribe({
      next: (response: any) => {
        this.success = 'Membresía renovada correctamente';
        this.showRenovarModal = false;
        this.cargarDatos();
        setTimeout(() => this.success = '', 3000);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Error al renovar membresía';
      }
    });
  }

  obtenerEstadoBadgeClass(estado: string): string {
    if (!estado) return 'badge-secondary';
    return estado === 'activa' ? 'badge-success' : 'badge-danger';
  }

  obtenerEstadoLabel(estado: string, estaVencida: boolean): string {
    if (estaVencida) return 'Vencida';
    return estado === 'activa' ? 'Activa' : 'Inactiva';
  }

  formatDate(date: any): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-ES');
  }
}
