import { Asset } from "../../entities/asset.entities";

export interface AssetRepository {
  save(asset: Asset): Promise<Asset>;
  findBySymbol(symbol: string): Promise<Asset | null>;
  findAll(): Promise<Asset[]>;
}
