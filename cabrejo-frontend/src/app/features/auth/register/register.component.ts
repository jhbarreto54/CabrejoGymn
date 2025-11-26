import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth/auth.service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  registerForm = new FormGroup({
    nombre: new FormControl('', [Validators.required]),
    apellido: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    telefono: new FormControl('', [Validators.required]),
    direccion: new FormControl('', [Validators.required]),
    // rol: new FormControl('Socio', [Validators.required]) // Default to 'Socio' for self-registration
  });

  errorMessage: string = '';

  constructor(private authService: AuthService, private router: Router) { }

  onSubmit(): void {
    this.errorMessage = '';
    if (this.registerForm.valid) {
      const { nombre, apellido, email, password, telefono, direccion } = this.registerForm.value;
      // For now, default rol to 'Socio'. In a real app, this might be set by admin or have a specific flow.
      const rol = 'Socio'; 

      this.authService.register('/api/register', { nombre: nombre!, apellido: apellido!, email: email!, password: password!, telefono: telefono!, direccion: direccion!, rol: rol })
        .subscribe({
          next: () => {
            this.router.navigate(['/login']); // Redirect to login after successful registration
          },
          error: (err) => {
            console.error('Registration failed:', err);
            this.errorMessage = err.error?.message || 'Error en el registro. Inténtalo de nuevo.';
          }
        });
    }
  }
}
