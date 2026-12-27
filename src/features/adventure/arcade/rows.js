// The words in the ground, in tidy rows: as few rows as they need, about equally long, in the middle. In a row they stand as
// far apart as there is room for, but never so far that a few words lie scattered.

const LEAST = 6, MOST = 18; // between two words

// Which words come in which row, when a row may be this long.
export function chRowsOf(widths, room) {
  const rows = [];
  let left = -1;
  widths.forEach((w, i) => {
    if (left < w + LEAST) {
      rows.push([]);
      left = room + LEAST;
    }
    rows[rows.length - 1].push(i);
    left -= w + LEAST;
  });
  return rows;
}
export function chSpreadRows(area) {
  const tiles = [...area.children].filter((e) => !e.classList.contains('is-removed')), css = getComputedStyle(area);
  area.style.columnGap = '0';
  tiles.forEach((e) => (e.style.marginLeft = e.style.marginRight = ''));
  const full = area.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) - 1;
  if (full < 60 || !tiles.length) return;
  const widths = tiles.map((e) => e.getBoundingClientRect().width);
  let rows = chRowsOf(widths, full);
  for (let room = full - 4; room > 60; room -= 4) {
    const shorter = chRowsOf(widths, room);
    if (shorter.length > rows.length || Math.max(...widths) > room) break;
    rows = shorter;
  }
  rows.forEach((row) => {
    const words = row.reduce((sum, i) => sum + widths[i], 0), between = row.length - 1;
    const gap = between ? Math.max(0, Math.min(MOST, (full - words) / between)) : 0, side = Math.max(0, (full - words - gap * between) / 2);
    // the sides are filled up, so that the row ends where it should
    row.forEach((i, n) => {
      tiles[i].style.marginLeft = `${n ? gap : side}px`;
      if (n === between) tiles[i].style.marginRight = `${side}px`;
    });
  });
}
