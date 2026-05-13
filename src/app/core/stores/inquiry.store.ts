import { Injectable, computed, inject, signal } from '@angular/core';
import { InquiryRecord, InquiryStatus, InquiryType } from '../models/app.models';
import { createId, deepClone } from '../utils/object.utils';
import { BrowserStorageService } from './browser-storage.service';
import { DEFAULT_INQUIRIES, STORAGE_KEYS } from './seed-data';

interface NewInquiryInput {
  sourcePage: 'landing' | 'school-management-system';
  inquiryType: InquiryType;
  name: string;
  email: string;
  organization: string;
  phone: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class InquiryStore {
  private readonly storage = inject(BrowserStorageService);

  private readonly state = signal<InquiryRecord[]>(
    this.storage.readLocal(STORAGE_KEYS.inquiries, DEFAULT_INQUIRIES),
  );

  readonly inquiries = computed(() =>
    [...this.state()].sort((left, right) => right.submittedAt.localeCompare(left.submittedAt)),
  );
  readonly newCount = computed(() =>
    this.state().filter((inquiry) => inquiry.status === 'new').length,
  );


  submitPublicInquiry(input: NewInquiryInput): void {
    const next = deepClone(this.state());
    next.unshift({
      ...input,
      id: createId('inq'),
      status: 'new',
      submittedAt: new Date().toISOString(),
    });
    this.persist(next);
  }

  updateStatus(id: string, status: InquiryStatus): void {
    const next = this.state().map((inquiry) =>
      inquiry.id === id ? { ...inquiry, status } : inquiry,
    );
    this.persist(next);
  }

  private persist(inquiries: InquiryRecord[]): void {
    this.state.set(inquiries);
    this.storage.writeLocal(STORAGE_KEYS.inquiries, inquiries);
  }
}
