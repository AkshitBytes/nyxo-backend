import fs from 'fs';
import path from 'path';

function backendDockerfile(entryPoint) {
  return `FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["node", "${entryPoint || 'index.js'}"]
`;
}

function frontendDockerfile(buildCommand) {
  return `FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --include=dev
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=build /app/dist ./dist
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
`;
}

export function ensureDockerfile(deploymentDir, { type, entryPoint, buildCommand }) {
  const dockerfilePath = path.join(deploymentDir, 'Dockerfile');

  if (fs.existsSync(dockerfilePath)) {
    return { generated: false, path: dockerfilePath };
  }

  const content =
    type === 'frontend' ? frontendDockerfile(buildCommand) : backendDockerfile(entryPoint);

  fs.writeFileSync(dockerfilePath, content);
  return { generated: true, path: dockerfilePath };
}