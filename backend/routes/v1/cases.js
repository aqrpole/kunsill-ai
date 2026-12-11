import { Router } from "express";
import {
  listAllCases,
  getCaseDetails,
  updateCaseWithHistory,
} from "../../controllers/case.js";

const router = Router();
router.get   ("/",    listAllCases);
router.get   ("/:id", getCaseDetails);
router.patch ("/:id", updateCaseWithHistory);

export default router;
