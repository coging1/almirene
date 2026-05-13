import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { SiteContentStore } from '../../../core/stores/site-content.store';
import { ThemeService } from '../../../core/theme/theme.service';

@Component({
  selector: 'alm-public-footer',
  standalone: true,
  templateUrl: './public-footer.component.html',
  styleUrl: './public-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicFooterComponent {
  readonly compact = input(false);

  private readonly siteContentStore = inject(SiteContentStore);
  private readonly themeService = inject(ThemeService);

  readonly settings = computed(() => this.siteContentStore.settings());
  readonly isDark = this.themeService.isDark;
  readonly currentYear = new Date().getFullYear();

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
