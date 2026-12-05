import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LoadingService } from './loading';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand navbar-dark bg-dark px-3 flex-wrap">
      <span class="navbar-brand">Order Admin</span>
      <div class="navbar-nav flex-wrap">
        @for (l of links; track l.path) {
          <a class="nav-link" [routerLink]="l.path" routerLinkActive="active"
             [routerLinkActiveOptions]="{ exact: l.path === '/' }">{{ l.label }}</a>
        }
      </div>
    </nav>
    @if (loading.busy()) {
      <div class="progress rounded-0" style="height: 3px"><div class="progress-bar progress-bar-striped progress-bar-animated w-100"></div></div>
    }
    <div class="container py-4"><router-outlet /></div>`,
})
export class AppComponent {
  loading = inject(LoadingService);
  links = [
    { path: '/', label: 'Dashboard' }, { path: '/categories', label: 'Categories' },
    { path: '/products', label: 'Products' }, { path: '/customers', label: 'Customers' },
    { path: '/orders', label: 'Orders' },
  ];
}
