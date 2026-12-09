export async function requestJSON(url, { method = 'GET', body, fetcher = globalThis.fetch, timeout = 12000 } = {}) {
  if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) throw new Error('Méthode HTTP non prise en charge.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetcher(url, { method, signal: controller.signal, ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify(body) }) });
    if (!response.ok) throw new Error(`Le service a répondu HTTP ${response.status}. Réessayez plus tard.`);
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Délai dépassé. Vérifiez votre connexion puis réessayez.');
    if (error instanceof TypeError) throw new Error('Service inaccessible. Vérifiez votre connexion puis réessayez.');
    if (error instanceof SyntaxError) throw new Error('Le service a renvoyé un JSON invalide.');
    throw error;
  } finally { clearTimeout(timer); }
}
export function searchURL(query) {
  const url = new URL('https://openlibrary.org/search.json');
  url.search = new URLSearchParams({ q: query.trim(), limit: '12', fields: 'key,title,author_name,first_publish_year', lang: 'fr' });
  return url.href;
}
export function workURL(key) {
  const normalized = String(key ?? '').replace(/^\/works\//, '');
  return /^OL\d+W$/.test(normalized) ? `https://openlibrary.org/works/${normalized}` : null;
}
