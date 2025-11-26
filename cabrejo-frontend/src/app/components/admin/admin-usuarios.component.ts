import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UsuarioService } from '../../services/usuarios/usuario.service';

interface Usuario {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono?: string;
  direccion?: string;
  rol: string;
  activo?: boolean;
}

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-usuarios.component.html',
  styleUrls: ['./admin-usuarios.component.scss']
})
export class AdminUsuariosComponent implements OnInit {
  usuarios: Usuario[] = [];
  form!: FormGroup;
  showForm = false;
  editingId: number | null = null;
  loading = false;
  error = '';
  success = '';

  constructor(
    private usuarioService: UsuarioService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telefono: [''],
      direccion: [''],
      rol: ['socio', Validators.required],
      password: ['', [Validators.required, Validators.minLength(4)]],
    });
  }

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.loading = true;
    this.usuarioService.getAll().subscribe({
      next: (data: any) => {
        this.usuarios = data;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Error al cargar usuarios';
        this.loading = false;
      }
    });
  }

  abrirFormulario(usuario?: Usuario): void {
    this.showForm = true;
    this.error = '';
    this.success = '';

    if (usuario) {
      this.editingId = usuario.id;
      this.form.patchValue({
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        telefono: usuario.telefono || '',
        direccion: usuario.direccion || '',
        rol: usuario.rol,
      });
      this.form.get('password')?.clearAsyncValidators();
    } else {
      this.editingId = null;
      this.form.reset({ rol: 'socio' });
    }
  }

  cerrarFormulario(): void {
    this.showForm = false;
    this.editingId = null;
    this.form.reset({ rol: 'socio' });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.error = 'Por favor completa todos los campos correctamente';
      return;
    }

    const data = this.form.value;

    if (this.editingId) {
      // Editar - sin password
      const { password, ...updateData } = data;
      this.usuarioService.update(this.editingId, updateData).subscribe({
        next: () => {
          this.success = 'Usuario actualizado correctamente';
          this.cerrarFormulario();
          this.cargarUsuarios();
        },
        error: (err: any) => {
          this.error = err.error?.message || 'Error al actualizar usuario';
        }
      });
    } else {
      // Crear nuevo usuario
      this.usuarioService.create(data).subscribe({
        next: () => {
          this.success = 'Usuario creado correctamente';
          this.cerrarFormulario();
          this.cargarUsuarios();
        },
        error: (err: any) => {
          this.error = err.error?.message || 'Error al crear usuario';
        }
      });
    }
  }

  editar(usuario: Usuario): void {
    this.abrirFormulario(usuario);
  }

  eliminar(usuario: Usuario): void {
    if (confirm(`¿Estás seguro de que quieres eliminar a ${usuario.nombre} ${usuario.apellido}?`)) {
      this.usuarioService.delete(usuario.id).subscribe({
        next: () => {
          this.success = 'Usuario eliminado correctamente';
          this.cargarUsuarios();
        },
        error: (err: any) => {
          this.error = err.error?.message || 'Error al eliminar usuario';
        }
      });
    }
  }

  getRolBadgeClass(rol: string): string {
    switch (rol) {
      case 'admin':
        return 'badge-danger';
      case 'entrenador':
        return 'badge-primary';
      case 'socio':
        return 'badge-success';
      default:
        return 'badge-secondary';
    }
  }

  getRolLabel(rol: string): string {
    switch (rol) {
      case 'admin':
        return 'Administrador';
      case 'entrenador':
        return 'Entrenador';
      case 'socio':
        return 'Socio/Cliente';
      default:
        return rol;
    }
  }
}
