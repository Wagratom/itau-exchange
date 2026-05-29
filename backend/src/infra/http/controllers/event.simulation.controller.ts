import { inject, injectable } from "tsyringe";
import { OrderProcessorService } from "../../../application/useCase/orderProcessor.useCase";
import { Request, Response } from "express";
import { BaseExceptions } from "../../../domain/exceptions/base.exception";
import { logger } from "../../logger/logger";

@injectable()
export class processEventSimulation {
  constructor(@inject("orderProcessor") private order: OrderProcessorService) {}

  simulationEvent = async (req: Request, res: Response) => {
    const { id }: { id?: string } = req.params;

    try {
      if (!id) {
        return res.status(400).json({ message: "ID da ordem é obrigatório" });
      }

      await this.order.process(id);
      return res
        .status(200)
        .json({ data: { response: "processado com sucesso" } });
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }

      logger.error(`[processEventSimulation::list] erro interno - ${error.message}`);

      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };
}
