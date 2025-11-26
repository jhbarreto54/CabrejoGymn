import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
  registerType: 'socio' | 'entrenador' | null = null;
  form!: FormGroup;
  loading = false;
  error: string | null = null;
  successMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.initializeForm();
  }

  initializeForm() {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9]{7,20}$/)]],
      direccion: ['', [Validators.required, Validators.minLength(5)]],
      fecha_nacimiento: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      password_confirmation: ['', [Validators.required]],
      invitation_code: [''],
    });
  }

  selectType(type: 'socio' | 'entrenador') {
    this.registerType = type;
    this.error = null;
    this.successMessage = null;

    // Validar código si es entrenador
    if (type === 'entrenador') {
      this.form.get('invitation_code')?.setValidators([Validators.required, Validators.minLength(5)]);
    } else {
      this.form.get('invitation_code')?.clearValidators();
    }
    this.form.get('invitation_code')?.updateValueAndValidity();
  }

  register() {
    if (!this.form.valid || !this.registerType) {
      this.error = 'Por favor completa todos los campos correctamente';
      return;
    }

    // Validar que las contraseñas coincidan
    if (this.form.get('password')?.value !== this.form.get('password_confirmation')?.value) {
      this.error = 'Las contraseñas no coinciden';
      return;
    }

    this.loading = true;
    this.error = null;

    const payload = {
      nombre: this.form.get('nombre')?.value,
      apellido: this.form.get('apellido')?.value,
      email: this.form.get('email')?.value,
      telefono: this.form.get('telefono')?.value,
      direccion: this.form.get('direccion')?.value,
      fecha_nacimiento: this.form.get('fecha_nacimiento')?.value,
      password: this.form.get('password')?.value,
      password_confirmation: this.form.get('password_confirmation')?.value,
      ...(this.registerType === 'entrenador' && {
        invitation_code: this.form.get('invitation_code')?.value,
      }),
    };

    const endpoint = this.registerType === 'socio' 
      ? '/api/register/socio' 
      : '/api/register/entrenador';

    this.authService.register(endpoint, payload).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.successMessage = response.message;
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 1000);
      },
      error: (error) => {
        this.loading = false;
        if (error.error?.message) {
          this.error = error.error.message;
        } else if (error.error?.errors) {
          const errors = Object.values(error.error.errors).flat();
          this.error = errors.join(' ');
        } else {
          this.error = 'Error en el registro. Intenta de nuevo.';
        }
      },
    });
  }

  goBack() {
    this.registerType = null;
    this.error = null;
    this.successMessage = null;
  }

  getErrorMessage(fieldName: string): string {
    const field = this.form.get(fieldName);
    if (field?.hasError('required')) {
      return `${fieldName} es requerido`;
    }
    if (field?.hasError('minlength')) {
      return `${fieldName} debe tener mínimo ${field.getError('minlength').requiredLength} caracteres`;
    }
    if (field?.hasError('email')) {
      return 'Email inválido';
    }
    if (field?.hasError('pattern')) {
      return `${fieldName} inválido`;
    }
    return '';
  }
}
