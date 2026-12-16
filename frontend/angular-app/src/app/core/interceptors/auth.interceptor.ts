
import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
} from '@angular/common/http';

import { API_CONFIG } from '../config/api.config';
import { AuthTokenService } from '../auth/auth-token.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authTokenService = inject(AuthTokenService);
  const apiConfig = inject(API_CONFIG);

  const token = authTokenService.getToken();

  // Only attach the token to requests targeting our backend API.
  if (!token || !req.url.startsWith(apiConfig.baseUrl)) {
    return next(req);
  }

  const authenticatedRequest = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });

  return next(authenticatedRequest);
};
