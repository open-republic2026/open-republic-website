// Copies one of our email addresses when it is clicked (src/components/CopyEmail.jsx) and shows "Email copied" above it.
// If the browser does not allow copying, the address is selected and the message says to copy it. One listener on the
// document covers every page, the header menus and the addresses inside articles.
const SHOW_FOR = 2500;
let timer;
let shown;

// Inside the phone menu the message has to sit in the same <dialog>, or it would be behind it
function noteFor(button) {
  const host = button.closest('dialog') || document.body;
  let note = [...host.children].find((el) => el.classList.contains('or-copied'));
  if (!note) {
    note = document.createElement('div');
    note.className = 'or-copied';
    note.setAttribute('role', 'status');
    host.appendChild(note);
  }
  return note;
}

function place(note, button) {
  const at = button.getBoundingClientRect();
  const size = note.getBoundingClientRect();
  const left = Math.min(Math.max(8, at.left), window.innerWidth - size.width - 8);
  const above = at.top - size.height - 8;
  note.style.left = `${left}px`;
  note.style.top = `${above >= 8 ? above : at.bottom + 8}px`;
}

function hide() {
  clearTimeout(timer);
  if (!shown) return;
  shown.note.textContent = '';
  shown.button.classList.remove('is-copied');
  shown = null;
}

function say(button, message, copied) {
  hide();
  const note = noteFor(button);
  shown = { note, button };
  button.classList.toggle('is-copied', copied);
  note.textContent = message;
  place(note, button);
  // The French and Portuguese text goes in just after, and is longer
  requestAnimationFrame(() => { if (shown && shown.note === note) place(note, button); });
  timer = setTimeout(hide, SHOW_FOR);
}

function copySelection(button) {
  const range = document.createRange();
  range.selectNodeContents(button.querySelector('span') || button);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* the address stays selected */ }
  if (ok) selection.removeAllRanges();
  return ok;
}

async function copy(button) {
  const email = button.dataset.copyEmail;
  let ok = false;
  try {
    await navigator.clipboard.writeText(email);
    ok = true;
  } catch {
    ok = copySelection(button);
  }
  say(button, ok ? 'Email copied' : `Copy this address: ${email}`, ok);
  if (ok && window.plausible) window.plausible('Email copied');
}

document.addEventListener('click', (e) => {
  const button = e.target instanceof Element ? e.target.closest('[data-copy-email]') : null;
  if (button) copy(button);
});
// The message stays with the address if the page scrolls
window.addEventListener('scroll', () => { if (shown) place(shown.note, shown.button); }, { capture: true, passive: true });
