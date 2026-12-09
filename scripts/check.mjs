import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['index.html', ...['compteur', 'todo', 'stock', 'depenses', 'crud', 'recherche'].map(slug => `demos/${slug}/index.html`)];
let files = 0;
for (const relativePath of pages) {
  const file = path.resolve(root, relativePath);
  files++;
  const html = await readFile(file, 'utf8');
  if (!html.includes('lang="fr"') || !html.includes('name="viewport"') || !html.includes('<title>')) throw new Error(`Métadonnées manquantes : ${file}`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  if (new Set(ids).size !== ids.length) throw new Error(`Identifiant HTML dupliqué : ${file}`);
  for (const [, ref] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    if (/^(?:https?:|#)/.test(ref)) continue;
    const target = path.resolve(path.dirname(file), ref.split('#')[0]);
    await access(target.endsWith(path.sep) ? path.join(target, 'index.html') : target);
  }
}
if (files !== 7) throw new Error(`Sept pages attendues, trouvé : ${files}`);
console.log(`Vérification statique réussie : ${files} pages, liens locaux, métadonnées et identifiants.`);
