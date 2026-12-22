/* Shared Lab handles navigation, language, theme and all speech. */
(() => {
  const buttons = [...document.querySelectorAll('[data-year]')];
  function selectYear(year) {
    for (const button of buttons) {
      const selected = button.dataset.year === year;
      button.setAttribute('aria-pressed', String(selected));
      document.getElementById('event-' + button.dataset.year).hidden = !selected;
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => selectYear(button.dataset.year));
  }
  Lab.onLang(() => {
    for (const button of buttons) {
      button.setAttribute('aria-label', Lab.L({
        en: 'Select ' + button.dataset.year,
        zh: '选择' + button.dataset.year + '年'
      }));
    }
  });
})();
