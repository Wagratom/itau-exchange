import { pool } from "../database/postgres";
import { OrderRepository } from "../../domain/ports/out/order.repository";
import { injectable } from "tsyringe";
import { Order } from "../../domain/entities/order.entities";

@injectable()
export class OrderRepositoryImpl implements OrderRepository {
  async findById(orderId: string): Promise<Order | null> {
    const result = await pool.query("SELECT * FROM orders WHERE id = $1", [
      orderId,
    ]);

    if (result.rows.length === 0) return null;

    return Order.fromPersistence(result.rows[0]);
  }

  async save(order: Order): Promise<Order> {
    await pool.query(
      `
      INSERT INTO orders (
        id,
        user_id,
        symbol,
        type,
        quantity,
        price,
        status,
        created_at
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)

      ON CONFLICT (id)
      DO UPDATE SET
        status = EXCLUDED.status,
        price = EXCLUDED.price
      `,
      [
        order.id,
        order.userId,
        order.symbol,
        order.type,
        order.quantity,
        order.price,
        order.status,
        order.createdAt,
      ],
    );
    return order;
  }

  async cancel(orderId: string): Promise<void> {
    await pool.query("UPDATE orders SET status = 'CANCELED' WHERE id = $1", [
      orderId,
    ]);
  }

  async listByUserIdByStatus(userId: string, type: string): Promise<Order[]> {
    const result = await pool.query(
      "SELECT * FROM orders WHERE user_id = $1 AND status = $2",
      [userId, type]
    );

    return result.rows.map((row: any) => Order.fromPersistence(row));
  }

  async listByUserId(userId: string): Promise<Order[]> {
    const result = await pool.query("SELECT * FROM orders WHERE user_id = $1", [
      userId,
    ]);

    return result.rows.map((row: any) => Order.fromPersistence(row));
  }
}
