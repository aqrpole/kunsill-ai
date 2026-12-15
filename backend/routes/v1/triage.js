import { Router } from "express";
import { handleTriageDryRun } from "../../controllers/triageTest.js";

const router = Router();
router.post("/dry-run", handleTriageDryRun);

export default router;
