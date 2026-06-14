import fs from 'node:fs/promises';
import path from 'node:path';

const extensionRoot = path.resolve(import.meta.dirname, '..');
const projectRoot = path.resolve(extensionRoot, '..', '..');
const sourceDir = path.join(projectRoot, 'dist');
const targetDir = path.join(extensionRoot, 'dist');

await fs.rm(targetDir, { recursive: true, force: true });
await fs.cp(sourceDir, targetDir, { recursive: true });

console.log(`Copied webview assets: ${sourceDir} -> ${targetDir}`);
