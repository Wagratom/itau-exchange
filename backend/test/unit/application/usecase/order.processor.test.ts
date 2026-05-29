import "reflect-metadata";
import { OrderProcessorService } from "../../../../src/application/useCase/orderProcessor.useCase";

describe("OrderProcessorService", () => {
  let service: OrderProcessorService;

  const mockOrderRepository = {
    findById: jest.fn(),
    save: jest.fn(),
  };

  const mockPositionRepository = {
    find: jest.fn(),
    save: jest.fn(),
  };

  const mockMarketService = {
    fetchQuotationBySymbol: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new OrderProcessorService(
      mockOrderRepository as any,
      mockPositionRepository as any,
      mockMarketService as any,
    );
  });

  // =========================
  // SUCCESS FLOW
  // =========================
  it("should process order successfully (COMPRA)", async () => {
    const orderMock = {
      id: "1",
      userId: "user-1",
      symbol: "ITUB3",
      type: "COMPRA",
      quantity: 10,
      price: 10,
      startPROCESSANDO: jest.fn(),
      setPrice: jest.fn((price: number) => { orderMock.price = price; }),
      execute: jest.fn(),
      reject: jest.fn(),
    };

    mockOrderRepository.findById.mockResolvedValue(orderMock);

    mockMarketService.fetchQuotationBySymbol.mockResolvedValue({
      price: 20,
    });

    const positionMock = {
      getQuantity: jest.fn().mockReturnValue(10), // ✅ CORRETO
      buy: jest.fn(),
      sell: jest.fn(),
    };

    mockPositionRepository.find.mockResolvedValue(positionMock);
    mockPositionRepository.save.mockResolvedValue(undefined);
    mockOrderRepository.save.mockResolvedValue(undefined);

    await service.process("1");

    expect(orderMock.startPROCESSANDO).toHaveBeenCalled();
    expect(orderMock.setPrice).toHaveBeenCalledWith(20);
    expect(positionMock.buy).toHaveBeenCalledWith(10, 20);
    expect(orderMock.execute).toHaveBeenCalled();
    expect(mockOrderRepository.save).toHaveBeenCalled();
    expect(mockPositionRepository.save).toHaveBeenCalled();
  });

  // =========================
  // ORDER NOT FOUND
  // =========================
  it("should throw error when order not found", async () => {
    mockOrderRepository.findById.mockResolvedValue(null);

    await expect(service.process("1")).rejects.toThrow(
      "Ordem não encontrada",
    );
  });

  // =========================
  // MARKET FAILURE -> fallback reject
  // =========================
  it("should reject order when error happens in process", async () => {
    const orderMock = {
      id: "1",
      userId: "user-1",
      symbol: "ITUB3",
      type: "COMPRA",
      quantity: 10,
      price: 10,
      startPROCESSANDO: jest.fn(),
      setPrice: jest.fn(),
      execute: jest.fn(),
      reject: jest.fn(),
    };

    mockOrderRepository.findById.mockResolvedValue(orderMock);

    mockMarketService.fetchQuotationBySymbol.mockRejectedValue(
      new Error("market down"),
    );

    mockOrderRepository.save.mockResolvedValue(undefined);

    const positionMock = {
      getQuantity: jest.fn().mockReturnValue(10), // ✅ importante evitar crash
      buy: jest.fn(),
      sell: jest.fn(),
    };

    mockPositionRepository.find.mockResolvedValue(positionMock);

    await expect(service.process("1")).rejects.toThrow("market down");

    expect(orderMock.reject).toHaveBeenCalled();
    expect(mockOrderRepository.save).toHaveBeenCalled();
  });

  // =========================
  // VENDA POSITION VALIDATION
  // =========================
  it("should throw when selling without enough position", async () => {
    const orderMock = {
      id: "1",
      userId: "user-1",
      symbol: "ITUB3",
      type: "VENDA",
      quantity: 10,
      price: 10,
      startPROCESSANDO: jest.fn(),
      setPrice: jest.fn(),
      execute: jest.fn(),
      reject: jest.fn(),
    };

    mockOrderRepository.findById.mockResolvedValue(orderMock);

    mockMarketService.fetchQuotationBySymbol.mockResolvedValue({
      price: 20,
    });

    mockPositionRepository.find.mockResolvedValue({
      getQuantity: jest.fn().mockReturnValue(5), // ✅ FIX PRINCIPAL
      buy: jest.fn(),
      sell: jest.fn(),
    });

    await expect(service.process("1")).rejects.toThrow(
      "Posição insuficiente para venda",
    );
  });

  // =========================
  // POSITION CREATION + UPDATE
  // =========================
  it("should create position if not exists", async () => {
    const orderMock = {
      id: "1",
      userId: "user-1",
      symbol: "ITUB3",
      type: "COMPRA",
      quantity: 10,
      price: 10,
      startPROCESSANDO: jest.fn(),
      setPrice: jest.fn(),
      execute: jest.fn(),
      reject: jest.fn(),
    };

    mockOrderRepository.findById.mockResolvedValue(orderMock);

    mockMarketService.fetchQuotationBySymbol.mockResolvedValue({
      price: 15,
    });

    mockPositionRepository.find.mockResolvedValue(null);

    const saveSpy = mockPositionRepository.save.mockResolvedValue(undefined);

    await service.process("1");

    expect(saveSpy).toHaveBeenCalled();
  });
});
