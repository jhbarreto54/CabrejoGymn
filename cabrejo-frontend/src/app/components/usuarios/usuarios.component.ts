import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { UsuarioService } from '../../services/usuarios/usuario.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './usuarios.component.html',
})
export class UsuariosComponent implements OnInit {
  usuarioForm!: FormGroup;
  usuarios: any[] = [];
  cargando = false;
  errorApi = false;

  constructor(private fb: FormBuilder, private usuarioService: UsuarioService) {}

  ngOnInit(): void {
  this.usuarioForm = this.fb.group({
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    rol: ['socio', Validators.required] // 👈 Aquí agregamos el rol
  });

  this.obtenerUsuarios();
}

  obtenerUsuarios(): void {
    this.cargando = true;
    this.errorApi = false;

    this.usuarioService.getUsuarios().subscribe({
      next: (res: any) => {
        this.usuarios = res;
        this.cargando = false;
      },
      error: () => {
        this.errorApi = true;
        this.cargando = false;
      }
    });
  }

registrarUsuario(): void {
  if (!this.usuarioForm.valid) return;

  this.usuarioService.createUsuario(this.usuarioForm.value).subscribe({
    next: (res: any) => {
      // Guardar el token en el almacenamiento local
      localStorage.setItem('auth_token', res.token);

      alert('✅ Usuario registrado con rol');
      this.usuarioForm.reset({ rol: 'socio' }); // mantiene socio por defecto
      this.obtenerUsuarios();
    },
    error: () => alert('⚠️ Error registrando usuario')
  });
}
  
  eliminarUsuario(id: number): void {
    if (!confirm('¿Eliminar este usuario?')) return;

    this.usuarioService.deleteUsuario(id).subscribe({
      next: () => this.obtenerUsuarios(),
      error: () => alert('⚠️ Error eliminando usuario')
    });
  }
}
