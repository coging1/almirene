import { Injectable, computed, inject, signal } from '@angular/core';
import { FinanceRecord } from '../models/app.models';
import { createId, deepClone } from '../utils/object.utils';
import { BrowserStorageService } from './browser-storage.service';
import { ClientStore } from './client.store';
import { DEFAULT_FINANCE_RECORDS, STORAGE_KEYS } from './seed-data';

@Injectable({ providedIn: 'root' })
export class FinanceStore {
  private readonly storage = inject(BrowserStorageService);
  private readonly clientStore = inject(ClientStore);

  private readonly manualState = signal<FinanceRecord[]>(
    this.storage.readLocal(STORAGE_KEYS.finance, DEFAULT_FINANCE_RECORDS).map((record: FinanceRecord) => ({
      ...record,
      sourceModule: 'manual' as const,
    })),
  );

  readonly manualRecords = computed(() =>
    [...this.manualState()].sort((left, right) => right.transactionDate.localeCompare(left.transactionDate)),
  );
  readonly clientSubscriptionRecords = this.clientStore.financeRecords;
  readonly records = computed(() =>
    [...this.manualRecords(), ...this.clientSubscriptionRecords()].sort((left, right) =>
      right.transactionDate.localeCompare(left.transactionDate),
    ),
  );
  readonly totalIncome = computed(() =>
    this.records()
      .filter((record) => record.type === 'income')
      .reduce((sum: number, record: FinanceRecord) => sum + record.amount, 0),
  );
  readonly totalExpenses = computed(() =>
    this.records()
      .filter((record) => record.type === 'expense')
      .reduce((sum: number, record: FinanceRecord) => sum + record.amount, 0),
  );
  readonly netTotal = computed(() => this.totalIncome() - this.totalExpenses());
  readonly syncedClientIncome = computed(() =>
    this.clientSubscriptionRecords().reduce((sum: number, record: FinanceRecord) => sum + record.amount, 0),
  );

  addRecord(record: Omit<FinanceRecord, 'id'>): void {
    const next = deepClone(this.manualState());
    next.unshift({
      ...record,
      id: createId('fin'),
      amount: Number(record.amount),
      sourceModule: 'manual',
    });
    this.persist(next);
  }

  private persist(records: FinanceRecord[]): void {
    this.manualState.set(records);
    this.storage.writeLocal(STORAGE_KEYS.finance, records);
  }
}
