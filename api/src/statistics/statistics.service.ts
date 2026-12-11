import { Inject, Injectable } from '@nestjs/common';
import pg from 'pg';
import { Month } from './statistics.types.js';
import { getYearTotal } from './statistics.utils.js';

@Injectable()
export class StatisticsService {
  private readonly pool: pg.Pool;

  constructor(@Inject(pg.Pool) pool: pg.Pool) {
    this.pool = pool;
  }

  async getOneYear(year: number) {
    const yearFrom = `${year}-01-01`;
    const yearTo = `${year}-12-31`;
    const date = new Date();

    const result = await this.pool.query(
      `
      WITH monthly AS (
        SELECT
            EXTRACT(MONTH FROM movements.spent_at) AS month,
            COALESCE(SUM(movements.amount) FILTER (WHERE categories.type = 'expense'), 0) AS total_expense,
            COALESCE(SUM(movements.amount) FILTER (WHERE categories.type = 'income'), 0) AS total_income
        FROM movements JOIN categories ON categories.id = movements.category_id
        WHERE movements.spent_at >= $1 AND movements.spent_at <= $2
        GROUP BY month
        )
        SELECT 
        month,
        total_income,
        total_expense,
        total_income - total_expense AS balance,
        ROUND((total_income - total_expense) / NULLIF(total_income, 0) * 100)  AS saving_percentage
        FROM monthly
        ORDER BY month ASC
        `,
      [yearFrom, yearTo],
    );

    const monthArray = Array.from({ length: 12 }).map((_, i) => i + 1);

    const months: Month[] = monthArray.map((month) => {
      const row = result.rows.find((row) => Number(row.month) === month);

      // is month finished?
      const rowMonthIndex = year * 12 + month;
      const currentMonthIndex = date.getFullYear() * 12 + (date.getMonth() + 1);
      const isClosed = rowMonthIndex < currentMonthIndex;

      if (!row) {
        return {
          month: String(month),
          total_income: '0',
          total_expense: '0',
          balance: '0',
          saving_percentage: null,
          closed: isClosed,
        };
      }

      return {
        ...row,
        closed: isClosed,
      };
    });

    const yearTotal = getYearTotal(months);

    return { months, yearTotal };
  }
}
