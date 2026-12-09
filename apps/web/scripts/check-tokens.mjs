import { readFileSync } from 'node:fs';
const spec = JSON.parse(readFileSync(new URL('../../../docs/ui/design-tokens.json', import.meta.url),'utf8'));
const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url),'utf8');
for (const [key, value] of Object.entries({...spec.color,...spec.semantic})) {
  const name = key.replace(/[A-Z]/g, m => '-' + m.toLowerCase()).replace(/([a-z])(\d)/g,'$1-$2');
  if (!css.includes('--' + name + ': ' + value + ';')) throw new Error('Token mismatch: ' + key);
}
console.log('Color and semantic tokens match documentation.');
