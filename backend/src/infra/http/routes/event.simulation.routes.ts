import { Router } from "express";
import { container } from "tsyringe";
import "../../../shared/injections";
import { processEventSimulation } from "../controllers/event.simulation.controller";

const router = Router();
const orderController = container.resolve(processEventSimulation);

router.post("/event/:id", orderController.simulationEvent);

export default router;
