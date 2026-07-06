import projectService from "../services/project.service.js";

export const createProject = async (req, res) => {
  try {
    const { name, type, entryPoint, buildCommand } = req.body;

    if (!name) {
      return res.status(400).json({ error: "name_required" });
    }

    const project = await projectService.createProject({
      userId: req.user.id,
      name,
      type,
      entryPoint,
      buildCommand,
    });

    res.status(201).json({ project });
  } catch (err) {
    res.status(500).json({
      error: "server_error",
      message: err.message,
    });
  }
};

export const listProjects = async (req, res) => {
  try {
    const projects = await projectService.listProjectsForUser(req.user.id);
    res.json({ projects });
  } catch (err) {
    res.status(500).json({
      error: "server_error",
      message: err.message,
    });
  }
};

export const getProject = async (req, res) => {
  // req.project is attached by ownership.middleware.js
  res.json({ project: req.project });
};

export const updateProject = async (req, res) => {
  try {
    const updated = await projectService.updateProject(req.project._id, req.body);
    res.json({ project: updated });
  } catch (err) {
    res.status(500).json({
      error: "server_error",
      message: err.message,
    });
  }
};

export const deleteProject = async (req, res) => {
  try {
    await projectService.deleteProject(req.project._id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({
      error: "server_error",
      message: err.message,
    });
  }
};