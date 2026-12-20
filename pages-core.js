/* Dashboard, Study Guide, Play hub, Progress, Store. */
(function () {
  'use strict';
  const CV = window.CV, $ = CV.$, $$ = CV.$$, esc = CV.esc;

  /* ================= STORE DATA ================= */
  CV.STORE = [
    { id: 'aurora', cat: 'Themes', n: 'Aurora theme', d: 'Teal-to-violet accent colours across the whole app.', c: 120, pv: 'linear-gradient(135deg,#5eead4,#a78bfa)', ic: '🌌', slot: 'skin' },
    { id: 'solar', cat: 'Themes', n: 'Solar theme', d: 'Warm amber and coral accents.', c: 150, pv: 'linear-gradient(135deg,#fbbf24,#f43f5e)', ic: '🌅', slot: 'skin' },
    { id: 'neon', cat: 'Themes', n: 'Neon Lab theme', d: 'Lime, cyan and magenta accents.', c: 180, pv: 'linear-gradient(135deg,#a3e635,#e879f9)', ic: '🧪', slot: 'skin' },
    { id: 'cellGlow', cat: 'Cell skins', n: 'Glowing cell', d: 'Your 3D cell (and 2D fallback) glows with a bright rim.', c: 200, pv: 'radial-gradient(circle,#67e8f9,#1e3a8a)', ic: '💠', slot: 'cell' },
    { id: 'cellCrystal', cat: 'Cell skins', n: 'Crystal cell', d: 'Organelles take on a crystalline, high-contrast palette.', c: 240, pv: 'linear-gradient(135deg,#f0abfc,#67e8f9)', ic: '🔷', slot: 'cell' },
    { id: 'titleDet', cat: 'Titles', n: 'Title: DNA Detective', d: 'Shown on your profile and dashboard.', c: 90, pv: 'linear-gradient(135deg,#334155,#0ea5e9)', ic: '🕵️', slot: 'title', val: 'DNA Detective' },
    { id: 'titleGen', cat: 'Titles', n: 'Title: Genetics Guru', d: 'Shown on your profile and dashboard.', c: 130, pv: 'linear-gradient(135deg,#166534,#84cc16)', ic: '🧑‍🔬', slot: 'title', val: 'Genetics Guru' },
    { id: 'titleMit', cat: 'Titles', n: 'Title: Division Master', d: 'Shown on your profile and dashboard.', c: 130, pv: 'linear-gradient(135deg,#7c2d12,#f97316)', ic: '🏅', slot: 'title', val: 'Division Master' },
    { id: 'hints', cat: 'Boosts', n: 'Hint pack (×3)', d: '3 hint tokens: 50/50 in quizzes, and reveal-a-box in the Punnett Lab. Buy as many as you like.', c: 60, pv: 'linear-gradient(135deg,#78350f,#fbbf24)', ic: '🎟️', slot: 'consumable' },
    { id: 'expert', cat: 'Unlocks', n: 'Expert Genetics Challenges', d: 'Unlocks 5 extra-hard problems in the Mendel lesson: dihybrid test crosses, blood groups and chromosome counting.', c: 250, pv: 'linear-gradient(135deg,#581c87,#db2777)', ic: '🧠', slot: 'unlock' }
  ];

  CV.register({
    id: 'store', title: 'XP Store', icon: '🛍️', short: 'Store',
    render(el) {
      const S = CV.S();
      const draw = () => {
        const cats = [...new Set(CV.STORE.map(i => i.cat))];
        el.innerHTML = '<div class="eyebrow">Rewards</div><h1>XP <span class="grad-text">Store</span></h1><p class="mu">Spend XP on real, working upgrades. Spending XP never lowers your level; your level is based on total XP earned (<b>' + S.xpTotal + '</b>).</p>' +
          '<div class="card row sp" style="margin:16px 0"><div><div class="mu sm">Wallet</div><div class="score-big" style="font-size:2.4rem">' + CV.balance() + ' <span class="sm mu">XP</span></div></div><div class="row"><span class="tag">🎟 ' + S.shop.hints + ' hints</span><span class="tag a">Level ' + CV.level().l + '</span></div></div>' +
          cats.map(c => '<h3 style="margin:22px 0 10px">' + c + '</h3><div class="grid gauto">' + CV.STORE.filter(i => i.cat === c).map(i => {
            const own = !!S.shop.owned[i.id], on = i.slot !== 'consumable' && i.slot !== 'unlock' && S.shop.equip[i.slot] === (i.slot === 'title' ? i.val : i.id);
            let btn;
            if (i.slot === 'consumable') btn = '<button class="btn pri" data-buy="' + i.id + '" ' + (CV.balance() < i.c ? 'disabled' : '') + '>' + i.c + ' XP · Buy</button>';
            else if (!own) btn = '<button class="btn pri" data-buy="' + i.id + '" ' + (CV.balance() < i.c ? 'disabled' : '') + '>' + i.c + ' XP · Unlock</button>';
            else if (i.slot === 'unlock') btn = '<a class="btn ok" href="#/mendel">✓ Unlocked · open Mendel lesson</a>';
            else btn = '<button class="btn ' + (on ? 'ok' : '') + '" data-eq="' + i.id + '">' + (on ? '✓ Equipped (tap to remove)' : 'Equip') + '</button>';
            return '<div class="card item ' + (own ? 'owned' : '') + '"><div class="pv" style="background:' + i.pv + '">' + i.ic + '</div><h4>' + i.n + '</h4><p class="sm mu" style="flex:1">' + i.d + '</p>' + btn + '</div>';
          }).join('') + '</div>').join('');
      };
      CV.on(el, 'click', '[data-buy]', (e, b) => {
        const i = CV.STORE.find(x => x.id === b.dataset.buy); if (!i) return;
        if (i.slot !== 'consumable' && S.shop.owned[i.id]) return; if (!CV.spend(i.c)) { CV.toast('Not enough XP yet'); return; }
        if (i.slot === 'consumable') S.shop.hints += 3; else { S.shop.owned[i.id] = 1; if (i.slot !== 'unlock') S.shop.equip[i.slot] = i.slot === 'title' ? i.val : i.id; }
        CV.applyTheme(); CV.touch(); CV.toast(i.n + (i.slot === 'consumable' ? ': +3 hints' : ' unlocked!')); draw();
      });
      CV.on(el, 'click', '[data-eq]', (e, b) => {
        const i = CV.STORE.find(x => x.id === b.dataset.eq), v = i.slot === 'title' ? i.val : i.id;
        S.shop.equip[i.slot] = S.shop.equip[i.slot] === v ? '' : v; CV.applyTheme(); CV.save(); draw();
      });
      draw();
    },
    onRefresh() { }
  });

  /* ================= DASHBOARD ================= */
  const hours = () => { const h = new Date().getHours(); return h < 5 ? 'Late night study' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
  CV.register({
    id: 'dashboard', title: 'Dashboard', icon: '🏠', short: 'Home',
    render(el) {
      const S = CV.S(), L = CV.level(), pct = CV.progressPct();
      const nextL = CV.LESSONS.find(l => !S.lessons[l.id]);
      const cta = nextL ? ['Continue: ' + nextL.t, '#/' + nextL.page] : ['Take a challenge quiz', '#/quiz'];
      // Daily question: deterministic per day, one-time XP
      const day = CV.today(), seed = [...day].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % CV.QBANK.length, dq = CV.QBANK[seed];
      const doneDaily = !!S.done['daily-' + day];
      const unlocked = CV.ACH.filter(a => CV.achDone(a[0])), nextA = CV.ACH.filter(a => !CV.achDone(a[0])).slice(0, 3);
      const mastered = Object.values(S.cards).filter(c => c.box >= 4).length;
      const title = S.shop.equip.title;
      el.innerHTML = '<div class="hero"><div class="eyebrow">Grade 10 · Biology learning platform</div><h1>' + hours() + ', <span class="grad-text">scientist.</span></h1>' +
        (title ? '<p><span class="tag a">★ ' + esc(title) + '</span></p>' : '') +
        '<p class="mu" style="max-width:56ch">Learn the cell cycle, mitosis, meiosis, Mendel’s genetics and DNA extraction through lessons, simulations, labs and games. All content follows your Grade 10 study guide.</p>' +
        '<div class="row" style="margin-top:18px"><a class="btn pri lg" href="' + cta[1] + '">' + cta[0] + ' →</a><a class="btn lg" href="#/play">Play a game</a></div>' +
        '<div class="row" style="margin-top:22px;gap:18px"><div class="ring" style="--p:' + pct + '" data-t="' + pct + '%"></div><div><b style="font-family:var(--head);font-size:1.15rem">Overall progress</b><div class="mu sm">' + Object.keys(S.lessons).length + ' of 6 lessons · ' + Object.keys(S.quiz.best).length + ' quiz topics · story ' + (S.story.finished ? 'complete' : 'chapter ' + (S.story.ch + 1) + ' of 6') + '</div></div></div></div>' +
        '<div class="grid g4" style="margin:18px 0"><div class="stat"><b>' + L.l + '</b><span>Level · ' + L.into + '/' + L.need + ' XP to next</span></div><div class="stat"><b>' + S.xpTotal + '</b><span>Total XP earned</span></div><div class="stat"><b>🔥 ' + S.streak.count + '</b><span>Day streak (best ' + S.streak.best + ')</span></div><div class="stat"><b>' + mastered + '</b><span>Flashcards mastered</span></div></div>' +
        '<div class="row sp" style="margin-top:26px"><h2 style="margin:0">Your learning path</h2><span class="mu sm">Complete each lesson to earn 60 XP</span></div>' +
        '<div class="path" style="margin-top:12px">' + CV.LESSONS.map((l, i) => '<a class="node ' + (S.lessons[l.id] ? 'done' : '') + '" href="#/' + l.page + '">' + (S.lessons[l.id] ? '<span class="chk">✓ Done</span>' : '<span class="chk mu">Step ' + (i + 1) + '</span>') + '<span class="ic">' + l.ic + '</span><b>' + l.t + '</b><small>' + l.d + '</small></a>').join('') + '</div>' +
        '<div class="grid g2" style="margin-top:26px"><div class="card"><div class="row sp"><div class="eyebrow" style="margin:0">Daily question</div><span class="tag ' + (doneDaily ? 'ok' : 'warn') + '">' + (doneDaily ? '✓ Done today' : '+15 XP') + '</span></div><div id="dq" style="margin-top:8px"></div></div>' +
        '<div class="card"><div class="eyebrow">Jump into practice</div><div class="grid g2" style="gap:10px"><a class="btn" href="#/studio">🧬 Chromosome Studio</a><a class="btn" href="#/punnett">🟦 Punnett Lab</a><a class="btn" href="#/dnalab">🍅 DNA Lab</a><a class="btn" href="#/story">📖 Story Mission</a><a class="btn" href="#/flashcards">🃏 Flashcards</a><a class="btn" href="#/quiz">🎯 Quiz</a></div></div></div>' +
        '<div class="row sp" style="margin-top:26px"><h2 style="margin:0">Achievements</h2><a href="#/progress" class="sm">' + unlocked.length + ' / ' + CV.ACH.length + ' unlocked · view all</a></div>' +
        '<div class="badge-grid" style="margin-top:12px">' + unlocked.slice(-3).reverse().concat(nextA).slice(0, 6).map(a => '<div class="ach ' + (CV.achDone(a[0]) ? 'got' : '') + '"><span class="em">' + a[1] + '</span><div><b>' + a[2] + '</b><span>' + a[3] + '</span></div></div>').join('') + '</div>';
      const mount = $('#dq', el);
      CV.mcq(mount, { q: dq.q, o: dq.o, a: dq.a, e: dq.e }, ok => { if (ok && CV.award('daily-' + day, 15, 'Daily question')) { } else if (!ok) CV.touch(); });
    }
  });

  /* ================= STUDY GUIDE ================= */
  CV.register({
    id: 'study', title: 'Study Guide', icon: '📚', short: 'Learn',
    render(el) {
      const S = CV.S(); let cur = (location.hash.split('?')[1] || '').replace('c=', '') || (CV.CHAPTERS.find(c => !S.chapters[c.id]) || CV.CHAPTERS[0]).id;
      if (!CV.CHAPTERS.some(c => c.id === cur)) cur = CV.CHAPTERS[0].id;
      const revealed = {};
      function draw() {
        const c = CV.CHAPTERS.find(x => x.id === cur), i = CV.CHAPTERS.indexOf(c), done = !!S.chapters[c.id];
        const all = c.checks.every((_, k) => revealed[c.id + k] || done);
        el.innerHTML = '<div class="eyebrow">Source of truth</div><h1>Grade 10 Biology <span class="grad-text">Study Guide</span></h1><p class="mu">Read a chapter, answer each check question in your own words, reveal the model answer, then mark the chapter complete.</p>' +
          '<div class="study" style="margin-top:18px"><nav class="toc" aria-label="Chapters">' + CV.CHAPTERS.map(x => '<button data-ch="' + x.id + '" class="' + (x.id === cur ? 'on' : '') + '"><span>' + x.ic + '</span> ' + x.n + '. ' + x.title + (S.chapters[x.id] ? '<span class="ok">✓</span>' : '') + '</button>').join('') + '</nav>' +
          '<article class="card"><span class="tag a">Chapter ' + c.n + '</span><h2 style="margin-top:8px">' + c.title + '</h2><div class="prose">' + c.html + '</div>' +
          '<h3 style="margin-top:26px">Check your understanding</h3>' + c.checks.map((q, k) => '<div class="selfq"><b>' + (k + 1) + '. ' + esc(q[0]) + '</b><textarea placeholder="Write your answer first…" aria-label="Your answer"></textarea><div class="row" style="margin-top:8px"><button class="btn sm" data-rev="' + k + '">' + (revealed[c.id + k] || done ? 'Hide' : 'Show') + ' model answer</button></div>' + (revealed[c.id + k] || done ? '<div class="ans">' + esc(q[1]) + '</div>' : '') + '</div>').join('') +
          '<div class="row sp" style="margin-top:20px"><div class="row"><button class="btn" data-nav="-1" ' + (i === 0 ? 'disabled' : '') + '>← Previous</button><button class="btn" data-nav="1" ' + (i === CV.CHAPTERS.length - 1 ? 'disabled' : '') + '>Next →</button></div><button class="btn ' + (done ? 'ok' : 'pri') + '" data-done="1" ' + (done || !all ? 'disabled' : '') + '>' + (done ? '✓ Chapter complete' : all ? 'Mark chapter complete (+30 XP)' : 'Reveal every model answer to finish') + '</button></div></article></div>';
        // keep typed answers across redraws of the same chapter
        $$('textarea', el).forEach((t, k) => { t.value = revealed['t' + c.id + k] || ''; t.oninput = () => revealed['t' + c.id + k] = t.value; });
      }
      CV.on(el, 'click', '[data-ch]', (e, b) => { cur = b.dataset.ch; draw(); window.scrollTo(0, 0); });
      CV.on(el, 'click', '[data-nav]', (e, b) => { const i = CV.CHAPTERS.findIndex(x => x.id === cur) + +b.dataset.nav; cur = CV.CHAPTERS[i].id; draw(); window.scrollTo(0, 0); });
      CV.on(el, 'click', '[data-rev]', (e, b) => { const k = +b.dataset.rev; revealed[cur + k] = !revealed[cur + k]; draw(); });
      CV.on(el, 'click', '[data-done]', () => {
        const c = CV.CHAPTERS.find(x => x.id === cur); S.chapters[c.id] = 1; CV.award('chapter-' + c.id, 30, 'Chapter complete');
        if (c.lesson) CV.completeLesson(c.lesson); CV.touch(); draw();
      });
      draw();
    }
  });

  /* ================= PLAY HUB ================= */
  CV.register({
    id: 'play', title: 'Play', icon: '🎮',
    render(el) {
      const S = CV.S();
      const G = [
        ['studio', '🧬', 'Chromosome Studio', 'Drag chromosomes through every stage of mitosis and meiosis.', S.games['studio-mitosis'] && S.games['studio-meiosis']],
        ['punnett', '🟦', 'Punnett Lab', 'Build gametes, fill squares and predict ratios (mono- and dihybrid).', S.stats.punnett >= 10],
        ['labs', '🔬', 'Virtual Labs', 'Mitotic Index microscope lab and Mendel’s Pea Cross lab.', S.games.microscope && S.games.peaLab],
        ['dnalab', '🍅', 'Tomato DNA Lab', 'Mash, Lyse, Filter, Precipitate with equipment, controls and safety.', S.dna.runs >= 1],
        ['story', '📖', 'Greenhouse Mystery', 'A six-chapter story that uses every lesson to solve a case.', S.story.finished],
        ['studio?tab=sorter', '🧩', 'Stage Sorter', 'Drag stages into the correct order.', S.games.sorter]
      ];
      el.innerHTML = '<div class="eyebrow">Practice by playing</div><h1>Game <span class="grad-text">Hub</span></h1><p class="mu">Every game is interactive and tied to a lesson. Mouse, touch and keyboard all work.</p><div class="grid gauto" style="margin-top:18px">' +
        G.map(g => '<a class="card node" style="text-decoration:none;color:inherit;' + (g[4] ? 'border-color:var(--ok)' : '') + '" href="#/' + g[0] + '"><span class="ic" style="font-size:2.2rem">' + g[1] + '</span><h3 style="margin:4px 0">' + g[2] + '</h3><span class="mu sm">' + g[3] + '</span>' + (g[4] ? '<span class="tag ok" style="margin-top:8px;width:fit-content">✓ Completed</span>' : '') + '</a>').join('') + '</div>';
    }
  });

  /* ================= PROGRESS ================= */
  CV.register({
    id: 'progress', title: 'Progress & Achievements', icon: '🏆', short: 'Me',
    render(el) {
      const S = CV.S(), L = CV.level(), pct = CV.progressPct();
      const topicRows = Object.entries(CV.QTOPICS).map(([k, v]) => {
        const tot = CV.QBANK.filter(q => q.t === k), got = tot.filter(q => S.quiz.correct[q.id]).length, c = CV.CARDS.filter(x => x.deck === k), m = c.filter(x => (S.cards[x.id] || {}).box >= 4).length;
        return '<tr><td>' + v[1] + ' ' + v[0] + '</td><td>' + (S.quiz.best[k] != null ? S.quiz.best[k] + '%' : '–') + '</td><td><div class="bar thin" style="width:120px"><i style="width:' + Math.round(got / tot.length * 100) + '%"></i></div><span class="xs mu">' + got + '/' + tot.length + ' mastered</span></td><td>' + (c.length ? m + '/' + c.length : '–') + '</td></tr>';
      }).join('');
      el.innerHTML = '<div class="eyebrow">Me</div><h1>Progress & <span class="grad-text">Achievements</span></h1>' +
        '<div class="grid g3" style="margin:18px 0"><div class="card row"><div class="ring" style="--p:' + L.pct + '" data-t="' + L.l + '"></div><div><h3 style="margin:0">Level ' + L.l + '</h3><div class="mu sm">' + L.into + ' / ' + L.need + ' XP</div>' + (S.shop.equip.title ? '<span class="tag a">★ ' + esc(S.shop.equip.title) + '</span>' : '') + '</div></div>' +
        '<div class="card row"><div class="ring" style="--p:' + pct + '" data-t="' + pct + '%"></div><div><h3 style="margin:0">Overall</h3><div class="mu sm">' + Object.keys(S.lessons).length + '/6 lessons</div></div></div>' +
        '<div class="card stack"><div class="row sp"><span class="mu sm">Total XP</span><b>' + S.xpTotal + '</b></div><div class="row sp"><span class="mu sm">Questions right</span><b>' + S.quiz.right + ' / ' + S.quiz.total + '</b></div><div class="row sp"><span class="mu sm">Cards reviewed</span><b>' + S.cardReviews + '</b></div><div class="row sp"><span class="mu sm">Best streak</span><b>🔥 ' + S.streak.best + '</b></div></div></div>' +
        '<h2>Lessons</h2><div class="path" style="margin:10px 0 24px">' + CV.LESSONS.map(l => '<a class="node ' + (S.lessons[l.id] ? 'done' : '') + '" href="#/' + l.page + '">' + (S.lessons[l.id] ? '<span class="chk">✓</span>' : '') + '<span class="ic">' + l.ic + '</span><b>' + l.t + '</b></a>').join('') + '</div>' +
        '<h2>Topic mastery</h2><div class="tblwrap" style="margin:10px 0 24px"><table class="tbl"><thead><tr><th>Topic</th><th>Best quiz</th><th>Questions</th><th>Cards</th></tr></thead><tbody>' + topicRows + '</tbody></table></div>' +
        '<h2>Achievements <span class="tag">' + CV.ACH.filter(a => CV.achDone(a[0])).length + ' / ' + CV.ACH.length + '</span></h2><div class="badge-grid" style="margin:10px 0 26px">' + CV.ACH.map(a => '<div class="ach ' + (CV.achDone(a[0]) ? 'got' : '') + '"><span class="em">' + a[1] + '</span><div><b>' + a[2] + '</b><span>' + a[3] + '</span></div></div>').join('') + '</div>' +
        (S.quiz.history.length ? '<h2>Recent quizzes</h2><div class="tblwrap" style="margin:10px 0 24px"><table class="tbl"><tbody>' + S.quiz.history.slice(0, 8).map(h => '<tr><td>' + h.d + '</td><td>' + (h.t === 'mixedall' ? 'Everything' : CV.QTOPICS[h.t][0]) + '</td><td>' + h.n + ' questions</td><td><b>' + h.p + '%</b></td></tr>').join('') + '</tbody></table></div>' : '') +
        '<h2>Settings & data</h2><div class="card stack"><div class="row"><label><input type="checkbox" id="rm" ' + (S.settings.rm === 'on' ? 'checked' : '') + '> Reduce motion (no animations or confetti)</label></div><div class="row"><button class="btn" id="exp">⬇ Export progress</button><label class="btn" for="imp">⬆ Import progress</label><input id="imp" type="file" accept="application/json,.json" class="sr"><button class="btn" id="rst" style="border-color:var(--bad);color:var(--bad)">Reset everything</button></div><p class="xs mu">Progress is saved in this browser only. Export a file to move it to another device.</p></div>';
      $('#rm', el).onchange = e => { S.settings.rm = e.target.checked ? 'on' : 'off'; CV.applyTheme(); CV.save(); };
      $('#exp', el).onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([CV.exportData()], { type: 'application/json' })); a.download = 'cellverse-progress.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 500); };
      $('#imp', el).onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => CV.importData(t)).catch(err => CV.toast('Import failed: ' + esc(err.message))); };
      $('#rst', el).onclick = () => { const close = CV.modal('<h3>Reset all progress?</h3><p class="mu">This erases XP, lessons, achievements, flashcard boxes, store items and story progress in this browser.</p><div class="row"><button class="btn" data-close>Cancel</button><button class="btn pri" id="rsy">Yes, erase everything</button></div>'); $('#rsy').onclick = () => CV.reset(); };
    }
  });
})();
