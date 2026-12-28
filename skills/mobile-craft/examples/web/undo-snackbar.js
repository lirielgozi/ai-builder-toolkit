// undo-snackbar: say what was removed, offer Undo, and delete for real only when the chance has passed.
// showUndo({ text, undo, commit }) shows one message at a time. An older one is committed first.
(() => {
  const STAY = 6000; // a judgement: long enough to read, reach and press
  let current = null;
  const spoken = document.createElement('p');
  spoken.className = 'spoken';
  spoken.setAttribute('role', 'status'); // stays in the page, so a new text is announced
  document.body.append(spoken);

  function close(how) {
    if (!current) return;
    const { bar, options, timer } = current;
    clearTimeout(timer);
    current = null;
    const had = bar.contains(document.activeElement);
    bar.remove();
    options[how]();
    if (had && how === 'commit') document.querySelector('h1')?.focus({ preventScroll: true });
  }

  window.showUndo = (options) => {
    close('commit');
    const bar = document.createElement('div');
    bar.className = 'snackbar';
    const text = document.createElement('span');
    text.textContent = options.text;
    const undo = document.createElement('button');
    undo.type = 'button';
    undo.className = 'button';
    undo.textContent = 'Undo';
    undo.onclick = () => close('undo');
    bar.append(text, undo);
    document.body.append(bar);
    spoken.textContent = `${options.text}. Undo is available.`;
    const start = () => setTimeout(() => close('commit'), STAY);
    current = { bar, options, timer: start() };
    // The clock stops while a keyboard or a screen reader is on the button.
    undo.addEventListener('focus', () => current && clearTimeout(current.timer));
    undo.addEventListener('blur', () => { if (current?.bar === bar) { clearTimeout(current.timer); current.timer = start(); } });
    return undo;
  };
  // Leaving the page must not bring the item back. `commit` should use fetch with keepalive.
  addEventListener('pagehide', () => close('commit'));
})();
