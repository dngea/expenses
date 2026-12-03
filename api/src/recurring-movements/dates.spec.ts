import { occurrenceDate } from './dates.js';

describe('Normalize dates in calendar', () => {
  it.each([
    { year: 2027, month: 3, day: 2, expected: '2027-03-02' }, // normal day
    { year: 2027, month: 2, day: 31, expected: '2027-02-28' }, // February, common year
    { year: 2028, month: 2, day: 31, expected: '2028-02-29' }, // February, leap year
    { year: 2027, month: 4, day: 31, expected: '2027-04-30' }, // 30-day month
    { year: 2027, month: 3, day: 1, expected: '2027-03-01' }, // pads the day
    { year: 2027, month: 1, day: 31, expected: '2027-01-31' }, // pads the month
    { year: 2027, month: 12, day: 31, expected: '2027-12-31' }, // December
  ])('($year, $month, $day) -> $expected', ({ year, month, day, expected }) => {
    // "like a template string" from vitest library and then normal function to extract from object
    // it("(2028, 2, 31) → 2028-02-29", () => {})
    expect(occurrenceDate(year, month, day)).toBe(expected);
  });
});
