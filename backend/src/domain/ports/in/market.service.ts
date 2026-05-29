import { Asset } from "../../entities/asset.entities";

export interface QuotationResponse extends Asset {
  expires: number;
  price: number;
}

export interface MarketService {
  fetchQuotationList(): Promise<QuotationResponse[]>;
  fetchQuotationBySymbol(symbol: string): Promise<QuotationResponse>;
}
