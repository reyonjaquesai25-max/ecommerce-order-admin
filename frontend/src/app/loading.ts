import { Injectable, signal } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';

/** Tracks in-flight HTTP requests so the UI can show a loading bar. */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  private pending = 0;
  busy = signal(false);
  start() { this.pending++; this.busy.set(true); }
  stop() { this.pending = Math.max(0, this.pending - 1); this.busy.set(this.pending > 0); }
}

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loading = inject(LoadingService);
  loading.start();
  return next(req).pipe(finalize(() => loading.stop()));
};
