import { injectable } from "tsyringe";
import { PositionRepository } from "../../domain/ports/out/position.repository";
import { pool } from "../database/postgres";
import { Position } from "../../domain/entities/position.entities";
import { UnavailableException } from "../../domain/exceptions/unavailable.exeption";

@injectable()
export class PositionRepositoryImpl implements PositionRepository {
  async find(userId: string, symbol: string): Promise<Position | null> {
    const result = await pool.query(
      `
      SELECT user_id, symbol, quantity, avg_price
      FROM positions
      WHERE user_id = $1 AND symbol = $2
      `,
      [userId, symbol],
    );

    if (result.rows.length === 0) return null;

    return Position.fromPersistence(result.rows[0]);
  }

  async listByUser(userId: string): Promise<Position[]> {
    const result = await pool.query(
      `
      SELECT user_id, symbol, quantity, avg_price
      FROM positions
      WHERE user_id = $1
      ORDER BY created_at DESC
      `,
      [userId],
    );

    return result.rows.map((row: any) => Position.fromPersistence(row))
  }

  async findByUserBySymbol(userId: string, symbol: string): Promise<Position | null> {
    const result = await pool.query(
      `
      SELECT user_id, symbol, quantity, avg_price
      FROM positions
      WHERE user_id = $1 AND symbol = $2
      ORDER BY created_at DESC
      `,
      [userId, symbol],
    );

    if (result.rows.length === 0) return null;
    return Position.fromPersistence(result.rows[0]);
  }


  async save(position: Position): Promise<void> {
    await pool.query(
      `
      INSERT INTO positions (user_id, symbol, quantity, avg_price)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (user_id, symbol)
      DO UPDATE SET
        quantity = positions.quantity + EXCLUDED.quantity,
        avg_price = (
          (positions.quantity * positions.avg_price + EXCLUDED.quantity * EXCLUDED.avg_price)
          / (positions.quantity + EXCLUDED.quantity)
        )
      `,
      [position.userId, position.symbol, position.getQuantity(), position.getAvgPrice()],
    );
  }

  async sell(userId: string, symbol: string, quantity: number): Promise<void> {
    const result = await pool.query(
      `
      UPDATE positions
      SET quantity = quantity - $1
      WHERE user_id = $2
        AND symbol = $3
        AND quantity >= $1
      `,
      [quantity, userId, symbol]
    );

    if (result.rowCount === 0) {
      throw new UnavailableException("Saldo insuficiente para venda");
    }
  }
}
