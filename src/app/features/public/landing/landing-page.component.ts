import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { InquiryType, NavLink } from '../../../core/models/app.models';
import { InquiryStore } from '../../../core/stores/inquiry.store';
import { SaasStore } from '../../../core/stores/saas.store';
import { SiteContentStore } from '../../../core/stores/site-content.store';
import { PublicFooterComponent } from '../../../shared/components/public-footer/public-footer.component';
import { PublicHeaderComponent } from '../../../shared/components/public-header/public-header.component';
import { FadeInOnScrollDirective } from '../../../shared/directives/fade-in-on-scroll.directive';

@Component({
  selector: 'alm-landing-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PublicHeaderComponent,
    PublicFooterComponent,
    FadeInOnScrollDirective,
  ],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingPageComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly siteContentStore = inject(SiteContentStore);
  private readonly inquiryStore = inject(InquiryStore);
  private readonly saasStore = inject(SaasStore);

  readonly headerLinks: readonly NavLink[] = [
    { label: 'Home', fragment: 'home' },
    { label: 'Products', fragment: 'products' },
    { label: 'Contact Us', fragment: 'contact' },
    { label: 'Inquire', fragment: 'inquire' },
  ];

  readonly settings = computed(() => this.siteContentStore.settings());
  readonly saasOfferings = this.saasStore.activeOfferings;
  readonly submissionMessage = signal('');

  readonly inquiryForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    organization: [''],
    phone: [''],
    inquiryType: ['custom' as InquiryType, Validators.required],
    message: ['', [Validators.required, Validators.minLength(20)]],
  });

  submitInquiry(): void {
    if (this.inquiryForm.invalid) {
      this.inquiryForm.markAllAsTouched();
      return;
    }

    const formValue = this.inquiryForm.getRawValue();
    this.inquiryStore.submitPublicInquiry({
      sourcePage: 'landing',
      inquiryType: formValue.inquiryType,
      name: formValue.name.trim(),
      email: formValue.email.trim(),
      organization: formValue.organization.trim(),
      phone: formValue.phone.trim(),
      message: formValue.message.trim(),
    });

    this.inquiryForm.reset({
      name: '',
      email: '',
      organization: '',
      phone: '',
      inquiryType: 'custom',
      message: '',
    });
    this.submissionMessage.set('Your inquiry has been saved for review in the internal portal.');
  }
}
