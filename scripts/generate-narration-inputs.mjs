import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { ELEMENTS } from '../src/data/elements.ts';
import { getElementNarration } from '../src/data/elementNarration.ts';

const [voiceConfig, python = process.platform === 'win32' ? 'py' : 'python3'] = process.argv.slice(2);
if (!voiceConfig) throw new Error('Pass the pathname of vi_VN-vais1000-medium.onnx.json.');

const target = fileURLToPath(new URL('../src/assets/narration-engine/', import.meta.url));
mkdirSync(target, { recursive: true });
const script = fileURLToPath(new URL('phonemize-narration.py', import.meta.url));
const profiles = Object.fromEntries(ELEMENTS.map((element) => [element.symbol, getElementNarration(element)]));

const result = spawnSync(python, ['-X', 'utf8', script, resolve(voiceConfig), resolve(target, 'profiles.json')], {
  input: JSON.stringify(profiles), stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true,
});
if (result.error) throw result.error;
if (result.status !== 0) process.exitCode = result.status ?? 1;
