import express from "express";

import * as projectController from "../controllers/project.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import apiKeyMiddleware from "../middlewares/apikey.middleware.js";
import ownershipMiddleware from "../middlewares/ownership.middleware.js";

const router = express.Router();

// Accepts either a dashboard JWT or a CLI API key — tries JWT first, falls back to API key.
async function eitherAuth(req, res, next) {
  const hasApiKey = !!req.headers['x-api-key'];
  if (hasApiKey) return apiKeyMiddleware(req, res, next);
  return authMiddleware(req, res, next);
}

router.post('/', eitherAuth, projectController.createProject);
router.get('/', eitherAuth, projectController.listProjects);
router.get('/:id', eitherAuth, ownershipMiddleware, projectController.getProject);
router.patch('/:id', eitherAuth, ownershipMiddleware, projectController.updateProject);
router.delete('/:id', eitherAuth, ownershipMiddleware, projectController.deleteProject);

export default router;