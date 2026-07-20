import Docker from 'dockerode';
import tar from 'tar-fs';

const docker = new Docker(); // connects to /var/run/docker.sock by default
export function buildImage(contextDir, imageTag) {
  return new Promise((resolve, reject) => {
    const tarStream = tar.pack(contextDir);

    docker.buildImage(tarStream, { t: imageTag }, (err, stream) => {
      if (err) return reject(err);

      let logOutput = '';
      let buildError = null;

      docker.modem.followProgress(
        stream,
        (err) => {
          if (err) return reject(err);
          if (buildError) {
            const fullError = new Error(buildError);
            fullError.buildLog = logOutput; // attach the full log, not just the last line
            return reject(fullError);
          }
          resolve({ log: logOutput });
        },
        (event) => {
          if (event.stream) logOutput += event.stream;
          if (event.error) {
            logOutput += event.error;
            buildError = event.error;
          }
        }
      );
    });
  });
}

export async function runContainer({ imageTag, port, containerName }) {
  const container = await docker.createContainer({
    Image: imageTag,
    name: containerName,
    ExposedPorts: { '3000/tcp': {} },
    HostConfig: {
      PortBindings: { '3000/tcp': [{ HostPort: String(port) }] },
      RestartPolicy: { Name: 'unless-stopped' }
    }
  });

  try {
    await container.start();
  } catch (err) {
    await container.remove().catch(() => {}); // clean up the half-created container
    throw err; // let buildAndRun's catch block mark this deployment as failed
  }

  return container.id;
}

export async function stopContainer(containerId) {
  const container = docker.getContainer(containerId);
  try {
    await container.stop();
  } catch (err) {
    if (!err.message.includes('already stopped') && err.statusCode !== 304) throw err;
  }
  await container.remove();
}
export async function getUsedHostPorts() {
  const containers = await docker.listContainers({ all: true }); // include stopped ones too
  const ports = new Set();

  for (const container of containers) {
    for (const portInfo of container.Ports || []) {
      if (portInfo.PublicPort) ports.add(portInfo.PublicPort);
    }
  }

  return ports;
}