import { Router } from "express";
import { container } from "tsyringe";
import "../../../shared/injections";

import { UserController } from "../controllers/user.controller";

const router = Router();
const userController = container.resolve(UserController);

router.post("/users", userController.create);
router.get("/users/:id", userController.getById);
router.get("/users/:id/positions", userController.listPositions);
router.get("/users/:userId/positions/:symbol", userController.findPositionById)
export default router;
