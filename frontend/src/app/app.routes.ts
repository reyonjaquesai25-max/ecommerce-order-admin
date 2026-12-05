import { Routes } from '@angular/router';
import { CrudConfig, CrudPageComponent } from './crud-page.component';
import { DashboardComponent } from './dashboard.component';
import { OrderListComponent } from './order-list.component';
import { OrderCreateComponent } from './order-create.component';
import { OrderDetailComponent } from './order-detail.component';

const CATEGORY: CrudConfig = {
  title: 'Categories', resource: 'categories', idKey: 'categoryId',
  fields: [
    { key: 'categoryName', label: 'Category name', type: 'text', required: true, max: 100 },
    { key: 'description', label: 'Description', type: 'text', max: 255 },
    { key: 'active', label: 'Active', type: 'checkbox' },
  ],
  columns: [{ key: 'categoryId', label: 'ID' }, { key: 'categoryName', label: 'Name' }, { key: 'description', label: 'Description' }, { key: 'active', label: 'Active' }],
};

const PRODUCT: CrudConfig = {
  title: 'Products', resource: 'products', idKey: 'productId',
  fields: [
    { key: 'sku', label: 'SKU', type: 'text', required: true, max: 50 },
    { key: 'productName', label: 'Product name', type: 'text', required: true, max: 150 },
    { key: 'category', label: 'Category', type: 'select', required: true, optionsResource: 'categories', optionLabel: 'categoryName', optionId: 'categoryId' },
    { key: 'unitPrice', label: 'Unit price', type: 'number', required: true, min: 0.01 },
    { key: 'stockQuantity', label: 'Stock quantity', type: 'number', required: true, min: 0 },
    { key: 'description', label: 'Description', type: 'text', max: 500 },
    { key: 'active', label: 'Active', type: 'checkbox' },
  ],
  columns: [{ key: 'sku', label: 'SKU' }, { key: 'productName', label: 'Name' }, { key: 'category', label: 'Category', ref: 'categoryName' },
    { key: 'unitPrice', label: 'Price' }, { key: 'stockQuantity', label: 'Stock' }, { key: 'active', label: 'Active' }],
};

const CUSTOMER: CrudConfig = {
  title: 'Customers', resource: 'customers', idKey: 'customerId',
  fields: [
    { key: 'customerCode', label: 'Customer code', type: 'text', required: true, max: 30 },
    { key: 'fullName', label: 'Full name', type: 'text', required: true, max: 120 },
    { key: 'email', label: 'Email', type: 'email', required: true, max: 120 },
    { key: 'phone', label: 'Phone', type: 'text', required: true, pattern: '^[0-9+\\- ]{7,15}$' },
    { key: 'billingAddress', label: 'Billing address', type: 'text', max: 255 },
    { key: 'shippingAddress', label: 'Shipping address', type: 'text', max: 255 },
  ],
  columns: [{ key: 'customerCode', label: 'Code' }, { key: 'fullName', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' }],
};

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'categories', component: CrudPageComponent, data: { cfg: CATEGORY } },
  { path: 'products', component: CrudPageComponent, data: { cfg: PRODUCT } },
  { path: 'customers', component: CrudPageComponent, data: { cfg: CUSTOMER } },
  { path: 'orders', component: OrderListComponent },
  { path: 'orders/new', component: OrderCreateComponent },
  { path: 'orders/:id', component: OrderDetailComponent },
  { path: '**', redirectTo: '' },
];
