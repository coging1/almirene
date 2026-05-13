import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  BillingCycle,
  ClientAccount,
  ClientBillingLine,
  ClientPaymentStatus,
  SCHOOL_MANAGEMENT_PRODUCT_ID,
} from '../../../core/models/app.models';
import { BILLING_CYCLE_OPTIONS, ClientStore } from '../../../core/stores/client.store';
import { SaasStore } from '../../../core/stores/saas.store';
import { SharedModalComponent } from '../../../shared/components/shared-modal/shared-modal.component';

type ClientFilter = 'all' | string;

interface ClientRow {
  client: ClientAccount;
  latestBilling: ClientBillingLine | null;
  billingCount: number;
}

@Component({
  selector: 'alm-clients-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SharedModalComponent],
  templateUrl: './clients-page.component.html',
  styleUrl: './clients-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientsPageComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly clientStore = inject(ClientStore);
  readonly saasStore = inject(SaasStore);
  readonly message = signal('');
  readonly clientModalOpen = signal(false);
  readonly billingsModalOpen = signal(false);
  readonly billingFormOpen = signal(false);
  readonly editingClientId = signal<string | null>(null);
  readonly activeBillingClientId = signal<string | null>(null);
  readonly activeFilter = signal<ClientFilter>('all');
  readonly schoolProductSelected = signal(true);
  readonly selectedBillingCampuses = signal<string[]>([]);
  readonly saasOptions = this.saasStore.offerings;
  readonly paymentStatuses: readonly ClientPaymentStatus[] = ['paid', 'unpaid'];
  readonly billingCycles = BILLING_CYCLE_OPTIONS;

  readonly clientRows = computed<ClientRow[]>(() =>
    this.clientStore.clients().map((client) => ({
      client,
      latestBilling: this.clientStore.latestBillingForClient(client.id) ?? null,
      billingCount: this.clientStore.billingCountForClient(client.id),
    })),
  );

  readonly filteredClientRows = computed(() => {
    const filter = this.activeFilter();
    const rows = this.clientRows();

    return filter === 'all'
      ? rows
      : rows.filter((row) => row.client.saasProductId === filter);
  });

  readonly activeBillingClient = computed(() => {
    const activeId = this.activeBillingClientId();
    return activeId ? this.clientStore.getById(activeId) ?? null : null;
  });

  readonly billingModalTitle = computed(() => {
    const client = this.activeBillingClient();
    return client
      ? `${client.clientName} · ${this.clientStore.saasLabel(client.saasProductId)}`
      : 'Client billing';
  });

  readonly activeBillingLines = computed(() => {
    const client = this.activeBillingClient();
    return client ? this.clientStore.billingsForClient(client.id) : [];
  });

  readonly activeBillingClientIsSchool = computed(() => {
    const client = this.activeBillingClient();
    return client ? this.clientStore.isSchoolClient(client) : false;
  });

  readonly availableBillingCampuses = computed(() => this.activeBillingClient()?.campusNames ?? []);

  readonly clientForm = this.fb.group({
    clientName: ['', Validators.required],
    contactPerson: ['', Validators.required],
    contactEmail: ['', [Validators.required, Validators.email]],
    contactPhone: ['', Validators.required],
    saasProductId: [SCHOOL_MANAGEMENT_PRODUCT_ID, Validators.required],
    systemLink: ['https://', [Validators.required, Validators.pattern(/^https?:\/\/.+/i)]],
    campusCount: [1, [Validators.required, Validators.min(0)]],
    campusNamesText: ['Main Campus'],
    releaseDate: [this.today(), Validators.required],
    billingPreference: ['monthly' as BillingCycle, Validators.required],
    notes: [''],
  });

  readonly billingForm = this.fb.group({
    billingCycle: ['monthly' as BillingCycle, Validators.required],
    amount: [0, [Validators.required, Validators.min(1)]],
    releasedOn: [this.today(), Validators.required],
    dueDate: [this.today(), Validators.required],
    paymentStatus: ['unpaid' as ClientPaymentStatus, Validators.required],
    invoiceReference: ['', Validators.required],
    notes: [''],
  });

  setFilter(value: string): void {
    this.activeFilter.set(value);
  }

  openAddModal(): void {
    this.editingClientId.set(null);
    this.resetClientForm();
    this.clientModalOpen.set(true);
  }

  openEditModal(client: ClientAccount): void {
    this.editingClientId.set(client.id);
    this.clientForm.reset({
      clientName: client.clientName,
      contactPerson: client.contactPerson,
      contactEmail: client.contactEmail,
      contactPhone: client.contactPhone,
      saasProductId: client.saasProductId,
      systemLink: client.systemLink,
      campusCount: client.campusCount,
      campusNamesText: client.campusNames.join('\n'),
      releaseDate: client.releaseDate,
      billingPreference: client.billingPreference,
      notes: client.notes,
    });
    this.applySchoolProductState();
    this.clientModalOpen.set(true);
  }

  closeClientModal(): void {
    this.clientModalOpen.set(false);
  }

  handleSaasChange(): void {
    this.applySchoolProductState();
  }

  submitClient(): void {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      this.message.set('Please complete the required client fields before saving.');
      return;
    }

    const payload = this.mapFormToClient();
    const editingId = this.editingClientId();

    if (editingId) {
      const confirmed = typeof window === 'undefined'
        ? true
        : window.confirm('Save changes to this client entry?');

      if (!confirmed) {
        return;
      }

      this.clientStore.updateClient(editingId, payload);
      this.message.set('Client entry updated. Billing lines and finance sync were preserved.');
    } else {
      this.clientStore.addClient(payload);
      this.message.set('Client entry added. Create billing lines from the Bill action when ready.');
    }

    this.closeClientModal();
  }

  openBillingModal(client: ClientAccount): void {
    this.activeBillingClientId.set(client.id);
    this.billingsModalOpen.set(true);
    this.billingFormOpen.set(false);
    this.resetBillingForm(client);
  }

  closeBillingModal(): void {
    this.billingsModalOpen.set(false);
    this.billingFormOpen.set(false);
    this.activeBillingClientId.set(null);
    this.selectedBillingCampuses.set([]);
  }

  openBillingForm(): void {
    const client = this.activeBillingClient();
    if (!client) {
      return;
    }

    this.resetBillingForm(client);
    this.billingFormOpen.set(true);
  }

  closeBillingForm(): void {
    this.billingFormOpen.set(false);
  }

  submitBilling(): void {
    const client = this.activeBillingClient();
    if (!client) {
      return;
    }

    if (this.billingForm.invalid) {
      this.billingForm.markAllAsTouched();
      this.message.set('Please complete the billing fields before saving.');
      return;
    }

    if (this.activeBillingClientIsSchool() && !this.selectedBillingCampuses().length) {
      this.message.set('Select at least one campus for the School Management billing line.');
      return;
    }

    const value = this.billingForm.getRawValue();
    this.clientStore.addBilling(client.id, {
      billingCycle: value.billingCycle,
      amount: Number(value.amount) || 0,
      releasedOn: value.releasedOn,
      dueDate: value.dueDate,
      paymentStatus: value.paymentStatus,
      invoiceReference: value.invoiceReference.trim(),
      billedCampuses: this.activeBillingClientIsSchool() ? [...this.selectedBillingCampuses()] : [],
      notes: value.notes.trim(),
    });

    this.message.set('Billing line saved. Finance will include it automatically once marked as paid.');
    this.billingFormOpen.set(false);
    this.resetBillingForm(client);
  }

  updateBillingStatus(id: string, paymentStatus: string): void {
    this.clientStore.updateBillingStatus(id, paymentStatus as ClientPaymentStatus);
    this.message.set('Billing status updated and Finance sync refreshed automatically.');
  }

  toggleBillingCampus(campusName: string, checked: boolean): void {
    this.selectedBillingCampuses.update((current) =>
      checked
        ? current.includes(campusName)
          ? current
          : [...current, campusName]
        : current.filter((entry) => entry !== campusName),
    );
  }

  paymentClass(paymentStatus: ClientPaymentStatus | null | undefined): string {
    if (paymentStatus === 'paid') {
      return 'status-pill status-reviewed';
    }

    if (paymentStatus === 'unpaid') {
      return 'status-pill status-closed';
    }

    return 'status-pill status-new';
  }

  paymentLabel(paymentStatus: ClientPaymentStatus | null | undefined): string {
    return paymentStatus ?? 'no billing';
  }

  campusSummary(client: ClientAccount): string {
    if (!this.clientStore.isSchoolClient(client)) {
      return 'Not applicable';
    }

    return client.campusNames.length
      ? client.campusNames.join(', ')
      : `${client.campusCount} campus unlocked`;
  }

  private resetClientForm(): void {
    this.clientForm.reset({
      clientName: '',
      contactPerson: '',
      contactEmail: '',
      contactPhone: '',
      saasProductId: SCHOOL_MANAGEMENT_PRODUCT_ID,
      systemLink: 'https://',
      campusCount: 1,
      campusNamesText: 'Main Campus',
      releaseDate: this.today(),
      billingPreference: 'monthly',
      notes: '',
    });
    this.applySchoolProductState();
  }

  private resetBillingForm(client: ClientAccount): void {
    const latestBilling = this.clientStore.latestBillingForClient(client.id);
    this.billingForm.reset({
      billingCycle: latestBilling?.billingCycle ?? client.billingPreference,
      amount: latestBilling?.amount ?? 0,
      releasedOn: this.today(),
      dueDate: latestBilling?.dueDate ?? this.today(),
      paymentStatus: 'unpaid',
      invoiceReference: '',
      notes: '',
    });
    this.selectedBillingCampuses.set(this.clientStore.isSchoolClient(client) ? [...client.campusNames] : []);
  }

  private mapFormToClient(): Omit<ClientAccount, 'id'> {
    const value = this.clientForm.getRawValue();
    const isSchool = value.saasProductId === SCHOOL_MANAGEMENT_PRODUCT_ID;
    const campusCount = isSchool ? Math.max(0, Number(value.campusCount) || 0) : 0;

    return {
      clientName: value.clientName.trim(),
      contactPerson: value.contactPerson.trim(),
      contactEmail: value.contactEmail.trim(),
      contactPhone: value.contactPhone.trim(),
      saasProductId: value.saasProductId,
      systemLink: value.systemLink.trim(),
      campusCount,
      campusNames: isSchool ? this.parseCampusNames(value.campusNamesText, campusCount) : [],
      releaseDate: value.releaseDate,
      billingPreference: value.billingPreference,
      notes: value.notes.trim(),
    };
  }

  private parseCampusNames(rawValue: string, campusCount: number): string[] {
    return rawValue
      .split(/\r?\n/)
      .map((value) => value.trim())
      .filter((value, index, values) => value && values.indexOf(value) === index)
      .slice(0, campusCount);
  }

  private applySchoolProductState(): void {
    const isSchool = this.clientForm.controls.saasProductId.value === SCHOOL_MANAGEMENT_PRODUCT_ID;
    this.schoolProductSelected.set(isSchool);

    const campusCountControl = this.clientForm.controls.campusCount;
    const campusNamesControl = this.clientForm.controls.campusNamesText;

    if (isSchool) {
      campusCountControl.enable({ emitEvent: false });
      campusNamesControl.enable({ emitEvent: false });

      if (Number(campusCountControl.value) < 1) {
        campusCountControl.setValue(1, { emitEvent: false });
      }

      if (!campusNamesControl.value.trim()) {
        campusNamesControl.setValue('Main Campus', { emitEvent: false });
      }
      return;
    }

    campusCountControl.setValue(0, { emitEvent: false });
    campusNamesControl.setValue('', { emitEvent: false });
    campusCountControl.disable({ emitEvent: false });
    campusNamesControl.disable({ emitEvent: false });
  }

  private today(): string {
    return new Date().toISOString().slice(0, 10);
  }
}
