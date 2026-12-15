import { describe, it } from 'vitest';
import { CurrentUser } from './user';

describe(CurrentUser.name, () => {
  it.todo('signs in and remembers the user after reload', () => {
    // Arrange an empty LocalStorage.
    // Call signIn({ username: 'younes' }).
    // Assert user() is { username: 'younes', roles: [] }.
    // Construct a new CurrentUser with the same LocalStorage.
    // Assert user() is still { username: 'younes', roles: [] }.
  });
});
