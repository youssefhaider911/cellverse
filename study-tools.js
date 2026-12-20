/* Flashcards (spaced repetition), Quiz (practice + speed round), Video library. */
(function () {
  'use strict';
  const CV = window.CV, $ = CV.$, $$ = CV.$$, esc = CV.esc;

  /* ================= FLASHCARDS ================= */
  CV.register({
    id: 'flashcards', title: 'Flashcards', icon: '🃏', short: 'Cards',
    render(el) {
      const S = CV.S();
      let deck = 'all', mode = 'study', queue = [], idx = 0, flipped = false, wiggle = null;
      const decks = () => [['all', 'All cards', '🗂️'], ...Object.entries(CV.CDECKS).map(([k, v]) => [k, v[0], v[1]])];
      const pool = () => CV.CARDS.filter(c => deck === 'all' || c.deck === deck);
      const box = c => (S.cards[c.id] || { box: 0 }).box;
      const build = () => { // lowest box first, shuffled within each box
        const by = {}; pool().forEach(c => (by[box(c)] = by[box(c)] || []).push(c));
        queue = Object.keys(by).sort((a, b) => a - b).flatMap(k => CV.shuffle(by[k])); idx = 0; flipped = false;
      };
      const mastered = () => pool().filter(c => box(c) >= 4).length;
      function draw() {
        const tabs = '<div class="tabs" role="tablist">' + decks().map(([k, n, i]) => '<button data-deck="' + k + '" class="' + (deck === k ? 'on' : '') + '">' + i + ' ' + n + '</button>').join('') + '</div>';
        const modeTabs = '<div class="tabs"><button data-mode="study" class="' + (mode === 'study' ? 'on' : '') + '">Study</button><button data-mode="glossary" class="' + (mode === 'glossary' ? 'on' : '') + '">Glossary</button></div>';
        let body = '';
        if (mode === 'study') {
          const c = queue[idx];
          if (!c) body = '<div class="card center"><h3>No cards in this deck</h3></div>';
          else {
            const bx = box(c), counts = [0, 1, 2, 3, 4, 5].map(b => pool().filter(x => box(x) === b).length);
            body = '<div class="row sp" style="margin:6px 0 14px"><span class="tag">Card ' + (idx + 1) + ' of ' + queue.length + '</span><span class="tag a">Mastered ' + mastered() + ' / ' + pool().length + '</span></div>' +
              '<div class="fc-wrap"><div class="fc ' + (flipped ? 'flip' : '') + '" id="fc" tabindex="0" role="button" aria-label="Flip card"><div class="face front"><span class="tag" style="margin-bottom:14px">' + CV.CDECKS[c.deck][1] + ' ' + CV.CDECKS[c.deck][0] + '</span><h2>' + esc(c.t) + '</h2><span class="hint">Tap or press Space to reveal</span></div><div class="face back"><p>' + esc(c.d) + '</p><span class="hint">How well did you know it?</span></div></div></div>' +
              '<div class="row" style="justify-content:center;margin:18px 0"><button class="btn" data-a="prev">← Prev</button><button class="btn" data-a="flip">Flip</button><button class="btn" data-a="again" ' + (flipped ? '' : 'disabled') + '>✗ Still learning <span class="kbd">1</span></button><button class="btn ok" data-a="good" ' + (flipped ? '' : 'disabled') + '>✓ Got it <span class="kbd">2</span></button><button class="btn" data-a="skip">Skip →</button></div>' +
              '<div class="box-row">' + [0, 1, 2, 3, 4, 5].map(b => '<span><b>' + counts[b] + '</b>' + (b ? 'Box ' + b : 'New') + '</span>').join('') + '</div>' +
              '<p class="xs mu center" style="margin-top:10px">Cards you miss return to Box 1; cards you know move up. Box 4+ counts as mastered. <button class="btn sm ghost" data-a="shuffle">Reshuffle</button> <button class="btn sm ghost" data-a="resetdeck">Reset this deck</button></p>' +
              (idx === queue.length - 1 && flipped ? '' : '');
          }
        } else {
          body = '<input type="search" id="gs" placeholder="Search terms and definitions…" style="width:100%;max-width:460px;margin:8px 0 16px" aria-label="Search glossary"><div id="gl" class="grid g2"></div>';
        }
        el.innerHTML = '<div class="eyebrow">Practice</div><h1>Flashcards <span class="grad-text">& Glossary</span></h1><p class="mu">' + CV.CARDS.length + ' cards across ' + Object.keys(CV.CDECKS).length + ' decks, scheduled with spaced repetition.</p><div class="row sp" style="margin:16px 0">' + tabs + modeTabs + '</div>' + body;
        if (mode === 'glossary') { const g = $('#gs', el), fill = () => { const q = g.value.toLowerCase(), m = pool().filter(c => (c.t + ' ' + c.d).toLowerCase().includes(q)).sort((a, b) => a.t.localeCompare(b.t)); $('#gl', el).innerHTML = m.length ? m.map(c => '<div class="gl-item"><b>' + esc(c.t) + '</b><br><span class="mu">' + esc(c.d) + '</span></div>').join('') : '<p class="mu">No matching term.</p>'; }; g.oninput = fill; fill(); }
      }
      function rate(good) {
        const c = queue[idx]; if (!c) return; const cur = S.cards[c.id] || { box: 0 };
        const nb = good ? Math.min(5, Math.max(1, cur.box) + (cur.box ? 1 : 1)) : 1;
        S.cards[c.id] = { box: nb, last: CV.today() }; S.cardReviews++;
        if (good) CV.award('card-' + c.id + '-' + nb, 2, 'Flashcard learned'); else CV.touch();
        next();
      }
      function next(d = 1) { idx = (idx + d + queue.length) % queue.length; flipped = false; draw(); }
      CV.on(el, 'click', '[data-deck]', (e, b) => { deck = b.dataset.deck; build(); draw(); });
      CV.on(el, 'click', '[data-mode]', (e, b) => { mode = b.dataset.mode; draw(); });
      CV.on(el, 'click', '#fc', () => { flipped = !flipped; draw(); });
      CV.on(el, 'click', '[data-a]', (e, b) => {
        const a = b.dataset.a;
        if (a === 'flip') { flipped = !flipped; draw(); } else if (a === 'prev') next(-1); else if (a === 'skip') next(1);
        else if (a === 'good') rate(true); else if (a === 'again') rate(false);
        else if (a === 'shuffle') { build(); draw(); }
        else if (a === 'resetdeck') { pool().forEach(c => delete S.cards[c.id]); CV.save(); build(); draw(); }
      });
      const key = e => {
        if (mode !== 'study' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
        if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement && document.activeElement.tagName === 'BUTTON') return; e.preventDefault(); flipped = !flipped; draw(); }
        else if (e.key === 'ArrowRight') next(1); else if (e.key === 'ArrowLeft') next(-1);
        else if (e.key === '1' && flipped) rate(false); else if (e.key === '2' && flipped) rate(true);
      };
      document.addEventListener('keydown', key);
      build(); draw();
      return () => document.removeEventListener('keydown', key);
    }
  });

  /* ================= QUIZ ================= */
  CV.useHint = () => { const S = CV.S(); if (S.shop.hints > 0) { S.shop.hints--; CV.save(); return true; } return false; };
  CV.register({
    id: 'quiz', title: 'Quiz', icon: '🎯',
    render(el) {
      const S = CV.S();
      let st = null, timer = null;
      const stop = () => { clearInterval(timer); timer = null; };
      const prep = q => { const order = CV.shuffle(q.o.map((_, i) => i)); return { q, order }; };
      function home(sel) {
        sel = sel || { topic: 'mixedall', n: 10, mode: 'practice' };
        const tiles = Object.entries(CV.QTOPICS).map(([k, v]) => {
          const n = CV.QBANK.filter(q => q.t === k).length, b = S.quiz.best[k];
          return '<button class="card topic-card flat" data-topic="' + k + '" style="' + (sel.topic === k ? 'border-color:var(--a1);box-shadow:var(--glow)' : '') + '"><div class="row sp"><span style="font-size:1.6rem">' + v[1] + '</span><span class="tag ' + (b >= 80 ? 'ok' : '') + '">' + (b != null ? 'Best ' + b + '%' : 'New') + '</span></div><h4 style="margin-top:8px">' + v[0] + '</h4><span class="xs mu">' + v[2] + '</span><div class="xs mu" style="margin-top:6px">' + n + ' questions</div></button>';
        }).join('');
        const all = '<button class="card topic-card flat" data-topic="mixedall" style="' + (sel.topic === 'mixedall' ? 'border-color:var(--a1);box-shadow:var(--glow)' : '') + '"><div class="row sp"><span style="font-size:1.6rem">🌐</span><span class="tag ' + (S.quiz.best.mixedall >= 80 ? 'ok' : '') + '">' + (S.quiz.best.mixedall != null ? 'Best ' + S.quiz.best.mixedall + '%' : 'New') + '</span></div><h4 style="margin-top:8px">Everything</h4><span class="xs mu">A shuffled mix of every topic</span><div class="xs mu" style="margin-top:6px">' + CV.QBANK.length + ' questions</div></button>';
        const pool = sel.topic === 'mixedall' ? CV.QBANK.length : CV.QBANK.filter(q => q.t === sel.topic).length;
        el.innerHTML = '<div class="eyebrow">Practice</div><h1>Quiz <span class="grad-text">Arena</span></h1><p class="mu">' + CV.QBANK.length + ' distinct questions with explanations. Earn +5 XP the first time you answer each question correctly, plus a completion bonus.</p>' +
          '<div class="grid gauto" style="margin:18px 0">' + all + tiles + '</div>' +
          '<div class="card"><div class="row sp"><div><h3>Session settings</h3><span class="mu sm">Selected: <b>' + (sel.topic === 'mixedall' ? 'Everything' : CV.QTOPICS[sel.topic][0]) + '</b></span></div><span class="tag a">🎟 ' + S.shop.hints + ' hint' + (S.shop.hints === 1 ? '' : 's') + '</span></div>' +
          '<div class="row" style="margin:14px 0"><label>Length <select id="qn">' + [8, 10, 15, 25].filter(n => n <= pool || n === 8).map(n => '<option ' + (sel.n === n ? 'selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
          '<div class="tabs" style="margin-left:6px"><button data-qmode="practice" class="' + (sel.mode === 'practice' ? 'on' : '') + '">Practice · instant feedback</button><button data-qmode="speed" class="' + (sel.mode === 'speed' ? 'on' : '') + '">⚡ Speed round · 20 s each</button></div></div>' +
          '<button class="btn pri lg" id="qgo">Start quiz →</button></div>';
        el._sel = sel;
        $('#qn', el).onchange = e => { sel.n = +e.target.value; };
      }
      function start(sel, list) {
        let qs = list || CV.shuffle(sel.topic === 'mixedall' ? CV.QBANK : CV.QBANK.filter(q => q.t === sel.topic)).slice(0, sel.n);
        st = { sel, qs: qs.map(prep), i: 0, right: 0, wrong: [], xp: 0, hinted: false, answered: false, speed: sel.mode === 'speed', t: 20 };
        ask();
      }
      function ask() {
        stop(); const c = st.qs[st.i]; if (!c) return finish();
        st.answered = false; st.hinted = false; st.t = 20;
        const q = c.q, tp = CV.QTOPICS[q.t];
        el.innerHTML = '<div class="card" style="max-width:820px;margin:0 auto"><div class="q-top"><span class="tag a">' + tp[1] + ' ' + tp[0] + ' · ' + q.d + '</span><span class="row"><b>' + (st.i + 1) + ' / ' + st.qs.length + '</b>' + (st.speed ? '<span class="tag warn" id="qt">⏱ 20</span>' : '') + '</span></div><div class="bar thin"><i style="width:' + (st.i / st.qs.length * 100) + '%"></i></div>' +
          '<h3 style="margin:20px 0 6px;font-size:1.25rem">' + esc(q.q) + '</h3><div class="opts" id="opts">' + c.order.map((oi, k) => '<button class="opt" data-oi="' + oi + '"><span class="k">' + 'ABCD'[k] + '</span><span>' + esc(q.o[oi]) + '</span></button>').join('') + '</div><div id="fbk"></div>' +
          '<div class="row sp"><span>' + (!st.speed && q.o.length > 2 ? '<button class="btn sm" data-q="hint">🎟 50/50 hint (' + S.shop.hints + ')</button>' : '') + '</span><button class="btn" data-q="quit">Quit</button></div></div>';
        if (st.speed) timer = setInterval(() => { st.t--; const t = $('#qt', el); if (t) t.textContent = '⏱ ' + st.t; if (st.t <= 0) { stop(); answer(-1); } }, 1000);
      }
      function answer(oi) {
        if (st.answered) return; st.answered = true; stop();
        const c = st.qs[st.i], q = c.q, ok = oi === q.a;
        $$('#opts .opt', el).forEach(b => { b.disabled = true; const v = +b.dataset.oi; if (v === q.a) b.classList.add('ok'); else if (v === oi) b.classList.add('bad'); });
        S.quiz.total++;
        if (ok) { st.right++; S.quiz.right++; S.quiz.correct[q.id] = 1; const speedBonus = st.speed && st.t >= 10 ? 2 : 0; if (CV.award('qa-' + q.id, 5 + speedBonus, 'Correct!')) st.xp += 5 + speedBonus; else CV.touch(); }
        else { st.wrong.push(q); CV.touch(); }
        S.quiz.answered[q.id] = 1;
        $('#fbk', el).innerHTML = '<div class="fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? 'Correct!' : oi === -1 ? 'Time’s up.' : 'Not quite.') + '</b> ' + esc(q.e) + '</div><div style="margin-top:12px"><button class="btn pri" data-q="next">' + (st.i + 1 < st.qs.length ? 'Next question →' : 'See results →') + '</button></div>';
      }
      function finish() {
        stop(); const n = st.qs.length, pct = Math.round(st.right / n * 100), key = st.sel.topic;
        const bonus = pct >= 80 ? 40 : pct >= 50 ? 20 : 8; CV.grant(bonus, 'Quiz completed'); st.xp += bonus;
        if (!st.retry) { S.quiz.best[key] = Math.max(S.quiz.best[key] || 0, pct); if (pct === 100 && n >= 8) S.quiz.perfect++; S.quiz.history.unshift({ d: CV.today(), t: key, p: pct, n }); S.quiz.history = S.quiz.history.slice(0, 30); }
        CV.touch(); if (pct === 100) CV.confetti();
        el.innerHTML = '<div class="card center" style="max-width:640px;margin:0 auto"><div class="eyebrow">Results</div><div class="score-big grad-text">' + pct + '%</div><p class="mu">' + st.right + ' of ' + n + ' correct · +' + st.xp + ' XP</p><p>' + (pct >= 80 ? 'Excellent work. You know this topic well.' : pct >= 50 ? 'Good progress. Review the explanations for the ones you missed.' : 'Keep practising. Revisit the lesson, then try again.') + '</p>' +
          (st.wrong.length ? '<details class="acc" style="text-align:left"><summary>Review ' + st.wrong.length + ' missed question' + (st.wrong.length > 1 ? 's' : '') + '</summary><div class="in">' + st.wrong.map(q => '<p><b>' + esc(q.q) + '</b><br>✓ ' + esc(q.o[q.a]) + '<br><span class="sm">' + esc(q.e) + '</span></p>').join('') + '</div></details>' : '') +
          '<div class="row" style="justify-content:center;margin-top:14px">' + (st.wrong.length ? '<button class="btn pri" data-q="retry">Retry missed questions</button>' : '') + '<button class="btn" data-q="again">New quiz</button><button class="btn" data-q="home">Topics</button></div></div>';
      }
      CV.on(el, 'click', '[data-topic]', (e, b) => { const s = el._sel; s.topic = b.dataset.topic; const pool = s.topic === 'mixedall' ? CV.QBANK.length : CV.QBANK.filter(q => q.t === s.topic).length; if (s.n > pool) s.n = 8; home(s); });
      CV.on(el, 'click', '[data-qmode]', (e, b) => { el._sel.mode = b.dataset.qmode; home(el._sel); });
      CV.on(el, 'click', '#qgo', () => start(el._sel));
      CV.on(el, 'click', '.opt', (e, b) => { if (st) answer(+b.dataset.oi); });
      CV.on(el, 'click', '[data-q]', (e, b) => {
        const a = b.dataset.q;
        if (a === 'next') { st.i++; ask(); }
        else if (a === 'quit') { stop(); st = null; home(el._sel); }
        else if (a === 'home' || a === 'again') { st = null; home(el._sel); }
        else if (a === 'retry') { const sel = st.sel, w = st.wrong.slice(); start(sel, w); st.retry = true; }
        else if (a === 'hint') {
          if (st.answered || st.hinted) return; if (!CV.useHint()) { CV.toast('No hints left.<small>Buy a hint pack in the Store.</small>'); return; }
          st.hinted = true; const c = st.qs[st.i], wrong = $$('#opts .opt', el).filter(x => +x.dataset.oi !== c.q.a); CV.shuffle(wrong).slice(0, Math.max(1, c.q.o.length - 2)).forEach(x => { x.classList.add('off'); x.disabled = true; }); b.textContent = '🎟 Hint used';
        }
      });
      home();
      return stop;
    }
  });

  /* ================= VIDEOS ================= */
  CV.register({
    id: 'videos', title: 'Video Lessons', icon: '🎬', short: 'Videos',
    render(el) {
      const S = CV.S(); let cur = CV.VIDEOS[0];
      function draw() {
        const v = cur; const oldv = $('#vid', el); if (oldv) { try { oldv.pause(); } catch (e) { } }
        el.innerHTML = '<div class="eyebrow">Learn</div><h1>Video <span class="grad-text">Lessons</span></h1><p class="mu">Four short animated clips bundled with the project (no internet needed). Use the stage buttons to jump to any part, then answer the check question for XP.</p>' +
          '<div class="tabs" style="margin:14px 0">' + CV.VIDEOS.map(x => '<button data-v="' + x.id + '" class="' + (x.id === v.id ? 'on' : '') + '">' + (S.videos[x.id] ? '✓ ' : '') + x.t + '</button>').join('') + '</div>' +
          '<div class="grid g21"><div><video id="vid" controls preload="metadata" playsinline poster="assets/poster-' + v.id + '.jpg"><source src="videos/' + v.id + '.mp4" type="video/mp4">Your browser cannot play this video.</video><div id="vmsg" class="sm mu" style="margin:8px 0"></div>' +
          '<div class="stagebtns" id="marks">' + v.marks.map((m, i) => '<button data-t="' + m[0] + '">' + m[1] + ' <span class="xs">' + Math.floor(m[0] / 60) + ':' + String(m[0] % 60).padStart(2, '0') + '</span></button>').join('') + '</div></div>' +
          '<div class="stack"><div class="card"><h3>' + v.t + ' <span class="tag">' + v.len + '</span></h3><p class="mu">' + v.d + '</p><ul class="sm" style="padding-left:1.1em">' + v.pts.map(p => '<li>' + p + '</li>').join('') + '</ul><a class="btn sm" href="#/' + (v.lesson === 'cycle' ? 'cycle' : v.lesson === 'mitosis' ? 'mitosis' : 'meiosis') + '">Open the interactive simulation →</a></div>' +
          '<div class="card"><div class="eyebrow">Check question</div><div id="vq"></div></div></div></div>';
        const vid = $('#vid', el), msg = $('#vmsg', el);
        vid.addEventListener('loadedmetadata', () => msg.textContent = 'Ready · ' + Math.round(vid.duration) + ' seconds');
        vid.addEventListener('error', () => { msg.innerHTML = '<span style="color:var(--bad)">This browser could not play the MP4 (the file may be missing or the codec unsupported).</span> The same content is available as an interactive animation: <a href="#/' + (v.lesson === 'cycle' ? 'cycle' : v.lesson === 'mitosis' ? 'mitosis' : 'meiosis') + '">open the simulation</a>.'; });
        vid.addEventListener('timeupdate', () => {
          if (!vid.isConnected) return; const t = vid.currentTime; $$('#marks button', el).forEach((b, i) => { const s = v.marks[i][0], e2 = v.marks[i + 1] ? v.marks[i + 1][0] : 1e9; b.classList.toggle('on', t >= s && t < e2); });
          if (vid.duration && t / vid.duration > .85 && !S.videos[v.id]) { S.videos[v.id] = 1; CV.award('video-' + v.id, 10, 'Video watched'); }
        });
        vid.addEventListener('ended', () => { if (!S.videos[v.id]) { S.videos[v.id] = 1; CV.award('video-' + v.id, 10, 'Video watched'); } });
        CV.mcq($('#vq', el), v.q, ok => { if (ok) CV.award('vq-' + v.id, 10, 'Video check'); });
      }
      CV.on(el, 'click', '[data-v]', (e, b) => { cur = CV.VIDEOS.find(x => x.id === b.dataset.v); draw(); });
      CV.on(el, 'click', '#marks [data-t]', (e, b) => { const vid = $('#vid', el); vid.currentTime = +b.dataset.t; vid.play().catch(() => { }); });
      draw();
    }
  });
})();
