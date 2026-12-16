import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthTokenService } from '../auth/auth-token.service';

export const guestGuard: CanActivateFn = () => {
  const authTokenService = inject(AuthTokenService);
  const router = inject(Router);

  if (!authTokenService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/movies']);
};