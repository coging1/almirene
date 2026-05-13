import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { InquiryStatus } from '../../../core/models/app.models';
import { InquiryStore } from '../../../core/stores/inquiry.store';

@Component({
  selector: 'alm-inquiries-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './inquiries-page.component.html',
  styleUrl: './inquiries-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InquiriesPageComponent {
  readonly inquiryStore = inject(InquiryStore);
  readonly statuses: readonly InquiryStatus[] = ['new', 'reviewed', 'replied', 'archived'];
  readonly landingCount = computed(
    () => this.inquiryStore.inquiries().filter((entry: { sourcePage: 'landing' | 'school-management-system' }) => entry.sourcePage === 'landing').length,
  );
  readonly showcaseCount = computed(
    () =>
      this.inquiryStore
        .inquiries()
        .filter((entry: { sourcePage: 'landing' | 'school-management-system' }) => entry.sourcePage === 'school-management-system').length,
  );

  updateStatus(id: string, status: string): void {
    this.inquiryStore.updateStatus(id, status as InquiryStatus);
  }
}
