// src/routes/index.ts
import { Router } from "express";
import healthRoutes from "./health.routes";
import orderRoutes from "./order.routes";
import marketRoutes from "./market.routes";
import user from "./user.routes";
import eventSimulation from "./event.simulation.routes";

const router = Router();

router.use(healthRoutes);
router.use(orderRoutes);
router.use(marketRoutes);
router.use(user);
router.use(eventSimulation);

export default router;
