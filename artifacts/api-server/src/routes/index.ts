import { Router, type IRouter } from "express";
import healthRouter from "./health";
import designsRouter from "./designs";
import ordersRouter from "./orders";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(designsRouter);
router.use(ordersRouter);
router.use(statsRouter);

export default router;
