import fs from 'fs';
import path from 'path';
import unzipper from 'unzipper';
import { fileURLToPath } from 'url';
import Deployment from '../models/Deployment.js';
import Project from '../models/Project.js';
import { ensureDockerfile } from '../utils/generateDockerfile.js';
import { buildImage, runContainer } from './docker.service.js';
import { allocatePort } from './portAllocator.service.js';
import { writeNginxConfig, reloadNginx, getProjectUrl } from './nginx.service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORAGE_ROOT = path.join(__dirname, '..', '..', 'nyxo-data', 'projects');

async function getNextDeploymentNumber(projectId) {
  const last = await Deployment.findOne({ projectId }).sort({ deploymentNumber: -1 });
  return last ? last.deploymentNumber + 1 : 1;
}

async function extractZip(zipPath, destinationDir) {
  fs.mkdirSync(destinationDir, { recursive: true });
  await fs.createReadStream(zipPath).pipe(unzipper.Extract({ path: destinationDir })).promise();
}

export async function processDeployment({ projectId, zipPath }) {
  const deploymentNumber = await getNextDeploymentNumber(projectId);
  const destinationDir = path.join(
    STORAGE_ROOT,
    projectId.toString(),
    'deployments',
    String(deploymentNumber)
  );

  await extractZip(zipPath, destinationDir);
  fs.unlinkSync(zipPath);

  const deployment = await Deployment.create({
    projectId,
    deploymentNumber,
    status: 'uploaded',
    path: destinationDir
  });

  buildAndRun(deployment._id).catch((err) => console.error('Deployment pipeline failed:', err));

  return deployment;
}

async function buildAndRun(deploymentId) {
  const deployment = await Deployment.findById(deploymentId);
  const project = await Project.findById(deployment.projectId);
  const imageTag = `nyxo-${deployment.projectId}:${deployment.deploymentNumber}`;

  try {
    deployment.status = 'building';
    await deployment.save();

    ensureDockerfile(deployment.path, {
      type: project.type,
      entryPoint: project.entryPoint,
      buildCommand: project.buildCommand
    });

    const { log } = await buildImage(deployment.path, imageTag);
    deployment.buildLog = log;
    deployment.imageTag = imageTag;

    const port = await allocatePort();
    const containerName = `nyxo-${deployment.projectId}-${deployment.deploymentNumber}`;
    const containerId = await runContainer({ imageTag, port, containerName });

    deployment.containerId = containerId;
    deployment.port = port;

    writeNginxConfig({ slug: project.slug, port });
    reloadNginx();
    deployment.url = getProjectUrl(project.slug);

    deployment.status = 'running';
    await deployment.save();
  } catch (err) {
    deployment.status = 'failed';
    deployment.buildLog = (deployment.buildLog || '') + `\n\nERROR: ${err.message}`;
    await deployment.save();
  }
}

export async function listDeploymentsForProject(projectId) {
  return Deployment.find({ projectId }).sort({ deploymentNumber: -1 });
}