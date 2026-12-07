import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const headersPath = fileURLToPath(new URL('../dist/_headers', import.meta.url));
const source = await readFile(headersPath, 'utf8');
const lines = source.split(/\r?\n/);
const previewLines = [];

for (const line of lines) {
  const trimmed = line.trim();
  if (/^(?:Strict-Transport-Security|X-Frame-Options|X-Robots-Tag):/i.test(trimmed)) {
    continue;
  }

  const cspMatch = line.match(/^(\s*)Content-Security-Policy:\s*(.*)$/i);
  if (cspMatch) {
    const directives = cspMatch[2]
      .split(';')
      .map((directive) => directive.trim())
      .filter((directive) => directive && !/^frame-ancestors\b/i.test(directive));
    previewLines.push(`${cspMatch[1]}Content-Security-Policy: ${directives.join('; ')}`);
    continue;
  }

  previewLines.push(line);
}

const globalRule = previewLines.findIndex((line) => line.trim() === '/*');
if (globalRule === -1) {
  throw new Error(`Could not find the global /* rule in ${headersPath}`);
}

previewLines.splice(globalRule + 1, 0, '  X-Robots-Tag: noindex, nofollow');
await writeFile(headersPath, `${previewLines.join('\n').replace(/\n*$/, '')}\n`, 'utf8');
console.log(
  'Prepared local preview headers: noindex enabled; production-only frame and HSTS restrictions removed.',
);
