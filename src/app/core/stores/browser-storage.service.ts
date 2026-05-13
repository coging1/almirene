import { Injectable } from '@angular/core';
import { deepClone } from '../utils/object.utils';

@Injectable({ providedIn: 'root' })
export class BrowserStorageService {
  private readonly isBrowser = typeof window !== 'undefined';

  readLocal<T>(key: string, fallback: T): T {
    if (!this.isBrowser) {
      return deepClone(fallback);
    }

    try {
      const rawValue = window.localStorage.getItem(key);
      return rawValue ? (JSON.parse(rawValue) as T) : deepClone(fallback);
    } catch {
      return deepClone(fallback);
    }
  }

  writeLocal<T>(key: string, value: T): void {
    if (!this.isBrowser) {
      return;
    }

    window.localStorage.setItem(key, JSON.stringify(value));
  }

  removeLocal(key: string): void {
    if (!this.isBrowser) {
      return;
    }

    window.localStorage.removeItem(key);
  }

  readSession<T>(key: string, fallback: T): T {
    if (!this.isBrowser) {
      return deepClone(fallback);
    }

    try {
      const rawValue = window.sessionStorage.getItem(key);
      return rawValue ? (JSON.parse(rawValue) as T) : deepClone(fallback);
    } catch {
      return deepClone(fallback);
    }
  }

  writeSession<T>(key: string, value: T): void {
    if (!this.isBrowser) {
      return;
    }

    window.sessionStorage.setItem(key, JSON.stringify(value));
  }

  removeSession(key: string): void {
    if (!this.isBrowser) {
      return;
    }

    window.sessionStorage.removeItem(key);
  }
}
