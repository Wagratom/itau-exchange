import "reflect-metadata";

import { OrderUseCaseImpl } from "../../../../src/application/useCase/order.usecase";
import { BadRequestException } from "../../../../src/domain/exceptions/badRequest.exceptions";
import { NotFoundException } from "../../../../src/domain/exceptions/notFound.exceptions";
import { unprocessableEntityException } from "../../../../src/domain/exceptions/unprocessableEntity.exceptions";

describe("OrderUseCaseImpl", () => {
  let useCase: OrderUseCaseImpl;

  const mockOrderRepository = {
    save: jest.fn(),
    listByUserIdByStatus: jest.fn(),
    listByUserId: jest.fn(),
    findById: jest.fn(),
  };

  const mockPositionRepository = {
    find: jest.fn(),
  };

  const mockUserRepository = {
    findById: jest.fn(),
  };

  const mockMarketService = {
    fetchQuotationBySymbol: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    useCase = new OrderUseCaseImpl(
      mockOrderRepository as any,
      mockPositionRepository as any,
      mockUserRepository as any,
      mockMarketService as any,
    );
  });

  // =========================
  // CREATE
  // =========================
  describe("create", () => {
    it("should create order successfully", async () => {
      mockUserRepository.findById.mockResolvedValue({ id: "user-1" });

      mockMarketService.fetchQuotationBySymbol.mockResolvedValue({
        price: 10,
      });

      mockOrderRepository.save.mockResolvedValue({
        id: "order-1",
        symbol: "ITUB3",
      });

      const result = await useCase.create({
        userId: "user-1",
        symbol: "ITUB3",
        type: "COMPRA",
        quantity: 10,
      });

      expect(result.id).toBe("order-1");
      expect(mockOrderRepository.save).toHaveBeenCalled();
    });

    it("should throw NotFoundException if user not found", async () => {
      mockUserRepository.findById.mockResolvedValue(null);

      await expect(
        useCase.create({
          userId: "user-1",
          symbol: "ITUB3",
          type: "COMPRA",
          quantity: 10,
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  // =========================
  // LIST
  // =========================
  describe("list", () => {
    it("should return orders by status", async () => {
      mockOrderRepository.listByUserIdByStatus.mockResolvedValue([
        { id: "1", status: "PENDENTE" },
      ]);

      const result = await useCase.listByStatus("PENDENTE");

      expect(result).toHaveLength(1);
      expect(mockOrderRepository.listByUserIdByStatus).toHaveBeenCalledWith(
        "user-001", "PENDENTE",
      );
    });

    it("should throw BadRequestException for invalid status", async () => {
      await expect(useCase.listByStatus("INVALIDO")).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  // =========================
  // GET BY ID
  // =========================
  describe("getById", () => {
    it("should return order", async () => {
      mockOrderRepository.findById.mockResolvedValue({
        id: "1",
      });

      const result = await useCase.getById("1");

      expect(result?.id).toBe("1");
    });

    it("should throw NotFoundException if not found", async () => {
      mockOrderRepository.findById.mockResolvedValue(null);

      await expect(useCase.getById("1")).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  // =========================
  // CANCEL
  // =========================
  describe("cancel", () => {
    it("should cancel order successfully", async () => {
      const orderMock = {
        status: "PENDENTE",
        cancel: jest.fn(),
      };

      mockOrderRepository.findById.mockResolvedValue(orderMock);
      mockOrderRepository.save.mockResolvedValue(orderMock);

      await useCase.cancel("1");

      expect(orderMock.cancel).toHaveBeenCalled();
      expect(mockOrderRepository.save).toHaveBeenCalled();
    });

    it("should throw if order already canceled", async () => {
      mockOrderRepository.findById.mockResolvedValue({
        status: "CANCELADA",
      });

      await expect(useCase.cancel("1")).rejects.toBeInstanceOf(
        unprocessableEntityException,
      );
    });

    it("should throw NotFoundException if order not found", async () => {
      mockOrderRepository.findById.mockResolvedValue(null);

      await expect(useCase.cancel("1")).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  // =========================
  // SELL VALIDATION EDGE CASE
  // =========================
  describe("validateSellPosition (indirect)", () => {
    it("should throw when selling without position", async () => {
      mockUserRepository.findById.mockResolvedValue({ id: "user-1" });

      mockMarketService.fetchQuotationBySymbol.mockResolvedValue({
        price: 10,
      });

      mockPositionRepository.find.mockResolvedValue(null);

      await expect(
        useCase.create({
          userId: "user-1",
          symbol: "ITUB3",
          type: "VENDA",
          quantity: 10,
        }),
      ).rejects.toBeInstanceOf(unprocessableEntityException);
    });
  });
});
