import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const extensionRoot = path.resolve(__dirname, '..');
const projectRoot = path.resolve(extensionRoot, '..', '..');
const distDir = path.join(projectRoot, 'dist');
const webDir = path.join(extensionRoot, 'web');

if (!existsSync(distDir)) {
  throw new Error(`Front-end build output was not found: ${distDir}`);
}

rmSync(webDir, { recursive: true, force: true });
mkdirSync(webDir, { recursive: true });
cpSync(distDir, webDir, { recursive: true });

console.log(`Synced web assets from ${distDir} to ${webDir}`);
