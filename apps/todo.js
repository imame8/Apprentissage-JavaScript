import { isTask, label, taskSummary } from '../lib/domain.js';
import { $, el, button, notice, savedList, exportJSON, empty } from '../lib/ui.js';
const store = savedList('atelier-js:tasks:v1', isTask);
let tasks = store.items;
function commit() { store.save(tasks); render(); }
function render() {
  const summary = taskSummary(tasks); $('#remaining').textContent = summary.remaining; $('#done').textContent = summary.done;
  $('#clear').disabled = summary.done === 0;
  const visible = tasks.filter(task => $('#filter').value === 'all' || task.done === ($('#filter').value === 'done'));
  const list = $('#list'); list.replaceChildren();
  if (!visible.length) { empty(list, 'Aucune tâche dans cette vue. Ajoutez votre prochaine petite victoire.'); return; }
  for (const task of visible) {
    const row = el('li', undefined, `list-row ${task.done ? 'completed' : ''}`);
    const field = el('label', undefined, 'check-label'); const check = document.createElement('input'); check.type = 'checkbox'; check.checked = task.done;
    check.addEventListener('change', () => { tasks = tasks.map(item => item.id === task.id ? { ...item, done: check.checked } : item); commit(); });
    field.append(check, el('span', task.text));
    const remove = button('Supprimer', () => { tasks = tasks.filter(item => item.id !== task.id); commit(); notice('Tâche supprimée.'); }, 'button quiet'); remove.setAttribute('aria-label', `Supprimer : ${task.text}`);
    row.append(field, remove); list.append(row);
  }
}
$('#form').addEventListener('submit', event => { event.preventDefault(); try { if (tasks.length >= 1000) throw new Error('Limite pédagogique : 1 000 tâches. Exportez puis supprimez des tâches.'); const text = label($('#task').value); tasks = [...tasks, { id: crypto.randomUUID(), text, done: false }]; $('#form').reset(); notice('Tâche ajoutée.'); commit(); $('#task').focus(); } catch (error) { notice(error.message, true); } });
$('#filter').addEventListener('change', render);
$('#clear').addEventListener('click', () => { tasks = tasks.filter(task => !task.done); notice('Tâches terminées retirées.'); commit(); });
$('#export').addEventListener('click', () => exportJSON(tasks, 'mes-taches.json'));
render();
