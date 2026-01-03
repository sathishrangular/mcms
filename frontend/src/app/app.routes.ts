import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shared/components/layout/main-layout/main-layout.component').then(
        m => m.MainLayoutComponent
      ),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(
            m => m.DashboardComponent
          ),
        title: 'Dashboard - MCMS'
      },
      {
        path: 'organizations',
        loadComponent: () =>
          import('./features/organizations/organizations.component').then(
            m => m.OrganizationsComponent
          ),
        title: 'Organizations - MCMS'
      },
      {
        path: 'branches',
        loadComponent: () =>
          import('./features/branches/branches.component').then(
            m => m.BranchesComponent
          ),
        title: 'Branches - MCMS'
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/users/users.component').then(m => m.UsersComponent),
        title: 'Users - MCMS'
      },
      {
        path: 'customers',
        loadComponent: () =>
          import('./features/customers/customers.component').then(
            m => m.CustomersComponent
          ),
        title: 'Customers - MCMS'
      },
      {
        path: 'loans',
        loadComponent: () =>
          import('./features/loans/loans.component').then(m => m.LoansComponent),
        title: 'Loans - MCMS'
      },
      {
        path: 'collections',
        loadComponent: () =>
          import('./features/collections/collections.component').then(
            m => m.CollectionsComponent
          ),
        title: 'Collections - MCMS'
      },
      {
        path: 'agents',
        loadComponent: () =>
          import('./features/agents/agents.component').then(m => m.AgentsComponent),
        title: 'Agents - MCMS'
      },
      {
        path: 'tasks',
        loadComponent: () =>
          import('./features/tasks/tasks.component').then(m => m.TasksComponent),
        title: 'Tasks - MCMS'
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/reports/reports.component').then(m => m.ReportsComponent),
        title: 'Reports - MCMS'
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then(
            m => m.SettingsComponent
          ),
        title: 'Settings - MCMS'
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile.component').then(
            m => m.ProfileComponent
          ),
        title: 'My Profile - MCMS'
      },
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
