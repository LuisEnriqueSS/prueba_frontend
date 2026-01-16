import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService, UserRole } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

interface MenuItem {
  label: string;
  path: string;
  roles: UserRole[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <aside class="sidebar" [class.open]="sidebarOpen">
        <div class="sidebar-header">
          <h2>Menú</h2>
          <button class="sidebar-toggle" (click)="toggleSidebar()" *ngIf="isMobile">
            ✕
          </button>
        </div>
        <nav class="sidebar-nav">
          <a
            *ngFor="let item of visibleMenuItems"
            [routerLink]="item.path"
            routerLinkActive="active"
            (click)="closeSidebarOnMobile()"
          >
            {{ item.label }}
          </a>
        </nav>
        <div class="sidebar-footer">
          <button 
            class="theme-toggle" 
            (click)="toggleTheme()" 
            [title]="themeService.isDarkMode() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'"
            [class.dark]="themeService.isDarkMode()"
          >
            <span class="theme-icon">{{ themeService.isDarkMode() ? '☀️' : '🌙' }}</span>
            <span class="theme-label">{{ themeService.isDarkMode() ? 'Claro' : 'Oscuro' }}</span>
          </button>
        </div>
      </aside>

      <main class="main-content">
        <header class="top-header" *ngIf="currentRouteTitle !== 'Tareas'">
          <button class="menu-toggle" (click)="toggleSidebar()" *ngIf="isMobile">
            ☰
          </button>
          <h1>{{ currentRouteTitle }}</h1>
        </header>
        <div class="content" [class.full-height]="currentRouteTitle === 'Tareas'">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  sidebarOpen = false;
  isMobile = false;
  currentUserRole: UserRole | null = null;
  private resizeListener?: () => void;

  menuItems: MenuItem[] = [
    { label: 'Tareas', path: '/dashboard/tasks', roles: ['admin', 'user'] },
    { label: 'Pokémon', path: '/dashboard/pokemon', roles: ['admin', 'user'] },
    { label: 'Configuración', path: '/dashboard/settings', roles: ['admin', 'user'] },
    { label: 'Administración', path: '/dashboard/admin', roles: ['admin'] },
    { label: 'Reportes', path: '/dashboard/reports', roles: ['admin'] },
    { label: 'Usuarios', path: '/dashboard/users', roles: ['admin'] },
  ];

  constructor(
    private authService: AuthService,
    public themeService: ThemeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkMobile();
    this.resizeListener = () => this.checkMobile();
    window.addEventListener('resize', this.resizeListener);
    this.currentUserRole = this.authService.getCurrentUser()?.role || null;
  }

  ngOnDestroy(): void {
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
    }
  }

  get visibleMenuItems(): MenuItem[] {
    return this.menuItems.filter((item) =>
      item.roles.includes(this.currentUserRole as UserRole)
    );
  }

  get currentRouteTitle(): string {
    const path = this.router.url;
    const item = this.menuItems.find((m) => path.includes(m.path));
    return item ? item.label : 'Dashboard';
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebarOnMobile(): void {
    if (this.isMobile) {
      this.sidebarOpen = false;
    }
  }

  checkMobile(): void {
    this.isMobile = window.innerWidth < 768;
    if (!this.isMobile) {
      this.sidebarOpen = false;
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
