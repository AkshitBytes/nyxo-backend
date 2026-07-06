import projectService from '../services/project.service.js';

// Verifies the requesting user/device actually owns the :id project in the URL.
// Must run AFTER auth.middleware.js or apikey.middleware.js (needs req.user.id already set).
async function ownershipMiddleware(req, res, next) {
  try {
    const project = await projectService.getProjectById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'project_not_found' });
    }
    if (project.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'forbidden', message: 'You do not own this project' });
    }

    req.project = project; // attach so controllers don't need to re-fetch
    next();
  } catch (err) {
    res.status(500).json({ error: 'server_error', message: err.message });
  }
}

export default ownershipMiddleware;