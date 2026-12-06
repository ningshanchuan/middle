import { $, localize, words } from './core.js';

const makeGuess = words('Choose a guess to start.', '先选一个猜想。');
const testGuess = words('Now test your guess.', '现在来验证你的猜想。');
const reset = words('Reset prediction', '重置猜想');
const narration = [makeGuess, testGuess, reset];

export function predictionNarration() { return narration; }

// Leave space for every response so changing the result never moves the canvas or controls.
export function feedback(host, messages) {
  const space = host.querySelector('.fr-feedback-size');
  const status = host.querySelector('.fr-feedback-text');
  for (const message of messages) {
    space.append(localize(document.createElement('p'), message.en, message.zh));
  }
  narration.push(...messages);
  return ({ en, zh }) => localize(status, en, zh);
}

export function predict(id, { answer, test, resetView, confirm, rethink }) {
  const panel = $(id + '-predict');
  const choices = [...panel.querySelectorAll('.fr-choices button')];
  const action = panel.querySelector('.fr-test');
  const actionLabel = words(action.dataset.en ?? action.textContent, action.dataset.zh);
  narration.push(actionLabel);
  const solved = words('✓ ' + confirm.en, '✓ ' + confirm.zh);
  const show = feedback(panel, [makeGuess, testGuess, solved, rethink]);
  let guess = -1, tested = false;
  show(makeGuess);

  choices.forEach((button, index) => button.addEventListener('click', () => {
    if (tested) return;
    guess = index;
    choices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === guess)));
    action.disabled = false;
    show(testGuess);
  }));

  action.addEventListener('click', () => {
    if (tested) {
      resetView();
      tested = false;
      guess = -1;
      panel.classList.remove('fr-tested');
      choices.forEach(button => {
        button.removeAttribute('aria-disabled');
        button.setAttribute('aria-pressed', 'false');
      });
      localize(action, actionLabel.en, actionLabel.zh);
      choices[0].focus({ preventScroll: true });
      action.disabled = true;
      show(makeGuess);
      return;
    }
    test();
    tested = true;
    panel.classList.add('fr-tested');
    choices.forEach(button => button.setAttribute('aria-disabled', 'true'));
    localize(action, reset.en, reset.zh);
    show(guess === answer ? solved : rethink);
  });
}
