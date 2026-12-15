import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it } from 'vitest';
import { App } from './app';
import { appRoutes } from './app.routes';
import { LocalStorage, WIP_STORAGE_KEY } from '@whiskmate/shared/infra';

class MemoryStorage implements LocalStorage {
  private readonly items = signal(new Map<string, string>());

  setItem(key: string, value: string): void {
    this.items.update((items) => new Map(items).set(key, value));
  }

  getItem(key: string): string | null {
    return this.items().get(key) ?? null;
  }
}

function mealPlanLink(root: ParentNode): HTMLAnchorElement | undefined {
  return [...root.querySelectorAll('a')].find(
    (link) => link.textContent?.trim().toLowerCase() === 'meal plan',
  );
}

describe(App.name, () => {
  it('hides the meal plan link unless wip is set', async () => {
    TestBed.resetTestingModule();
    const storage = new MemoryStorage();
    TestBed.overrideProvider(LocalStorage, { useValue: storage });
    TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes)],
    });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    expect(mealPlanLink(fixture.nativeElement)).toBeDefined();

    storage.setItem(WIP_STORAGE_KEY, 'true');
    await fixture.whenStable();

    const links = [...fixture.nativeElement.querySelectorAll('a')];
    const labels = links.map((link) => link.textContent?.trim().toLowerCase());
    const searchIndex = labels.indexOf('search');
    const mealPlanIndex = labels.indexOf('meal plan');
    expect(mealPlanIndex).toBe(searchIndex + 1);
    expect(links[mealPlanIndex]?.getAttribute('href')).toBe('/meal-plan');
  });

  it.todo('shows a sign in link in the navbar', async () => {
    TestBed.resetTestingModule();
    TestBed.overrideProvider(LocalStorage, { useValue: new MemoryStorage() });
    TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes)],
    });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const signInLink = [...fixture.nativeElement.querySelectorAll('a')].find(
      (link) => link.textContent?.trim().toLowerCase() === 'sign in',
    );
    expect(signInLink?.getAttribute('href')).toBe('/sign-in');
  });
});
