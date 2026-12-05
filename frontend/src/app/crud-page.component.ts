import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { ApiService, errMsg } from './api.service';
import { ConfirmDialogComponent } from './shared';

export interface Field {
  key: string; label: string; type: 'text' | 'number' | 'email' | 'checkbox' | 'select';
  required?: boolean; max?: number; min?: number; pattern?: string;
  optionsResource?: string; optionLabel?: string; optionId?: string;
}
export interface CrudConfig {
  title: string; resource: string; idKey: string; fields: Field[];
  columns: { key: string; label: string; ref?: string }[];
}

/** One reusable master-data page: list, search, details, add, edit, delete. Driven by route data. */
@Component({
  selector: 'app-crud-page',
  imports: [ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3>{{ cfg.title }}</h3>
      <button class="btn btn-primary" (click)="openForm()">Add new</button>
    </div>
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }

    @if (showForm()) {
      <form class="card card-body mb-4" [formGroup]="form" (ngSubmit)="save()">
        <h5>{{ editingId() ? 'Edit record' : 'Create record' }}</h5>
        <div class="row g-3">
          @for (f of cfg.fields; track f.key) {
            <div class="col-md-6">
              @if (f.type === 'checkbox') {
                <div class="form-check mt-4">
                  <input type="checkbox" class="form-check-input" [id]="f.key" [formControlName]="f.key">
                  <label class="form-check-label" [for]="f.key">{{ f.label }}</label>
                </div>
              } @else {
                <label class="form-label">{{ f.label }}</label>
                @if (f.type === 'select') {
                  <select class="form-select" [formControlName]="f.key" [class.is-invalid]="err(f)">
                    <option value="">-- select --</option>
                    @for (o of options()[f.key] ?? []; track $index) {
                      <option [value]="o[f.optionId!]">{{ o[f.optionLabel!] }}</option>
                    }
                  </select>
                } @else {
                  <input class="form-control" [type]="f.type" [formControlName]="f.key" [class.is-invalid]="err(f)">
                }
                <div class="invalid-feedback">{{ err(f) }}</div>
              }
            </div>
          }
        </div>
        <div class="mt-3">
          <button class="btn btn-success me-2" type="submit">Save</button>
          <button class="btn btn-outline-secondary" type="button" (click)="showForm.set(false)">Cancel</button>
        </div>
      </form>
    }

    <input class="form-control mb-3" placeholder="Search..." (input)="search.set($any($event.target).value)">
    <div class="table-responsive">
      <table class="table table-striped align-middle">
        <thead><tr>@for (c of cfg.columns; track c.key) { <th>{{ c.label }}</th> }<th></th></tr></thead>
        <tbody>
          @for (r of filtered(); track r[cfg.idKey]) {
            <tr>
              @for (c of cfg.columns; track c.key) { <td>{{ cell(r, c) }}</td> }
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-info me-1" (click)="selected.set(r)">View</button>
                <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(r)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" (click)="toDelete.set(r)">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td [attr.colspan]="cfg.columns.length + 1" class="text-center text-muted">No records</td></tr> }
        </tbody>
      </table>
    </div>

    @if (selected(); as s) {
      <div class="card card-body">
        <div class="d-flex justify-content-between"><h5>Details</h5>
          <button class="btn-close" (click)="selected.set(null)"></button></div>
        <dl class="row mb-0">
          @for (f of cfg.fields; track f.key) {
            <dt class="col-sm-3">{{ f.label }}</dt><dd class="col-sm-9">{{ cell(s, f) }}</dd>
          }
        </dl>
      </div>
    }
    @if (toDelete()) {
      <app-confirm message="Delete this record? This cannot be undone." (yes)="doDelete()" (no)="toDelete.set(null)" />
    }`,
})
export class CrudPageComponent {
  private api = inject(ApiService);
  cfg: CrudConfig = inject(ActivatedRoute).snapshot.data['cfg'];

  rows = signal<any[]>([]);
  options = signal<Record<string, any[]>>({});
  search = signal('');
  error = signal('');
  selected = signal<any>(null);
  toDelete = signal<any>(null);
  editingId = signal<number | null>(null);
  showForm = signal(false);
  filtered = computed(() => {
    const q = this.search().toLowerCase();
    return this.rows().filter(r => JSON.stringify(r).toLowerCase().includes(q));
  });

  form: FormGroup;
  private defaults: Record<string, any> = {};

  constructor() {
    const controls: Record<string, FormControl> = {};
    for (const f of this.cfg.fields) {
      const v: ValidatorFn[] = [];
      if (f.required && f.type !== 'checkbox') v.push(Validators.required);
      if (f.max) v.push(f.type === 'number' ? Validators.max(f.max) : Validators.maxLength(f.max));
      if (f.min !== undefined) v.push(Validators.min(f.min));
      if (f.type === 'email') v.push(Validators.email);
      if (f.pattern) v.push(Validators.pattern(f.pattern));
      this.defaults[f.key] = f.type === 'checkbox' ? true : '';
      controls[f.key] = new FormControl<any>(this.defaults[f.key], v);
      if (f.optionsResource)
        this.api.list(f.optionsResource).subscribe(o => this.options.update(m => ({ ...m, [f.key]: o })));
    }
    this.form = new FormGroup(controls);
    this.load();
  }

  load() {
    this.api.list(this.cfg.resource).subscribe({ next: r => this.rows.set(r), error: e => this.error.set(errMsg(e)) });
  }

  cell(r: any, c: { key: string; ref?: string; optionLabel?: string }) {
    const v = r[c.key];
    const ref = c.ref ?? c.optionLabel;
    if (ref) return v?.[ref];
    return typeof v === 'boolean' ? (v ? 'Yes' : 'No') : v;
  }

  err(f: Field): string {
    const c = this.form.get(f.key)!;
    if (!c.touched || !c.errors) return '';
    if (c.errors['required']) return `${f.label} is required`;
    if (c.errors['maxlength'] || c.errors['max']) return `Maximum is ${f.max}`;
    if (c.errors['min']) return `Minimum is ${f.min}`;
    if (c.errors['email']) return 'Enter a valid email address';
    if (c.errors['pattern']) return 'Invalid format';
    return 'Invalid value';
  }

  openForm() { this.error.set(''); this.editingId.set(null); this.form.reset(this.defaults); this.showForm.set(true); }

  edit(r: any) {
    this.error.set('');
    this.editingId.set(r[this.cfg.idKey]);
    const patch: Record<string, any> = {};
    for (const f of this.cfg.fields) patch[f.key] = f.type === 'select' ? r[f.key]?.[f.optionId!] : r[f.key];
    this.form.reset(this.defaults);
    this.form.patchValue(patch);
    this.showForm.set(true);
  }

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const body: Record<string, any> = {};
    for (const f of this.cfg.fields) {
      const v = this.form.value[f.key];
      body[f.key] = f.type === 'number' ? Number(v) : f.type === 'select' ? { [f.optionId!]: Number(v) } : v;
    }
    const id = this.editingId();
    const req = id ? this.api.update(this.cfg.resource, id, body) : this.api.create(this.cfg.resource, body);
    req.subscribe({
      next: () => { this.error.set(''); this.showForm.set(false); this.load(); },
      error: e => this.error.set(errMsg(e)),
    });
  }

  doDelete() {
    const r = this.toDelete();
    this.toDelete.set(null);
    this.api.remove(this.cfg.resource, r[this.cfg.idKey]).subscribe({
      next: () => { this.error.set(''); this.selected.set(null); this.load(); },
      error: e => this.error.set(errMsg(e)),
    });
  }
}
