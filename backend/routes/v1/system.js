// for settings/system, left nav page
import express               from "express";
import { requireActiveUser } from "../../middlewares/authMiddleware.js";
import {
  getAlerts,
  postAlert,
  patchAlert,
  patchAlertStatus,
  deleteAlert,
  getCouncils,
  postCouncil,
  patchCouncil,
  patchCouncilStatus,
  deleteCouncil,
  getDepartments,
  postDepartment,
  patchDepartment,
  patchDepartmentStatus,
  deleteDepartment,
} from "../../controllers/system.js";

const router = express.Router();

router.use(requireActiveUser);

// System Alerts (Login Marquee)
router.get("/alerts", getAlerts);
router.post("/alerts", postAlert);
router.patch("/alerts/:id", patchAlert);
router.patch("/alerts/:id/status", patchAlertStatus);
router.delete("/alerts/:id", deleteAlert);

// Councils
router.get("/councils", getCouncils);
router.post("/councils", postCouncil);
router.patch("/councils/:code", patchCouncil);
router.patch("/councils/:code/status", patchCouncilStatus);
router.delete("/councils/:code", deleteCouncil);

// Departments
router.get("/departments", getDepartments);
router.post("/departments", postDepartment);
router.patch("/departments/:id", patchDepartment);
router.patch("/departments/:id/status", patchDepartmentStatus);
router.delete("/departments/:id", deleteDepartment);

export default router;
