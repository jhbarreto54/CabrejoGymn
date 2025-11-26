import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MembresiaService, Membresia } from '../../../services/membresia.service';

@Component({
  selector: 'app-membresia-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2 class="title">Membresías</h2>

    <p *ngIf="loading">Cargando...</p>
    <p *ngIf="!loading && membresias.length === 0">No hay membresías registradas.</p>

    <table *ngIf="!loading && membresias.length > 0" class="tabla">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nombre</th>
          <th>Precio</th>
          <th>Duración</th>
          <th>Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let m of membresias">
          <td>{{ m.id }}</td>
          <td>{{ m.nombre }}</td>
          <td>{{ m.precio | currency:'USD':'symbol':'1.0-2' }}</td>
          <td>{{ m.duracion ?? '—' }}</td>
          <td>{{ m.estado ?? '—' }}</td>
        </tr>
      </tbody>
    </table>
  `,
  styles: [`
    .title { font-size: 20px; margin: 12px 0; }
    .tabla { width: 100%; border-collapse: collapse; }
    .tabla th, .tabla td { border: 1px solid #ddd; padding: 8px; }
    .tabla th { text-align: left; }
  `]
})
export class MembresiaListComponent implements OnInit {
  membresias: Membresia[] = [];
  loading = true;

  constructor(private svc: MembresiaService) {}

  ngOnInit(): void {
    this.svc.getAll().subscribe({
      next: (data) => { this.membresias = data; this.loading = false; },
      error: (e) => { console.error('Error cargando membresías', e); this.loading = false; }
    });
  }
}
