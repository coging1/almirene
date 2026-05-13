import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environment/environment';
import { PublicFooterComponent } from '../../../shared/components/public-footer/public-footer.component';

interface InternalNavItem {
  label: string;
  route: string;
  caption: string;
}

@Component({
  selector: 'alm-internal-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, PublicFooterComponent],
  templateUrl: './internal-shell.component.html',
  styleUrl: './internal-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InternalShellComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly menuOpen = signal(false);
  readonly environmentName = environment.name.toUpperCase();
  readonly currentUser = computed(() => this.authService.currentUser());
  readonly navItems: readonly InternalNavItem[] = [
    {
      label: 'Dashboard',
      route: '/app/dashboard',
      caption: 'Income, expenses, tickets, and inquiry overview',
    },
    {
      label: 'Clients',
      route: '/app/clients',
      caption: 'Subscriptions, billing lines, and system links',
    },
    {
      label: 'Finance',
      route: '/app/finance',
      caption: 'Income and expense tracking',
    },
    {
      label: 'Tickets',
      route: '/app/tickets',
      caption: 'Support tickets from clients',
    },
    {
      label: 'Inquiries',
      route: '/app/inquiries',
      caption: 'Messages captured from public pages',
    },
    {
      label: 'Our SaaS',
      route: '/app/our-saas',
      caption: 'Catalog of SaaS products and landing cards',
    },
    {
      label: 'Settings',
      route: '/app/settings',
      caption: 'Brand, landing copy, and showcase customization',
    },
  ];

  toggleMenu(): void {
    this.menuOpen.update((value) => !value);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.authService.logout();
    this.closeMenu();
    void this.router.navigate(['/login']);
  }
}
