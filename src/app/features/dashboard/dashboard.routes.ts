import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard.component';

export const dashboardRoutes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    children: [
      {
        path: 'tasks',
        loadComponent: () => import('../tasks/tasks.component').then((m) => m.TasksComponent),
      },
      {
        path: 'pokemon',
        loadComponent: () => import('../pokemon/pokemon.component').then((m) => m.PokemonComponent),
      },
      {
        path: 'settings',
        loadComponent: () => import('../settings/settings.component').then((m) => m.SettingsComponent),
      },
      {
        path: 'admin',
        loadComponent: () => import('../admin/admin.component').then((m) => m.AdminComponent),
      },
      {
        path: 'reports',
        loadComponent: () => import('../reports/reports.component').then((m) => m.ReportsComponent),
      },
      {
        path: 'users',
        loadComponent: () => import('../users/users.component').then((m) => m.UsersComponent),
      },
      {
        path: '',
        redirectTo: 'tasks',
        pathMatch: 'full',
      },
    ],
  },
];
