/**
 * Input: Staff browser requests to `/api/v1/attachments/:containerName/:blobName`.
 * Processing: Exposes the relative clickable attachment URL returned on case detail payloads.
 * Output: Express Router proxying verified reads to `kunsill-knowledge`.
 */
import { Router } from "express";
import { proxyStreamAttachment } from "../../controllers/attachmentProxy.js";

const router = Router();

// TODO: Plug in JWT + Council RBAC auth middleware here so staff can only view their council's attachments
router.get("/:containerName/:blobName", proxyStreamAttachment);

export default router;
