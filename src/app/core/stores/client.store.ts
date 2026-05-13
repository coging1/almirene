import { Injectable, computed, inject, signal } from '@angular/core';
import {
  BillingCycle,
  ClientAccount,
  ClientBillingLine,
  ClientPaymentStatus,
  ClientSaasProduct,
  FinanceRecord,
  SCHOOL_MANAGEMENT_PRODUCT_ID,
} from '../models/app.models';
import { createId, deepClone } from '../utils/object.utils';
import { BrowserStorageService } from './browser-storage.service';
import { DEFAULT_CLIENT_BILLINGS, DEFAULT_CLIENTS, STORAGE_KEYS } from './seed-data';
import { SaasStore } from './saas.store';

const LEGACY_CLIENTS_KEY = 'almirene.clients.v1';

export const BILLING_CYCLE_OPTIONS: ReadonlyArray<{
  value: BillingCycle;
  label: string;
}> = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'semi-annual', label: 'Semi-annual' },
  { value: 'annual', label: 'Yearly' },
  { value: 'custom', label: 'Custom' },
] as const;

const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  'semi-annual': 'Semi-annual',
  annual: 'Yearly',
  custom: 'Custom',
};

interface LegacyClientAccount {
  id: string;
  clientName: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  saasProducts: ClientSaasProduct[];
  systemLink: string;
  campusCount: number;
  releaseDate: string;
  billingCycle: string;
  billingAmount: number;
  nextBillingDate: string;
  paymentStatus: ClientPaymentStatus;
  invoiceReference: string;
  notes: string;
}

