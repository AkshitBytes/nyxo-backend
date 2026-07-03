import express from 'express';
import * as deviceController from '../controllers/device.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/start', deviceController.startDevice);
router.post('/poll', deviceController.pollDevice);
router.post('/authorize', authMiddleware, deviceController.authorizeDevice);

export default router;