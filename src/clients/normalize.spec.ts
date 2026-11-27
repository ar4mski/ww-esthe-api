import { normalizeEmail, normalizePhone } from './normalize';

describe('normalizePhone', () => {
  it('formats a Polish number without a country code', () => {
    expect(normalizePhone('600 100 300')).toBe('+48600100300');
  });

  it('removes spaces from the number', () => {
    expect(normalizePhone('+48 600 100 300')).toBe('+48600100300');
  });

  it('removes dashes from the number', () => {
    expect(normalizePhone('+48-600-100-300')).toBe('+48600100300');
  });
});

describe('normalizeEmail', () => {
  it('converts uppercase letters to lowercase', () => {
    expect(normalizeEmail('Test@test.com')).toBe('test@test.com');
  });

  it('trims leading and trailing whitespace', () => {
    expect(normalizeEmail(' test@test.com   ')).toBe('test@test.com');
  });
});
