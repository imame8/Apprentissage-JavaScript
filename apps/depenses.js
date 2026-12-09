import { isExpense, label, amountInCents, validDate, expenseSummary } from '../lib/domain.js';
import { $, el, button, notice, savedList, exportJSON, money, empty, localDate } from '../lib/ui.js';
const store = savedList('atelier-js:expenses:v1', isExpense);
let expenses = store.items;
$('#date').value = localDate();
function commit() { store.save(expenses); render(); }
function render() {
  const month = $('#month').value; const summary = expenseSummary(expenses, month);
  $('#total').textContent = money(summary.total); $('#number').textContent = summary.count; $('#average').textContent = money(summary.count ? Math.round(summary.total / summary.count) : 0);
  const visible = expenses.filter(item => !month || item.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const list = $('#list'); list.replaceChildren(); if (!visible.length) { empty(list, 'Aucune dépense pour cette période. Vos données restent dans ce navigateur.'); return; }
  for (const expense of visible) {
    const row = el('li', undefined, 'list-row'); const info = el('div', undefined, 'item-info'); info.append(el('strong', expense.name), el('small', `${expense.date.split('-').reverse().join('/')} · ${expense.category}`));
    const actions = el('div', undefined, 'inline'); const remove = button('Supprimer', () => { expenses = expenses.filter(item => item.id !== expense.id); notice('Dépense supprimée.'); commit(); }, 'button quiet'); remove.setAttribute('aria-label', `Supprimer la dépense ${expense.name}`); actions.append(el('strong', money(expense.cents), 'amount'), remove); row.append(info, actions); list.append(row);
  }
}
$('#form').addEventListener('submit', event => { event.preventDefault(); try { if (expenses.length >= 1000) throw new Error('Limite pédagogique : 1 000 dépenses.'); const date = $('#date').value; if (!validDate(date)) throw new Error('Date invalide.'); const expense = { id: crypto.randomUUID(), name: label($('#name').value), cents: amountInCents($('#amount').value), category: $('#category').value, date }; expenses = [...expenses, expense]; $('#name').value = ''; $('#amount').value = ''; notice('Dépense ajoutée.'); commit(); $('#name').focus(); } catch (error) { notice(error.message, true); } });
$('#month').addEventListener('change', render);
$('#all').addEventListener('click', () => { $('#month').value = ''; render(); });
$('#export').addEventListener('click', () => exportJSON(expenses, 'mes-depenses.json'));
render();
