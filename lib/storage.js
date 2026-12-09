export function readList(key, validator, storage) {
  try {
    const raw = storage.getItem(key);
    if (raw === null) return { items: [], warning: '' };
    const data = JSON.parse(raw);
    if (!Array.isArray(data) || data.length > 10_000 || !data.every(validator) || new Set(data.map(x => x.id)).size !== data.length) throw new Error('Données invalides');
    return { items: data, warning: '' };
  } catch {
    return { items: [], warning: 'Sauvegarde inaccessible ou invalide. Session vide ; aucune ancienne donnée n’a été effacée. Exportez vos données avant de vider le stockage du navigateur.' };
  }
}
export function writeList(key, items, storage) {
  try { storage.setItem(key, JSON.stringify(items)); return true; } catch { return false; }
}
