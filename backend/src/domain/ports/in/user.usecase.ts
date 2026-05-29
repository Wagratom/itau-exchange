import { Position } from "../../entities/position.entities";
import { User } from "../../entities/user.entities";

export interface UserUseCase {
  create(name: string): Promise<User>;
  getById(userId: string): Promise<User>;
  listPositions(userId: string): Promise<Position[]>;
  findByUserBySymbol(userId: string, symbol: string): Promise<Position>;
}
