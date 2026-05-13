import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavLink } from '../../../core/models/app.models';
import { InquiryStore } from '../../../core/stores/inquiry.store';
import { SiteContentStore } from '../../../core/stores/site-content.store';
import { PublicFooterComponent } from '../../../shared/components/public-footer/public-footer.component';
import { PublicHeaderComponent } from '../../../shared/components/public-header/public-header.component';
import { FadeInOnScrollDirective } from '../../../shared/directives/fade-in-on-scroll.directive';

@Component({
  selector: 'alm-school-showcase-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PublicHeaderComponent,
    PublicFooterComponent,
    FadeInOnScrollDirective,
  ],
  templateUrl: './school-showcase-page.component.html',
  styleUrl: './school-showcase-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchoolShowcasePageComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly siteContentStore = inject(SiteContentStore);
  private readonly inquiryStore = inject(InquiryStore);

  readonly headerLinks: readonly NavLink[] = [
    { label: 'Overview', fragment: 'overview' },
    { label: 'Features', fragment: 'features' },
    { label: 'Modules', fragment: 'modules' },
    { label: 'Schools', fragment: 'schools' },
    { label: 'Security', fragment: 'security' },
    { label: 'Contact', fragment: 'contact' },
  ];

  readonly settings = computed(() => this.siteContentStore.settings());
  readonly submissionMessage = signal('');

  readonly demoForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    organization: ['', [Validators.required]],
    phone: [''],
    message: ['', [Validators.required, Validators.minLength(20)]],
  });

  submitDemoInquiry(): void {
    if (this.demoForm.invalid) {
      this.demoForm.markAllAsTouched();
      return;
    }

    const formValue = this.demoForm.getRawValue();
    this.inquiryStore.submitPublicInquiry({
      sourcePage: 'school-management-system',
      inquiryType: 'demo',
      name: formValue.name.trim(),
      email: formValue.email.trim(),
      organization: formValue.organization.trim(),
      phone: formValue.phone.trim(),
      message: formValue.message.trim(),
    });

    this.demoForm.reset({
      name: '',
      email: '',
      organization: '',
      phone: '',
      message: '',
    });
    this.submissionMessage.set('Your demo request has been captured for the ALMIRENE DX inquiry queue.');
  }
}
