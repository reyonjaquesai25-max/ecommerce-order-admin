import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService, errMsg } from './api.service';
import { Customer, Product, SalesOrder } from './models';

@Component({
  selector: 'app-order-create',
  imports: [FormsModule, CurrencyPipe, RouterLink],
  template: `
    <h3 class="mb-3">Create order</h3>
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
    <div class="card card-body mb-3">
      <label class="form-label">Customer</label>
      <select class="form-select" [class.is-invalid]="submitted && !customerId" [(ngModel)]="customerId">
        <option [ngValue]="null">-- select customer --</option>
        @for (c of customers(); track c.customerId) { <option [ngValue]="c.customerId">{{ c.fullName }} ({{ c.customerCode }})</option> }
      </select>
      @if (submitted && !customerId) { <div class="text-danger small">Customer is required</div> }
      <label class="form-label mt-3">Order date</label>
      <input type="date" class="form-control" [max]="today" [class.is-invalid]="submitted && dateError()" [(ngModel)]="orderDate">
      @if (submitted && dateError()) { <div class="text-danger small">{{ dateError() }}</div> }
    </div>
    <div class="card card-body mb-3">
      <h5>Items</h5>
      @for (l of lines; track $index) {
        <div class="row g-2 mb-2 align-items-center">
          <div class="col-md-7">
            <select class="form-select" [(ngModel)]="l.productId">
              <option [ngValue]="null">-- select product --</option>
              @for (p of products(); track p.productId) {
                <option [ngValue]="p.productId">{{ p.productName }} - {{ p.unitPrice | currency: 'INR' }} (stock {{ p.stockQuantity }})</option>
              }
            </select>
          </div>
          <div class="col-6 col-md-3"><input type="number" min="1" class="form-control" [(ngModel)]="l.quantity"></div>
          <div class="col-6 col-md-2"><button class="btn btn-outline-danger w-100" (click)="lines.splice($index, 1)">Remove</button></div>
        </div>
      }
      <div><button class="btn btn-outline-primary btn-sm" (click)="lines.push({ productId: null, quantity: 1 })">+ Add row</button></div>
      <div class="mt-3 text-end">Estimated subtotal: <strong>{{ estimate() | currency: 'INR' }}</strong>
        <div class="text-muted small">Final subtotal, tax and grand total are calculated by the backend.</div></div>
    </div>
    <button class="btn btn-success me-2" (click)="submit()">Place order</button>
    <a class="btn btn-outline-secondary" routerLink="/orders">Cancel</a>`,
})
export class OrderCreateComponent {
  private api = inject(ApiService);
  private router = inject(Router);
  customers = signal<Customer[]>([]);
  products = signal<Product[]>([]);
  error = signal('');
  customerId: number | null = null;
  today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  orderDate = this.today;
  submitted = false;
  lines: { productId: number | null; quantity: number }[] = [{ productId: null, quantity: 1 }];

  constructor() {
    this.api.list<Customer>('customers').subscribe(c => this.customers.set(c));
    this.api.list<Product>('products').subscribe(p => this.products.set(p.filter(x => x.active)));
  }

  estimate() {
    return this.lines.reduce((sum, l) => {
      const p = this.products().find(x => x.productId === l.productId);
      return sum + (p ? p.unitPrice * (l.quantity || 0) : 0);
    }, 0);
  }

  dateError(): string {
    if (!this.orderDate) return 'Order date is required';
    if (this.orderDate > this.today) return 'Order date cannot be in the future';
    return '';
  }

  submit() {
    this.error.set('');
    this.submitted = true;
    if (!this.customerId || this.dateError()) return;
    if (!this.lines.length || this.lines.some(l => !l.productId || !l.quantity || l.quantity < 1)) {
      this.error.set('Every row needs a product and a quantity of at least 1'); return;
    }
    this.api.create<SalesOrder>('orders', { customerId: this.customerId, orderDate: this.orderDate, items: this.lines }).subscribe({
      next: o => this.router.navigate(['/orders', o.orderId]),
      error: e => this.error.set(errMsg(e)),
    });
  }
}
