async function loadDashboard() {
  const response = await fetch('inventory.csv');
  const text = await response.text();
  const rows = parseCSV(text);

  const active = rows.filter(r => r.active === 'Yes');
  const needsReorder = active.filter(r => parseInt(r.qty) < parseInt(r.reorder_point));
  const stocked = active.filter(r => parseInt(r.qty) >= parseInt(r.reorder_point));

  document.getElementById('count-reorder').textContent = needsReorder.length;
  document.getElementById('count-stocked').textContent = stocked.length;

  renderReorderList(needsReorder);
  renderSupplierTable(active);
}

function parseCSV(text) {
  const lines = text.trim().split('\n');
  const headers = lines[0].split(',');
  return lines.slice(1).map(line => {
    const values = line.split(',');
    return Object.fromEntries(headers.map((h, i) => [h.trim(), values[i]?.trim()]));
  });
}

function renderReorderList(items) {
  const el = document.getElementById('reorder-list');
  if (items.length === 0) {
    el.innerHTML = '<p class="empty">All items stocked.</p>';
    return;
  }
  el.innerHTML = items.map(r => {
    const gap = parseInt(r.reorder_point) - parseInt(r.qty);
    return `
      <div class="reorder-item">
        <div class="reorder-name">${r.product}</div>
        <div class="reorder-detail">${r.qty} units &mdash; need ${gap} more &mdash; <span class="supplier">${r.supplier}</span></div>
      </div>`;
  }).join('');
}

function renderSupplierTable(items) {
  const counts = {};
  for (const r of items) {
    counts[r.supplier] = (counts[r.supplier] || 0) + 1;
  }
  const el = document.getElementById('supplier-table');
  el.innerHTML = Object.entries(counts).map(([supplier, count]) =>
    `<tr><td>${supplier}</td><td>${count}</td></tr>`
  ).join('');
}

loadDashboard();
