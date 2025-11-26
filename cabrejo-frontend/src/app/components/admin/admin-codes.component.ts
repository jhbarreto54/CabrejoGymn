import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface InvitationCode {
  id: number;
  code: string;
  rol: string;
  valid_until: string;
  used_at?: string;
  used_by?: {
    id: number;
    nombre: string;
    email: string;
  };
  is_valid: boolean;
  status: string;
}

@Component({
  selector: 'app-admin-codes',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-codes.component.html',
  styleUrls: ['./admin-codes.component.scss']
})
export class AdminCodesComponent implements OnInit {
  codes: InvitationCode[] = [];
  form!: FormGroup;
  showForm = false;
  loading = false;
  error = '';
  success = '';
  generatedCodes: string[] = [];
  showGeneratedCodes = false;

  constructor(
    private http: HttpClient,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      rol: ['entrenador', Validators.required],
      cantidad: [1, [Validators.required, Validators.min(1), Validators.max(100)]],
      valid_until_days: [180, [Validators.required, Validators.min(1), Validators.max(365)]],
    });
  }

  ngOnInit(): void {
    this.cargarCodigos();
  }

  cargarCodigos(): void {
    this.loading = true;
    this.http.get<any[]>('/api/invitation-codes').subscribe({
      next: (data) => {
        this.codes = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar códigos';
        this.loading = false;
      }
    });
  }

  abrirFormulario(): void {
    this.showForm = true;
    this.error = '';
    this.success = '';
    this.generatedCodes = [];
    this.showGeneratedCodes = false;
    this.form.reset({ rol: 'entrenador', cantidad: 1, valid_until_days: 180 });
  }

  cerrarFormulario(): void {
    this.showForm = false;
    this.form.reset({ rol: 'entrenador', cantidad: 1, valid_until_days: 180 });
    this.generatedCodes = [];
    this.showGeneratedCodes = false;
  }

  generar(): void {
    if (this.form.invalid) {
      this.error = 'Por favor completa todos los campos correctamente';
      return;
    }

    const data = this.form.value;
    this.http.post<any>('/api/invitation-codes', data).subscribe({
      next: (response) => {
        this.generatedCodes = response.codes.map((c: any) => c.code);
        this.showGeneratedCodes = true;
        this.success = `${this.generatedCodes.length} código(s) generado(s) correctamente`;
        setTimeout(() => {
          this.cargarCodigos();
          this.cerrarFormulario();
        }, 2000);
      },
      error: (err) => {
        this.error = err.error?.message || 'Error al generar códigos';
      }
    });
  }

  copiarCodigos(): void {
    const texto = this.generatedCodes.join('\n');
    navigator.clipboard.writeText(texto).then(() => {
      alert('Códigos copiados al portapapeles');
    });
  }

  descargarCodigos(): void {
    const texto = this.generatedCodes.join('\n');
    const blob = new Blob([texto], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'codigos-invitacion.txt';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  eliminar(code: InvitationCode): void {
    if (code.used_at) {
      this.error = 'No se puede eliminar un código ya utilizado';
      return;
    }

    if (confirm(`¿Estás seguro de que quieres eliminar el código ${code.code}?`)) {
      this.http.delete(`/api/invitation-codes/${code.id}`).subscribe({
        next: () => {
          this.success = 'Código eliminado correctamente';
          this.cargarCodigos();
        },
        error: (err) => {
          this.error = err.error?.message || 'Error al eliminar código';
        }
      });
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'used':
        return 'badge-secondary';
      case 'expired':
        return 'badge-danger';
      case 'valid':
        return 'badge-success';
      default:
        return 'badge-secondary';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'used':
        return 'Utilizado';
      case 'expired':
        return 'Expirado';
      case 'valid':
        return 'Válido';
      default:
        return status;
    }
  }

  getRolLabel(rol: string): string {
    return rol === 'entrenador' ? 'Entrenador' : 'Administrador';
  }

  formatDate(date: string | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-ES');
  }
}
