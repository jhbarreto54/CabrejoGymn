import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../services/auth/auth.service';

interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }>;
}

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reportes.component.html',
  styleUrls: ['./reportes.component.scss']
})
export class ReportesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  currentUser: any = null;
  loading = true;
  userRole: string = '';

  // Data for reports
  ingresosMensuales: ChartData = {
    labels: [],
    datasets: []
  };

  usuariosActivos = {
    admin: 0,
    entrenador: 0,
    socio: 0
  };

  ocupacionClases = {
    labels: [] as string[],
    data: [] as number[]
  };

  // Entrenador specific data
  misClases = {
    labels: [] as string[],
    data: [] as number[]
  };

  misEstudiantes = 0;
  miAsistencia = 0;

  // Socio specific data
  miMembresia: any = null;
  misClasesInscritas: string[] = [];
  miProgreso = 0;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarDatos(): void {
    this.loading = true;

    // Get current user
    this.authService
      .getCurrentUser()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (user) => {
          this.currentUser = user;
          this.userRole = user?.rol || '';
          this.generarReportes();
        },
        error: (error) => {
          console.error('Error loading user:', error);
          this.loading = false;
        }
      });
  }

  generarReportes(): void {
    // Generate reports based on user role
    if (this.userRole === 'admin') {
      this.generarReportesAdmin();
    } else if (this.userRole === 'entrenador') {
      this.generarReportesEntrenador();
    } else if (this.userRole === 'socio') {
      this.generarReportesSocio();
    }
    this.loading = false;
  }

  generarReportesAdmin(): void {
    // Admin sees all KPIs
    this.generarIngresosMensuales();
    this.generarUsuariosActivos();
    this.generarOcupacionClases();
  }

  generarReportesEntrenador(): void {
    // Entrenador sees their classes, students, and attendance
    this.generarMisClases();
    this.generarMisEstudiantes();
    this.generarMiAsistencia();
  }

  generarReportesSocio(): void {
    // Socio sees their membresía, registered classes, and progress
    this.generarMiMembresia();
    this.generarMisClasesInscritas();
    this.generarMiProgreso();
  }

  // ===== ADMIN METHODS =====
  generarIngresosMensuales(): void {
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio'];
    const ingresos = [2500, 3200, 2800, 3500, 4100, 3800];

    this.ingresosMensuales = {
      labels: meses,
      datasets: [
        {
          label: 'Ingresos ($)',
          data: ingresos,
          backgroundColor: 'rgba(255, 215, 0, 0.5)',
          borderColor: 'rgb(255, 215, 0)',
          borderWidth: 2
        }
      ]
    };
  }

  generarUsuariosActivos(): void {
    // Simulated data
    this.usuariosActivos = {
      admin: 2,
      entrenador: 5,
      socio: 45
    };
  }

  generarOcupacionClases(): void {
    const clases = [
      { nombre: 'CrossFit', ocupacion: 85 },
      { nombre: 'Yoga', ocupacion: 60 },
      { nombre: 'Spinning', ocupacion: 95 },
      { nombre: 'Pilates', ocupacion: 70 },
      { nombre: 'Zumba', ocupacion: 80 }
    ];

    this.ocupacionClases = {
      labels: clases.map(c => c.nombre),
      data: clases.map(c => c.ocupacion)
    };
  }

  // ===== ENTRENADOR METHODS =====
  generarMisClases(): void {
    // Entrenador sees their classes
    const clases = [
      { nombre: 'CrossFit - Lunes', estudiantes: 18 },
      { nombre: 'CrossFit - Miércoles', estudiantes: 16 },
      { nombre: 'CrossFit - Viernes', estudiantes: 20 }
    ];

    this.misClases = {
      labels: clases.map(c => c.nombre),
      data: clases.map(c => c.estudiantes)
    };
  }

  generarMisEstudiantes(): void {
    // Total students for this trainer
    this.misEstudiantes = 54;
  }

  generarMiAsistencia(): void {
    // Average attendance
    this.miAsistencia = 87;
  }

  // ===== SOCIO METHODS =====
  generarMiMembresia(): void {
    // Socio membresía info
    this.miMembresia = {
      tipo: 'Premium',
      diasRestantes: 45,
      fechaVencimiento: '2025-01-20',
      estado: 'Activa'
    };
  }

  generarMisClasesInscritas(): void {
    // Classes the socio is registered for
    this.misClasesInscritas = [
      'CrossFit - Lunes 6:00 PM',
      'Yoga - Martes 7:00 PM',
      'Spinning - Jueves 6:30 PM'
    ];
  }

  generarMiProgreso(): void {
    // Progress percentage
    this.miProgreso = 65;
  }

  // ===== COMMON METHODS =====
  descargarReporte(tipo: string): void {
    const datos = this.obtenerDatosReporte(tipo);
    const csv = this.convertirACSV(datos);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte-${tipo}-${new Date().getTime()}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private obtenerDatosReporte(tipo: string): any[] {
    if (this.userRole === 'admin') {
      switch (tipo) {
        case 'ingresos':
          return this.ingresosMensuales.datasets[0].data.map((valor, index) => ({
            mes: this.ingresosMensuales.labels[index],
            ingresos: valor
          }));
        case 'usuarios':
          return [
            { rol: 'Administrador', cantidad: this.usuariosActivos.admin },
            { rol: 'Entrenador', cantidad: this.usuariosActivos.entrenador },
            { rol: 'Socio', cantidad: this.usuariosActivos.socio }
          ];
        case 'clases':
          return this.ocupacionClases.labels.map((clase, index) => ({
            clase: clase,
            ocupacion: this.ocupacionClases.data[index]
          }));
        default:
          return [];
      }
    } else if (this.userRole === 'entrenador') {
      return this.misClases.labels.map((clase, index) => ({
        clase: clase,
        estudiantes: this.misClases.data[index]
      }));
    } else if (this.userRole === 'socio') {
      return this.misClasesInscritas.map((clase) => ({
        clase: clase
      }));
    }
    return [];
  }

  private convertirACSV(datos: any[]): string {
    if (datos.length === 0) return '';

    const headers = Object.keys(datos[0]);
    const csv = [
      headers.join(','),
      ...datos.map(row =>
        headers.map(header => `"${row[header]}"`).join(',')
      )
    ].join('\n');

    return csv;
  }

  getTotalUsuarios(): number {
    return this.usuariosActivos.admin + this.usuariosActivos.entrenador + this.usuariosActivos.socio;
  }

  getPromedioOcupacion(): number {
    if (this.ocupacionClases.data.length === 0) return 0;
    const total = this.ocupacionClases.data.reduce((a, b) => a + b, 0);
    return Math.round(total / this.ocupacionClases.data.length);
  }

  getTotalIngresos(): number {
    const dataset = this.ingresosMensuales.datasets[0];
    return dataset ? dataset.data.reduce((a: number, b: any) => a + b, 0) : 0;
  }
}
