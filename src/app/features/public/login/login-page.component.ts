import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { FadeInOnScrollDirective } from '../../../shared/directives/fade-in-on-scroll.directive';

@Component({
  selector: 'alm-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FadeInOnScrollDirective],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPageComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly errorMessage = signal('');
  readonly loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  async submit(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.getRawValue();
    const isAuthenticated = this.authService.login(email, password);

    if (!isAuthenticated) {
      this.errorMessage.set('Invalid credentials. This development build uses mock authentication only.');
      return;
    }

    const redirectUrl = this.route.snapshot.queryParamMap.get('redirectUrl') ?? '/app/dashboard';
    await this.router.navigateByUrl(redirectUrl);
  }
}
