#!/usr/bin/env node
// Design system checks (docs/design-system/README.md):
//  1. no raw colour outside src/scss/config (mark a deliberate one with `// color-ok`)
//  2. no selector on a Bootstrap class outside src/scss/bootstrap and src/scss/extensions
//  3. no hand-drawn <svg> icon in templates: Phosphor only (logo, word mark, brand mark and barcode excepted)
//  4. one button language: no bare `btn-text`, no `app-btn-pill`, no `app-btn-glow`, no Bootstrap Icons (`bi-*`)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const files = walk(join(root, 'src'));
const errors = [];
const BS = /^\s*\.(btn|card|nav|form|toast|badge|menu)(-[a-z-]+)?\b/;

for (const file of files) {
  const rel = relative(root, file);
  const lines = readFileSync(file, 'utf8').split('\n');
  if (file.endsWith('.scss') && !rel.startsWith('src/scss/config')) {
    lines.forEach((line, i) => {
      if (/#[0-9a-f]{3,8}\b/i.test(line) && !line.includes('color-ok')) errors.push(`${rel}:${i + 1} raw colour: ${line.trim()}`);
      const bootstrapAllowed = rel.startsWith('src/scss/bootstrap') || rel.startsWith('src/scss/extensions');
      if (!bootstrapAllowed && BS.test(line)) errors.push(`${rel}:${i + 1} Bootstrap selector outside its module: ${line.trim()}`);
    });
  }
  if (/\.(html|ts)$/.test(file) && !/(logo|wordmark|brand-mark|barcode)\.component\.ts$/.test(file)) {
    lines.forEach((line, i) => {
      if (/<svg[\s>]/.test(line)) errors.push(`${rel}:${i + 1} hand-drawn icon: use a Phosphor icon (<i class="ph ph-…">)`);
      if (/\bbtn-text\b|\bapp-btn-pill\b|\bapp-btn-glow\b/.test(line)) errors.push(`${rel}:${i + 1} removed button variant: btn-solid (main) or btn-glass (others)`);
      if (/\bbi-[a-z]/.test(line) || /class="bi\b/.test(line)) errors.push(`${rel}:${i + 1} Bootstrap Icons: use Phosphor (ph ph-…)`);
    });
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} design system error(s)`);
  process.exit(1);
}
console.log('Design system: OK');
