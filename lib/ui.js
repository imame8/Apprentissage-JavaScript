import { readList, writeList } from './storage.js';
export const $ = selector => document.querySelector(selector);
export function el(tag, text, className = '') {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
export function button(text, action, className = 'button secondary') {
  const node = el('button', text, className);
  node.type = 'button'; node.addEventListener('click', action); return node;
}
export const money = cents => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(cents / 100);
export function notice(text, error = false) { const node = $('#notice'); node.textContent = text; node.className = error ? 'notice error' : 'notice'; }
function browserStorage() { try { return window.localStorage; } catch { return undefined; } }
export function savedList(key, validator) {
  const storage = browserStorage();
  const loaded = readList(key, validator, storage);
  if (loaded.warning) notice(loaded.warning, true);
  return { items: loaded.items, save(items) { if (!writeList(key, items, storage)) notice('Modification en mémoire uniquement : le navigateur refuse la sauvegarde locale. Exportez vos données avant de fermer cette page.', true); } };
}
export function exportJSON(items, name) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' }));
  const link = el('a'); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function empty(container, text) { container.replaceChildren(el('p', text, 'empty')); }
export function localDate() { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
