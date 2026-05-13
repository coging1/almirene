import { Injectable, computed, inject, signal } from '@angular/core';
import { PublicSiteSettings } from '../models/app.models';
import { deepClone } from '../utils/object.utils';
import { BrowserStorageService } from './browser-storage.service';
import { DEFAULT_SITE_SETTINGS, STORAGE_KEYS } from './seed-data';

@Injectable({ providedIn: 'root' })
export class SiteContentStore {
  private readonly storage = inject(BrowserStorageService);

  private readonly state = signal<PublicSiteSettings>(
    this.storage.readLocal(STORAGE_KEYS.siteSettings, DEFAULT_SITE_SETTINGS),
  );

  readonly settings = computed(() => this.state());


  save(next: PublicSiteSettings): void {
    const snapshot = deepClone(next);
    this.state.set(snapshot);
    this.storage.writeLocal(STORAGE_KEYS.siteSettings, snapshot);
  }

  resetToDefaults(): void {
    this.save(DEFAULT_SITE_SETTINGS);
  }
}
