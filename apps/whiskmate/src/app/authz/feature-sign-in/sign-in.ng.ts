import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { CurrentUser } from '@whiskmate/authz/domain';

/**
 * @deprecated 🚧 work in progress
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'wm-sign-in',
  template: `
    <h2>Sign in</h2>
    <label>
      Username
      <input
        name="username"
        [value]="username()"
        (input)="username.set($any($event.target).value)"
      />
    </label>
    <button
      type="button"
      [disabled]="username().trim() === ''"
      (click)="signIn()"
    >
      Sign in
    </button>
  `,
  styles: `
    :host {
      display: block;
      padding: 1.5rem;
    }
  `,
})
export class SignIn {
  protected username = signal('');

  private _currentUser = inject(CurrentUser);
  private _router = inject(Router);

  protected async signIn(): Promise<void> {
    this._currentUser.signIn({ username: this.username().trim() });
    await this._router.navigate(['/']);
  }
}
