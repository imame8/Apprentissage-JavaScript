import { isProduct, label, quantity, amountInCents, changeStock, stockSummary } from '../lib/domain.js';
import { $, el, button, notice, savedList, exportJSON, money, empty } from '../lib/ui.js';
const store = savedList('atelier-js:stock:v1', isProduct);
let products = store.items;
function commit() { store.save(products); render(); }
function render() {
  const summary = stockSummary(products); $('#units').textContent = summary.units; $('#value').textContent = money(summary.value); $('#low').textContent = summary.low;
  const list = $('#list'); list.replaceChildren();
  const query = $('#search').value.toLocaleLowerCase('fr');
  const visible = products.filter(product => product.name.toLocaleLowerCase('fr').includes(query));
  if (!visible.length) { empty(list, 'Aucun produit. Commencez avec un article de votre atelier.'); return; }
  for (const product of visible) {
    const row = el('li', undefined, 'list-row'); const info = el('div', undefined, 'item-info'); info.append(el('strong', product.name), el('small', `${money(product.priceCents)} / unité · Valeur : ${money(product.priceCents * product.quantity)}`));
    if (product.quantity <= 3) info.append(el('span', 'Stock faible', 'tag warning'));
    const controls = el('div', undefined, 'inline');
    const minus = button('−', () => { products = changeStock(products, product.id, -1); commit(); }); minus.disabled = product.quantity === 0; minus.setAttribute('aria-label', `Retirer une unité de ${product.name}`);
    const plus = button('+', () => { products = changeStock(products, product.id, 1); commit(); }); plus.disabled = product.quantity >= 999_999; plus.setAttribute('aria-label', `Ajouter une unité de ${product.name}`);
    controls.append(minus, el('strong', product.quantity, 'quantity'), plus, button('Supprimer', () => { products = products.filter(item => item.id !== product.id); notice('Produit supprimé.'); commit(); }, 'button quiet'));
    row.append(info, controls); list.append(row);
  }
}
$('#form').addEventListener('submit', event => { event.preventDefault(); try { const name = label($('#name').value); if (products.length >= 1000) throw new Error('Limite pédagogique : 1 000 produits.'); if (products.some(product => product.name.toLocaleLowerCase('fr') === name.toLocaleLowerCase('fr'))) throw new Error('Ce produit existe déjà : ajustez sa quantité.'); const product = { id: crypto.randomUUID(), name, quantity: quantity($('#quantity').value), priceCents: amountInCents($('#price').value) }; products = [...products, product]; $('#form').reset(); notice('Produit ajouté.'); commit(); $('#name').focus(); } catch (error) { notice(error.message, true); } });
$('#search').addEventListener('input', render);
$('#export').addEventListener('click', () => exportJSON(products, 'mon-stock.json'));
render();
