import { Routes } from '@angular/router';
import { authGuard, loginRedirectGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'ALMIRENE DX',
    loadComponent: () =>
      import('./features/public/landing/landing-page.component').then(
        (module) => module.LandingPageComponent,
      ),
  },
  {
    path: 'school-management-system',
    title: 'Dynamic School Management System | ALMIRENE DX',
    loadComponent: () =>
      import('./features/public/school-showcase/school-showcase-page.component').then(
        (module) => module.SchoolShowcasePageComponent,
      ),
  },
  {
    path: 'login',
    title: 'Internal Login | ALMIRENE DX',
    canActivate: [loginRedirectGuard],
    loadComponent: () =>
      import('./features/public/login/login-page.component').then(
        (module) => module.LoginPageComponent,
      ),
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/internal/layout/internal-shell.component').then(
        (module) => module.InternalShellComponent,
      ),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        title: 'Dashboard | ALMIRENE DX',
        loadComponent: () =>
          import('./features/internal/dashboard/dashboard-page.component').then(
            (module) => module.DashboardPageComponent,
          ),
      },
      {
        path: 'finance',
        title: 'Finance | ALMIRENE DX',
        loadComponent: () =>
          import('./features/internal/finance/finance-page.component').then(
            (module) => module.FinancePageComponent,
          ),
      },
      {
        path: 'clients',
        title: 'Clients | ALMIRENE DX',
        loadComponent: () =>
          import('./features/internal/clients/clients-page.component').then(
            (module) => module.ClientsPageComponent,
          ),
      },
      {
        path: 'tickets',
        title: 'Tickets | ALMIRENE DX',
        loadComponent: () =>
          import('./features/internal/tickets/tickets-page.component').then(
            (module) => module.TicketsPageComponent,
          ),
      },
      {
        path: 'inquiries',
        title: 'Inquiries | ALMIRENE DX',
        loadComponent: () =>
          import('./features/internal/inquiries/inquiries-page.component').then(
            (module) => module.InquiriesPageComponent,
          ),
      },
      {
        path: 'our-saas',
        title: 'Our SaaS | ALMIRENE DX',
        loadComponent: () =>
          import('./features/internal/our-saas/our-saas-page.component').then(
            (module) => module.OurSaasPageComponent,
          ),
      },
      {
        path: 'settings',
        title: 'Settings | ALMIRENE DX',
        loadComponent: () =>
          import('./features/internal/settings/settings-page.component').then(
            (module) => module.SettingsPageComponent,
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
