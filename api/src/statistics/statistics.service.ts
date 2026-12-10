import { Inject, Injectable } from '@nestjs/common';
import pg from 'pg';

@Injectable()
export class StatisticsService {
  private readonly pool: pg.Pool;

  constructor(@Inject(pg.Pool) pool: pg.Pool) {
    this.pool = pool;
  }

  async getOneYear(year: number) {
    const yearFrom = `${year}-01-01`;
    const yearTo = `${year}-12-31`;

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
        ROUND((total_income - total_expense) / NULLIF(total_income, 0), 2) * 100 AS saving_percentage
        FROM monthly
        ORDER BY month ASC
        `,
      [yearFrom, yearTo],
    );

    return { count: result.rowCount, data: result.rows };
  }
}
