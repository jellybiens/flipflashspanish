// Keeps the words of a menu inside their buttons, whatever the language and the size of the screen.

export function fitCategoryTitles() { fitMenuText(); }

// Every card label in a menu shares one size: the normal size, or the
// largest one at which the longest label still fits its card.
export function fitMenuText() {
  const steps = /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.setup-step'));
  steps.forEach((step) => {
    if (step.hidden) return;
    step.style.removeProperty('--menu-font');
    const labels = step.querySelectorAll('.option-card:not(.option-link), .cat-title');
    if (!labels.length) return;
    let size = parseFloat(getComputedStyle(labels[0]).fontSize);
    const overflows = () =>
      Array.from(labels).some((l) => l.scrollWidth > l.clientWidth + 0.5);
    while (overflows() && size > 10) {
      size -= 0.25;
      step.style.setProperty('--menu-font', `${size}px`);
    }
  });
}
window.addEventListener('resize', fitMenuText);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMenuText);
let fitQueued = false;
new MutationObserver(() => {
  if (fitQueued) return;
  fitQueued = true;
  requestAnimationFrame(() => { fitQueued = false; fitMenuText(); });
}).observe(document.querySelector('.setup-step').parentNode, {
  attributes: true, attributeFilter: ['hidden'], subtree: true, childList: true, characterData: true,
});
