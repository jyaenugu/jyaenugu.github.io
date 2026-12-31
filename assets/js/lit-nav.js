/* Chirpy handles post search. Also match series, including those without posts. */
(() => {
  const input = document.getElementById('search-input');
  if (!input) return;
  const open = document.getElementById('search-trigger');
  const cancel = document.getElementById('search-cancel');
  const series = document.querySelectorAll('#lit-matches a');
  function filter() {
    const term = input.value.trim().toLowerCase();
    for (const link of series) link.hidden = !link.dataset.keywords.toLowerCase().includes(term);
  }
  input.addEventListener('input', filter);
  open.addEventListener('click', () => {
    open.setAttribute('aria-expanded', 'true');
    filter();
  });
  cancel.addEventListener('click', () => {
    input.value = '';
    open.setAttribute('aria-expanded', 'false');
    requestAnimationFrame(() => open.focus({preventScroll:true}));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.isComposing && open.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      cancel.click();
    }
  });
})();
