/**
 * Test users of the public Swag Labs demo shop (https://www.saucedemo.com).
 * The demo password is published on the shop's own login page; it can be
 * overridden with an environment variable, as you would for a real system.
 */
export const PASSWORD = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

export const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
} as const;

/** Negative login cases, run as one data-driven test each. */
export const invalidLogins = [
  { title: 'locked-out user', username: USERS.lockedOut, password: PASSWORD, error: 'Sorry, this user has been locked out.' },
  { title: 'wrong password', username: USERS.standard, password: 'wrong_password', error: 'Username and password do not match any user in this service' },
  { title: 'unknown user', username: 'unknown_user', password: PASSWORD, error: 'Username and password do not match any user in this service' },
  { title: 'empty username', username: '', password: PASSWORD, error: 'Username is required' },
  { title: 'empty password', username: USERS.standard, password: '', error: 'Password is required' },
];
