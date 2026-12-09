import { adjustCounter } from '../lib/domain.js';
import { $, notice } from '../lib/ui.js';
let value = 0;
function update(delta) {
  value = adjustCounter(value, delta); $('#count').textContent = value;
  $('#minus').disabled = value <= -999_999; $('#plus').disabled = value >= 999_999;
}
$('#plus').addEventListener('click', () => update(Number($('#step').value)));
$('#minus').addEventListener('click', () => update(-Number($('#step').value)));
$('#reset').addEventListener('click', () => { value = 0; update(0); notice('Compteur remis à zéro.'); });
update(0);
