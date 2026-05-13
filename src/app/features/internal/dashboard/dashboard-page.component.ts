import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ClientPaymentStatus, FinanceRecord } from '../../../core/models/app.models';
import { ClientStore } from '../../../core/stores/client.store';
import { FinanceStore } from '../../../core/stores/finance.store';
import { InquiryStore } from '../../../core/stores/inquiry.store';
import { TicketStore } from '../../../core/stores/ticket.store';

interface MonthlyTrend {
  label: string;
  income: number;
  expense: number;
}

function buildMonthlyTrend(records: FinanceRecord[]): MonthlyTrend[] {
  const monthFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  });
  const grouped = new Map<string, { income: number; expense: number; date: Date }>();

  for (const record of records) {
    const date = new Date(record.transactionDate);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const entry = grouped.get(key) ?? {
      income: 0,
      expense: 0,
      date: new Date(date.getFullYear(), date.getMonth(), 1),
    };

    if (record.type === 'income') {
      entry.income += record.amount;
    } else {
      entry.expense += record.amount;
    }

    grouped.set(key, entry);
  }

  return [...grouped.values()]
    .sort((left, right) => left.date.getTime() - right.date.getTime())
    .slice(-6)
    .map((entry) => ({
      label: monthFormatter.format(entry.date),
      income: entry.income,
      expense: entry.expense,
    }));
}

@Component({
  selector: 'alm-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPageComponent {
  private readonly financeStore = inject(FinanceStore);
  private readonly ticketStore = inject(TicketStore);
  private readonly inquiryStore = inject(InquiryStore);
  readonly clientStore = inject(ClientStore);

  readonly financeRecords = this.financeStore.records;
  readonly tickets = this.ticketStore.tickets;
  readonly inquiries = this.inquiryStore.inquiries;
  readonly totalIncome = this.financeStore.totalIncome;
  readonly totalExpenses = this.financeStore.totalExpenses;
  readonly netTotal = this.financeStore.netTotal;
  readonly openTickets = this.ticketStore.openCount;
  readonly newInquiries = this.inquiryStore.newCount;
  readonly totalClients = this.clientStore.totalClients;
  readonly paidClientBillings = this.clientStore.paidCount;
  readonly unpaidClientBillings = this.clientStore.unpaidCount;
  readonly campusUnlocks = this.clientStore.campusUnlocks;
  readonly syncedClientIncome = this.financeStore.syncedClientIncome;
  readonly recentFinance = computed(() => this.financeStore.records().slice(0, 5));
  readonly recentTickets = computed(() => this.ticketStore.tickets().slice(0, 5));
  readonly recentInquiries = computed(() => this.inquiryStore.inquiries().slice(0, 5));
  readonly recentClients = computed(() =>
    [...this.clientStore.clients()]
      .sort((left, right) => right.releaseDate.localeCompare(left.releaseDate))
      .slice(0, 4)
      .map((client) => ({
        client,
        latestBilling: this.clientStore.latestBillingForClient(client.id) ?? null,
      })),
  );
  readonly monthlyTrend = computed(() => buildMonthlyTrend(this.financeStore.records()));
  readonly maxTrendValue = computed(() => {
    const entries = this.monthlyTrend();
    if (!entries.length) {
      return 1;
    }

    return Math.max(...entries.flatMap((entry) => [entry.income, entry.expense]), 1);
  });

  percentageWidth(value: number): number {
    return (value / this.maxTrendValue()) * 100;
  }

  statusClass(status: string): string {
    return `status-pill status-${status}`;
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
}
