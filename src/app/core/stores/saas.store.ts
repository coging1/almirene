import { Injectable, computed, inject, signal } from '@angular/core';
import { SaasOffering, SCHOOL_MANAGEMENT_PRODUCT_ID } from '../models/app.models';
import { createId, deepClone } from '../utils/object.utils';
import { BrowserStorageService } from './browser-storage.service';
import { DEFAULT_SAAS_OFFERINGS, STORAGE_KEYS } from './seed-data';

interface LegacyLandingProduct {
  id?: string;
  name?: string;
  status?: string;
  highlight?: string;
  description?: string;
  route?: string | null;
  ctaLabel?: string;
  enabled?: boolean;
}

interface SaasCatalogSnapshot {
  offerings: SaasOffering[];
  migrated: boolean;
}

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || createId('saas');
}

function resolveLegacyId(product: LegacyLandingProduct): string {
  const route = (product.route ?? '').trim();
  const name = (product.name ?? '').trim().toLowerCase();

  if (product.id) {
    return product.id;
  }

  if (route === '/school-management-system' || name.includes('school management')) {
    return SCHOOL_MANAGEMENT_PRODUCT_ID;
  }

  if (name.includes('client operations')) {
    return 'client-operations-portal';
  }

  if (name.includes('service desk')) {
    return 'service-desk-workspace';
  }

  if (name.includes('custom saas')) {
    return 'custom-saas';
  }

  return slugifyName(product.name ?? 'new-saas');
}

function normalizeOfferings(offerings: SaasOffering[]): SaasOffering[] {
  return offerings.map((offering, index) => ({
    id: offering.id || slugifyName(offering.name || `saas-${index + 1}`),
    name: offering.name?.trim() || `SaaS ${index + 1}`,
    status: offering.status?.trim() || 'Planned',
    highlight: offering.highlight?.trim() || 'Short product highlight',
    description: offering.description?.trim() || 'Describe the solution and who it serves.',
    route: offering.route?.trim() || null,
    ctaLabel: offering.ctaLabel?.trim() || 'Learn more',
    enabled: offering.enabled ?? true,
  }));
}

function loadInitialOfferings(storage: BrowserStorageService): SaasCatalogSnapshot {
  const savedOfferings = storage.readLocal<SaasOffering[] | null>(STORAGE_KEYS.saasCatalog, null);
  if (savedOfferings?.length) {
    return {
      offerings: normalizeOfferings(savedOfferings),
      migrated: false,
    };
  }

  const legacySettings = storage.readLocal<
    | {
        landing?: {
          products?: LegacyLandingProduct[];
        };
      }
    | null
  >(STORAGE_KEYS.siteSettings, null);

  const legacyProducts = legacySettings?.landing?.products;
  if (legacyProducts?.length) {
    const migratedOfferings = normalizeOfferings(
      legacyProducts.map((product) => ({
        id: resolveLegacyId(product),
        name: product.name?.trim() || 'New product',
        status: product.status?.trim() || 'Planned',
        highlight: product.highlight?.trim() || 'Short product highlight',
        description: product.description?.trim() || 'Describe the solution and who it serves.',
        route: product.route?.trim() || null,
        ctaLabel: product.ctaLabel?.trim() || 'Learn more',
        enabled: product.enabled ?? true,
      })),
    );

    return {
      offerings: migratedOfferings,
      migrated: true,
    };
  }

  return {
    offerings: deepClone(DEFAULT_SAAS_OFFERINGS),
    migrated: false,
  };
}

@Injectable({ providedIn: 'root' })
export class SaasStore {
  private readonly storage = inject(BrowserStorageService);
  private readonly initialSnapshot = loadInitialOfferings(this.storage);

  private readonly state = signal<SaasOffering[]>(this.initialSnapshot.offerings);

  readonly offerings = computed(() => [...this.state()].sort((left, right) => left.name.localeCompare(right.name)));
  readonly activeOfferings = computed(() => this.offerings().filter((offering) => offering.enabled));

  constructor() {
    if (this.initialSnapshot.migrated) {
      this.persist(this.initialSnapshot.offerings);
    }
  }

  getById(id: string): SaasOffering | undefined {
    return this.state().find((offering) => offering.id === id);
  }

  labelFor(id: string): string {
    return this.getById(id)?.name ?? 'Unknown SaaS';
  }

  addOffering(offering: Omit<SaasOffering, 'id'>): void {
    const next = deepClone(this.state());
    next.unshift({
      ...offering,
      id: this.ensureUniqueId(slugifyName(offering.name)),
      route: offering.route?.trim() || null,
    });
    this.persist(next);
  }

  updateOffering(id: string, changes: Partial<Omit<SaasOffering, 'id'>>): void {
    const next = this.state().map((offering) =>
      offering.id === id
        ? {
            ...offering,
            ...changes,
            name: changes.name?.trim() || offering.name,
            status: changes.status?.trim() || offering.status,
            highlight: changes.highlight?.trim() || offering.highlight,
            description: changes.description?.trim() || offering.description,
            ctaLabel: changes.ctaLabel?.trim() || offering.ctaLabel,
            route: changes.route !== undefined ? changes.route?.trim() || null : offering.route,
          }
        : offering,
    );
    this.persist(next);
  }

  removeOffering(id: string): void {
    const next = this.state().filter((offering) => offering.id !== id);
    this.persist(next);
  }

  resetToDefaults(): void {
    this.persist(DEFAULT_SAAS_OFFERINGS);
  }

  private ensureUniqueId(baseId: string): string {
    if (!this.state().some((offering) => offering.id === baseId)) {
      return baseId;
    }

    return `${baseId}-${Math.floor(Math.random() * 10000)}`;
  }

  private persist(offerings: SaasOffering[]): void {
    const snapshot = normalizeOfferings(offerings);
    this.state.set(snapshot);
    this.storage.writeLocal(STORAGE_KEYS.saasCatalog, snapshot);
  }
}
