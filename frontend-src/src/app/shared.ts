import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm',
  template: `
    <div class="modal d-block" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
        <div class="modal-body">{{ message() }}</div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="no.emit()">Cancel</button>
          <button class="btn btn-danger" (click)="yes.emit()">Confirm</button>
        </div>
      </div></div>
    </div>`,
})
export class ConfirmDialogComponent {
  message = input.required<string>();
  yes = output<void>();
  no = output<void>();
}

@Component({
  selector: 'app-status',
  template: `<span [class]="'badge text-bg-' + color()">{{ status() }}</span>`,
})
export class StatusBadgeComponent {
  status = input.required<string>();
  color() {
    const m: Record<string, string> = { PENDING: 'warning', CONFIRMED: 'primary', SHIPPED: 'info', DELIVERED: 'success', CANCELLED: 'secondary' };
    return m[this.status()] ?? 'dark';
  }
}
