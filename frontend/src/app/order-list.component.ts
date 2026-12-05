import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, errMsg } from './api.service';
import { SalesOrder } from './models';
import { ConfirmDialogComponent, StatusBadgeComponent } from './shared';

@Component({
  selector: 'app-order-list',
  imports: [RouterLink, DatePipe, CurrencyPipe, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3>Orders</h3><a class="btn btn-primary" routerLink="/orders/new">New order</a>
    </div>
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
    <input class="form-control mb-3" placeholder="Search by order number, customer or status"
           (input)="q.set($any($event.target).value)">
    <div class="table-responsive">
      <table class="table table-hover align-middle">
        <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th class="text-end">Grand total</th><th></th></tr></thead>
        <tbody>
          @for (o of filtered(); track o.orderId) {
            <tr>
              <td><a [routerLink]="['/orders', o.orderId]">{{ o.orderNumber }}</a></td>
              <td>{{ o.customer.fullName }}</td>
              <td>{{ o.orderDate | date: 'medium' }}</td>
              <td><app-status [status]="o.orderStatus" /></td>
              <td class="text-end">{{ o.grandTotal | currency: 'INR' }}</td>
              <td class="text-end text-nowrap">
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/orders', o.orderId]">Open</a>
                <button class="btn btn-sm btn-outline-danger" (click)="toDelete.set(o)">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="6" class="text-center text-muted">No orders yet</td></tr> }
        </tbody>
      </table>
    </div>
    @if (toDelete()) {
      <app-confirm message="Delete this order? Only PENDING or CANCELLED orders can be deleted."
                   (yes)="doDelete()" (no)="toDelete.set(null)" />
    }`,
})
export class OrderListComponent {
  private api = inject(ApiService);
  rows = signal<SalesOrder[]>([]);
  q = signal('');
  error = signal('');
  toDelete = signal<SalesOrder | null>(null);
  filtered = computed(() => {
    const s = this.q().toLowerCase();
    return this.rows().filter(o => `${o.orderNumber} ${o.customer.fullName} ${o.orderStatus}`.toLowerCase().includes(s));
  });

  constructor() { this.load(); }

  load() { this.api.list<SalesOrder>('orders').subscribe({ next: r => this.rows.set(r), error: e => this.error.set(errMsg(e)) }); }

  doDelete() {
    const o = this.toDelete();
    if (!o) return;
    this.toDelete.set(null);
    this.api.remove('orders', o.orderId).subscribe({
      next: () => { this.error.set(''); this.load(); },
      error: e => this.error.set(errMsg(e)),
    });
  }
}
