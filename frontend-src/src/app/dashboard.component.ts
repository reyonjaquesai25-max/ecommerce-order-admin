import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, KeyValuePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, errMsg } from './api.service';
import { DashboardSummary } from './models';
import { StatusBadgeComponent } from './shared';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, KeyValuePipe, RouterLink, StatusBadgeComponent],
  template: `
    <h3 class="mb-3">Operations dashboard</h3>
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
    @if (d(); as data) {
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3"><div class="card text-center"><div class="card-body"><div class="fs-3">{{ data.totalOrders }}</div><div class="text-muted">Orders</div></div></div></div>
        <div class="col-6 col-md-3"><div class="card text-center"><div class="card-body"><div class="fs-3">{{ data.salesTotal | currency: 'INR' }}</div><div class="text-muted">Sales total</div></div></div></div>
        <div class="col-6 col-md-2"><div class="card text-center"><div class="card-body"><div class="fs-3">{{ data.productCount }}</div><div class="text-muted">Products</div></div></div></div>
        <div class="col-6 col-md-2"><div class="card text-center"><div class="card-body"><div class="fs-3">{{ data.customerCount }}</div><div class="text-muted">Customers</div></div></div></div>
        <div class="col-12 col-md-2"><div class="card text-center"><div class="card-body"><div class="fs-3">{{ data.lowStockProducts }}</div><div class="text-muted">Low stock</div></div></div></div>
      </div>
      <h5>Orders by status</h5>
      <div class="d-flex gap-3 mb-4 flex-wrap">
        @for (kv of data.ordersByStatus | keyvalue; track kv.key) {
          <div><app-status [status]="kv.key" /> <strong>{{ kv.value }}</strong></div>
        }
      </div>
      <h5>Recent orders</h5>
      <table class="table table-sm">
        <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th class="text-end">Total</th></tr></thead>
        <tbody>
          @for (o of data.recentOrders; track o.orderId) {
            <tr>
              <td><a [routerLink]="['/orders', o.orderId]">{{ o.orderNumber }}</a></td>
              <td>{{ o.customer.fullName }}</td><td>{{ o.orderDate | date: 'medium' }}</td>
              <td><app-status [status]="o.orderStatus" /></td>
              <td class="text-end">{{ o.grandTotal | currency: 'INR' }}</td>
            </tr>
          }
        </tbody>
      </table>
    }`,
})
export class DashboardComponent {
  d = signal<DashboardSummary | null>(null);
  error = signal('');
  constructor() {
    inject(ApiService).dashboard().subscribe({ next: x => this.d.set(x), error: e => this.error.set(errMsg(e)) });
  }
}
