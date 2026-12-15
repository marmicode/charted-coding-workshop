import { TestBed } from '@angular/core/testing';
import { describe, it } from 'vitest';
import { LocalStorage } from '@whiskmate/shared/infra';
import { CurrentUser } from './user';

class MemoryStorage implements LocalStorage {
  private readonly items = new Map<string, string>();

  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }

  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
}

function injectCurrentUser(storage: LocalStorage): CurrentUser {
  TestBed.resetTestingModule();
  TestBed.overrideProvider(LocalStorage, { useValue: storage });
  return TestBed.inject(CurrentUser);
}

describe(CurrentUser.name, () => {
  it.todo('signs in and remembers the user after reload', () => {
    const storage = new MemoryStorage();
    const currentUser = injectCurrentUser(storage);

    currentUser.signIn({ username: 'younes' });

    expect(currentUser.user()).toEqual({ username: 'younes', roles: [] });

    const reloadedUser = injectCurrentUser(storage);

    expect(reloadedUser.user()).toEqual({ username: 'younes', roles: [] });
  });
});
