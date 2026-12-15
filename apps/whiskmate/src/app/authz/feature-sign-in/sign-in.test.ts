import { describe, it } from 'vitest';
import { SignIn } from './sign-in.ng';

describe(SignIn.name, () => {
  it.todo('disables sign in until a username is entered', () => {
    // Mount SignIn.
    // Assert the "Sign in" button is disabled.
    // Type "younes" in the username field.
    // Assert the "Sign in" button is enabled.
  });

  it.todo('signs in with the entered username', () => {
    // Mount SignIn with the router.
    // Type "younes" in the username field.
    // Click "Sign in".
    // Assert CurrentUser.user() has username "younes".
    // Assert the router navigated to "/".
  });
});
