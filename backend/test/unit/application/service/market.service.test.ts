import "reflect-metadata";

import { MarketServiceImpl } from "../../../../src/application/service/market.service";
import { UnavailableException } from "../../../../src/domain/exceptions/unavailable.exeption";

// =========================
// MOCKS
// =========================

// mock asset repository
const mockAssetRepository = {
  findBySymbol: jest.fn(),
  findAll: jest.fn(),
};

// mock fetch global
global.fetch = jest.fn() as any;

describe("MarketServiceImpl", () => {
  let service: MarketServiceImpl;

  beforeEach(() => {
    jest.clearAllMocks();

    service = new MarketServiceImpl(
      mockAssetRepository as any,
    );
  });

  // =========================
  // CACHE HIT
  // =========================
  it("should return cached quotation when valid", async () => {
    const symbol = "ITUB3";

    // força cache interno via any (necessário por private)
    (service as any).cache.set(symbol, {
      symbol,
      name: "Itau",
      price: 20,
      expires: Date.now() + 10000,
    });

    const result = await service.fetchQuotationBySymbol(symbol);

    expect(result.symbol).toBe(symbol);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  // =========================
  // FETCH API SUCCESS
  // =========================
  it("should fetch quotation from API successfully", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        data: {
          symbol: "ITUB3",
          name: "Itau",
          price: 20.123,
        },
      }),
    });

    const result = await service.fetchQuotationBySymbol("ITUB3");

    expect(global.fetch).toHaveBeenCalled();
    expect(result.symbol).toBe("ITUB3");
    expect(result.price).toBe(20.12);
  });

  // =========================
  // API 404 → FALLBACK REPOSITORY
  // =========================
  it("should fallback to repository when API returns 404", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 404,
    });

    mockAssetRepository.findBySymbol.mockResolvedValue({
      symbol: "ITUB3",
      name: "Itau",
      price: 10,
    });

    const result = await service.fetchQuotationBySymbol("ITUB3");

    expect(mockAssetRepository.findBySymbol).toHaveBeenCalled();
    expect(result.symbol).toBe("ITUB3");
  });

  // =========================
  // API FAIL → REPOSITORY FAIL → EXCEPTION
  // =========================
  it("should throw UnavailableException when both API and repository fail", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 500,
    });

    mockAssetRepository.findBySymbol.mockResolvedValue(null);

    await expect(
      service.fetchQuotationBySymbol("ITUB3"),
    ).rejects.toThrow(UnavailableException);
  });

  // =========================
  // LIST QUOTATIONS API
  // =========================
  it("should fetch quotation list from API", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          { symbol: "ITUB3", name: "Itau", price: 10 },
          { symbol: "VALE3", name: "Vale", price: 20 },
        ],
      }),
    });

    const result = await service.fetchQuotationList();

    expect(result).toHaveLength(2);
    expect(result[0].symbol).toBe("ITUB3");
  });

  // =========================
  // LIST FALLBACK REPOSITORY
  // =========================
  it("should fallback to repository when API fails in list", async () => {
    (global.fetch as jest.Mock).mockResolvedValue(null);

    mockAssetRepository.findAll.mockResolvedValue([
      { symbol: "ITUB3", name: "Itau", price: 10 },
    ]);

    const result = await service.fetchQuotationList();

    expect(mockAssetRepository.findAll).toHaveBeenCalled();
    expect(result).toHaveLength(1);
  });
});
