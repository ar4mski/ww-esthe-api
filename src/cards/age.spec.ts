import { isAdult } from './age';

describe('isAdult', () => {
  it('is adult on the 18th birthday', () => {
    expect(isAdult('1993-09-15', new Date('2011-09-15T10:00:00+01:00'))).toBe(
      true,
    );
  });
  it('is adult the day after the 18th birthday', () => {
    expect(isAdult('1993-09-15', new Date('2011-09-16T10:00:00+01:00'))).toBe(
      true,
    );
  });
  it('is not adult the day before the 18th birthday', () => {
    expect(isAdult('1993-09-15', new Date('2011-09-14T10:00:00+01:00'))).toBe(
      false,
    );
  });

  describe('midnight & timezone', () => {
    it('uses the Polish date of the appointment in winter', () => {
      expect(
        isAdult('1993-12-15', new Date('2011-12-14T23:15:00Z')), // it's 2011-12-15T00:15:00+01:00 (polish time)
      ).toBe(true);
    });
    it('uses the Polish date of the appointment in summer', () => {
      expect(
        isAdult('1993-09-15', new Date('2011-09-14T22:15:00Z')), // it's 2011-09-15T00:15:00+02:00 (polish time)
      ).toBe(true);
    });
  });
});
