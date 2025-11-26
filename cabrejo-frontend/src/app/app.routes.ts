import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'perfil',
    loadComponent: () => import('./components/perfil/perfil.component').then(m => m.PerfilComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'membresias',
    loadComponent: () => import('./components/membresias/membresias.component').then(m => m.MembresiasComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'clases',
    loadComponent: () => import('./components/clases/clases.component').then(m => m.ClasesComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'asistencia',
    loadComponent: () => import('./components/asistencia/asistencia.component').then(m => m.AsistenciaComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/usuarios',
    loadComponent: () => import('./components/admin/admin-usuarios.component').then(m => m.AdminUsuariosComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/codigos',
    loadComponent: () => import('./components/admin/admin-codes.component').then(m => m.AdminCodesComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/planes',
    loadComponent: () => import('./components/admin/admin-planes.component').then(m => m.AdminPlanesComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'reportes',
    loadComponent: () => import('./components/reportes/reportes.component').then(m => m.ReportesComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'tienda',
    loadComponent: () => import('./components/tienda/tienda.component').then(m => m.TiendaComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/ventas',
    loadComponent: () => import('./components/admin/admin-ventas.component').then(m => m.AdminVentasComponent),
    canActivate: [AuthGuard]
  }
];
