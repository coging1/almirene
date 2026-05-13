import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SaasOffering } from '../../../core/models/app.models';
import { ClientStore } from '../../../core/stores/client.store';
import { SaasStore } from '../../../core/stores/saas.store';
import { SharedModalComponent } from '../../../shared/components/shared-modal/shared-modal.component';

@Component({
  selector: 'alm-our-saas-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SharedModalComponent],
  templateUrl: './our-saas-page.component.html',
  styleUrl: './our-saas-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OurSaasPageComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly saasStore = inject(SaasStore);
  readonly clientStore = inject(ClientStore);
  readonly message = signal('');
  readonly modalOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly enabledCount = computed(() => this.saasStore.offerings().filter((offering) => offering.enabled).length);
  readonly linkedClientCount = computed(() => this.clientStore.totalClients());

  readonly offeringForm = this.fb.group({
    name: ['', Validators.required],
    status: ['Planned', Validators.required],
    highlight: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(20)]],
    route: [''],
    ctaLabel: ['Learn more', Validators.required],
    enabled: [true],
  });

  openAddModal(): void {
    this.editingId.set(null);
    this.resetForm();
    this.modalOpen.set(true);
  }

  openEditModal(offering: SaasOffering): void {
    this.editingId.set(offering.id);
    this.offeringForm.reset({
      name: offering.name,
      status: offering.status,
      highlight: offering.highlight,
      description: offering.description,
      route: offering.route ?? '',
      ctaLabel: offering.ctaLabel,
      enabled: offering.enabled,
    });
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  submit(): void {
    if (this.offeringForm.invalid) {
      this.offeringForm.markAllAsTouched();
      this.message.set('Please complete the SaaS fields before saving.');
      return;
    }

    const value = this.offeringForm.getRawValue();
    const payload = {
      name: value.name.trim(),
      status: value.status.trim(),
      highlight: value.highlight.trim(),
      description: value.description.trim(),
      route: value.route.trim() || null,
      ctaLabel: value.ctaLabel.trim(),
      enabled: value.enabled,
    };

    const editingId = this.editingId();
    if (editingId) {
      this.saasStore.updateOffering(editingId, payload);
      this.message.set('SaaS offering updated. Landing-page product cards now use the latest catalog content.');
    } else {
      this.saasStore.addOffering(payload);
      this.message.set('SaaS offering added to the internal catalog and landing page.');
    }

    this.closeModal();
  }

  removeOffering(offering: SaasOffering): void {
    if (this.linkedClients(offering.id) > 0) {
      this.message.set('This SaaS is already linked to client entries. Edit it instead of removing it.');
      return;
    }

    const confirmed = typeof window === 'undefined'
      ? true
      : window.confirm(`Remove ${offering.name} from the SaaS catalog?`);

    if (!confirmed) {
      return;
    }

    this.saasStore.removeOffering(offering.id);
    this.message.set('SaaS offering removed from the internal catalog.');
  }

  resetCatalog(): void {
    const confirmed = typeof window === 'undefined'
      ? true
      : window.confirm('Restore the default SaaS catalog?');

    if (!confirmed) {
      return;
    }

    this.saasStore.resetToDefaults();
    this.message.set('Default SaaS catalog restored.');
  }

  linkedClients(offeringId: string): number {
    return this.clientStore.clients().filter((client) => client.saasProductId === offeringId).length;
  }

  private resetForm(): void {
    this.offeringForm.reset({
      name: '',
      status: 'Planned',
      highlight: '',
      description: '',
      route: '',
      ctaLabel: 'Learn more',
      enabled: true,
    });
  }
}
