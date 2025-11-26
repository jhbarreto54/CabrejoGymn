import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { PlanService } from '../../services/plan.service';

@Component({
  selector: 'app-planes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './planes.component.html',
  styleUrls: ['./planes.component.scss']
})
export class PlanesComponent implements OnInit {
  planForm!: FormGroup;
  planes: any[] = [];
  cargando = false;
  errorApi = false;
  editando = false;
  planId: number | null = null;

  constructor(private fb: FormBuilder, private planService: PlanService) {}

  ngOnInit(): void {
    this.planForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      precio: ['', [Validators.required, Validators.min(0)]],
      duracion_meses: ['', [Validators.required, Validators.min(1)]]
    });

    this.obtenerPlanes();
  }

  obtenerPlanes(): void {
    this.cargando = true;
    this.errorApi = false;
    this.planService.getPlanes().subscribe({
      next: (res: any) => {
        this.planes = res;
        this.cargando = false;
      },
      error: () => {
        this.errorApi = true;
        this.cargando = false;
      }
    });
  }

  guardarPlan(): void {
    if (this.planForm.invalid) {
      return;
    }

    if (this.editando && this.planId !== null) {
      this.planService.updatePlan(this.planId, this.planForm.value).subscribe({
        next: () => {
          alert('✅ Plan actualizado con éxito');
          this.resetForm();
          this.obtenerPlanes();
        },
        error: () => alert('⚠️ Error actualizando el plan')
      });
    } else {
      this.planService.createPlan(this.planForm.value).subscribe({
        next: () => {
          alert('✅ Plan creado con éxito');
          this.resetForm();
          this.obtenerPlanes();
        },
        error: () => alert('⚠️ Error creando el plan')
      });
    }
  }

  cargarPlan(plan: any): void {
    this.editando = true;
    this.planId = plan.id;
    this.planForm.patchValue({
      nombre: plan.nombre,
      descripcion: plan.descripcion,
      precio: plan.precio,
      duracion_meses: plan.duracion_meses
    });
  }

  eliminarPlan(id: number): void {
    if (!confirm('¿Está seguro de que desea eliminar este plan?')) {
      return;
    }
    this.planService.deletePlan(id).subscribe({
      next: () => {
        alert('✅ Plan eliminado con éxito');
        this.obtenerPlanes();
      },
      error: () => alert('⚠️ Error eliminando el plan')
    });
  }

  resetForm(): void {
    this.editando = false;
    this.planId = null;
    this.planForm.reset();
  }
}
