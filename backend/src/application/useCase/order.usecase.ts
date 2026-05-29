import { logger } from "../../infra/logger/logger";

import { Order } from "../../domain/entities/order.entities";

import {
  CreateOrderInput,
  OrderUseCase,
} from "../../domain/ports/in/order.usecase";
import { OrderRepository } from "../../domain/ports/out/order.repository";
import { PositionRepository } from "../../domain/ports/out/position.repository";
import { inject, injectable } from "tsyringe";
import { UserRepository } from "../../domain/ports/out/user.repository";
import { NotFoundException } from "../../domain/exceptions/notFound.exceptions";
import { unprocessableEntityException } from "../../domain/exceptions/unprocessableEntity.exceptions";
import { InternalErrorException } from "../../domain/exceptions/internalError.exceptions";
import { BadRequestException } from "../../domain/exceptions/badRequest.exceptions";
import { BaseExceptions } from "../../domain/exceptions/base.exception";
import { MarketService } from "../../domain/ports/in/market.service";

@injectable()
export class OrderUseCaseImpl implements OrderUseCase {
  private etapa: string = "";
  private validStatus: string[] = [
    "PROCESSANDO",
    "EXECUTADA",
    "PENDENTE",
    "CANCELADA",
    "REJEITADA",
  ];

  constructor(
    @inject("OrderRepository") private orderRepository: OrderRepository,
    @inject("PositionRepository") private positionRepository: PositionRepository,
    @inject("UserRepository") private userRepository: UserRepository,
    @inject("MarketService") private marketService: MarketService,

  ) { }

  async create(input: CreateOrderInput): Promise<Order> {
    try {
      logger.info(`[OrderUseCaseImpl::create] INIT - criando ordem ${JSON.stringify(input)}`);

      this.etapa = "[OrderUseCase::create] validando usuario";
      // if ((await this.userRepository.findById(input.userId)) === null) {
      //   throw new NotFoundException("Usuario não encontrado");
      // }

      const order = Order.create({
        userId: input.userId,
        symbol: input.symbol,
        type: input.type,
        quantity: input.quantity,
        price: (await this.marketService.fetchQuotationBySymbol(input.symbol)).price,
      });

      await this.validateSellPosition(input);

      this.etapa = "[OrderUseCase::create] Saving order";
      const response = await this.orderRepository.save(order);

      logger.info("[OrderUseCase::create] ordem criada com sucesso")
      return response;

    } catch (error: unknown) {
      if (error instanceof BaseExceptions) {
        throw error;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new InternalErrorException(
        `[OrderUseCase::create] Error na etapa - ${this.etapa} - Error: ${message}`,
      );
    }
  }

  async listByStatus(status: string): Promise<Order[]> {
    logger.info(`[OrderUseCaseImpl::listByStatus] INIT - listando ordens por status - usuario: user-001, status: ${status}`);

    try {
      if (this.validStatus.includes(status)) {

        let response = await this.orderRepository.listByUserIdByStatus("user-001", status);

        logger.info("[OrderUseCase::listByStatus] lista gerada com sucesso")
        return response

      } else {
        throw new BadRequestException(`Status inválido: Deve ser ${this.validStatus}. Recebido: ${status}`);
      }
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        throw error
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new InternalErrorException(
        `[OrderUseCase::listByStatus] Error na etapa - ${this.etapa} - Error: ${message}`,
      );
    }
  }

  async listByUser(userId: string): Promise<Order[]> {
    logger.info(`[OrderUseCaseImpl::listByUser] INIT - listando ordens por status - usuario: ${userId}`);

    try {
      this.etapa = "[OrderUseCase::listByUser] validando usuario";
      if ((await this.userRepository.findById(userId)) === null) {
        throw new NotFoundException("Usuario não encontrado");
      }

      this.etapa = `[OrderUseCase::listByUser] listando ordens - usuario ${userId}`;
      let response = this.orderRepository.listByUserId(userId);

      logger.info("[OrderUseCase::listByUser] lista gerada com sucesso")

      return response
    } catch (error: unknown) {
      if (error instanceof BaseExceptions) {
        throw error;
      }

      const message = error instanceof Error ? error.message : String(error);
      throw new InternalErrorException(
        `[OrderUseCase::listByUser] Error na etapa - ${this.etapa} - Error: ${message}`,
      );
    }
  }

  async getById(orderId: string): Promise<Order> {
    try {
      logger.info(`[OrderUseCaseImpl::getById] INIT - pegando orden por id - ordem: ${orderId}`);

      const order = await this.orderRepository.findById(orderId);
      if (!order) {
        throw new NotFoundException("Ordem não encontrada");
      }

      logger.info("[OrderUseCase::getById] Ordem retornada com sucesso")
      return order;
    } catch (error: unknown) {
      if (error instanceof BaseExceptions) {
        throw error;
      }

      const message = error instanceof Error ? error.message : String(error);

      throw new InternalErrorException(
        `[OrderUseCase::getById] Error na etapa - ${this.etapa} - Error: ${message}`,
      );
    }
  }

  async cancel(orderId: string): Promise<void> {
    try {
      logger.info(`[OrderUseCaseImpl::cancel] INIT - cancelando orden por id - ordem: ${orderId}`);
      const order = await this.orderRepository.findById(orderId);

      if (!order) {
        throw new NotFoundException("Ordem não encontrada");
      }

      if (order.status === "CANCELADA") {
        throw new unprocessableEntityException("Ordem já está cancelada");
      }

      this.etapa = "[OrderUseCaseImpl::cancel] atualizando status para CANCELADA"
      order.cancel();

      await this.orderRepository.save(order);
    } catch (error: unknown) {
      if (error instanceof BaseExceptions) {
        throw error;
      }

      const message = error instanceof Error ? error.message : String(error);
      throw new InternalErrorException(
        `[OrderUseCase::cancel] Error na etapa - ${this.etapa} - Error: ${message}`,
      );
    }
  }

  private async validateSellPosition(input: CreateOrderInput) {
    if (input.type !== "VENDA") return;

    this.etapa = "[OrderUseCase::validateSellPosition] validando posicao para venda";
    const position = await this.positionRepository.find(input.userId, input.symbol);

    if (!position || position.sell(input.quantity)) {
      throw new unprocessableEntityException("Posição insuficiente");
    }
  }
}
