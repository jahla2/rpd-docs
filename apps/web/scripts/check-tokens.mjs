import { readFileSync } from 'node:fs';
const spec = JSON.parse(readFileSync(new URL('../../../docs/ui/design-tokens.json', import.meta.url),'utf8'));
const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url),'utf8');
for (const [key, value] of Object.entries(spec.color)) {
  const name = key.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
  if (!css.includes('--' + name + ': ' + value + ';')) throw new Error('Token mismatch: ' + key);
}
console.log('Color tokens match documentation.');