interface ClientStoreSnapshot {
  clients: ClientAccount[];
  billings: ClientBillingLine[];
  migrated: boolean;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function normalizeBillingCycle(value: string | undefined): BillingCycle {
  switch (value) {
    case 'monthly':
    case 'quarterly':
    case 'semi-annual':
    case 'annual':
    case 'custom':
      return value;
    case 'yearly':
      return 'annual';
    default:
      return 'monthly';
  }
}

function normalizeCampusNames(campusCount: number, campusNames: string[] | undefined): string[] {
  const total = Math.max(0, Number(campusCount) || 0);
  if (!total) {
    return [];
  }

  const cleaned = (campusNames ?? [])
    .map((name) => name.trim())
    .filter((name, index, values) => name && values.indexOf(name) === index)
    .slice(0, total);

  while (cleaned.length < total) {
    cleaned.push(cleaned.length === 0 ? 'Main Campus' : `Campus ${cleaned.length + 1}`);
  }

  return cleaned;
}

function normalizeClient(client: ClientAccount): ClientAccount {
  const isSchool = client.saasProductId === SCHOOL_MANAGEMENT_PRODUCT_ID;
  const campusCount = isSchool ? Math.max(0, Number(client.campusCount) || 0) : 0;

  return {
    ...client,
    saasProductId: client.saasProductId,
    systemLink: client.systemLink?.trim() || 'https://',
    campusCount,
    campusNames: isSchool ? normalizeCampusNames(campusCount, client.campusNames) : [],
    billingPreference: normalizeBillingCycle(client.billingPreference),
    notes: client.notes?.trim() || '',
  };
}

function normalizeBillingLine(
  billing: ClientBillingLine,
  client: ClientAccount | undefined,
): ClientBillingLine {
  const isSchool = client?.saasProductId === SCHOOL_MANAGEMENT_PRODUCT_ID;
  const availableCampuses = client?.campusNames ?? [];
  const selectedCampuses = isSchool
    ? (billing.billedCampuses ?? []).filter((campus) => availableCampuses.includes(campus))
    : [];

  return {
    ...billing,
    billingCycle: normalizeBillingCycle(billing.billingCycle),
    amount: Number(billing.amount) || 0,
    dueDate: billing.dueDate || today(),
    releasedOn: billing.releasedOn || today(),
    invoiceReference: billing.invoiceReference?.trim() || `INV-${billing.clientId}`,
    billedCampuses:
      isSchool && availableCampuses.length
        ? selectedCampuses.length
          ? selectedCampuses
          : [...availableCampuses]
        : [],
    notes: billing.notes?.trim() || '',
  };
}

function sortClients(left: ClientAccount, right: ClientAccount): number {
  return `${left.clientName} ${left.saasProductId}`.localeCompare(`${right.clientName} ${right.saasProductId}`);
}

function sortBillings(left: ClientBillingLine, right: ClientBillingLine): number {
  const dueComparison = right.dueDate.localeCompare(left.dueDate);
  if (dueComparison !== 0) {
    return dueComparison;
  }

  return right.releasedOn.localeCompare(left.releasedOn);
}

function buildDefaultSnapshot(): ClientStoreSnapshot {
  const clients = deepClone(DEFAULT_CLIENTS).map((client) => normalizeClient(client));
  const clientMap = new Map(clients.map((client) => [client.id, client]));
  const billings = deepClone(DEFAULT_CLIENT_BILLINGS).map((billing) =>
    normalizeBillingLine(billing, clientMap.get(billing.clientId)),
  );

  return {
    clients,
    billings,
    migrated: false,
  };
}

function migrateLegacyClients(legacyClients: LegacyClientAccount[]): ClientStoreSnapshot {
  const clients: ClientAccount[] = [];
  const billings: ClientBillingLine[] = [];

  for (const legacyClient of legacyClients) {
    const products = legacyClient.saasProducts?.length ? legacyClient.saasProducts : ['custom-saas'];
    const splitAmount = Math.round(((Number(legacyClient.billingAmount) || 0) / products.length) * 100) / 100;

    products.forEach((product, index) => {
      const clientId = createId('client');
      const campusCount = product === SCHOOL_MANAGEMENT_PRODUCT_ID
        ? Math.max(0, Number(legacyClient.campusCount) || 0)
        : 0;
      const campusNames = normalizeCampusNames(campusCount, []);
      const client = normalizeClient({
        id: clientId,
        clientName: legacyClient.clientName,
        contactPerson: legacyClient.contactPerson,
        contactEmail: legacyClient.contactEmail,
        contactPhone: legacyClient.contactPhone,
        saasProductId: product,
        systemLink: legacyClient.systemLink,
        campusCount,
        campusNames,
        releaseDate: legacyClient.releaseDate,
        billingPreference: normalizeBillingCycle(legacyClient.billingCycle),
        notes: legacyClient.notes,
      });

      clients.push(client);
      billings.push(
        normalizeBillingLine(
          {
            id: createId('bill'),
            clientId,
            billingCycle: normalizeBillingCycle(legacyClient.billingCycle),
            amount: splitAmount,
            dueDate: legacyClient.nextBillingDate,
            releasedOn: legacyClient.releaseDate,
            paymentStatus: legacyClient.paymentStatus,
            invoiceReference:
              products.length > 1
                ? `${legacyClient.invoiceReference}-${index + 1}`
                : legacyClient.invoiceReference,
            billedCampuses: [...campusNames],
            notes: 'Migrated from the previous client-management structure.',
          },
          client,
        ),
      );
    });
  }

  return {
    clients: clients.sort(sortClients),
    billings: billings.sort(sortBillings),
    migrated: true,
  };
}

function loadClientSnapshot(storage: BrowserStorageService): ClientStoreSnapshot {
  const savedClients = storage.readLocal<ClientAccount[] | null>(STORAGE_KEYS.clients, null);
  const savedBillings = storage.readLocal<ClientBillingLine[] | null>(STORAGE_KEYS.clientBillings, null);

  if (savedClients?.length) {
    const clients = savedClients.map((client) => normalizeClient(client));
    const clientMap = new Map(clients.map((client) => [client.id, client]));
    const billings = (savedBillings ?? [])
      .filter((billing) => clientMap.has(billing.clientId))
      .map((billing) => normalizeBillingLine(billing, clientMap.get(billing.clientId)));

    return {
      clients,
      billings,
      migrated: false,
    };
  }

  const legacyClients = storage.readLocal<LegacyClientAccount[] | null>(LEGACY_CLIENTS_KEY, null);
  if (legacyClients?.length) {
    return migrateLegacyClients(legacyClients);
  }

  return buildDefaultSnapshot();
}

@Injectable({ providedIn: 'root' })
export class ClientStore {
  private readonly storage = inject(BrowserStorageService);
  private readonly saasStore = inject(SaasStore);
  private readonly initialSnapshot = loadClientSnapshot(this.storage);

  private readonly clientState = signal<ClientAccount[]>(this.initialSnapshot.clients);
  private readonly billingState = signal<ClientBillingLine[]>(this.initialSnapshot.billings);

