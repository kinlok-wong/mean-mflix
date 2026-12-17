import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

import { API_CONFIG } from '../config/api.config';
import { AuthTokenService } from '../auth/auth-token.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authTokenService = inject(AuthTokenService);
  const apiConfig = inject(API_CONFIG);

  const token = authTokenService.getToken();
  const apiBaseUrl = apiConfig.baseUrl.replace(/\/+$/, '');

  const isApiRequest =
    !!apiBaseUrl &&
    (
      req.url === apiBaseUrl ||
      req.url.startsWith(`${apiBaseUrl}/`) ||
      req.url.startsWith(`${apiBaseUrl}?`)
    );

  if (
    !token ||
    !isApiRequest ||
    req.headers.has('Authorization')
  ) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    })
  );
};