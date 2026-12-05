import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, errMsg } from './api.service';
import { OrderItem, Product, SalesOrder } from './models';
import { ConfirmDialogComponent, StatusBadgeComponent } from './shared';

const FLOW: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['SHIPPED', 'CANCELLED'], SHIPPED: ['DELIVERED'], DELIVERED: [], CANCELLED: [],
};

@Component({
  selector: 'app-order-detail',
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    @if (order(); as o) {
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>{{ o.orderNumber }} <app-status [status]="o.orderStatus" /></h3>
        <a class="btn btn-outline-secondary" routerLink="/orders">Back</a>
      </div>
      @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
      <div class="row g-3 mb-4">
        <div class="col-md-6"><div class="card card-body h-100">
          <h6>Customer</h6>
          {{ o.customer.fullName }} ({{ o.customer.customerCode }})<br>
          {{ o.customer.email }} &middot; {{ o.customer.phone }}<br>
          <small class="text-muted">Ship to: {{ o.customer.shippingAddress }}</small>
        </div></div>
        <div class="col-md-6"><div class="card card-body h-100">
          <h6>Totals (calculated by backend)</h6>
          <div class="d-flex justify-content-between"><span>Subtotal</span><span>{{ o.subtotal | currency: 'INR' }}</span></div>
          <div class="d-flex justify-content-between"><span>Tax</span><span>{{ o.taxAmount | currency: 'INR' }}</span></div>
          <div class="d-flex justify-content-between fw-bold"><span>Grand total</span><span>{{ o.grandTotal | currency: 'INR' }}</span></div>
        </div></div>
      </div>

      <h5>Items</h5>
      <div class="table-responsive">
        <table class="table align-middle">
          <thead><tr><th>SKU</th><th>Product</th><th class="text-end">Unit price</th><th style="width:120px">Qty</th><th class="text-end">Line total</th><th></th></tr></thead>
          <tbody>
            @for (i of o.items; track i.orderItemId) {
              <tr>
                <td>{{ i.product.sku }}</td><td>{{ i.product.productName }}</td>
                <td class="text-end">{{ i.unitPrice | currency: 'INR' }}</td>
                <td>
                  @if (o.orderStatus === 'PENDING') {
                    <input type="number" min="1" class="form-control form-control-sm" [value]="i.quantity"
                           (change)="updateQty(i, $any($event.target).value)">
                  } @else { {{ i.quantity }} }
                </td>
                <td class="text-end">{{ i.lineTotal | currency: 'INR' }}</td>
                <td class="text-end">
                  @if (o.orderStatus === 'PENDING') { <button class="btn btn-sm btn-outline-danger" (click)="toRemove.set(i)">Remove</button> }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (o.orderStatus === 'PENDING') {
        <div class="row g-2 mb-4">
          <div class="col-md-6">
            <select class="form-select" [(ngModel)]="newLine.productId">
              <option [ngValue]="null">-- add a product --</option>
              @for (p of products(); track p.productId) { <option [ngValue]="p.productId">{{ p.productName }} (stock {{ p.stockQuantity }})</option> }
            </select>
          </div>
          <div class="col-6 col-md-3"><input type="number" min="1" class="form-control" [(ngModel)]="newLine.quantity"></div>
          <div class="col-6 col-md-3"><button class="btn btn-outline-primary w-100" (click)="addItem()">Add item</button></div>
        </div>
      }

      <h5>Update status</h5>
      <div class="mb-4">
        @for (s of next(o.orderStatus); track s) {
          <button class="btn me-2" [class]="s === 'CANCELLED' ? 'btn btn-outline-danger me-2' : 'btn btn-outline-success me-2'" (click)="setStatus(s)">Mark {{ s }}</button>
        } @empty { <span class="text-muted">No further status changes possible.</span> }
      </div>

      <h5>Status history</h5>
      <ul class="list-group mb-4">
        @for (h of history(); track $index) {
          <li class="list-group-item d-flex justify-content-between"><app-status [status]="h.status" /><span>{{ h.time | date: 'medium' }}</span></li>
        }
      </ul>
    }
    @if (toRemove()) { <app-confirm message="Remove this item from the order?" (yes)="removeItem()" (no)="toRemove.set(null)" /> }`,
})
export class OrderDetailComponent {
  private api = inject(ApiService);
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  order = signal<SalesOrder | null>(null);
  products = signal<Product[]>([]);
  error = signal('');
  toRemove = signal<OrderItem | null>(null);
  newLine: { productId: number | null; quantity: number } = { productId: null, quantity: 1 };

  history = computed(() =>
    (this.order()?.statusHistory ?? '').split(';').filter(Boolean).map((x: string) => {
      const [status, time] = x.split('|');
      return { status, time };
    }));

  constructor() {
    this.load();
    this.api.list<Product>('products').subscribe(p => this.products.set(p.filter(x => x.active)));
  }

  next(status: string) { return FLOW[status] ?? []; }

  load() { this.api.get<SalesOrder>('orders', this.id).subscribe({ next: o => this.order.set(o), error: e => this.error.set(errMsg(e)) }); }

  private run(req: any) {
    req.subscribe({ next: () => { this.error.set(''); this.load(); }, error: (e: any) => { this.error.set(errMsg(e)); this.load(); } });
  }

  updateQty(i: OrderItem, qty: string) {
    this.run(this.api.update('order-items', i.orderItemId, { orderId: this.id, productId: i.product.productId, quantity: Number(qty) }));
  }

  addItem() {
    if (!this.newLine.productId || this.newLine.quantity < 1) { this.error.set('Pick a product and a quantity of at least 1'); return; }
    this.run(this.api.create('order-items', { orderId: this.id, productId: this.newLine.productId, quantity: this.newLine.quantity }));
    this.newLine = { productId: null, quantity: 1 };
  }

  removeItem() { const i = this.toRemove(); if (!i) return; this.toRemove.set(null); this.run(this.api.remove('order-items', i.orderItemId)); }

  setStatus(s: string) { this.run(this.api.setStatus(this.id, s)); }
}
