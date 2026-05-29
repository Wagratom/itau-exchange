import { Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { UserUseCase } from "../../../domain/ports/in/user.usecase";
import { CreateUserDTO } from "./dto/user.controller.dto";
import { BaseExceptions } from "../../../domain/exceptions/base.exception";
import { logger } from "../../logger/logger";

@injectable()
export class UserController {
  constructor(@inject("UserUseCase") private userUseCase: UserUseCase) {}

  create = async (req: Request, res: Response) => {
    try {
      const input: CreateUserDTO = req.body;
      const users = await this.userUseCase.create(input.name);

      return res.status(200).json(users);
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }

      logger.error(`[UserController::create] erro interno - ${error.message}`);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };

  getById = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };

    try {
      const user = await this.userUseCase.getById(id);
      return res.status(200).json(user);
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }

      logger.error(`[UserController::getById] erro interno - ${error.message}`);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };

  listPositions = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };

    try {
      const positions = await this.userUseCase.listPositions(id);
      return res.status(200).json({data: positions});
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }

      logger.error(`[UserController::listPositions] erro interno - ${error.message}`);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };

  findPositionById = async (req: Request, res: Response) => {
    const { userId, symbol } = req.params as { userId: string, symbol: string }

    try {
      const positions = await this.userUseCase.findByUserBySymbol(userId, symbol);
      return res.status(200).json({data: positions});
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        return res.status(error.status).json({ message: error.message });
      }

      logger.error(`[UserController::findPositionById] erro interno - ${error.message}`);
      return res.status(500).json({ message: "Erro interno do servidor" });
    }
  };

}
