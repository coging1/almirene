import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { PublicSiteSettings, SchoolPartner, TextCard } from '../../../core/models/app.models';
import { SiteContentStore } from '../../../core/stores/site-content.store';

@Component({
  selector: 'alm-settings-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly siteContentStore = inject(SiteContentStore);

  readonly message = signal('');
  form = this.buildForm(this.siteContentStore.settings());

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set('Please complete the required fields before saving.');
      return;
    }

    this.siteContentStore.save(this.form.getRawValue() as PublicSiteSettings);
    this.message.set('Public site settings saved. Refresh the public pages to confirm the updated content.');
  }

  reloadSaved(): void {
    this.form = this.buildForm(this.siteContentStore.settings());
    this.message.set('Reloaded the last saved settings from browser storage.');
  }

  resetToDefaults(): void {
    this.siteContentStore.resetToDefaults();
    this.reloadSaved();
    this.message.set('Restored the seeded default content.');
  }

  landingBadges(): FormArray<FormControl<string>> {
    return this.form.get('landing.badges') as FormArray<FormControl<string>>;
  }

  showcaseBadges(): FormArray<FormControl<string>> {
    return this.form.get('schoolShowcase.heroBadges') as FormArray<FormControl<string>>;
  }

  featureCards(): FormArray<FormGroup> {
    return this.form.get('schoolShowcase.featureCards') as FormArray<FormGroup>;
  }

  moduleCards(): FormArray<FormGroup> {
    return this.form.get('schoolShowcase.modules') as FormArray<FormGroup>;
  }

  schoolCards(): FormArray<FormGroup> {
    return this.form.get('schoolShowcase.schools') as FormArray<FormGroup>;
  }

  securityCards(): FormArray<FormGroup> {
    return this.form.get('schoolShowcase.securityCards') as FormArray<FormGroup>;
  }

  addLandingBadge(): void {
    this.landingBadges().push(this.textControl('New badge'));
  }

  addShowcaseBadge(): void {
    this.showcaseBadges().push(this.textControl('New badge'));
  }

  addFeatureCard(): void {
    this.featureCards().push(this.buildTextCardGroup({ title: 'New feature', body: 'Describe the feature here.' }));
  }

  addModuleCard(): void {
    this.moduleCards().push(this.buildTextCardGroup({ title: 'New module', body: 'Describe the user module here.' }));
  }

  addSchoolCard(): void {
    this.schoolCards().push(this.buildSchoolGroup({ name: 'New school', logo: 'assets/schools/school-1.svg' }));
  }

  addSecurityCard(): void {
    this.securityCards().push(this.buildTextCardGroup({ title: 'New security item', body: 'Describe the security or reliability point here.' }));
  }

  removeArrayItem(array: FormArray, index: number): void {
    array.removeAt(index);
  }

  private buildForm(settings: PublicSiteSettings): FormGroup {
    return this.fb.group({
      brand: this.fb.group({
        companyName: [settings.brand.companyName, [Validators.required]],
        motto: [settings.brand.motto, [Validators.required]],
        mission: [settings.brand.mission, [Validators.required]],
        vision: [settings.brand.vision, [Validators.required]],
        email: [settings.brand.email, [Validators.required, Validators.email]],
        businessHours: [settings.brand.businessHours, [Validators.required]],
        facebookUrl: [settings.brand.facebookUrl, [Validators.required]],
        instagramUrl: [settings.brand.instagramUrl, [Validators.required]],
      }),
      landing: this.fb.group({
        heroTitle: [settings.landing.heroTitle, [Validators.required]],
        heroSubtitle: [settings.landing.heroSubtitle, [Validators.required]],
        heroNote: [settings.landing.heroNote, [Validators.required]],
        badges: this.buildTextArray(settings.landing.badges),
        contactTitle: [settings.landing.contactTitle, [Validators.required]],
        contactText: [settings.landing.contactText, [Validators.required]],
        contactBestFor: [settings.landing.contactBestFor, [Validators.required]],
        inquiryTitle: [settings.landing.inquiryTitle, [Validators.required]],
        inquiryText: [settings.landing.inquiryText, [Validators.required]],
      }),
      schoolShowcase: this.fb.group({
        heroTitle: [settings.schoolShowcase.heroTitle, [Validators.required]],
        heroText: [settings.schoolShowcase.heroText, [Validators.required]],
        heroNote: [settings.schoolShowcase.heroNote, [Validators.required]],
        heroBadges: this.buildTextArray(settings.schoolShowcase.heroBadges),
        featureCards: this.fb.array(
          settings.schoolShowcase.featureCards.map((entry) => this.buildTextCardGroup(entry)),
        ),
        modules: this.fb.array(
          settings.schoolShowcase.modules.map((entry) => this.buildTextCardGroup(entry)),
        ),
        schools: this.fb.array(
          settings.schoolShowcase.schools.map((entry) => this.buildSchoolGroup(entry)),
        ),
        securityCards: this.fb.array(
          settings.schoolShowcase.securityCards.map((entry) => this.buildTextCardGroup(entry)),
        ),
        standoutTitle: [settings.schoolShowcase.standoutTitle, [Validators.required]],
        standoutText: [settings.schoolShowcase.standoutText, [Validators.required]],
        fitTitle: [settings.schoolShowcase.fitTitle, [Validators.required]],
        fitText: [settings.schoolShowcase.fitText, [Validators.required]],
        contactTitle: [settings.schoolShowcase.contactTitle, [Validators.required]],
        contactText: [settings.schoolShowcase.contactText, [Validators.required]],
      }),
    });
  }

  private buildTextArray(values: string[]): FormArray<FormControl<string>> {
    return this.fb.array(values.map((value) => this.textControl(value)));
  }

  private textControl(value = ''): FormControl<string> {
    return this.fb.nonNullable.control(value, Validators.required);
  }

  private buildTextCardGroup(card: TextCard): FormGroup {
    return this.fb.group({
      title: [card.title, [Validators.required]],
      body: [card.body, [Validators.required]],
    });
  }

  private buildSchoolGroup(card: SchoolPartner): FormGroup {
    return this.fb.group({
      name: [card.name, [Validators.required]],
      logo: [card.logo, [Validators.required]],
    });
  }
}
