import fs from 'fs';
import { processDeployment, listDeploymentsForProject } from '../services/deployment.service.js';

export async function deployProject(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'no_file_uploaded' });
    }

    const deployment = await processDeployment({
      projectId: req.project._id,
      zipPath: req.file.path
    });

    res.status(201).json({ deployment });
  } catch (err) {
    // if extraction/DB step failed after upload, clean up the temp file so it doesn't linger
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'server_error', message: err.message });
  }
}

export async function listDeployments(req, res) {
  try {
    const deployments = await listDeploymentsForProject(req.project._id);
    res.json({ deployments });
  } catch (err) {
    res.status(500).json({ error: 'server_error', message: err.message });
  }
}