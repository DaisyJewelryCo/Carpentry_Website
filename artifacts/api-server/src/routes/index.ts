import { Router, type IRouter } from "express";
import healthRouter from "./health";
import leadsRouter from "./leads";
import quotesRouter from "./quotes";
import appointmentsRouter from "./appointments";
import jobsRouter from "./jobs";
import servicesRouter from "./services";
import messagesRouter from "./messages";
import dashboardRouter from "./dashboard";
import employeesRouter from "./employees";
import timeEntriesRouter from "./time-entries";
import assignmentsRouter from "./assignments";
import equipmentRouter from "./equipment";

const router: IRouter = Router();

router.use(healthRouter);
router.use(leadsRouter);
router.use(quotesRouter);
router.use(appointmentsRouter);
router.use(jobsRouter);
router.use(servicesRouter);
router.use(messagesRouter);
router.use(dashboardRouter);
router.use(employeesRouter);
router.use(timeEntriesRouter);
router.use(assignmentsRouter);
router.use(equipmentRouter);

export default router;
