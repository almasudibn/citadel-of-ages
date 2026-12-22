import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const wwwDir = path.join(root, 'www');

fs.rmSync(wwwDir, { recursive: true, force: true });
fs.mkdirSync(path.join(wwwDir, 'dist'), { recursive: true });

fs.copyFileSync(path.join(root, 'index.html'), path.join(wwwDir, 'index.html'));
fs.copyFileSync(path.join(root, 'dist', 'bundle.js'), path.join(wwwDir, 'dist', 'bundle.js'));
fs.cpSync(path.join(root, 'assets'), path.join(wwwDir, 'assets'), { recursive: true });

console.log('Prepared www/ directory for Capacitor Android.');
