import { generateToken, hashToken } from './token';

describe('generateToken', () => {
  it('produces a URL-safe token', () => {
    expect(generateToken()).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});

describe('hasToken', () => {
  it('hashes the same token to the same value', () => {
    expect(hashToken('testvalue')).toBe(hashToken('testvalue'));
  });
});
