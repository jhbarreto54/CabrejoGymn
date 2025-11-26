import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth/auth.service';
import { SidebarService } from '../../../services/core/sidebar.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  isAdmin = false;
  isEntrenador = false;
  isSocio = false;
  isCollapsed = false;

  constructor(
    private authService: AuthService,
    private sidebarService: SidebarService
  ) {
    this.isAdmin = this.authService.isAdmin();
    this.isEntrenador = this.authService.isEntrenador();
    this.isSocio = this.authService.isSocio();
    this.isCollapsed = this.sidebarService.getSidebarState();
  }

  toggleSidebar(): void {
    this.sidebarService.toggleSidebar();
    this.isCollapsed = !this.isCollapsed;
  }

  logout(): void {
    this.authService.logout();
  }
}
