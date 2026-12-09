export const MAX_AMOUNT = 1_000_000;
export function label(value, max = 120) {
  const result = String(value ?? '').trim();
  if (!result || result.length > max) throw new Error(`Saisissez un texte de 1 à ${max} caractères.`);
  return result;
}
export function amountInCents(value) {
  const text = String(value ?? '').trim().replace(',', '.');
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) throw new Error('Montant positif attendu, avec deux décimales au maximum.');
  const [whole, fraction = ''] = text.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > MAX_AMOUNT * 100) throw new Error('Le montant doit être compris entre 0,01 € et 1 000 000 €.');
  return cents;
}
export function quantity(value) {
  const text = String(value ?? '').trim();
  if (!/^\d+$/.test(text)) throw new Error('La quantité doit être un entier positif ou nul.');
  const number = Number(text);
  if (!Number.isSafeInteger(number) || number > 999_999) throw new Error('Quantité maximale : 999 999.');
  return number;
}
export function adjustCounter(current, delta) {
  if (!Number.isSafeInteger(current) || !Number.isSafeInteger(delta)) throw new Error('Entiers requis.');
  return Math.max(-999_999, Math.min(999_999, current + delta));
}
export function taskSummary(tasks) {
  const done = tasks.filter(task => task.done).length;
  return { total: tasks.length, done, remaining: tasks.length - done };
}
export function changeStock(products, id, delta) {
  if (!Number.isInteger(delta)) throw new Error('Variation entière requise.');
  return products.map(product => product.id === id ? { ...product, quantity: Math.max(0, Math.min(999_999, product.quantity + delta)) } : product);
}
export function stockSummary(products) {
  return products.reduce((sum, product) => ({ units: sum.units + product.quantity, value: sum.value + product.quantity * product.priceCents, low: sum.low + (product.quantity <= 3 ? 1 : 0) }), { units: 0, value: 0, low: 0 });
}
export function expenseSummary(expenses, month = '') {
  return expenses.filter(item => !month || item.date.startsWith(month)).reduce((sum, item) => ({ total: sum.total + item.cents, count: sum.count + 1 }), { total: 0, count: 0 });
}
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export const isTask = x => Boolean(x && typeof x.id === 'string' && typeof x.text === 'string' && x.text.length > 0 && x.text.length <= 120 && typeof x.done === 'boolean');
export const isProduct = x => Boolean(x && typeof x.id === 'string' && typeof x.name === 'string' && x.name.length > 0 && x.name.length <= 120 && Number.isInteger(x.quantity) && x.quantity >= 0 && x.quantity <= 999_999 && Number.isInteger(x.priceCents) && x.priceCents > 0 && x.priceCents <= MAX_AMOUNT * 100);
export const isExpense = x => Boolean(x && typeof x.id === 'string' && typeof x.name === 'string' && x.name.length > 0 && x.name.length <= 120 && Number.isInteger(x.cents) && x.cents > 0 && x.cents <= MAX_AMOUNT * 100 && typeof x.category === 'string' && ['Vie quotidienne', 'Transport', 'Loisirs', 'Études', 'Autre'].includes(x.category) && validDate(x.date));
