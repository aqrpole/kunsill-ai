import { Router }          from "express";
import { handleWebIntake } from "../../../controllers/intake.js";

const router = Router();
router.post("/", handleWebIntake);

export default router;
