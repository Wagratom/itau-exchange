import { Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { BaseExceptions } from "../../../domain/exceptions/base.exception";
import { logger } from "../../logger/logger";
import { MarketService } from "../../../domain/ports/in/market.service";

@injectable()
export class MarketController {
  constructor(@inject("MarketService") private marketService: MarketService) {}

  list = async (req: Request, res: Response) => {
    try {
      const assets = await this.marketService.fetchQuotationList();

      return res.status(200).json({ data: assets });
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }
      logger.error(`[MarketController::list] erro interno - ${error.message}`);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };

  getBySymbol = async (req: Request, res: Response) => {
    const { symbol } = req.params as { symbol?: string };

    if (!symbol) {
      return res.status(400).json({ message: "Symbol is required" });
    }

    try {
      const asset = await this.marketService.fetchQuotationBySymbol(symbol);

      if (!asset) {
        return res.status(404).json({ message: "Asset not found" });
      }

      return res.status(200).json(asset);
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }
      logger.error(
        `[MarketController::getBySymbol] erro interno - ${error.message}`,
      );
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };
}
