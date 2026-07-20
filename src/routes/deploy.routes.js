import express from 'express';
import { deployProject, listDeployments } from '../controllers/deploy.controller.js';
import apiKeyMiddleware from '../middlewares/apikey.middleware.js';
import ownershipMiddleware from '../middlewares/ownership.middleware.js';
import upload from '../middlewares/upload.middleware.js';

const router = express.Router({ mergeParams: true });

// mounted as /projects/:id/deploy in app.js — mergeParams lets req.params.id reach ownershipMiddleware
router.post('/:id/deploy', apiKeyMiddleware, ownershipMiddleware, upload.single('project'), deployProject);
router.get('/:id/deployments', apiKeyMiddleware, ownershipMiddleware, listDeployments);

export default router;