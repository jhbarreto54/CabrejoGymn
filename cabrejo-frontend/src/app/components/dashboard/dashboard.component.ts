import { NgChartsModule } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UsuarioService } from '../../services/usuarios/usuario.service';
import { MembresiaService } from '../../services/membresia.service';
import { ClaseService } from '../../services/clases/clase.service';
import { VentaService } from '../../services/venta.service';
import { ProductoService } from '../../services/productos/producto.service';
import { AuthService } from '../../services/auth/auth.service';
import { SidebarService } from '../../services/core/sidebar.service';
import { EntrenadorService } from '../../services/entrenador/entrenador.service';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { MonedaColombianaaPipe } from '../../shared/pipes/moneda-colombiana.pipe';
import { Subject, interval } from 'rxjs';
import { takeUntil, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: true,
  imports: [CommonModule, NgChartsModule, SidebarComponent, NavbarComponent, MonedaColombianaaPipe, RouterLink, FormsModule],
  providers: [DecimalPipe, DatePipe]
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Propiedades de datos
  totalUsuarios = 0;
  totalMembresias = 0;
  clasesHoy: any[] = [];
  ventasMes = 0;
  productosMasVendidos: any[] = [];
  ultimasInscripciones: any[] = [];
  membresiasPorVencer: any[] = [];
  productosMayorMovimiento: string[] = [];

  // Propiedades específicas para SOCIO/CLIENTE
  miMembresia: any = null;
  misClasesInscritas: any[] = [];
  misCompras: any[] = [];
  clasesDisponibles: any[] = [];
  today = new Date();

  // Propiedades específicas para ENTRENADOR
  misClases: any[] = [];
  resumenEntrenador: any = null;
  clasesEntrenadorHoy: any[] = [];
  mostrarFormularioClase = false;
  formClase: any = {
    nombre: '',
    descripcion: '',
    horario: '',
    capacidad: 10
  };

  // Propiedades de rol
  isAdmin = false;
  isEntrenador = false;
  isSocio = false;

  // Estado del sidebar
  sidebarCollapsed = false;
  
  // Estado de carga
  isLoading = true;
  loadingError: string | null = null;
  
  // Intervalo de actualización automática (30 segundos)
  private autoRefreshInterval = 30000;
  private refreshTimer$ = new Subject<void>();
  
  private destroy$ = new Subject<void>();

  // Datos para gráfica
  ventasMensualesData: ChartData<'line'> = {
    labels: [],
    datasets: [
      { data: [], label: 'Ventas', fill: false, borderColor: '#2563eb', tension: 0.3 }
    ]
  };
  ventasMensualesOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      legend: { display: false }
    },
    elements: { line: { tension: 0.3 } }
  };

  // Inyección de servicios
  usuarioService = inject(UsuarioService);
  membresiaService = inject(MembresiaService);
  claseService = inject(ClaseService);
  ventaService = inject(VentaService);
  productoService = inject(ProductoService);
  authService = inject(AuthService);
  sidebarService = inject(SidebarService);
  entrenadorService = inject(EntrenadorService);

  ngOnInit(): void {
    this.verificarRol();
    this.cargarDatos();
    
    // Suscribirse a cambios del sidebar
    this.sidebarService.sidebarCollapsed$
      .pipe(takeUntil(this.destroy$))
      .subscribe(collapsed => {
        this.sidebarCollapsed = collapsed;
      });

    // Actualizar datos automáticamente cada 30 segundos
    interval(this.autoRefreshInterval)
      .pipe(
        switchMap(() => {
          this.cargarDatos();
          return of(null);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  verificarRol(): void {
    this.isAdmin = this.authService.isAdmin();
    this.isEntrenador = this.authService.isEntrenador();
    this.isSocio = this.authService.isSocio();
  }

  cargarDatos(): void {
    this.isLoading = true;
    this.loadingError = null;
    
    if (this.isAdmin) {
      this.cargarKPIs();
      this.cargarClasesHoy();
      this.cargarUltimasInscripciones();
      this.cargarMembresiasPorVencer();
      this.cargarVentasMensuales();
      this.cargarProductosMasVendidos();
      this.cargarProductosMayorMovimiento();
    } else if (this.isEntrenador) {
      this.cargarMisClases();
      this.cargarResumenEntrenador();
      this.cargarClasesEntrenadorHoy();
      setTimeout(() => { this.isLoading = false; }, 1000);
    } else if (this.isSocio) {
      this.cargarMiMembresia();
      this.cargarMisClasesInscritas();
      this.cargarMisCompras();
      this.cargarClasesDisponibles();
      setTimeout(() => { this.isLoading = false; }, 1000);
    }
  }

  cargarKPIs() {
    this.usuarioService.getUsuariosActivos().pipe(
      catchError(err => {
        console.error('Error cargando usuarios', err);
        this.loadingError = 'Error al cargar usuarios activos';
        return of({ total: 0, data: [] });
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.totalUsuarios = res.total || res.data?.length || 0;
    });

    this.membresiaService.getMembresiasActivas().pipe(
      catchError(err => {
        console.error('Error cargando membresías', err);
        this.loadingError = 'Error al cargar membresías activas';
        return of({ total: 0, data: [] });
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.totalMembresias = res.total || res.data?.length || 0;
    });

    this.ventaService.getVentasDelMes().pipe(
      catchError(err => {
        console.error('Error cargando ventas', err);
        this.loadingError = 'Error al cargar ventas del mes';
        return of({ total: 0 });
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.ventasMes = res.total || 0;
      this.isLoading = false;
    });
  }

  cargarClasesHoy() {
    this.claseService.getClasesDelDia().pipe(
      catchError(err => {
        console.error('Error cargando clases', err);
        return of([]);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.clasesHoy = res || [];
    });
  }

  cargarUltimasInscripciones() {
    this.membresiaService.getUltimasInscripciones().pipe(
      catchError(err => {
        console.error('Error cargando inscripciones', err);
        return of([]);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.ultimasInscripciones = res || [];
    });
  }

  cargarMembresiasPorVencer() {
    this.membresiaService.getMembresiasPorVencer().pipe(
      catchError(err => {
        console.error('Error cargando membresías por vencer', err);
        return of([]);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.membresiasPorVencer = res || [];
    });
  }

  cargarVentasMensuales() {
    this.ventaService.getVentasMensuales().pipe(
      catchError(err => {
        console.error('Error cargando ventas mensuales', err);
        return of({ labels: [], data: [] });
      }),
      takeUntil(this.destroy$)
    ).subscribe((res: any) => {
      this.ventasMensualesData.labels = res.labels || [];
      this.ventasMensualesData.datasets[0].data = res.data || [];
    });
  }

  cargarProductosMasVendidos() {
    this.productoService.getProductosMasVendidos().pipe(
      catchError(err => {
        console.error('Error cargando productos más vendidos', err);
        return of([]);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.productosMasVendidos = res || [];
    });
  }

  cargarProductosMayorMovimiento() {
    this.productoService.getProductosMayorMovimiento().pipe(
      catchError(err => {
        console.error('Error cargando productos mayor movimiento', err);
        return of([]);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.productosMayorMovimiento = res || [];
    });
  }

  refrescarDatos(): void {
    this.isLoading = true;
    this.loadingError = null;
    this.cargarDatos();
  }

  // ===== MÉTODOS PARA CLIENTE/SOCIO =====

  cargarMiMembresia() {
    this.membresiaService.obtenerMiMembresia().pipe(
      catchError(err => {
        console.error('Error cargando mi membresía', err);
        return of(null);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.miMembresia = res || null;
    });
  }

  cargarMisClasesInscritas() {
    this.claseService.obtenerMisInscripciones().pipe(
      catchError(err => {
        console.error('Error cargando mis clases', err);
        return of([]);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.misClasesInscritas = res || [];
    });
  }

  cargarMisCompras() {
    // Cargar compras del usuario actual
    const usuarioId = this.authService.currentUserValue?.id;
    if (usuarioId) {
      this.ventaService.getVentasPorUsuario(usuarioId).pipe(
        catchError(err => {
          console.error('Error cargando mis compras', err);
          return of([]);
        }),
        takeUntil(this.destroy$)
      ).subscribe(res => {
        this.misCompras = res || [];
      });
    }
  }

  cargarClasesDisponibles() {
    this.claseService.obtenerClasesDisponibles().pipe(
      catchError(err => {
        console.error('Error cargando clases disponibles', err);
        return of([]);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.clasesDisponibles = res || [];
    });
  }

  calcularDiasRestantes(fecha: any): number {
    if (!fecha) return 0;
    const hoy = new Date();
    const vencimiento = new Date(fecha);
    const diferencia = vencimiento.getTime() - hoy.getTime();
    return Math.ceil(diferencia / (1000 * 60 * 60 * 24));
  }

  // ===== MÉTODOS PARA ENTRENADOR =====

  cargarMisClases() {
    this.entrenadorService.misClases().pipe(
      catchError(err => {
        console.error('Error cargando mis clases', err);
        this.loadingError = 'Error al cargar mis clases';
        return of([]);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.misClases = res || [];
    });
  }

  cargarResumenEntrenador() {
    this.entrenadorService.obtenerResumenDashboard().pipe(
      catchError(err => {
        console.error('Error cargando resumen del entrenador', err);
        return of(null);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.resumenEntrenador = res || null;
    });
  }

  cargarClasesEntrenadorHoy() {
    this.entrenadorService.obtenerClasesHoy().pipe(
      catchError(err => {
        console.error('Error cargando clases de hoy', err);
        return of([]);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.clasesEntrenadorHoy = res || [];
    });
  }

  // Inscribirse a una clase (para cliente/socio)
  inscribirse(claseId: number, nombreClase: string) {
    this.claseService.inscribirse(claseId).pipe(
      catchError(err => {
        console.error('Error inscribiendo', err);
        this.loadingError = `Error al inscribirse a ${nombreClase}`;
        return of(null);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      if (res) {
        console.log('✅ Inscrito a:', nombreClase);
        // Recargar clases disponibles
        this.cargarClasesDisponibles();
        this.cargarMisClasesInscritas();
      }
    });
  }

  // Abrir formulario para crear clase
  abrirFormularioClase() {
    this.mostrarFormularioClase = true;
    this.formClase = {
      nombre: '',
      descripcion: '',
      horario: '',
      capacidad: 10
    };
  }

  // Cerrar formulario
  cerrarFormularioClase() {
    this.mostrarFormularioClase = false;
  }

  // Crear nueva clase (entrenador)
  crearClase() {
    if (!this.formClase.nombre || !this.formClase.horario) {
      this.loadingError = 'Por favor completa nombre y horario';
      return;
    }

    // Obtener el ID del entrenador
    this.entrenadorService.obtenerMiEntrenadorId().pipe(
      switchMap(response => {
        const claseData = {
          nombre: this.formClase.nombre,
          descripcion: this.formClase.descripcion,
          horario: this.formClase.horario,
          capacidad: parseInt(this.formClase.capacidad),
          entrenador_id: response.entrenador_id
        };
        return this.claseService.createClase(claseData);
      }),
      catchError(err => {
        console.error('Error creando clase', err);
        this.loadingError = 'Error al crear la clase';
        return of(null);
      }),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      if (res) {
        console.log('✅ Clase creada:', this.formClase.nombre);
        this.cerrarFormularioClase();
        this.cargarMisClases();
        this.cargarResumenEntrenador();
      }
    });
  }
}


