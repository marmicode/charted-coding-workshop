import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, it } from 'vitest';
import { CurrentUser } from '@whiskmate/authz/domain';
import { LocalStorage } from '@whiskmate/shared/infra';
import { SignIn } from './sign-in.ng';

class MemoryStorage implements LocalStorage {
  private readonly items = new Map<string, string>();

  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }

  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
}

async function mountSignIn() {
  TestBed.resetTestingModule();
  TestBed.overrideProvider(LocalStorage, { useValue: new MemoryStorage() });
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: '**', children: [] }])],
  });
  const fixture = TestBed.createComponent(SignIn);
  await fixture.whenStable();
  return fixture;
}

function usernameInput(root: ParentNode): HTMLInputElement | null {
  return root.querySelector('input[name="username"]');
}

function signInButton(root: ParentNode): HTMLButtonElement | undefined {
  return [...root.querySelectorAll('button')].find(
    (button) => button.textContent?.trim().toLowerCase() === 'sign in',
  );
}

async function typeUsername(
  fixture: Awaited<ReturnType<typeof mountSignIn>>,
  username: string,
) {
  const input = usernameInput(fixture.nativeElement);
  if (input == null) {
    throw new Error('Username field not found.');
  }
  input.value = username;
  input.dispatchEvent(new Event('input'));
  await fixture.whenStable();
}

describe(SignIn.name, () => {
  it.todo('disables sign in until a username is entered', async () => {
    const fixture = await mountSignIn();

    expect(signInButton(fixture.nativeElement)?.disabled).toBe(true);

    await typeUsername(fixture, 'younes');

    expect(signInButton(fixture.nativeElement)?.disabled).toBe(false);
  });

  it.todo('signs in with the entered username', async () => {
    const fixture = await mountSignIn();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/sign-in');

    await typeUsername(fixture, 'younes');
    signInButton(fixture.nativeElement)?.click();
    await fixture.whenStable();

    expect(TestBed.inject(CurrentUser).user()?.username).toBe('younes');
    expect(router.url).toBe('/');
  });
});
