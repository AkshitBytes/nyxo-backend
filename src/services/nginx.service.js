import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_PATH = path.join(__dirname, '..', '..', 'nginx-templates', 'project.conf.template');
const BASE_DOMAIN = process.env.BASE_DOMAIN || '127.0.0.1.sslip.io';

function renderTemplate(vars) {
  let template = fs.readFileSync(TEMPLATE_PATH, 'utf-8');
  for (const [key, value] of Object.entries(vars)) {
    template = template.replaceAll(`{{${key}}}`, value);
  }
  return template;
}

function runInWSL(args, input) {
  return execFileSync('wsl', args, { input, encoding: 'utf-8' });
}

export function writeNginxConfig({ slug, port }) {
  const config = renderTemplate({ SUBDOMAIN: slug, BASE_DOMAIN, PORT: port });
  const targetPath = `/etc/nginx/sites-enabled/${slug}.conf`;

  // Pipe the config content into WSL2 via stdin — no filesystem path crossing needed.
  runInWSL(['-e', 'sudo', 'tee', targetPath], config);

  return targetPath;
}

export function reloadNginx() {
  runInWSL(['-e', 'sudo', '/usr/sbin/nginx', '-t']);
  runInWSL(['-e', 'sudo', '/usr/sbin/nginx', '-s', 'reload']);
}

export function removeNginxConfig(slug) {
  runInWSL(['-e', 'sudo', 'rm', '-f', `/etc/nginx/sites-enabled/${slug}.conf`]);
}

export function getProjectUrl(slug) {
  return `http://${slug}.${BASE_DOMAIN}`;
}