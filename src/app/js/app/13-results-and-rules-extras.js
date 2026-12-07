/* ---------- Results: week picker; Rules: points graphic (owner list, 5 Dec 2026) ---------- */
function weekPicker(sel) {
  const tot = Math.max(L.total || 0, N);
  const chips = Array.from({ length: tot }, (_, i) => i < N
    ? `<button type="button" class="wkp-c${i === sel ? ' on' : ''}${(L.nights[i].r || []).length ? '' : ' none'}" data-night="${i}" title="${esc(L.nights[i].head || '')}" aria-label="Week ${L.nights[i].n}: ${esc(L.nights[i].head || '')}">${L.nights[i].n}</button>`
    : `<span class="wkp-c off" aria-hidden="true">${i + 1}</span>`).join('');
  return `<div class="wkp" role="group" aria-label="Pick a week">${chips}</div>`;
}
function rulesGraphic() {
  const pt = (L.points || []).map((v, i) => v == null || v === '' ? [5, 3, 2, 1, 1, 1][i] : +v), g = i => pt[i] ?? [5, 3, 2, 1, 1, 1][i];
  const t = (n, l, s, cls) => `<div class="rg-t ${cls || ''}"><b>${n}</b><span>${l}</span><small>${s}</small></div>`;
  return `<div class="rg" aria-label="How points work">${t(g(0), '1st', 'Weekly winner', 'rg-1')}${t(g(1), '2nd', 'So close')}${t(g(2), '3rd', 'On the podium')}${t(g(3), 'Everyone else', 'Throw a dart, get a point')}<i class="rg-plus" aria-hidden="true">+</i>${t('+' + g(4), 'Top visit', 'Best 3 darts of the week', 'rg-b')}${t('+' + g(5), 'Flair', 'Majority vote, rare', 'rg-b')}</div>`;
}
