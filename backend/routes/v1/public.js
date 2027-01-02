/**
 * Input: Unauthenticated public API requests under `/api/v1/public`.
 * Processing: Maps public read-only metadata routes (active councils from DB).
 * Output: Express Router mounted on `/api/v1/public`.
 */
import { Router }            from "express";
import { getPublicCouncils } from "../../controllers/public.js";

const router = Router ();
router.get ("/councils", getPublicCouncils);

export default router;
