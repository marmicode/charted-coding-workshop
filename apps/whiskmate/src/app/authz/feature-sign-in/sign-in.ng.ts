import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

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
    <button type="button" [disabled]="username().trim() === ''">Sign in</button>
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
}
