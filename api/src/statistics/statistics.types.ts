export type Month = BasePeriod & {
  month: string;
  closed: boolean;
};

export type BasePeriod = {
  total_income: string;
  total_expense: string;
  balance: string;
  saving_percentage: string | null;
};
