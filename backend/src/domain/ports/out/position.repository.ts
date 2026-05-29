import { Position } from "../../entities/position.entities";

export interface PositionRepository {
  find(userId: string, symbol: string): Promise<Position | null>;
  save(position: Position): Promise<void>;
  listByUser(userId: string): Promise<Position[]>;
  findByUserBySymbol(userId: string, symbol: string): Promise<Position | null>;
  sell(userId: string, symbol: string, quantity: number): Promise<void>
}
