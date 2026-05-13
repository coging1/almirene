import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/theme/theme.service';
import { BackToTopComponent } from './shared/components/back-to-top/back-to-top.component';

@Component({
  selector: 'alm-root',
  standalone: true,
  imports: [RouterOutlet, BackToTopComponent],
  template: `
    <div class="app-shell" [attr.data-app-theme]="themeService.theme()">
      <router-outlet />
      <alm-back-to-top />
    </div>
  `,
  styles: [`
    :host,
    .app-shell {
      display: block;
      min-height: 100vh;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly themeService = inject(ThemeService);
}
