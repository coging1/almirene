import { Injectable, computed, inject, signal } from '@angular/core';
import { SupportTicket, TicketStatus } from '../models/app.models';
import { createId, deepClone } from '../utils/object.utils';
import { BrowserStorageService } from './browser-storage.service';
import { DEFAULT_TICKETS, STORAGE_KEYS } from './seed-data';

@Injectable({ providedIn: 'root' })
export class TicketStore {
  private readonly storage = inject(BrowserStorageService);

  private readonly state = signal<SupportTicket[]>(
    this.storage.readLocal(STORAGE_KEYS.tickets, DEFAULT_TICKETS),
  );

  readonly tickets = computed(() =>
    [...this.state()].sort((left, right) => right.openedAt.localeCompare(left.openedAt)),
  );
  readonly openCount = computed(() =>
    this.state().filter((ticket) => !['resolved', 'closed'].includes(ticket.status)).length,
  );


  addTicket(ticket: Omit<SupportTicket, 'id' | 'ticketNo' | 'openedAt' | 'status'>): void {
    const next = deepClone(this.state());
    const sequence = next.length + 1;
    next.unshift({
      ...ticket,
      id: createId('ticket'),
      ticketNo: `ALM-${String(sequence).padStart(4, '0')}`,
      openedAt: new Date().toISOString(),
      status: 'new',
    });
    this.persist(next);
  }

  updateStatus(id: string, status: TicketStatus): void {
    const next = this.state().map((ticket) =>
      ticket.id === id ? { ...ticket, status } : ticket,
    );
    this.persist(next);
  }

  private persist(tickets: SupportTicket[]): void {
    this.state.set(tickets);
    this.storage.writeLocal(STORAGE_KEYS.tickets, tickets);
  }
}
