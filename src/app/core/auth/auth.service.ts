import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthSession } from '../models/app.models';
import { BrowserStorageService } from '../stores/browser-storage.service';
import { STORAGE_KEYS } from '../stores/seed-data';
import { createId } from '../utils/object.utils';
import { environment } from '../../../environment/environment';

const DEFAULT_DISPLAY_NAME = 'ALMIRENE DX Internal';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(BrowserStorageService);

  private readonly sessionState = signal<AuthSession | null>(this.restoreSession());

  readonly session = computed(() => this.sessionState());
  readonly currentUser = computed(
    () => this.sessionState()?.displayName ?? environment.mockAuth?.displayName ?? DEFAULT_DISPLAY_NAME,
  );
  readonly isAuthenticated = computed(() => this.isSessionValid());


  login(email: string, password: string): boolean {
    const normalizedEmail = email.trim().toLowerCase();
    const mockAuth = environment.mockAuth;
    const credentialDigest = mockAuth
      ? this.createCredentialDigest(normalizedEmail, password, mockAuth.salt)
      : null;
    const isValidUser =
      environment.useMockAuth &&
      !!mockAuth &&
      normalizedEmail === mockAuth.email &&
      credentialDigest === mockAuth.credentialDigest;

    if (!isValidUser || !mockAuth) {
      return false;
    }

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + environment.sessionTimeoutMinutes * 60 * 1000,
    );

    const session: AuthSession = {
      email: normalizedEmail,
      displayName: mockAuth.displayName,
      issuedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      token: createId('mock-token'),
    };

    this.sessionState.set(session);
    this.storage.writeSession(STORAGE_KEYS.authSession, session);
    return true;
  }

  logout(): void {
    this.sessionState.set(null);
    this.storage.removeSession(STORAGE_KEYS.authSession);
  }

  isSessionValid(): boolean {
    const session = this.sessionState();
    if (!session) {
      return false;
    }

    if (new Date(session.expiresAt) <= new Date()) {
      this.logout();
      return false;
    }

    return true;
  }

  getAccessToken(): string | null {
    return this.isSessionValid() ? this.sessionState()?.token ?? null : null;
  }

  private restoreSession(): AuthSession | null {
    const session = this.storage.readSession(
      STORAGE_KEYS.authSession,
      null as AuthSession | null,
    );

    if (!session) {
      return null;
    }

    if (new Date(session.expiresAt) <= new Date()) {
      this.storage.removeSession(STORAGE_KEYS.authSession);
      return null;
    }

    return session;
  }

  private createCredentialDigest(email: string, secret: string, salt: string): string {
    const payload = `${email}|${secret}|${salt}`;
    let hash = 0x811c9dc5;

    for (let index = 0; index < payload.length; index += 1) {
      hash ^= payload.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193);
    }

    return (hash >>> 0).toString(16).padStart(8, '0');
  }
}
