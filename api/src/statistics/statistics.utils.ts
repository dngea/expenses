import { BasePeriod, Month } from './statistics.types.js';

export const getYearTotal = (months: Month[]): BasePeriod => {
  const yearMovements = months.reduce(
    (acc, month) => {
      if (month.closed) {
        return {
          total_income: acc.total_income + Number(month.total_income),
          total_expense: acc.total_expense + Number(month.total_expense),
        };
      }
      return acc;
    },
    { total_income: 0, total_expense: 0 },
  );

  const yearBalance = yearMovements.total_income - yearMovements.total_expense;

  const yearSavingPercentage =
    yearMovements.total_income === 0
      ? null
      : String(Math.round((yearBalance / yearMovements.total_income) * 100));

  return {
    total_income: yearMovements.total_income.toFixed(2),
    total_expense: yearMovements.total_expense.toFixed(2),
    balance: yearBalance.toFixed(2),
    saving_percentage: yearSavingPercentage,
  };
};
