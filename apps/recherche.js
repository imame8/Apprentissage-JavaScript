import { requestJSON, searchURL, workURL } from '../lib/api.js';
import { $, el, notice, empty } from '../lib/ui.js';
$('#form').addEventListener('submit', async event => {
  event.preventDefault(); const query = $('#query').value.trim(); const list = $('#results');
  if (query.length < 2) { notice('Saisissez au moins deux caractères.', true); return; }
  $('#submit').disabled = true; list.setAttribute('aria-busy', 'true'); empty(list, 'Recherche dans le catalogue…'); notice('Recherche en cours…');
  try {
    const data = await requestJSON(searchURL(query));
    if (!Array.isArray(data.docs)) throw new Error('Format de réponse inattendu. Réessayez plus tard.');
    list.replaceChildren(); $('#result-count').textContent = `${Number(data.numFound ?? data.num_found ?? data.docs.length).toLocaleString('fr-FR')} résultat(s)`;
    if (!data.docs.length) empty(list, 'Aucun livre trouvé. Essayez un autre titre ou un nom d’auteur.');
    for (const [index, book] of data.docs.slice(0, 12).entries()) {
      const url = workURL(book.key);
      const card = el(url ? 'a' : 'article', undefined, 'book');
      if (url) { card.href = url; card.target = '_blank'; card.rel = 'noopener noreferrer'; card.setAttribute('aria-label', `Voir la fiche de ${book.title || 'ce livre'}`); }
      card.append(el('span', String(index + 1).padStart(2, '0'), 'book-number'), el('h2', book.title || 'Titre indisponible'), el('p', Array.isArray(book.author_name) ? book.author_name.join(', ') : 'Auteur non renseigné'), el('small', book.first_publish_year ? `Première publication : ${book.first_publish_year}` : 'Année non renseignée'));
      if (url) card.append(el('span', 'Voir la fiche', 'text-link')); list.append(card);
    }
    notice('Recherche terminée. Jusqu’à 12 livres affichés ; les ouvrages ne sont pas téléchargés.');
  } catch (error) { $('#result-count').textContent = ''; empty(list, 'La recherche n’a pas abouti. Vous pouvez réessayer.'); notice(error.message, true); }
  finally { $('#submit').disabled = false; list.setAttribute('aria-busy', 'false'); }
});
