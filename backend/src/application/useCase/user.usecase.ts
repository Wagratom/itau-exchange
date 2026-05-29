import { inject, injectable } from "tsyringe";
import { User } from "../../domain/entities/user.entities";
import { UserUseCase } from "../../domain/ports/in/user.usecase";
import { UserRepository } from "../../domain/ports/out/user.repository";
import { logger } from "../../infra/logger/logger";
import { NotFoundException } from "../../domain/exceptions/notFound.exceptions";
import { InternalErrorException } from "../../domain/exceptions/internalError.exceptions";
import { BaseExceptions } from "../../domain/exceptions/base.exception";
import { PositionRepository } from "../../domain/ports/out/position.repository";
import { Position } from "../../domain/entities/position.entities";

@injectable()
export class UserUseCaseImpl implements UserUseCase {
  constructor(
    @inject("UserRepository") private userRepository: UserRepository,
    @inject("PositionRepository") private positionRepository: PositionRepository,
  ) {}

  async create(name: string): Promise<User> {
    logger.info(`[UserUseCaseImpl::create] INIT - name: ${name}`);

    try {
      const user = new User(name);
      await this.userRepository.save(user);

      logger.info(`[UserUseCaseImpl::create] RESPONSE - user created: ${user.id}`);

      return user;
    } catch (error: any) {
      throw new InternalErrorException(
        `Erro ao criar usuario: ${error.message}`,
      );
    }
  }

  async getById(userId: string): Promise<User> {
    logger.info(`[UserUseCaseImpl::getById] INIT - userId: ${userId}`);

    try {
      const user = await this.userRepository.findById(userId);

      if (!user) {
        throw new NotFoundException("Usuario não encontrado");
      }

      logger.info(
        `[UserUseCaseImpl::getById] RESPONSE - user found: ${user.id}`,
      );

      return user;
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new InternalErrorException(
        `Error fetching user with id ${userId}: ${error.message}`,
      );
    }
  }

  async listPositions(userId: string): Promise<Position[]> {
    logger.info(
      `[UserUseCaseImpl::listPositions] INIT - userId: ${userId}`,
    );

    try {
      const response = await this.positionRepository.listByUser(userId);

      logger.info(
        `[UserUseCaseImpl::listPositions] RESPONSE - count: ${response.length}`,
      );

      return response;
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        throw error;
      }

      throw new InternalErrorException(
        `Error ao tentar retornar posições do usuario: ${error.message}`,
      );
    }
  }

  async findByUserBySymbol(
    userId: string,
    symbol: string,
  ): Promise<Position> {
    logger.info(
      `[UserUseCaseImpl::findByUserBySymbol] INIT - userId: ${userId}, symbol: ${symbol}`,
    );

    try {
      const pos = await this.positionRepository.findByUserBySymbol(
        userId,
        symbol,
      );

      if (!pos) {
        throw new NotFoundException("Posição não encontrada");
      }

      logger.info(
        `[UserUseCaseImpl::findByUserBySymbol] RESPONSE - position found`,
      );

      return pos;
    } catch (error: any) {
      if (error instanceof BaseExceptions) {
        throw error;
      }

      throw new InternalErrorException(
        `Error ao buscar posição: ${error.message}`,
      );
    }
  }
}
