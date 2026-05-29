import { injectable } from "tsyringe";
import { User } from "../../domain/entities/user.entities";
import { UserRepository } from "../../domain/ports/out/user.repository";
import { pool } from "../database/postgres";

@injectable()
export class UserRepositoryImpl implements UserRepository {
  async findById(userId: string): Promise<User | null> {
    const result = await pool.query(
      `
        SELECT id, name
        FROM users
        WHERE id = $1
        `,
      [userId],
    );

    if (result.rows.length === 0) return null;

    return result.rows[0];
  }

  async save(user: User): Promise<User> {
    await pool.query(
      `
        INSERT INTO users (id, name)
        VALUES ($1, $2)
        ON CONFLICT (id)
        DO UPDATE SET name = EXCLUDED.name
        `,
      [user.id, user.name],
    );

    return user;
  }
}
