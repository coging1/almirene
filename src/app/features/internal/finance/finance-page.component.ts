import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FinanceEntryType, FinanceRecord } from '../../../core/models/app.models';
import { ClientStore } from '../../../core/stores/client.store';
import { FinanceStore } from '../../../core/stores/finance.store';
import { SharedModalComponent } from '../../../shared/components/shared-modal/shared-modal.component';

@Component({
  selector: 'alm-finance-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SharedModalComponent],
  templateUrl: './finance-page.component.html',
  styleUrl: './finance-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancePageComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly financeStore = inject(FinanceStore);
  readonly clientStore = inject(ClientStore);
  readonly message = signal('');
  readonly modalOpen = signal(false);
  readonly entryTypes: readonly FinanceEntryType[] = ['income', 'expense'];
  readonly clientSuggestions = computed(() => ['Internal', ...this.clientStore.clientNames()]);
  readonly upcomingClientBillings = computed(() =>
    this.clientStore.clients()
      .map((client) => ({
        client,
        latestBilling: this.clientStore.latestBillingForClient(client.id) ?? null,
      }))
      .filter((entry) => entry.latestBilling !== null)
      .sort((left, right) =>
        (left.latestBilling?.dueDate ?? '').localeCompare(right.latestBilling?.dueDate ?? ''),
      )
      .slice(0, 6),
  );

  readonly financeForm = this.fb.group({
    type: ['income' as FinanceEntryType, Validators.required],
    category: ['', Validators.required],
    clientName: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(10)]],
    amount: [0, [Validators.required, Validators.min(1)]],
    transactionDate: [new Date().toISOString().slice(0, 10), Validators.required],
    referenceNo: ['', Validators.required],
  });

  openModal(): void {
    this.resetForm();
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  submit(): void {
    if (this.financeForm.invalid) {
      this.financeForm.markAllAsTouched();
      this.message.set('Please complete the finance form before saving.');
      return;
    }

    const value = this.financeForm.getRawValue();
    this.financeStore.addRecord({
      ...value,
      amount: Number(value.amount),
      sourceModule: 'manual',
    });

    this.message.set('Finance entry saved.');
    this.closeModal();
  }

  sourceLabel(record: FinanceRecord): string {
    return record.sourceModule === 'client-management' ? 'client sync' : 'manual';
  }

  sourceClass(record: FinanceRecord): string {
    return record.sourceModule === 'client-management'
      ? 'status-pill status-reviewed'
      : 'status-pill status-new';
  }

  paymentClass(paymentStatus: string): string {
    return paymentStatus === 'paid'
      ? 'status-pill status-reviewed'
      : 'status-pill status-closed';
  }

  private resetForm(): void {
    this.financeForm.reset({
      type: 'income',
      category: '',
      clientName: '',
      description: '',
      amount: 0,
      transactionDate: new Date().toISOString().slice(0, 10),
      referenceNo: '',
    });
  }
}
