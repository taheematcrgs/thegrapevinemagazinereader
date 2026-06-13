import { Router, type IRouter } from "express";
import healthRouter from "./health";
import articlesRouter from "./articles";
import categoriesRouter from "./categories";
import authRouter from "./auth";
import usersRouter from "./users";
import commentsRouter from "./comments";
import siteSettingsRouter from "./site-settings";

const router: IRouter = Router();

router.use(authRouter);
router.use(usersRouter);
router.use(healthRouter);
router.use(articlesRouter);
router.use(categoriesRouter);
router.use(commentsRouter);
router.use(siteSettingsRouter);

export default router;