  readonly clients = computed(() => [...this.clientState()].sort(sortClients));
  readonly clientNames = computed(() =>
    [...new Set(this.clientState().map((client) => client.clientName))].sort((left, right) =>
      left.localeCompare(right),
    ),
  );
  readonly totalClients = computed(() => this.clientState().length);
  readonly allBillings = computed(() => [...this.billingState()].sort(sortBillings));
  readonly latestBillingMap = computed(() => {
    const latest = new Map<string, ClientBillingLine>();

    for (const billing of this.allBillings()) {
      if (!latest.has(billing.clientId)) {
        latest.set(billing.clientId, billing);
      }
    }

    return latest;
  });
  readonly paidCount = computed(() =>
    this.clients().filter((client) => this.latestBillingMap().get(client.id)?.paymentStatus === 'paid').length,
  );
  readonly unpaidCount = computed(() =>
    this.clients().filter((client) => this.latestBillingMap().get(client.id)?.paymentStatus === 'unpaid').length,
  );
  readonly campusUnlocks = computed(() =>
    this.clientState().reduce(
      (sum, client) => sum + (this.isSchoolClient(client) ? client.campusCount : 0),
      0,
    ),
  );
  readonly financeRecords = computed<FinanceRecord[]>(() => {
    const records: FinanceRecord[] = [];
    const clientMap = new Map(this.clientState().map((client) => [client.id, client]));

    for (const billing of this.allBillings()) {
      if (billing.paymentStatus !== 'paid') {
        continue;
      }

      const client = clientMap.get(billing.clientId);
      if (!client) {
        continue;
      }

      const campusNote = billing.billedCampuses.length
        ? ` · ${billing.billedCampuses.join(', ')}`
        : '';

      records.push({
        id: `client-billing-${billing.id}`,
        type: 'income',
        category: 'Subscription Billing',
        clientName: client.clientName,
        description: `${this.saasLabel(client.saasProductId)} · ${this.billingCycleLabel(billing.billingCycle)} subscription synced from Client Management${campusNote}`,
        amount: billing.amount,
        transactionDate: billing.dueDate,
        referenceNo: billing.invoiceReference || `SUB-${billing.id}`,
        sourceModule: 'client-management',
      });
    }

    return records;
  });

  constructor() {
    if (this.initialSnapshot.migrated) {
      this.persistAll(this.initialSnapshot.clients, this.initialSnapshot.billings);
    }
  }

  addClient(client: Omit<ClientAccount, 'id'>): void {
    const nextClients = deepClone(this.clientState());
    nextClients.unshift(
      normalizeClient({
        ...client,
        id: createId('client'),
      }),
    );
    this.persistAll(nextClients, this.billingState());
  }

  updateClient(id: string, changes: Partial<Omit<ClientAccount, 'id'>>): void {
    const nextClients = this.clientState().map((client) =>
      client.id === id
        ? normalizeClient({
            ...client,
            ...changes,
          })
        : client,
    );

    const clientMap = new Map(nextClients.map((client) => [client.id, client]));
    const nextBillings = this.billingState().map((billing) =>
      billing.clientId === id
        ? normalizeBillingLine(billing, clientMap.get(id))
        : normalizeBillingLine(billing, clientMap.get(billing.clientId)),
    );

    this.persistAll(nextClients, nextBillings);
  }

  addBilling(clientId: string, billing: Omit<ClientBillingLine, 'id' | 'clientId'>): void {
    const client = this.getById(clientId);
    if (!client) {
      return;
    }

    const nextBillings = deepClone(this.billingState());
    nextBillings.unshift(
      normalizeBillingLine(
        {
          ...billing,
          id: createId('bill'),
          clientId,
        },
        client,
      ),
    );
    this.persistAll(this.clientState(), nextBillings);
  }

  updateBillingStatus(id: string, paymentStatus: ClientPaymentStatus): void {
    const clientMap = new Map(this.clientState().map((client) => [client.id, client]));
    const nextBillings = this.billingState().map((billing) =>
      billing.id === id
        ? normalizeBillingLine(
            {
              ...billing,
              paymentStatus,
            },
            clientMap.get(billing.clientId),
          )
        : normalizeBillingLine(billing, clientMap.get(billing.clientId)),
    );
    this.persistAll(this.clientState(), nextBillings);
  }

  getById(id: string): ClientAccount | undefined {
    return this.clientState().find((client) => client.id === id);
  }

  findByName(name: string): ClientAccount | undefined {
    return this.clientState().find((client) => client.clientName === name);
  }

  billingsForClient(clientId: string): ClientBillingLine[] {
    return this.allBillings().filter((billing) => billing.clientId === clientId);
  }

  latestBillingForClient(clientId: string): ClientBillingLine | undefined {
    return this.latestBillingMap().get(clientId);
  }

  billingCountForClient(clientId: string): number {
    return this.billingsForClient(clientId).length;
  }

  isSchoolClient(client: ClientAccount): boolean {
    return client.saasProductId === SCHOOL_MANAGEMENT_PRODUCT_ID;
  }

  saasLabel(productId: ClientSaasProduct): string {
    return this.saasStore.labelFor(productId);
  }

  billingCycleLabel(cycle: BillingCycle): string {
    return BILLING_CYCLE_LABELS[cycle];
  }

  private persistAll(clients: ClientAccount[], billings: ClientBillingLine[]): void {
    const normalizedClients = clients.map((client) => normalizeClient(client));
    const clientMap = new Map(normalizedClients.map((client) => [client.id, client]));
    const normalizedBillings = billings
      .filter((billing) => clientMap.has(billing.clientId))
      .map((billing) => normalizeBillingLine(billing, clientMap.get(billing.clientId)));

    this.clientState.set(normalizedClients);
    this.billingState.set(normalizedBillings);
    this.storage.writeLocal(STORAGE_KEYS.clients, normalizedClients);
    this.storage.writeLocal(STORAGE_KEYS.clientBillings, normalizedBillings);
  }
}
