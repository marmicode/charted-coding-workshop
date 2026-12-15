import { computed, inject, Injectable, signal } from '@angular/core';
import { type User as UserProfile } from '@whiskmate/authz/model';
import { LocalStorage } from '@whiskmate/shared/infra';

const USER_STORAGE_KEY = 'whiskmate:user';

/**
 * Demo accounts: this app has no backend, so credentials are checked client-side.
 */
const ACCOUNTS: Record<string, { password: string; user: UserProfile }> = {
  cook: { password: 'whiskmate', user: { username: 'cook', roles: ['admin'] } },
};

@Injectable({ providedIn: 'root' })
export class CurrentUser {
  private _localStorage = inject(LocalStorage);
  private _user = signal<UserProfile | null>(this._loadUser());

  user = this._user.asReadonly();

  isSignedIn = computed(() => this._user() != null);

  isAdmin = computed(() => {
    const roles = this._user()?.roles ?? [];
    return roles.includes('admin');
  });

  signIn({ username, password }: { username: string; password: string }) {
    const account = ACCOUNTS[username];
    if (account == null || account.password !== password) {
      return false;
    }

    this._localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(account.user));
    this._user.set(account.user);
    return true;
  }

  signOut() {
    this._localStorage.removeItem(USER_STORAGE_KEY);
    this._user.set(null);
  }

  private _loadUser(): UserProfile | null {
    const storedValue = this._localStorage.getItem(USER_STORAGE_KEY);

    if (storedValue == null) {
      return null;
    }

    try {
      return JSON.parse(storedValue) as UserProfile;
    } catch {
      return null;
    }
  }
}
