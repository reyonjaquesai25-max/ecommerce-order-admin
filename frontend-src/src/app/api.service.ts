import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DashboardSummary, SalesOrder } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8080/api';

  list<T = any>(resource: string) { return this.http.get<T[]>(`${this.base}/${resource}`); }
  get<T = any>(resource: string, id: number) { return this.http.get<T>(`${this.base}/${resource}/${id}`); }
  create<T = any>(resource: string, body: unknown) { return this.http.post<T>(`${this.base}/${resource}`, body); }
  update<T = any>(resource: string, id: number, body: unknown) { return this.http.put<T>(`${this.base}/${resource}/${id}`, body); }
  remove(resource: string, id: number) { return this.http.delete<void>(`${this.base}/${resource}/${id}`); }
  dashboard() { return this.http.get<DashboardSummary>(`${this.base}/dashboard`); }
  setStatus(id: number, status: string) {
    return this.http.put<SalesOrder>(`${this.base}/orders/${id}/status`, null, { params: { status } });
  }
}

/** Turns a backend/HTTP error into a readable message. */
export function errMsg(e: any): string {
  const fe = e?.error?.fieldErrors;
  if (fe) return Object.entries(fe).map(([k, v]) => `${k}: ${v}`).join('; ');
  return e?.error?.message ?? 'Cannot reach the server (is the Spring Boot backend running on :8080?)';
}
