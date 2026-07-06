import Project from "../models/Project.js";

function baseSlugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function generateUniqueSlug(name) {
  const base = baseSlugify(name);
  let slug = base;
  let counter = 1;

  // keep appending -1, -2, -3, etc. until we find one that's free
  while (await Project.findOne({ slug })) {
    slug = `${base}-${counter}`;
    counter++;
  }

  return slug;
}

async function createProject({ userId, name, type, entryPoint, buildCommand }) {
  const slug = await generateUniqueSlug(name);

  return Project.create({
    userId,
    name,
    slug,
    type,
    entryPoint,
    buildCommand,
  });
}

async function listProjectsForUser(userId) {
  return Project.find({ userId }).sort({ createdAt: -1 });
}

async function getProjectById(projectId) {
  return Project.findById(projectId);
}

async function updateProject(projectId, updates) {
  const allowedFields = ["name", "buildCommand", "entryPoint"];
  const filtered = {};

  for (const key of allowedFields) {
    if (updates[key] !== undefined) {
      filtered[key] = updates[key];
    }
  }

  return Project.findByIdAndUpdate(projectId, filtered, {
    new: true,
  });
}

async function deleteProject(projectId) {
  return Project.findByIdAndDelete(projectId);

  // NOTE: once Docker/Nginx phases exist, this should also stop the container
  // and remove the Nginx config — flagged as a TODO for that phase.
}

export default {
  createProject,
  listProjectsForUser,
  getProjectById,
  updateProject,
  deleteProject,
};