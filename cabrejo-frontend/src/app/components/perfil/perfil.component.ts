import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth/auth.service';
import { UsuarioService } from '../../services/usuarios/usuario.service';
import { PasswordService } from '../../services/core/password.service';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.scss']
})
export class PerfilComponent implements OnInit {
  usuarioForm!: FormGroup;
  passwordForm!: FormGroup;
  usuarioActual: any = null;
  loading = false;
  error = '';
  success = '';
  showPasswordForm = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private usuarioService: UsuarioService,
    private passwordService: PasswordService
  ) {
    this.usuarioForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido: ['', [Validators.required, Validators.minLength(2)]],
      email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
      telefono: [''],
      direccion: [''],
    });

    this.passwordForm = this.fb.group({
      passwordActual: ['', [Validators.required, Validators.minLength(4)]],
      passwordNueva: ['', [Validators.required, Validators.minLength(4)]],
      passwordConfirmar: ['', [Validators.required]],
    }, { validators: this.passwordsMatchValidator });
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.loading = true;
    const usuarioLocal = this.authService.currentUserValue;
    if (usuarioLocal) {
      this.usuarioActual = usuarioLocal;
      this.usuarioForm.patchValue({
        nombre: usuarioLocal.nombre,
        apellido: usuarioLocal.apellido,
        email: usuarioLocal.email,
        telefono: usuarioLocal.telefono || '',
        direccion: usuarioLocal.direccion || '',
      });
      this.loading = false;
    } else {
      this.authService.getCurrentUser().subscribe({
        next: (user: any) => {
          this.usuarioActual = user;
          this.usuarioForm.patchValue({
            nombre: user.nombre,
            apellido: user.apellido,
            email: user.email,
            telefono: user.telefono || '',
            direccion: user.direccion || '',
          });
          this.loading = false;
        },
        error: () => {
          this.error = 'Error al cargar datos del usuario';
          this.loading = false;
        }
      });
    }
  }

  actualizarPerfil(): void {
    if (this.usuarioForm.invalid) {
      this.error = 'Por favor completa todos los campos correctamente';
      return;
    }

    const data = this.usuarioForm.value;
    this.usuarioService.update(this.usuarioActual.id, data).subscribe({
      next: () => {
        this.success = 'Perfil actualizado correctamente';
        this.usuarioActual = { ...this.usuarioActual, ...data };
        // Actualizar localStorage y AuthService
        localStorage.setItem('currentUser', JSON.stringify(this.usuarioActual));
        this.authService['currentUserSubject'].next(this.usuarioActual);
        setTimeout(() => this.success = '', 3000);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Error al actualizar perfil';
      }
    });
  }

  abrirFormularioPassword(): void {
    this.showPasswordForm = true;
    this.passwordForm.reset();
    this.error = '';
    this.success = '';
  }

  cerrarFormularioPassword(): void {
    this.showPasswordForm = false;
    this.passwordForm.reset();
  }

  cambiarPassword(): void {
    if (this.passwordForm.invalid) {
      this.error = 'Por favor completa todos los campos correctamente';
      return;
    }

    const { passwordActual, passwordNueva, passwordConfirmar } = this.passwordForm.value;

    if (passwordNueva !== passwordConfirmar) {
      this.error = 'Las contraseñas no coinciden';
      return;
    }

    // Llamar al servicio para cambiar password
    this.passwordService.cambiarPassword(this.usuarioActual.id, {
      passwordActual,
      passwordNueva,
      passwordNueva_confirmation: passwordConfirmar
    }).subscribe({
      next: () => {
        this.success = 'Contraseña cambiada correctamente';
        this.cerrarFormularioPassword();
        setTimeout(() => this.success = '', 3000);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Error al cambiar contraseña';
      }
    });
  }

  passwordsMatchValidator(group: FormGroup): { [key: string]: any } | null {
    const password = group.get('passwordNueva');
    const confirm = group.get('passwordConfirmar');

    return password && confirm && password.value === confirm.value ? null : { passwordsMismatch: true };
  }
}
