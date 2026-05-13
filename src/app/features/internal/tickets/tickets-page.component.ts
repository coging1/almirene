import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TicketPriority, TicketStatus } from '../../../core/models/app.models';
import { ClientStore } from '../../../core/stores/client.store';
import { TicketStore } from '../../../core/stores/ticket.store';
import { SharedModalComponent } from '../../../shared/components/shared-modal/shared-modal.component';

@Component({
  selector: 'alm-tickets-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SharedModalComponent],
  templateUrl: './tickets-page.component.html',
  styleUrl: './tickets-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TicketsPageComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly ticketStore = inject(TicketStore);
  readonly clientStore = inject(ClientStore);
  readonly message = signal('');
  readonly modalOpen = signal(false);
  readonly priorities: readonly TicketPriority[] = ['low', 'medium', 'high', 'critical'];
  readonly statuses: readonly TicketStatus[] = ['new', 'in-progress', 'waiting-client', 'resolved', 'closed'];
  readonly clientSuggestions = this.clientStore.clientNames;
  readonly newCount = computed(
    () => this.ticketStore.tickets().filter((ticket: { status: TicketStatus }) => ticket.status === 'new').length,
  );
  readonly waitingCount = computed(
    () => this.ticketStore.tickets().filter((ticket: { status: TicketStatus }) => ticket.status === 'waiting-client').length,
  );
  readonly resolvedCount = computed(
    () =>
      this.ticketStore
        .tickets()
        .filter((ticket: { status: TicketStatus }) => ['resolved', 'closed'].includes(ticket.status)).length,
  );

  readonly ticketForm = this.fb.group({
    clientName: ['', Validators.required],
    subject: ['', [Validators.required, Validators.minLength(5)]],
    description: ['', [Validators.required, Validators.minLength(12)]],
    priority: ['medium' as TicketPriority, Validators.required],
    owner: ['', Validators.required],
    contactEmail: ['', [Validators.required, Validators.email]],
  });

  openModal(): void {
    this.resetForm();
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  submit(): void {
    if (this.ticketForm.invalid) {
      this.ticketForm.markAllAsTouched();
      this.message.set('Please complete the ticket form before saving.');
      return;
    }

    const value = this.ticketForm.getRawValue();
    this.ticketStore.addTicket(value);
    this.message.set('Ticket created.');
    this.closeModal();
  }

  autofillClientDetails(clientName: string): void {
    const client = this.clientStore.findByName(clientName);
    if (!client) {
      return;
    }

    this.ticketForm.patchValue(
      {
        contactEmail: client.contactEmail,
      },
      { emitEvent: false },
    );
  }

  updateStatus(id: string, status: string): void {
    this.ticketStore.updateStatus(id, status as TicketStatus);
  }

  statusClass(status: string): string {
    return `status-pill status-${status}`;
  }

  private resetForm(): void {
    this.ticketForm.reset({
      clientName: '',
      subject: '',
      description: '',
      priority: 'medium',
      owner: '',
      contactEmail: '',
    });
  }
}
