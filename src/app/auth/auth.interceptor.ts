import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { API_BASE_URL } from '../config/api-base-url';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const apiBaseUrl = inject(API_BASE_URL).replace(/\/$/, '');
  const token = auth.token;

  const isApiRequest = req.url.startsWith(`${apiBaseUrl}/`);
  const authed = token && isApiRequest ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authed).pipe(
    catchError((err) => {
      if (err instanceof HttpErrorResponse && err.status === 401 && isApiRequest) {
        auth.logout(true);
      }
      return throwError(() => err);
    })
  );
};
