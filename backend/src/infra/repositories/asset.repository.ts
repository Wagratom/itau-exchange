import { Asset } from "../../domain/entities/asset.entities";
import { AssetRepository } from "../../domain/ports/out/asset.repository";
import { pool } from "../database/postgres";

export class AssetRepositoryImpl implements AssetRepository {
  async save(asset: Asset): Promise<Asset> {
    await pool.query(
      `
      INSERT INTO assets (symbol, name, price)
      VALUES ($1, $2, $3)
      ON CONFLICT (symbol)
      DO UPDATE SET 
        name = EXCLUDED.name,
        price = EXCLUDED.price
      `,
      [asset.symbol, asset.name, asset.price],
    );

    return asset;
  }

  async findBySymbol(symbol: string): Promise<Asset | null> {
    const result = await pool.query(
      `
      SELECT symbol, name, price
      FROM assets
      WHERE symbol = $1
      `,
      [symbol],
    );

    if (result.rows.length === 0) return null;

    return Asset.fromPersistence(result.rows[0]);
  }

  async findAll(): Promise<Asset[]> {
    const result = await pool.query(
      `
      SELECT symbol, name, price
      FROM assets
      `,
    );

    return result.rows.map((row: any) => Asset.fromPersistence(row));
  }
}
