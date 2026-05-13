import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'almirene-theme';

  readonly theme = signal<ThemeMode>(this.resolveInitialTheme());
  readonly isDark = computed(() => this.theme() === 'dark');

  constructor() {
    this.applyTheme(this.theme());
  }

  toggleTheme(): void {
    this.setTheme(this.isDark() ? 'light' : 'dark');
  }

  setTheme(theme: ThemeMode): void {
    this.theme.set(theme);
    this.persistTheme(theme);
    this.applyTheme(theme);
  }

  private resolveInitialTheme(): ThemeMode {
    const view = this.document.defaultView;

    if (!view) {
      return 'light';
    }

    try {
      const storedTheme = view.localStorage.getItem(this.storageKey);

      if (storedTheme === 'light' || storedTheme === 'dark') {
        return storedTheme;
      }
    } catch {
      return 'light';
    }

    const prefersDarkMode = view.matchMedia
      ? view.matchMedia('(prefers-color-scheme: dark)').matches
      : false;

    return prefersDarkMode ? 'dark' : 'light';
  }

  private persistTheme(theme: ThemeMode): void {
    const view = this.document.defaultView;

    if (!view) {
      return;
    }

    try {
      view.localStorage.setItem(this.storageKey, theme);
    } catch {
      // Ignore storage errors in private modes or restricted contexts.
    }
  }

  private applyTheme(theme: ThemeMode): void {
    const rootElement = this.document.documentElement;
    rootElement.setAttribute('data-theme', theme);
    rootElement.style.colorScheme = theme;
  }
}
