import express from "express";
import { requireActiveUser } from "../../middlewares/authMiddleware.js";
import {
  listTeam,
  createTeamUser,
  patchTeamUser,
  patchTeamUserStatus,
  deleteTeamUser,
} from "../../controllers/team.js";

const router = express.Router();

router.use(requireActiveUser);

router.get   ("/", listTeam);
router.post  ("/", createTeamUser);
router.patch ("/:id", patchTeamUser);
router.patch ("/:id/status", patchTeamUserStatus);
router.delete("/:id", deleteTeamUser);

export default router;
