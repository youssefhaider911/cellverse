/* CELLVERSE 3.0 core: state, XP/levels, achievements, router, UI helpers. */
(function () {
  'use strict';
  const CV = window.CV = { pages: {}, order: [], version: '3.0' };

  /* ---------- tiny helpers ---------- */
  CV.$ = (s, r = document) => r.querySelector(s);
  CV.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  CV.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  CV.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  CV.pick = a => a[Math.floor(Math.random() * a.length)];
  CV.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  CV.on = (root, type, sel, fn) => root.addEventListener(type, e => { const t = e.target.closest(sel); if (t && root.contains(t)) fn(e, t); });
  CV.today = () => new Date().toISOString().slice(0, 10);

  /* ---------- state ---------- */
  const KEY = 'cellverse3';
  const fresh = () => ({
    v: 3, xpTotal: 0, xpSpent: 0, done: {}, lessons: {}, chapters: {},
    quiz: { best: {}, answered: {}, correct: {}, history: [], total: 0, right: 0, perfect: 0 },
    cards: {}, cardReviews: 0, games: {}, story: { ch: 0, insight: 5, mistakes: 0, clues: [], finished: false, rank: '' },
    dna: { runs: 0, best: 0, mistakes: 0 }, shop: { owned: {}, equip: {}, hints: 0 },
    cellSeen: [], streak: { last: '', count: 0, best: 0 }, videos: {}, labs: {}, stats: { punnett: 0, chromo: 0 },
    settings: { mode: 'dark', rm: 'off' }
  });
  let S = fresh();
  CV.S = () => S;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const o = JSON.parse(raw), f = fresh(); S = Object.assign(f, o); for (const k of ['quiz', 'story', 'dna', 'shop', 'streak', 'settings', 'stats']) S[k] = Object.assign(f[k], o[k] || {}); }
    else {
      const old = JSON.parse(localStorage.getItem('cellverse') || 'null'); // migrate CELLVERSE 2.x progress
      if (old) {
        S.xpTotal = Math.max(0, +old.xp || 0); // v2 stored only XP, quiz scores and a done-map; XP is the part that carries over cleanly
        if (localStorage.getItem('cellverse-theme') === 'light') S.settings.mode = 'light';
      }
    }
  } catch (e) { /* storage blocked: run in memory */ }
  let timer = null;
  CV.save = (now) => {
    const w = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
    if (now) { w(); return; } clearTimeout(timer); timer = setTimeout(w, 250);
  };
  addEventListener('beforeunload', () => CV.save(true));
  CV.reset = () => { S = fresh(); CV.save(true); location.hash = '#/dashboard'; location.reload(); };
  CV.exportData = () => JSON.stringify(S);
  CV.importData = txt => { const o = JSON.parse(txt); if (!o || o.v !== 3) throw new Error('Not a CELLVERSE 3 save file'); localStorage.setItem(KEY, JSON.stringify(o)); location.reload(); };

  /* ---------- XP / levels ---------- */
  const need = n => 100 + (n - 1) * 50; // XP to go from level n to n+1
  CV.level = (xp = S.xpTotal) => { let l = 1, r = xp; while (r >= need(l)) { r -= need(l); l++; } return { l, into: r, need: need(l), pct: Math.round(r / need(l) * 100) }; };
  CV.balance = () => S.xpTotal - S.xpSpent;
  CV.grant = (xp, label) => { // repeatable XP
    if (!xp) return; const before = CV.level().l; S.xpTotal += xp; CV.toast('+' + xp + ' XP' + (label ? '<small>' + CV.esc(label) + '</small>' : ''), 'xp');
    const after = CV.level().l; if (after > before) { CV.toast('Level ' + after + ' reached!<small>Keep going, scientist.</small>', 'ach'); CV.confetti(); }
    CV.touch(); CV.refresh();
  };
  CV.award = (key, xp, label) => { // one-time XP, keyed
    if (S.done[key]) return false; S.done[key] = 1; CV.grant(xp, label); return true;
  };
  CV.spend = n => { if (CV.balance() < n) return false; S.xpSpent += n; CV.touch(); CV.refresh(); return true; };
  CV.touch = () => { // streak + achievement check + save
    const t = CV.today();
    if (S.streak.last !== t) {
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      S.streak.count = S.streak.last === y ? S.streak.count + 1 : 1; S.streak.last = t; S.streak.best = Math.max(S.streak.best, S.streak.count);
    }
    CV.checkAch(); CV.save();
  };

  /* ---------- progress model ---------- */
  CV.LESSONS = [
    { id: 'cell', page: 'cell', t: 'Cell Explorer', ic: '🧫', d: 'Inspect organelles in 3D' },
    { id: 'cycle', page: 'cycle', t: 'The Cell Cycle', ic: '🔄', d: 'Interphase, checkpoints, M phase' },
    { id: 'mitosis', page: 'mitosis', t: 'Mitosis', ic: '🧬', d: 'PMAT + cytokinesis' },
    { id: 'meiosis', page: 'meiosis', t: 'Meiosis', ic: '✨', d: 'Two divisions, four haploid cells' },
    { id: 'mendel', page: 'mendel', t: 'Mendel & Inheritance', ic: '🌱', d: 'Pea plants, alleles, Punnett squares' },
    { id: 'dna', page: 'dnalab', t: 'Tomato DNA Extraction', ic: '🍅', d: 'Mash → Lyse → Filter → Precipitate' }
  ];
  CV.lessonDone = id => !!S.lessons[id];
  CV.completeLesson = id => { if (S.lessons[id]) return; S.lessons[id] = 1; CV.award('lesson-' + id, 60, 'Lesson complete'); CV.confetti(); CV.refresh(); };
  CV.progressPct = () => {
    const parts = [
      CV.LESSONS.filter(l => S.lessons[l.id]).length / CV.LESSONS.length,
      Math.min(1, Object.keys(S.quiz.best).length / 6),
      Math.min(1, ['studio-mitosis', 'studio-meiosis', 'punnett', 'microscope', 'peaLab', 'dnaLab'].filter(k => S.games[k]).length / 6),
      S.story.finished ? 1 : S.story.ch / 6,
      Math.min(1, Object.keys(S.cards).length / 40)
    ];
    return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100);
  };

  /* ---------- achievements ---------- */
  const A = CV.ACH = [
    ['first', '🚀', 'First Steps', 'Earn your first XP', s => s.xpTotal > 0],
    ['lesson1', '📘', 'Bookworm', 'Complete a lesson', s => Object.keys(s.lessons).length >= 1],
    ['lessons', '🎓', 'Scholar', 'Complete all 6 lessons', s => Object.keys(s.lessons).length >= 6],
    ['cell', '🔬', 'Organelle Hunter', 'Inspect 8 cell structures', s => s.cellSeen.length >= 8],
    ['q10', '✅', 'Warm-up', 'Answer 10 quiz questions correctly', s => s.quiz.right >= 10],
    ['q100', '🧠', 'Brainiac', 'Answer 100 quiz questions correctly', s => s.quiz.right >= 100],
    ['perfect', '💯', 'Flawless', 'Score 100% on a quiz of 8+ questions', s => s.quiz.perfect >= 1],
    ['allq', '🗂️', 'Topic Tour', 'Finish a quiz in every topic', s => ['cycle', 'mitosis', 'meiosis', 'mendel', 'dna', 'cell'].every(t => s.quiz.best[t] != null)],
    ['cards', '🃏', 'Card Shark', 'Review 50 flashcards', s => s.cardReviews >= 50],
    ['master', '🎯', 'Memory Master', 'Master 15 flashcards (box 4+)', s => Object.values(s.cards).filter(c => c.box >= 4).length >= 15],
    ['mito', '➗', 'Mitosis Maestro', 'Complete the Mitosis Studio', s => !!s.games['studio-mitosis']],
    ['meio', '🎲', 'Meiosis Maestro', 'Complete the Meiosis Studio', s => !!s.games['studio-meiosis']],
    ['pun', '🟦', 'Punnett Pro', 'Solve 10 Punnett challenges', s => s.stats.punnett >= 10],
    ['pea', '🫛', 'Pea Pioneer', 'Finish the Pea Cross Lab', s => !!s.games.peaLab],
    ['scope', '🔭', 'Microscopist', 'Finish the Mitotic Index Lab', s => !!s.games.microscope],
    ['dna', '🧪', 'DNA Detective', 'Extract DNA in the virtual lab', s => s.dna.runs >= 1],
    ['dnaP', '🏆', 'Perfect Technique', 'Score 90%+ in the DNA lab', s => s.dna.best >= 90],
    ['story', '📖', 'Storyteller', 'Finish the Greenhouse Mystery', s => s.story.finished],
    ['streak3', '🔥', 'On Fire', 'Study 3 days in a row', s => s.streak.best >= 3],
    ['lv5', '⭐', 'Rising Star', 'Reach level 5', s => CV.level(s.xpTotal).l >= 5],
    ['lv10', '🌟', 'Superstar', 'Reach level 10', s => CV.level(s.xpTotal).l >= 10],
    ['shop', '🛍️', 'Shopper', 'Unlock a store item', s => Object.keys(s.shop.owned).length >= 1]
  ];
  CV.achDone = id => !!S.done['ach-' + id];
  CV.checkAch = () => {
    for (const [id, em, name, , test] of A) {
      if (S.done['ach-' + id]) continue;
      let ok = false; try { ok = test(S); } catch (e) { }
      if (ok) { S.done['ach-' + id] = 1; CV.toast(em + ' ' + name + '<small>Achievement unlocked</small>', 'ach'); setTimeout(() => { if (CV.$('#pxp')) CV.refresh(); }, 0); }
    }
  };

  /* ---------- UI helpers ---------- */
  CV.toast = (html, kind = '') => {
    const box = CV.$('#toasts'); if (!box) return;
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = html; box.appendChild(t);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { t.style.opacity = 0; t.style.transition = 'opacity .4s'; setTimeout(() => t.remove(), 400); }, 2600);
  };
  CV.modal = (html, onclose) => {
    const m = CV.$('#modal'); m.innerHTML = '<div class="box" role="dialog" aria-modal="true">' + html + '</div>'; m.classList.add('on');
    const close = () => { m.classList.remove('on'); m.innerHTML = ''; onclose && onclose(); };
    m.onclick = e => { if (e.target === m) close(); };
    CV.$$('[data-close]', m).forEach(b => b.onclick = close);
    return close;
  };
  CV.confetti = () => {
    if (S.settings.rm === 'on' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    const g = c.getContext('2d'), cols = ['#22d3ee', '#6366f1', '#a855f7', '#f472b6', '#fbbf24', '#34d399'];
    const ps = Array.from({ length: 110 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 3, s: 4 + Math.random() * 6, c: CV.pick(cols), r: Math.random() * 6, vr: (Math.random() - .5) * .4 }));
    let f = 0; (function step() {
      g.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .6); g.restore(); });
      if (++f < 110) requestAnimationFrame(step); else c.remove();
    })();
  };
  // Generic "check your knowledge" multiple-choice used by lessons. mount: element, q: {q,o,a,e}, cb(correct)
  CV.mcq = (mount, q, cb, opts = {}) => {
    const order = CV.shuffle(q.o.map((t, i) => i));
    mount.innerHTML = '<p><b>' + q.q + '</b></p><div class="opts">' + order.map((oi, k) => '<button class="opt" data-oi="' + oi + '"><span class="k">' + 'ABCDEF'[k] + '</span><span>' + q.o[oi] + '</span></button>').join('') + '</div><div class="fbx"></div>';
    let done = false;
    CV.on(mount, 'click', '.opt', (e, b) => {
      if (done) return; const oi = +b.dataset.oi, ok = oi === q.a;
      if (!ok && opts.retry) { b.classList.add('bad'); b.disabled = true; CV.$('.fbx', mount).innerHTML = '<div class="fb bad"><b>Not quite.</b> ' + (q.hint || 'Think again and try another option.') + '</div>'; cb && cb(false); return; }
      done = true; b.classList.add(ok ? 'ok' : 'bad'); CV.$$('.opt', mount).forEach(x => { x.disabled = true; if (+x.dataset.oi === q.a) x.classList.add('ok'); });
      CV.$('.fbx', mount).innerHTML = '<div class="fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? 'Correct!' : 'Not quite.') + '</b> ' + (q.e || '') + '</div>'; cb && cb(ok);
    });
  };

  /* ---------- theme ---------- */
  CV.applyTheme = () => {
    const d = document.documentElement, eq = S.shop.equip || {};
    d.dataset.mode = S.settings.mode; d.dataset.skin = eq.skin || ''; d.dataset.rm = S.settings.rm;
  };
  CV.applyTheme();

  /* ---------- router + shell ---------- */
  CV.register = p => { CV.pages[p.id] = p; CV.order.push(p.id); };
  const GROUPS = [['', ['dashboard']], ['Learn', ['study', 'cell', 'cycle', 'mitosis', 'meiosis', 'mendel', 'dnalab', 'videos']], ['Practice', ['flashcards', 'quiz']], ['Play', ['play', 'studio', 'punnett', 'labs', 'story']], ['Me', ['progress', 'store']]];
  const TAB = ['dashboard', 'study', 'play', 'quiz', 'progress'];
  let cleanup = null, current = '';
  CV.refresh = () => {
    const l = CV.level(), x = CV.$('#pxp'); if (!x) return;
    x.innerHTML = '<span class="lv">' + l.l + '</span><span>' + CV.balance() + ' XP</span><span class="mini"><i style="width:' + l.pct + '%"></i></span>';
    CV.$('#pstreak').textContent = '🔥 ' + S.streak.count;
    CV.$$('.nav-a[data-id]').forEach(a => { const id = a.dataset.id, lsn = CV.LESSONS.find(z => z.page === id); a.querySelector('.dot') && a.querySelector('.dot').remove(); if (lsn && S.lessons[lsn.id]) a.insertAdjacentHTML('beforeend', '<span class="dot" title="Completed"></span>'); });
    if (CV.pages[current] && CV.pages[current].onRefresh) CV.pages[current].onRefresh();
  };
  function shell() {
    const logo = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3" fill="#fff"/><path d="M6.5 6.5l2.6 2.6M17.5 17.5l-2.6-2.6"/></svg>';
    let nav = '';
    for (const [label, ids] of GROUPS) { nav += label ? '<div class="nav-label">' + label + '</div>' : ''; for (const id of ids) { const p = CV.pages[id]; if (p) nav += '<a class="nav-a" data-id="' + id + '" href="#/' + id + '"><span class="ic">' + p.icon + '</span>' + p.title + '</a>'; } }
    CV.$('#app').innerHTML = '<aside id="side"><a class="brand" href="#/dashboard"><span class="logo">' + logo + '</span>CELLVERSE</a>' + nav + '<div style="flex:1"></div><div class="sm mu" style="padding:10px">Grade 10 Biology · v3.0</div></aside>' +
      '<div id="scrim"></div><div id="main"><header id="top"><button class="btn icon ghost" id="menuBtn" aria-label="Open menu">☰</button><h2 id="ptitle"></h2><span class="chip-streak" id="pstreak" title="Study streak"></span><a class="chip-xp" id="pxp" href="#/progress" title="Your level and XP"></a><button class="btn icon ghost" id="modeBtn" aria-label="Toggle light or dark mode" title="Light / dark mode">🌓</button></header><main id="view" tabindex="-1"></main></div>' +
      '<nav id="tabbar">' + TAB.map(id => '<a data-id="' + id + '" href="#/' + id + '"><span class="ic">' + CV.pages[id].icon + '</span>' + (CV.pages[id].short || CV.pages[id].title) + '</a>').join('') + '</nav>';
    CV.$('#menuBtn').onclick = () => { CV.$('#side').classList.toggle('open'); CV.$('#scrim').classList.toggle('open'); };
    CV.$('#scrim').onclick = () => { CV.$('#side').classList.remove('open'); CV.$('#scrim').classList.remove('open'); };
    CV.$('#modeBtn').onclick = () => { S.settings.mode = S.settings.mode === 'dark' ? 'light' : 'dark'; CV.applyTheme(); CV.save(); window.dispatchEvent(new Event('cv-theme')); };
  }
  CV.go = id => { location.hash = '#/' + id; };
  function route() {
    let id = (location.hash.replace(/^#\/?/, '') || 'dashboard').split('?')[0];
    if (!CV.pages[id]) id = 'dashboard';
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    current = id; const p = CV.pages[id], v = CV.$('#view');
    v.innerHTML = ''; v.className = 'page-in'; CV.$('#ptitle').textContent = p.title;
    document.title = p.title + ' · CELLVERSE';
    CV.$$('.nav-a,#tabbar a').forEach(a => a.classList.toggle('on', a.dataset.id === id || (id !== 'dashboard' && a.dataset.id === 'play' && ['studio', 'punnett', 'labs', 'story'].includes(id) && a.closest('#tabbar'))));
    CV.$('#side').classList.remove('open'); CV.$('#scrim').classList.remove('open');
    const host = document.createElement('div'); v.appendChild(host);
    try { cleanup = p.render(host) || null; } catch (e) { console.error('Page error', id, e); host.innerHTML = '<div class="card"><h3>Something went wrong</h3><p>' + CV.esc(e.message) + '</p></div>'; }
    window.scrollTo(0, 0); CV.refresh();
  }
  CV.start = () => {
    shell(); CV.touch();
    CV.$('#app').insertAdjacentHTML('afterend', '<div id="toasts" aria-live="polite"></div><div id="modal"></div>');
    window.addEventListener('hashchange', route); route();
    CV.refresh();
  };
})();
