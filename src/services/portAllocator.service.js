import Deployment from '../models/Deployment.js';
import { getUsedHostPorts } from './docker.service.js';

const PORT_RANGE_START = 4000;
const PORT_RANGE_END = 4999;

export async function allocatePort() {
  const mongoUsedPorts = await Deployment.find({ status: 'running' }).distinct('port');
  const dockerUsedPorts = await getUsedHostPorts();

  const usedSet = new Set([...mongoUsedPorts.filter(Boolean), ...dockerUsedPorts]);

  for (let port = PORT_RANGE_START; port <= PORT_RANGE_END; port++) {
    if (!usedSet.has(port)) return port;
  }

  throw new Error('no_available_ports');
}