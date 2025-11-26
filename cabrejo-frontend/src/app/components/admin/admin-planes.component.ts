import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PlanService } from '../../services/plan.service';

@Component({
  selector: 'app-admin-planes',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-planes.component.html',
  styleUrls: ['./admin-planes.component.scss']
})
export class AdminPlanesComponent implements OnInit {
  planes: any[] = [];
  form!: FormGroup;
  showForm = false;
  editingId: number | null = null;
  loading = false;
  error = '';
  success = '';

  constructor(
    private planService: PlanService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      descripcion: [''],
      precio: ['', [Validators.required, Validators.min(0.01)]],
      duracion_meses: ['', [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit(): void {
    this.cargarPlanes();
  }

  cargarPlanes(): void {
    this.loading = true;
    this.planService.getAll().subscribe({
      next: (data: any) => {
        this.planes = data;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Error al cargar planes';
        this.loading = false;
      }
    });
  }

  abrirFormulario(plan?: any): void {
    this.showForm = true;
    this.error = '';
    this.success = '';

    if (plan) {
      this.editingId = plan.id;
      this.form.patchValue({
        nombre: plan.nombre,
        descripcion: plan.descripcion || '',
        precio: plan.precio,
        duracion_meses: plan.duracion_meses,
      });
    } else {
      this.editingId = null;
      this.form.reset();
    }
  }

  cerrarFormulario(): void {
    this.showForm = false;
    this.editingId = null;
    this.form.reset();
  }

  guardar(): void {
    if (this.form.invalid) {
      this.error = 'Por favor completa todos los campos correctamente';
      return;
    }

    const data = this.form.value;

    if (this.editingId) {
      this.planService.updatePlan(this.editingId, data).subscribe({
        next: () => {
          this.success = 'Plan actualizado correctamente';
          this.cerrarFormulario();
          this.cargarPlanes();
        },
        error: (err: any) => {
          this.error = err.error?.message || 'Error al actualizar plan';
        }
      });
    } else {
      this.planService.createPlan(data).subscribe({
        next: () => {
          this.success = 'Plan creado correctamente';
          this.cerrarFormulario();
          this.cargarPlanes();
        },
        error: (err: any) => {
          this.error = err.error?.message || 'Error al crear plan';
        }
      });
    }
  }

  editar(plan: any): void {
    this.abrirFormulario(plan);
  }

  eliminar(plan: any): void {
    if (confirm(`¿Estás seguro de que quieres eliminar el plan ${plan.nombre}?`)) {
      this.planService.deletePlan(plan.id).subscribe({
        next: () => {
          this.success = 'Plan eliminado correctamente';
          this.cargarPlanes();
        },
        error: (err: any) => {
          this.error = err.error?.message || 'Error al eliminar plan';
        }
      });
    }
  }
}
