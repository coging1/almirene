import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.isSessionValid()
    ? true
    : router.createUrlTree(['/login'], {
        queryParams: { redirectUrl: state.url },
      });
};

export const loginRedirectGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.isSessionValid()
    ? router.createUrlTree(['/app/dashboard'])
    : true;
};
