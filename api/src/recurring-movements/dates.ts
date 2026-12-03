// normalize the date to the correct day given a specific month and year
export const occurrenceDate = (
  year: number,
  month: number,
  day: number,
): string => {
  const totalDays = daysInMonth(year, month);
  const occurrenceDay = Math.min(totalDays, day);

  return `${year}-${String(month).padStart(2, '0')}-${String(occurrenceDay).padStart(2, '0')}`;
};

export const daysInMonth = (year: number, month: number): number => {
  const total = new Date(year, month, 0).getDate();

  return total;
};
