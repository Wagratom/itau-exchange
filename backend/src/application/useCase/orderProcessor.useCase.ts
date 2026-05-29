import { logger } from "../../infra/logger/logger";
import { Order } from "../../domain/entities/order.entities";
import { OrderRepository } from "../../domain/ports/out/order.repository";
import { PositionRepository } from "../../domain/ports/out/position.repository";
import { inject, injectable } from "tsyringe";
import { MarketService, } from "../../domain/ports/in/market.service";
import { Position } from "../../domain/entities/position.entities";
import { BaseExceptions } from "../../domain/exceptions/base.exception";
import { NotFoundException } from "../../domain/exceptions/notFound.exceptions";

@injectable()
export class OrderProcessorService {
  private etapa: string = "";

  constructor(
    @inject("OrderRepository") private orderRepository: OrderRepository,
    @inject("PositionRepository")
    private positionRepository: PositionRepository,
    @inject("MarketService") private marketService: MarketService,
  ) { }

  async process(orderId: string) {
    logger.info(`[OrderProcessorService::process] INIT - processando ordem ${orderId}`)

    this.etapa = "[OrderProcessorService::process] consultando ordem no banco de dados";
    const order = await this.orderRepository.findById(orderId);

    if (!order) {
        throw new NotFoundException("Ordem não encontrada");
    }

    try {
      order.startPROCESSANDO();

      this.etapa = "[OrderProcessorService::process] pegando cotacao";
      order.setPrice((await this.marketService.fetchQuotationBySymbol(order.symbol)).price)

      await this.validatePosition(order);

      this.execute(order);

      await this.updatePosition(order);

      order.execute();

      await this.orderRepository.save(order);
      logger.info("[OrderProcessorService::process] processamento concluido com sucesso")
    } catch (error: any) {
      try {
        order.reject();
        await this.orderRepository.save(order);
      } catch (error: any) { logger.error("[OrderProcessorService::process] erro ao rejeitar ordem") }//send msg para alguma fila sql

      if (error instanceof BaseExceptions) {
        throw error;
      }

      const message = error instanceof Error ? error.message : String(error);

      logger.error(
        `[OrderProcessor::process] erro na etapa - ${this.etapa} - Error: ${message} - Order ID: ${orderId}`,
      );

      throw error;
    }
  }

  private async validatePosition(order: Order) {
    this.etapa = "[OrderProcessorService::process] validando posicao";

    const position = await this.positionRepository.find(order.userId, order.symbol);

    const quantity = position?.getQuantity() ?? 0;

    if (order.type === "VENDA" && quantity < order.quantity) {
      throw new Error("Posição insuficiente para venda");
    }
  }

  private async updatePosition(order: Order) {
    this.etapa = "[OrderProcessorService::updatePosition] atualizando ordem";

    let position = await this.positionRepository.find(order.userId, order.symbol);

    if (!position) {
    this.etapa = "[OrderProcessorService::updatePosition] posição não existe, criando posição";
      position = Position.create(order.userId, order.symbol);
    }

    if (order.type === "COMPRA") {
      this.etapa = "[OrderProcessorService::updatePosition] tipo compra - adicionando saldo";
      position.buy(order.quantity, order.price);

      logger.info(`position de colocar a nova quantidade: ${JSON.stringify(position)}`)
      //tenho que ter algo aqui? position.setAvgPrice(como calcula?)

      logger.info(`position antes: ${JSON.stringify(position)}`)
      await this.positionRepository.save(position);

    }

    if (order.type === "VENDA") {
      this.etapa = "[OrderProcessorService::updatePosition] tipo venda - subtraindo saldo";
      position.sell(order.quantity);
      await this.positionRepository.sell(order.userId, order.symbol, order.quantity)

    }

    this.etapa =
      "[OrderProcessorService::updatePosition] criando posição na base";

  }

  private execute(order: Order) {
    this.etapa = "[OrderProcessorService::process] executando orden";

    logger.info(
      `[OrderProcessor] ordem executada ${order.id} preço ${order.price}. Salvanod informações...`,
    );
  }
}
