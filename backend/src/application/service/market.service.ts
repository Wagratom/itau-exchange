import { inject, injectable } from "tsyringe";
import { Asset } from "../../domain/entities/asset.entities";
import { UnavailableException } from "../../domain/exceptions/unavailable.exeption";
import { AssetRepository } from "../../domain/ports/out/asset.repository";
import { MarketService } from "../../domain/ports/in/market.service";

interface QuotationResponse extends Asset {
  expires: number;
}

@injectable()
export class MarketServiceImpl implements MarketService {
  private readonly cache = new Map<string, QuotationResponse>();

  private readonly BASE_URL =
    process.env.BASE_URL_MARKET || "http://localhost:3001/quotations";

  private readonly TTL = Number(process.env.TTL_CACHED) || 5000;

  constructor(
    @inject("AssetRepository")
    private readonly assetRepository: AssetRepository,
  ) {}

  private async fetchWithRetry<T>(url: string,timeoutMs = 2000): Promise<T | null> {
    let retry = 0;

    while (retry < 3) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const res = await fetch(url, { signal: controller.signal });

        if (res.status === 404) {
          return null;
        }

        if (!res.ok) {
          retry++;
          continue;
        }

        return await res.json();
      } catch (error: any) {
        retry++;
      } finally {
        clearTimeout(timeout);
      }
    }

    return null;
  }

  async wrapperFetchQuotationBySymbol<T>(symbol: string): Promise<T | null> {
    const response = await this.fetchWithRetry<{ data: T }>(
      `${this.BASE_URL}/${symbol}`,
    );

    return response ? response.data : null;
  }

  async fetchQuotationBySymbol(symbol: string): Promise<QuotationResponse> {
    const cached = this.cache.get(symbol);

    if (cached && cached.expires > Date.now()) {
      return cached;
    }

    let response = await this.wrapperFetchQuotationBySymbol<Asset>(symbol);

    if (response === null) {
      response = await this.assetRepository.findBySymbol(symbol);
    }

    if (response === null) {
      throw new UnavailableException(
        "Serviço de cotação indisponível no momento",
      );
    }

    const enriched: QuotationResponse = {
      ...response,
      expires: Date.now() + this.TTL,
      price: Number(response.price.toFixed(2)),
    };

    this.cache.set(symbol, enriched);

    return enriched;
  }

  async fetchQuotationList(): Promise<QuotationResponse[]> {
    let response = await this.fetchWithRetry<{ data: Asset[] }>(
      this.BASE_URL,
    );

    if (response === null) {
      response = {data: await this.assetRepository.findAll()};
    }

    return response.data.map((asset) => ({
      ...asset,
      expires: Date.now() + this.TTL,
      price: Number(asset.price.toFixed(2)),
    }));
  }
}
