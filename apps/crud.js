import { requestJSON } from '../lib/api.js';
import { label } from '../lib/domain.js';
import { $, notice } from '../lib/ui.js';
const endpoint = 'https://jsonplaceholder.typicode.com/posts';
function fields() { const method = $('#method').value; const writing = ['POST', 'PUT', 'PATCH'].includes(method); $('#id').disabled = method === 'POST'; $('#title').required = writing; $('#title').disabled = !writing; $('#body').required = ['POST', 'PUT'].includes(method); $('#body').disabled = !['POST', 'PUT'].includes(method); }
async function send(method, list = false) {
  const buttons = [...document.querySelectorAll('button')];
  try {
    const id = Number($('#id').value); if (!list && method !== 'POST' && (!Number.isInteger(id) || id < 1 || id > 100)) throw new Error('Choisissez un identifiant existant entre 1 et 100.');
    const url = endpoint + (list || method === 'POST' ? '' : `/${id}`);
    const body = ['POST', 'PUT'].includes(method) ? { title: label($('#title').value, 160), body: label($('#body').value, 1000), userId: 1 } : method === 'PATCH' ? { title: label($('#title').value, 160) } : undefined;
    $('#request').textContent = `${method} ${url}${body ? '\n\n' + JSON.stringify(body, null, 2) : ''}`;
    buttons.forEach(button => button.disabled = true); $('#response').textContent = 'Chargement…'; notice('Requête en cours…');
    const result = await requestJSON(url, { method, body });
    $('#response').textContent = JSON.stringify(result, null, 2); notice(`${method} réussi. ${method === 'GET' ? 'Données reçues du service.' : 'Opération simulée : le serveur ne conserve pas cette modification.'}`);
  } catch (error) { $('#response').textContent = 'Aucun résultat disponible pour cette requête.'; notice(error.message, true); }
  finally { buttons.forEach(button => button.disabled = false); }
}
$('#method').addEventListener('change', fields);
$('#form').addEventListener('submit', event => { event.preventDefault(); send($('#method').value); });
$('#load').addEventListener('click', () => send('GET', true));
fields();
