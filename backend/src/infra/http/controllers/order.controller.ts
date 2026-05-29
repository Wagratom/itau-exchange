import { Request, Response } from "express";
import { CreateOrderDTO } from "./dto/order.controller.dto";
import { inject, injectable } from "tsyringe";
import { OrderUseCase } from "../../../domain/ports/in/order.usecase";
import { BaseExceptions } from "../../../domain/exceptions/base.exception";
import { logger } from "../../logger/logger";

@injectable()
export class OrderController {
  constructor(@inject("OrderUseCase") private orderUseCase: OrderUseCase) { }

  create = async (req: Request, res: Response) => {
    try {
      const input: CreateOrderDTO = req.body;

      const order = await this.orderUseCase.create(input);

      return res.status(201).json({ data: order });
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }

      logger.error(`[OrderController::create] erro interno - ${error.message}`);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };

  getById = async (req: Request, res: Response) => {
    try {
      const { orderId } = req.params as { orderId: string };

      const order = await this.orderUseCase.getById(orderId);

      if (!order) {
        return res.status(404).json({ message: "Ordem não encontrada" });
      }

      return res.status(200).json({ data: order });
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }
      logger.error(`[OrderController::getById] erro interno - ${error.message}`);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };

  listByUser = async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };

    try {
      const orders = await this.orderUseCase.listByUser(userId);

      return res.status(200).json({ data: orders });
    } catch (error: any) {

      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }
      logger.error(`[OrderController::listByUser] erro interno - ${error.message}`);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };

  listByStatus = async (req: Request, res: Response) => {
    try {
      const { status }: { status?: string, userId?: string } = req.query;

      if (!status) {
        return res.status(400).json({ message: "Status é obrigatório" });
      }

      const orders = await this.orderUseCase.listByStatus(status);

      return res.status(200).json({ data: orders });
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }
      logger.error(`[OrderController::listByStatus] erro interno - ${error.message}`);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };

  cancel = async (req: Request, res: Response) => {
    try {
      const { orderId }: { orderId?: string } = req.params;

      if (!orderId) {
        return res.status(400).json({ message: "ID da ordem é obrigatório" });
      }

      await this.orderUseCase.cancel(orderId);

      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }
      logger.error(`[OrderController::cancel] erro interno - ${error.message}`);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };
}
