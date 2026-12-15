import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CurrentUser } from '@whiskmate/authz/domain';

@Component({
  selector: 'wm-signin',
  template: `
    <h2>Sign in</h2>
    <form (submit)="onSubmit($event, username.value, password.value)">
      <label>
        Username
        <input #username name="username" autocomplete="username" required />
      </label>
      <label>
        Password
        <input
          #password
          name="password"
          type="password"
          autocomplete="current-password"
          required
        />
      </label>
      @if (error()) {
        <p role="alert">Invalid username or password.</p>
      }
      <button type="submit">Sign in</button>
    </form>
  `,
  styles: `
    :host {
      display: block;
      padding: 1.5rem;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      max-width: 20rem;
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    [role='alert'] {
      color: #b00020;
      margin: 0;
    }
  `,
})
export class Signin {
  private _currentUser = inject(CurrentUser);
  private _router = inject(Router);

  error = signal(false);

  onSubmit(event: Event, username: string, password: string) {
    event.preventDefault();
    const success = this._currentUser.signIn({ username, password });
    this.error.set(!success);
    if (success) {
      this._router.navigateByUrl('/');
    }
  }
}
