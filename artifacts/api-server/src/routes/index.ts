import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import helpRequestsRouter from "./help-requests";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(helpRequestsRouter);
router.use(statsRouter);

export default router;
