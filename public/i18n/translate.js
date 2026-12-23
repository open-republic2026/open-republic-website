// Site languages: English, French and Portuguese (Toch, 15 December 2026).
// Every page is written in English. When a visitor picks French or Portuguese in the header, this script swaps each
// piece of text (and alt, title, placeholder and aria-label text) for its translation in /i18n/<lang>.json, including
// text that React components add later. Text with no translation yet stays in English.
// The choice is kept in localStorage ("or-lang"); the small script in the <head> of Base.astro reads it before the
// page shows, so a French page does not flash English first. To add translations, see scripts/i18n/README.md.
(function () {
  var KEY = 'or-lang';
  var root = document.documentElement;
  var lang = root.getAttribute('data-lang') || 'en';
  var EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MONTHS = {
    fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  };
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, svg: 1, SVG: 1 };
  var ATTRS = ['alt', 'title', 'placeholder', 'aria-label'];
  var dict = null;
  var compiled = null;

  // Drop ?lang= from the address once it has been read, so it is not shared by accident
  try {
    var u = new URL(window.location.href);
    if (u.searchParams.has('lang')) {
      u.searchParams.delete('lang');
      window.history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    }
  } catch (e) {}

  // The switcher in the header: show the current language, close the menu on a click outside or Escape. The
  // accessible name starts with the visible code (EN, FR, PT), so speech control users can say what they see.
  function setupSwitcher() {
    var boxes = document.querySelectorAll('.or-lang');
    for (var i = 0; i < boxes.length; i++) {
      var cur = boxes[i].querySelector('[data-lang-current]');
      if (cur) cur.textContent = lang.toUpperCase();
      var sum = boxes[i].querySelector('summary');
      if (sum) sum.setAttribute('aria-label', { en: 'EN, language: English', fr: 'FR, langue : français', pt: 'PT, idioma: português' }[lang]);
      var opts = boxes[i].querySelectorAll('[data-lang]');
      for (var j = 0; j < opts.length; j++) {
        if (opts[j].getAttribute('data-lang') === lang) opts[j].setAttribute('aria-current', 'true');
        else opts[j].removeAttribute('aria-current');
      }
    }
    document.addEventListener('click', function (e) {
      var open = document.querySelectorAll('.or-lang[open]');
      for (var k = 0; k < open.length; k++) if (!open[k].contains(e.target)) open[k].removeAttribute('open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = document.querySelectorAll('.or-lang[open]');
      for (var k = 0; k < open.length; k++) { open[k].removeAttribute('open'); var s = open[k].querySelector('summary'); if (s) s.focus(); }
    });
  }

  function show() { root.classList.remove('or-tr-wait'); }

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }

  // Dates, year ranges and other text that is built from parts
  function datePart(s) {
    var m = s.match(/^(\d{1,2}) ([A-Z][a-z]+) (\d{4})$/);
    var mi;
    if (m && (mi = EN_MONTHS.indexOf(m[2])) > -1) {
      if (lang === 'fr') return (m[1] === '1' ? '1er' : m[1]) + ' ' + MONTHS.fr[mi] + ' ' + m[3];
      return m[1] + ' de ' + MONTHS.pt[mi] + ' de ' + m[3];
    }
    m = s.match(/^([A-Z][a-z]+) (\d{4})$/);
    if (m && (mi = EN_MONTHS.indexOf(m[1])) > -1) return lang === 'fr' ? MONTHS.fr[mi] + ' ' + m[2] : MONTHS.pt[mi] + ' de ' + m[2];
    m = s.match(/^(\d{4}) to (\d{4})$/);
    if (m) return lang === 'fr' ? m[1] + ' à ' + m[2] : m[1] + ' a ' + m[2];
    m = s.match(/^(\d{4}) onwards$/);
    if (m) return (lang === 'fr' ? 'depuis ' : 'desde ') + m[1];
    return null;
  }

  function lookup(s, depth) {
    var key = norm(s);
    if (!key || !/[A-Za-z]/.test(key)) return null;
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    var d = datePart(key);
    if (d) return d;
    // Patterns: [regex, replacement]. In the replacement, $1 keeps a captured
    // part as it is and $T1 translates it (for example a country name).
    if (!compiled) compiled = (dict.__patterns || []).map(function (p) { return [new RegExp(p[0]), p[1]]; });
    for (var i = 0; i < compiled.length; i++) {
      var g = key.match(compiled[i][0]);
      if (!g) continue;
      return compiled[i][1].replace(/\$(T?)(\d)/g, function (_, t, n) {
        var part = g[+n] || '';
        if (!t) return part;
        var tp = lookup(part, (depth || 0) + 1);
        return tp === null ? part : tp;
      });
    }
    if ((depth || 0) < 2) {
      var seps = [' · ', ' | ', ', '];
      for (var j = 0; j < seps.length; j++) {
        if (key.indexOf(seps[j]) < 0) continue;
        var parts = key.split(seps[j]);
        var changed = false;
        var out = parts.map(function (p) { var t = lookup(p, (depth || 0) + 1); if (t !== null && t !== p) changed = true; return t === null ? p : t; });
        if (changed) return out.join(seps[j]);
      }
    }
    return null;
  }

  function skipped(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentNode) {
      if (SKIP[n.nodeName]) return true;
      if (n.getAttribute('translate') === 'no' || (n.classList && n.classList.contains('notranslate'))) return true;
      // A React island is translated only once React has taken it over (see islands() below). Changing its text
      // before then would not match what React renders and make it throw the page section away and redraw it.
      if (n.nodeName === 'ASTRO-ISLAND' && !n.__orDone) return true;
    }
    return false;
  }

  function doText(node) {
    var v = node.nodeValue;
    if (!v || !/[A-Za-z]/.test(v)) return;
    if (node.parentNode && skipped(node.parentNode)) return;
    var t = lookup(v);
    if (t === null) return;
    var lead = v.match(/^\s*/)[0];
    var trail = v.match(/\s*$/)[0];
    var next = lead + t + trail;
    if (next !== v) node.nodeValue = next;
  }

  function doAttrs(el) {
    if (skipped(el)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute(ATTRS[i]);
      if (!a) continue;
      var t = lookup(a);
      if (t !== null && t !== a) el.setAttribute(ATTRS[i], t);
    }
    if (el.nodeName === 'INPUT' && (el.type === 'submit' || el.type === 'button') && el.value) {
      var tv = lookup(el.value);
      if (tv !== null && tv !== el.value) el.value = tv;
    }
  }

  function walk(rootNode) {
    if (rootNode.nodeType === 3) { doText(rootNode); return; }
    if (rootNode.nodeType !== 1) return;
    if (SKIP[rootNode.nodeName] || skipped(rootNode)) return;
    doAttrs(rootNode);
    var w = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (n) {
        if (n.nodeType === 1 && (SKIP[n.nodeName] || (n.nodeName === 'ASTRO-ISLAND' && !n.__orDone))) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) doText(n);
      else if (n.hasAttribute('alt') || n.hasAttribute('title') || n.hasAttribute('placeholder') || n.hasAttribute('aria-label') || n.nodeName === 'INPUT') doAttrs(n);
    }
  }

  // React islands: Astro removes the "ssr" attribute once it has started React on an island, and React marks each
  // element it has taken over. When the island's last element is marked, React has finished comparing the page with
  // what it renders, and the island can be translated. If an island never gets there, it is translated after 2 seconds.
  function hydrated(island) {
    if (island.hasAttribute('ssr')) return false;
    var all = island.getElementsByTagName('*');
    var last = all[all.length - 1];
    if (!last) return true;
    for (var k in last) if (k.indexOf('__reactFiber$') === 0) return true;
    return false;
  }

  function islands(done) {
    var list = Array.prototype.slice.call(document.getElementsByTagName('astro-island'));
    var started = Date.now();
    (function check() {
      var waiting = 0;
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (el.__orDone) continue;
        if (!el.__orSeen && !el.hasAttribute('ssr')) el.__orSeen = Date.now();
        var late = el.__orSeen && Date.now() - el.__orSeen > 2000;
        if (hydrated(el) || late || !el.isConnected) { el.__orDone = true; walk(el); sortOptions(el); } else waiting++;
      }
      if (!waiting) { done(); return; }
      if (Date.now() - started > 15000) { done(); return; }
      setTimeout(check, 30);
    })();
  }

  // Country lists (select[data-sort-options]) come in English alphabetical order. Once their names are translated,
  // put them back in alphabetical order for the reader's language, keeping the prompt option first and the choice.
  function sortOptions(root) {
    if (!root.querySelectorAll) return;
    var lists = root.querySelectorAll('select[data-sort-options]');
    for (var i = 0; i < lists.length; i++) {
      var sel = lists[i];
      if (skipped(sel)) continue;
      var opts = Array.prototype.filter.call(sel.options, function (o) { return o.value; });
      var sorted = opts.slice().sort(function (a, b) { return a.text.localeCompare(b.text, lang); });
      var same = true;
      for (var k = 0; k < opts.length; k++) if (opts[k] !== sorted[k]) { same = false; break; }
      if (same) continue;
      var keep = sel.value;
      for (var m = 0; m < sorted.length; m++) sel.appendChild(sorted[m]);
      sel.value = keep;
    }
  }

  function translateTitle() {
    var t = lookup(document.title);
    if (t !== null && t !== document.title) document.title = t;
  }

  function start() {
    walk(document.body);
    sortOptions(document.body);
    translateTitle();
    islands(show);
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') { if (m.target.nodeType === 1) doAttrs(m.target); }
        else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    var head = document.querySelector('title');
    if (head) new MutationObserver(translateTitle).observe(head, { childList: true, characterData: true, subtree: true });
  }

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  ready(setupSwitcher);
  if (lang === 'en') { show(); return; }
  fetch('/i18n/' + lang + '.json', { credentials: 'same-origin' })
    .then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); })
    .then(function (d) { dict = d || {}; ready(start); })
    .catch(function () { show(); });
  try { localStorage.setItem(KEY, lang); } catch (e) {}
})();
