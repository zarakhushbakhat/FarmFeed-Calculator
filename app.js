const itemsEl = document.getElementById('items');
const addBtn = document.getElementById('add');
const calcBtn = document.getElementById('calc');

function addRow(values = {}) {
  const row = document.createElement('div');
  row.className = 'ingredient-row';
  row.innerHTML = `
    <div class="row-top">
      <h4>Ingredient Entry</h4>
      <button class="btn danger">Remove</button>
    </div>
    <div class="row-input">
      <label>Name</label>
      <input type="text" placeholder="e.g., Bajra" value="${values.name ?? ''}" />
    </div>
    <div class="row-input">
      <label>Bags</label>
      <input type="number" min="0" step="1" placeholder="e.g., 4" value="${values.bags ?? ''}" />
    </div>
    <div class="row-input">
      <label>Weight (kg per bag)</label>
      <input type="number" min="0.001" step="0.1" placeholder="e.g., 50" value="${values.weight ?? ''}" />
    </div>
    <div class="row-input">
      <label>Price (Rs per bag)</label>
      <input type="number" min="0" step="0.01" placeholder="e.g., 3000" value="${values.price ?? ''}" />
    </div>
  `;
  row.querySelector('button').onclick = () => row.remove();
  itemsEl.appendChild(row);
}

// Example ingredients
addRow();
addRow();
addRow();
addRow();

addBtn.onclick = () => addRow();

function num(v) { const x = Number(v); return Number.isFinite(x) ? x : 0; }
function fmt(x, d = 2) { return Number.isFinite(x) ? x.toFixed(d) : '—'; }

calcBtn.onclick = () => {
  const rows = Array.from(itemsEl.children);
  let totalWeight = 0;
  let totalCost = 0;
  let anyPrice = false;

  rows.forEach(r => {
    const [nameI, bagsI, weightI, priceI] = r.querySelectorAll('input');
    const bags = Math.max(0, Math.floor(num(bagsI.value)));
    const wPerBag = Math.max(0, num(weightI.value));
    const pricePerBag = Math.max(0, num(priceI.value));

    totalWeight += bags * wPerBag;
    if (priceI.value !== '') { anyPrice = true; totalCost += bags * pricePerBag; }
  });

  const finalBagSize = Math.max(0, num(document.getElementById('finalBagSize').value));
  const profitPct = Math.max(0, num(document.getElementById('profitPct').value));

  let warnings = [];
  if (finalBagSize <= 0) warnings.push('Final bag size must be > 0.');
  if (totalWeight <= 0) warnings.push('Please enter at least one ingredient with positive bags and weight.');

  let finalBags = 0, leftover = 0, costPerKg = NaN, costPerBag = NaN, suggestedPrice = NaN, profitPerBag = NaN;

  if (finalBagSize > 0 && totalWeight > 0) {
    finalBags = Math.floor(totalWeight / finalBagSize);
    leftover = totalWeight - (finalBags * finalBagSize);
  }

  if (anyPrice && totalWeight > 0) {
    costPerKg = totalCost / totalWeight;
    costPerBag = finalBagSize > 0 ? costPerKg * finalBagSize : NaN;
    if (profitPct > 0 && Number.isFinite(costPerBag)) {
      suggestedPrice = costPerBag * (1 + profitPct / 100);
      profitPerBag = suggestedPrice - costPerBag;
    }
  } else if (!anyPrice) {
    warnings.push('No prices entered: cost per kg / bag and selling price cannot be computed.');
  }

  document.getElementById('totalWeight').textContent = fmt(totalWeight, 2);
  document.getElementById('totalCost').textContent = anyPrice ? fmt(totalCost, 2) : '—';
  document.getElementById('finalBags').textContent = finalBags || 0;
  document.getElementById('leftover').textContent = fmt(leftover, 2);
  document.getElementById('costPerKg').textContent = Number.isFinite(costPerKg) ? fmt(costPerKg, 2) : '—';
  document.getElementById('costPerBag').textContent = Number.isFinite(costPerBag) ? fmt(costPerBag, 2) : '—';
  document.getElementById('suggestedPrice').textContent = Number.isFinite(suggestedPrice) ? fmt(suggestedPrice, 2) : '—';
  document.getElementById('profitPerBag').textContent = Number.isFinite(profitPerBag) ? fmt(profitPerBag, 2) : '—';
  document.getElementById('warnings').textContent = warnings.join(' ');
};
