/* Genetics: shared helpers, Punnett Lab (drag gametes & squares), and the Mendel & Inheritance lesson with challenges. */
(function () {
  'use strict';
  const CV = window.CV, $ = CV.$, $$ = CV.$$, esc = CV.esc;

  /* ---------- genetics helpers (genotype strings like "Pp" or "RrYy") ---------- */
  const G = CV.Gen = {
    genes: g => g.match(/../g),
    canon: (a, b) => (a === a.toUpperCase() ? a + b : (b === b.toUpperCase() ? b + a : a + b)).replace(/^([a-z])([A-Z])$/, '$2$1'),
    gametes(g) { let out = ['']; for (const p of G.genes(g)) { const al = [...new Set([p[0], p[1]])]; out = out.flatMap(o => al.map(a => o + a)); } return out; },
    combine(a, b) { let r = ''; for (let i = 0; i < a.length; i++) { const x = a[i], y = b[i]; r += (x === x.toUpperCase()) ? x + y : (y === y.toUpperCase() ? y + x : x + y); } return r; },
    pheno: g => G.genes(g).map(p => p !== p.toLowerCase() ? 'D' : 'r').join(''),
    square(p1, p2) { const a = G.gametes(p1), b = G.gametes(p2); return { a, b, cells: b.map(y => a.map(x => G.combine(x, y))) }; },
    tally(cells) { const t = {}; cells.flat().forEach(g => t[g] = (t[g] || 0) + 1); return t; },
    allGenos(nGenes, letters) { let out = ['']; for (let i = 0; i < nGenes; i++) { const L = letters[i], U = L.toUpperCase(), l = L.toLowerCase(); out = out.flatMap(o => [o + U + U, o + U + l, o + l + l]); } return out; },
    // random offspring from two parents
    child(p1, p2) { return G.genes(p1).map((a, i) => { const b = G.genes(p2)[i]; const x = a[Math.random() < .5 ? 0 : 1], y = b[Math.random() < .5 ? 0 : 1]; return G.combine(x, y); }).join(''); }
  };
  const T = CV.TRAITS;
  const TR = { P: T[2], R: T[0], Y: T[1], T: T[6], I: T[3], G: T[4], A: T[5] };
  const phenoName = (g, letters) => G.genes(g).map((p, i) => { const t = TR[letters[i]]; return p !== p.toLowerCase() ? t.dom : t.rec; }).join(' + ').toLowerCase();

  /* ---------- trait icons ---------- */
  function traitSVG(t, rec) {
    const c = rec ? t.rc : t.dc; let s = '';
    if (t.kind === 'seed') s = t.id === 'shape' ? (rec ? '<path d="M18 32c0-10 10-18 20-14s14 8 12 18-12 16-22 12-10-6-10-16z" fill="' + c + '" stroke="#0004"/><path d="M26 24q8 6 2 14M38 22q6 8 0 16" stroke="#0005" fill="none"/>' : '<circle cx="36" cy="32" r="18" fill="' + c + '" stroke="#0004"/><ellipse cx="30" cy="25" rx="6" ry="4" fill="#fff5"/>') : '<circle cx="36" cy="32" r="18" fill="' + c + '" stroke="#0004"/><ellipse cx="30" cy="25" rx="6" ry="4" fill="#fff5"/>';
    else if (t.kind === 'flower') s = [0, 72, 144, 216, 288].map(a => '<ellipse cx="36" cy="20" rx="8" ry="13" fill="' + c + '" stroke="#0003" transform="rotate(' + a + ' 36 32)"/>').join('') + '<circle cx="36" cy="32" r="6" fill="#fde047"/>';
    else if (t.kind === 'pod') s = t.id === 'podshape' ? (rec ? '<path d="M8 32q10-10 20-2t20 0 16-2q-8 12-18 10t-20 2-18-8z" fill="' + c + '" stroke="#0004"/><path d="M20 30v6M34 30v6M48 30v6" stroke="#0004"/>' : '<path d="M8 32q28-26 56 0-28 26-56 0z" fill="' + c + '" stroke="#0004"/><circle cx="26" cy="32" r="4" fill="#bef264"/><circle cx="38" cy="32" r="4" fill="#bef264"/><circle cx="50" cy="32" r="4" fill="#bef264"/>') : '<path d="M8 32q28-26 56 0-28 26-56 0z" fill="' + c + '" stroke="#0004"/><path d="M14 32q22-12 44 0" stroke="#fff5" fill="none"/>';
    else if (t.kind === 'pos') s = '<path d="M36 60V8" stroke="#22c55e" stroke-width="4"/>' + (rec ? '<circle cx="36" cy="8" r="8" fill="' + c + '"/>' : [18, 32, 46].map(y => '<path d="M36 ' + y + 'l12-4" stroke="#22c55e" stroke-width="3"/><circle cx="50" cy="' + (y - 5) + '" r="6" fill="' + c + '"/>').join(''));
    else s = '<path d="M36 62V' + (rec ? 38 : 6) + '" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/>' + (rec ? [44, 52].map(y => '<ellipse cx="26" cy="' + y + '" rx="8" ry="4" fill="#4ade80"/><ellipse cx="46" cy="' + (y - 3) + '" rx="8" ry="4" fill="#4ade80"/>').join('') : [14, 24, 34, 44, 54].map((y, i) => '<ellipse cx="' + (i % 2 ? 26 : 46) + '" cy="' + y + '" rx="8" ry="4" fill="#4ade80"/>').join(''));
    return '<svg viewBox="0 0 72 64" aria-hidden="true">' + s + '</svg>';
  }
  CV.traitSVG = traitSVG;

  /* ---------- pointer-based token drag (touch friendly) ---------- */
  function tokenDrag(root, getSel, setSel, drop) {
    let d = null;
    root.addEventListener('pointerdown', e => {
      const t = e.target.closest('.tok'); if (!t || t.dataset.nodrag || t.disabled) return;
      d = { t, x: e.clientX, y: e.clientY, g: null, id: e.pointerId };
    });
    root.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      if (!d.g && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) { d.g = d.t.cloneNode(true); d.g.classList.add('ghost'); document.body.appendChild(d.g); try { root.setPointerCapture(e.pointerId); } catch (_) { } }
      if (d.g) { d.g.style.left = e.clientX + 'px'; d.g.style.top = e.clientY + 'px'; $$('.hot', root).forEach(x => x.classList.remove('hot')); const c = document.elementFromPoint(e.clientX, e.clientY), cell = c && c.closest('[data-cell]'); if (cell) cell.classList.add('hot'); }
    });
    const up = e => {
      if (!d || e.pointerId !== d.id) return; const o = d; d = null;
      if (o.g) { o.g.remove(); $$('.hot', root).forEach(x => x.classList.remove('hot')); const c = document.elementFromPoint(e.clientX, e.clientY), cell = c && c.closest('[data-cell]'); if (cell) drop(o.t.dataset.v, cell); }
      else setSel(getSel() === o.t.dataset.v ? null : o.t.dataset.v);
    };
    root.addEventListener('pointerup', up); root.addEventListener('pointercancel', () => { if (d && d.g) d.g.remove(); d = null; });
  }

  /* =====================================================================
     PUNNETT LAB
     ===================================================================== */
  const MONO = ['PP|pp', 'Pp|Pp', 'Pp|pp', 'PP|Pp', 'PP|PP', 'pp|pp'], MONO_L = ['P', 'T', 'G', 'A', 'I'];
  const DI = ['RrYy|RrYy', 'RrYy|rryy', 'RrYy|Rryy', 'RRYy|rrYy', 'RrYY|RrYy', 'RRyy|rrYY'];
  CV.register({
    id: 'punnett', title: 'Punnett Lab', icon: '🟦', short: 'Punnett',
    render(el) {
      const S = CV.S(); let mode = 'mono', pr = null, st = null, sel = null;
      function newProblem() {
        let p1, p2, letters;
        if (mode === 'mono') { const t = CV.pick(MONO_L); letters = [t]; [p1, p2] = CV.pick(MONO).split('|').map(g => g.replace(/P/g, t).replace(/p/g, t.toLowerCase())); }
        else if (mode === 'di') { letters = ['R', 'Y']; [p1, p2] = CV.pick(DI).split('|'); }
        else { const t = CV.pick(MONO_L); letters = [t]; const hom = Math.random() < .5; p1 = hom ? t + t : t + t.toLowerCase(); p2 = t.toLowerCase() + t.toLowerCase(); }
        pr = { p1, p2, letters }; const sq = G.square(p1, p2); st = { step: mode === 'test' ? 0 : 1, sq, ga: new Set(), gb: new Set(), cells: sq.cells.map(r => r.map(() => '')), cellState: null, free: 3, done: false, hinted: false, mistakes: 0, tc: null };
        if (mode === 'test') { const n = 10, res = G.tally(sq.cells), dom = res[Object.keys(res).find(k => G.pheno(k)[0] === 'D')] || 0; const exp = pr.p1 === pr.letters[0] + pr.letters[0] ? [n, 0] : [Math.round(n / 2) + (Math.random() < .5 ? 1 : -1), 0]; exp[1] = n - exp[0]; st.tc = { n, dom: exp[0], rec: exp[1] }; }
        sel = null; draw();
      }
      const L = () => pr.letters, Tn = i => TR[L()[i]];
      const stmt = () => {
        if (mode === 'test') return 'A plant with the dominant trait <b>' + Tn(0).dom.toLowerCase() + '</b> (' + L()[0] + '_) has an unknown genotype. It was crossed with a <b>' + pr.p2 + '</b> plant. Among ' + st.tc.n + ' offspring: <b>' + st.tc.dom + '</b> ' + Tn(0).dom.toLowerCase() + ', <b>' + st.tc.rec + '</b> ' + Tn(0).rec.toLowerCase() + '.';
        return mode === 'mono' ? 'In pea plants <b>' + Tn(0).dom.toLowerCase() + '</b> (' + L()[0] + ') is dominant to <b>' + Tn(0).rec.toLowerCase() + '</b> (' + L()[0].toLowerCase() + '). Cross a <b>' + pr.p1 + '</b> plant with a <b>' + pr.p2 + '</b> plant.' : 'Seed shape: <b>round</b> (R) dominant to wrinkled (r). Seed colour: <b>yellow</b> (Y) dominant to green (y). Cross <b>' + pr.p1 + '</b> × <b>' + pr.p2 + '</b>.';
      };
      const cand = () => mode === 'di' ? ['RY', 'Ry', 'rY', 'ry', 'Rr', 'Yy', 'RR', 'yy'] : [L()[0], L()[0].toLowerCase()];
      const genosAll = () => G.allGenos(L().length, L());
      const phenoClasses = () => { const out = []; for (const g of genosAll()) { const k = G.pheno(g); if (!out.includes(k)) out.push(k); } return out.sort((a, b) => (a === 'DD' ? -1 : b === 'DD' ? 1 : a.localeCompare(b))); };
      const phenoLabel = k => [...k].map((c, i) => { const t = Tn(i); return c === 'D' ? t.dom : t.rec; }).join(' + ');
      function draw() {
        const s = st, sq = s.sq, di = mode === 'di';
        const steps = ['Unknown genotype', 'Gametes', 'Fill the square', 'Ratios'].slice(mode === 'test' ? 0 : 1);
        let h = '<div class="stepper" style="margin:10px 0">' + steps.map((n, i) => { const k = i + (mode === 'test' ? 0 : 1); return '<div class="s ' + (s.done || k < s.step ? 'done' : k === s.step ? 'on' : '') + '">' + n + '</div>'; }).join('') + '</div>';
        h += '<div class="card flat"><p style="margin:0">' + stmt() + '</p></div>';
        if (s.step === 0) {
          h += '<div class="card" style="margin-top:12px"><h4>What is the unknown plant’s genotype?</h4><p class="sm mu">The recessive parent can only pass on <b>' + L()[0].toLowerCase() + '</b>, so offspring show which alleles the unknown parent passed on.</p><div class="row">' + [L()[0] + L()[0], L()[0] + L()[0].toLowerCase()].map(g => '<button class="btn" data-g="' + g + '">' + g + '</button>').join('') + '</div><div id="fb0"></div></div>';
        } else if (s.step === 1) {
          const box = (who, g, set) => '<div class="card flat"><h4>' + who + ' <span class="tag">' + g + '</span></h4><div class="row">' + cand().map(c => '<button class="btn sm ' + (set.has(c) ? 'pri' : '') + '" data-gm="' + who[7] + ':' + c + '">' + c + '</button>').join('') + '</div></div>';
          h += '<div class="card" style="margin-top:12px"><h4>Step 1: choose the gametes each parent can make</h4><p class="sm mu">Each gamete gets <b>one allele of each gene</b> (law of segregation). Select every different gamete a parent can make.</p><div class="grid g2">' + box('Parent 1', pr.p1, s.ga) + box('Parent 2', pr.p2, s.gb) + '</div><div class="row" style="margin-top:10px"><button class="btn pri" id="cg">Check gametes</button></div><div id="fb1"></div></div>';
        } else if (s.step >= 2) {
          const pal = genosAll(), rows = sq.b.length, cols = sq.a.length;
          h += '<div class="card" style="margin-top:12px"><div class="row sp"><h4 style="margin:0">Step 2: fill the Punnett square</h4><span class="tag">Drag a genotype into a box, or tap it then tap the box</span></div><div class="grid g21" style="margin-top:10px"><div style="overflow-x:auto"><div class="pun ' + (di ? 'di' : '') + '" style="grid-template-columns:repeat(' + (cols + 1) + ',auto);margin:4px"><div></div>' + sq.a.map(x => '<div class="h">' + x + '</div>').join('') +
            sq.b.map((y, r) => '<div class="h">' + y + '</div>' + sq.a.map((x, c) => { const v = s.cells[r][c], k = s.cellState && s.cellState[r][c]; return '<div class="c ' + (v ? 'f ' : '') + (k || '') + '" data-cell="' + r + ',' + c + '" role="button" tabindex="0" aria-label="Box ' + y + ' with ' + x + '">' + v + '</div>'; }).join('')).join('') + '</div></div>' +
            '<div><div class="sm mu" style="margin-bottom:6px">Genotype tokens</div><div class="row" id="pal">' + pal.map(g => '<span class="tok ' + (sel === g ? 'sel' : '') + '" data-v="' + g + '" tabindex="0" role="button">' + g + '</span>').join('') + '</div><div class="row" style="margin-top:12px"><button class="btn sm" id="chk">Check square</button><button class="btn sm" id="hint">💡 Hint</button><button class="btn sm" id="reveal">🎟 Reveal a box (' + S.shop.hints + ')</button><button class="btn sm ghost" id="clr">Clear</button></div><div id="fb2" class="sm" style="margin-top:8px"></div></div></div></div>';
        }
        if (s.step === 3) {
          const tl = G.tally(sq.cells), gk = pal3(); const pk = phenoClasses();
          h += '<div class="card" style="margin-top:12px"><h4>Step 3: read the ratios (out of ' + (sq.a.length * sq.b.length) + ' boxes)</h4><p class="sm mu">Count how many boxes show each genotype and each phenotype.</p><div class="grid g2"><div><b class="sm">Genotypes</b>' + gk.map(g => '<div class="row" style="margin:6px 0"><span class="tok" data-nodrag="1" style="cursor:default">' + g + '</span><input type="number" min="0" max="16" class="ratio-in" data-rg="' + g + '" aria-label="Count of ' + g + '"></div>').join('') + '</div><div><b class="sm">Phenotypes</b>' + pk.map(k => '<div class="row" style="margin:6px 0"><span class="sm" style="min-width:150px">' + phenoLabel(k) + '</span><input type="number" min="0" max="16" class="ratio-in" data-rp="' + k + '" aria-label="Count of ' + phenoLabel(k) + '"></div>').join('') + '</div></div><div class="row" style="margin-top:8px"><button class="btn pri" id="cr">Check ratios</button></div><div id="fb3"></div></div>';
        }
        if (s.done) h += '<div class="card" style="margin-top:12px;border-color:var(--ok)"><b style="color:var(--ok)">✓ Problem solved!</b><div id="sum" class="sm mu" style="margin:6px 0"></div><button class="btn pri" id="nx">Next problem →</button></div>';
        const stat = '<div class="row sp" style="margin:10px 0"><span class="tag a">Solved: ' + S.stats.punnett + '</span><span class="tag">🎟 ' + S.shop.hints + ' hints</span></div>';
        $('#pbody', el).innerHTML = stat + h; if (s.step === 3) {} if (s.done) $('#sum', el).innerHTML = summary();
      }
      const pal3 = () => { const t = G.tally(st.sq.cells); return Object.keys(t).sort(); };
      function summary() { const t = G.tally(st.sq.cells), n = st.sq.a.length * st.sq.b.length; const ph = {}; st.sq.cells.flat().forEach(g => { const k = G.pheno(g); ph[k] = (ph[k] || 0) + 1; }); return 'Genotypes: ' + Object.keys(t).sort().map(g => g + ' ' + t[g] + '/' + n).join(' · ') + '<br>Phenotypes: ' + Object.keys(ph).map(k => phenoLabel(k) + ' ' + ph[k] + '/' + n).join(' · '); }
      function solved() {
        st.done = true; S.stats.punnett++; const day = CV.today(), n = (S.labs['pd-' + day] = (S.labs['pd-' + day] || 0) + 1); if (n <= 6) CV.grant(6, 'Punnett solved'); else CV.touch();
        if (S.stats.punnett >= 1) CV.award('pun-first', 20, 'First Punnett solved'); S.games.punnett = 1; CV.save(); draw();
      }
      function fill(v, cellEl) { if (st.step < 2 || st.done) return; const [r, c] = cellEl.dataset.cell.split(',').map(Number); st.cells[r][c] = v; st.cellState = null; sel = null; draw(); }
      const root = el;
      CV.on(root, 'click', '[data-mode]', (e, b) => { mode = b.dataset.mode; $$('[data-mode]', root).forEach(x => x.classList.toggle('on', x === b)); newProblem(); });
      CV.on(root, 'click', '[data-g]', (e, b) => {
        const real = pr.p1, ok = b.dataset.g === real; const fb = $('#fb0', root);
        if (ok) { fb.innerHTML = '<div class="fb ok" style="margin-top:8px"><b>Correct.</b> ' + (real === L()[0] + L()[0] ? 'All offspring show the dominant trait. If the parent were ' + L()[0] + L()[0].toLowerCase() + ', about half would show the recessive trait.' : 'About half the offspring show the recessive trait, which could only happen if the unknown parent carries a recessive allele.') + '</div><button class="btn pri" id="go1" style="margin-top:8px">Build the Punnett square →</button>'; }
        else { st.mistakes++; fb.innerHTML = '<div class="fb bad" style="margin-top:8px"><b>Not quite.</b> ' + (real === L()[0] + L()[0] ? 'Recessive offspring appear only if the unknown parent passes on a recessive allele. There are none here, so the parent is homozygous dominant.' : 'Both phenotypes appear, so the unknown parent must carry a recessive allele: it is heterozygous.') + '</div><button class="btn pri" id="go1" style="margin-top:8px">Build the Punnett square →</button>'; }
      });
      CV.on(root, 'click', '#go1', () => { st.step = 1; draw(); });
      CV.on(root, 'click', '[data-gm]', (e, b) => { const [w, c] = b.dataset.gm.split(':'); const set = w === '1' ? st.ga : st.gb; set.has(c) ? set.delete(c) : set.add(c); draw(); });
      CV.on(root, 'click', '#cg', () => {
        const ra = new Set(st.sq.a), rb = new Set(st.sq.b), eq = (a, b) => a.size === b.size && [...a].every(x => b.has(x)); const fb = $('#fb1', root);
        if (eq(st.ga, ra) && eq(st.gb, rb)) { st.step = 2; draw(); CV.toast('Gametes correct!'); }
        else { const bad = !eq(st.ga, ra) ? [pr.p1, st.ga, ra] : [pr.p2, st.gb, rb]; fb.innerHTML = '<div class="fb bad" style="margin-top:8px"><b>Check ' + bad[0] + '.</b> ' + (mode === 'di' ? 'Each gamete must have exactly one allele of the R gene and one of the Y gene, in every possible combination the parent can make. Pairs like Rr or Yy are not gametes.' : 'A gamete carries one allele from the pair. Homozygous parents make only one kind of gamete; heterozygous parents make two.') + '</div>'; st.mistakes++; }
      });
      CV.on(root, 'click', '[data-cell]', (e, b) => { if (sel) fill(sel, b); else if (st.step >= 2 && !st.done && st.cells[+b.dataset.cell.split(',')[0]][+b.dataset.cell.split(',')[1]]) { const [r, c] = b.dataset.cell.split(',').map(Number); st.cells[r][c] = ''; st.cellState = null; draw(); } });
      CV.on(root, 'keydown', '[data-cell],.tok', (e, b) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (b.classList.contains('tok')) { sel = sel === b.dataset.v ? null : b.dataset.v; draw(); } else b.click(); });
      tokenDrag(root, () => sel, v => { sel = v; draw(); }, (v, cell) => fill(v, cell));
      CV.on(root, 'click', '#chk', () => {
        const cs = st.sq.cells.map((r, i) => r.map((g, j) => !st.cells[i][j] ? 'bad' : st.cells[i][j] === g ? 'ok' : 'bad')); st.cellState = cs; const bad = cs.flat().filter(x => x === 'bad').length; draw();
        const fb = $('#fb2', root); if (!bad) { st.step = 3; draw(); CV.toast('Square complete!'); } else { st.mistakes++; fb.innerHTML = '<span style="color:var(--bad)">' + bad + ' box' + (bad > 1 ? 'es' : '') + ' wrong or empty.</span> Combine the allele above with the allele on the left, capital letter first.'; }
      });
      CV.on(root, 'click', '#hint', () => { $('#fb2', root).innerHTML = '💡 Each box = one gamete from Parent 1 (top) + one gamete from Parent 2 (side). For each gene write the capital letter first (Pp, not pP).'; });
      CV.on(root, 'click', '#reveal', () => {
        const empt = []; st.sq.cells.forEach((r, i) => r.forEach((g, j) => { if (st.cells[i][j] !== g) empt.push([i, j]); })); if (!empt.length) return;
        if (!CV.useHint()) { CV.toast('No hint tokens left.<small>Buy a hint pack in the Store.</small>'); return; } const [i, j] = CV.pick(empt); st.cells[i][j] = st.sq.cells[i][j]; st.cellState = null; draw();
      });
      CV.on(root, 'click', '#clr', () => { st.cells = st.sq.cells.map(r => r.map(() => '')); st.cellState = null; draw(); });
      CV.on(root, 'click', '#cr', () => {
        const t = G.tally(st.sq.cells), ph = {}; st.sq.cells.flat().forEach(g => { const k = G.pheno(g); ph[k] = (ph[k] || 0) + 1; });
        let ok = true; $$('[data-rg]', root).forEach(i => { const good = (i.value === '' ? 0 : +i.value) === (t[i.dataset.rg] || 0); i.style.borderColor = good ? 'var(--ok)' : 'var(--bad)'; if (!good) ok = false; });
        $$('[data-rp]', root).forEach(i => { const good = (i.value === '' ? 0 : +i.value) === (ph[i.dataset.rp] || 0); i.style.borderColor = good ? 'var(--ok)' : 'var(--bad)'; if (!good) ok = false; });
        if (ok) solved(); else { st.mistakes++; $('#fb3', root).innerHTML = '<div class="fb bad" style="margin-top:8px">Some counts are off. Count the boxes in your square again. Phenotype counts add up the genotypes that look the same (e.g. PP and Pp both show the dominant trait).</div>'; }
      });
      CV.on(root, 'click', '#nx', () => newProblem());
      el.innerHTML = '<div class="eyebrow">Game · genetics</div><h1>Punnett <span class="grad-text">Lab</span></h1><p class="mu" style="max-width:70ch">Work out gametes, fill the square by dragging genotype tokens, and read the ratios. Every problem is randomly generated, so you can practise as long as you like.</p>' +
        '<div class="tabs" style="margin:12px 0"><button data-mode="mono" class="on">Monohybrid</button><button data-mode="di">Dihybrid</button><button data-mode="test">Test cross detective</button><button data-mode="free">Explorer</button></div><div id="pbody"></div>';
      /* Explorer mode: choose any parents, see the full square */
      const origNew = newProblem;
      newProblem = function () { if (mode !== 'free') return origNew(); explorer(); };
      function explorer() {
        const mono = ['PP', 'Pp', 'pp'], di = ['RRYY', 'RRYy', 'RrYY', 'RrYy', 'Rryy', 'rrYy', 'rryy', 'RRyy', 'rrYY'].map(g => g);
        let opts = mono.concat(di);
        $('#pbody', el).innerHTML = '<div class="card"><div class="row"><label>Parent 1 <select id="e1">' + opts.map(g => '<option>' + g + '</option>').join('') + '</select></label><label>Parent 2 <select id="e2">' + opts.map(g => '<option ' + (g === 'Pp' ? 'selected' : '') + '>' + g + '</option>').join('') + '</select></label></div><p class="sm mu">Choose two genotypes of the same kind (both one-gene, or both two-gene).</p><div id="eo"></div></div>';
        const draw2 = () => { const a = $('#e1', el).value, b = $('#e2', el).value; const eo = $('#eo', el); if (a.length !== b.length) { eo.innerHTML = '<div class="callout warn"><b class="t">Mismatch</b>Pick two monohybrid genotypes (like Pp) or two dihybrid ones (like RrYy).</div>'; return; }
          const lt = a.length === 2 ? [a[0].toUpperCase()] : ['R', 'Y']; const sq = G.square(a, b); const n = sq.a.length * sq.b.length, t = G.tally(sq.cells), ph = {}; sq.cells.flat().forEach(g => { const k = G.pheno(g); ph[k] = (ph[k] || 0) + 1; });
          const pl = k => [...k].map((c, i) => { const tt = TR[lt[i]] || TR.P; return c === 'D' ? tt.dom : tt.rec; }).join(' + ');
          eo.innerHTML = '<div style="overflow-x:auto"><div class="pun ' + (a.length > 2 ? 'di' : '') + '" style="grid-template-columns:repeat(' + (sq.a.length + 1) + ',auto);margin:6px"><div></div>' + sq.a.map(x => '<div class="h">' + x + '</div>').join('') + sq.b.map((y, r) => '<div class="h">' + y + '</div>' + sq.a.map((x, c) => '<div class="c f">' + sq.cells[r][c] + '</div>').join('')).join('') + '</div></div><p class="sm"><b>Genotype ratio:</b> ' + Object.keys(t).sort().map(g => g + ' ' + t[g]).join(' : ') + '<br><b>Phenotype ratio:</b> ' + Object.keys(ph).map(k => pl(k) + ' ' + ph[k]).join(' : ') + ' (out of ' + n + ')</p>'; };
        $('#e1', el).onchange = $('#e2', el).onchange = draw2; draw2();
      }
      newProblem();
    }
  });

  /* =====================================================================
     MENDEL & INHERITANCE LESSON
     ===================================================================== */
  const SECTIONS = [['story', '1 · Meet Mendel'], ['traits', '2 · Seven traits'], ['pollen', '3 · Controlled crosses'], ['gens', '4 · P, F1, F2'], ['vocab', '5 · Alleles & words'], ['laws', '6 · Mendel’s laws'], ['beyond', '7 · Beyond Mendel'], ['chal', '8 · Challenges']];
  const mkOrder = CV.mkOrder = (mount, items, onOk, onFail) => { // generic order-the-steps widget
    let order = CV.shuffle(items.map((_, i) => i)); if (order.every((v, i) => v === i)) order.reverse(); let res = null;
    const draw = () => { mount.innerHTML = '<div style="display:grid;gap:7px">' + order.map((v, p) => '<div class="card flat row" style="padding:8px 12px;' + (res ? 'border-color:' + (v === p ? 'var(--ok)' : 'var(--bad)') : '') + '"><span class="tag">' + (p + 1) + '</span><span style="flex:1">' + items[v] + '</span><button class="btn sm icon" data-u="' + p + '" ' + (p === 0 ? 'disabled' : '') + ' aria-label="Move up">▲</button><button class="btn sm icon" data-d="' + p + '" ' + (p === order.length - 1 ? 'disabled' : '') + ' aria-label="Move down">▼</button></div>').join('') + '</div><div class="row" style="margin-top:10px"><button class="btn pri" data-chk="1">Check order</button><span class="sm" id="ores"></span></div>'; };
    mount.onclick = e => { const b = e.target.closest('button'); if (!b) return; const sw = (a, c) => { [order[a], order[c]] = [order[c], order[a]]; res = null; draw(); }; if (b.dataset.u) sw(+b.dataset.u, +b.dataset.u - 1); else if (b.dataset.d) sw(+b.dataset.d, +b.dataset.d + 1); else if (b.dataset.chk) { res = true; draw(); const n = order.filter((v, p) => v === p).length; $('#ores', mount).innerHTML = n === items.length ? '<b style="color:var(--ok)">✓ Correct order!</b>' : n + ' / ' + items.length + ' in place'; if (n === items.length) onOk && onOk(); else onFail && onFail(); } };
    draw();
  };

  CV.register({
    id: 'mendel', title: 'Mendel & Inheritance', icon: '🌱', short: 'Mendel',
    render(el) {
      const S = CV.S(); let sec = (location.hash.split('s=')[1] || 'story').split('&')[0]; if (!SECTIONS.some(s => s[0] === sec)) sec = 'story';
      const seen = S.labs.mendelSeen = S.labs.mendelSeen || {};
      const chalIds = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];
      const chalDone = () => chalIds.filter(c => S.labs['mc-' + c]).length;
      const head = () => '<div class="eyebrow">Lesson 5 · Source: Grade 10 study guide, Chapter 5</div><h1>Mendel & <span class="grad-text">Inheritance</span></h1><p class="mu" style="max-width:72ch">Heredity is the passing of characteristics from parents to offspring; genetics is the study of heredity and variation. Work through the eight parts: explore, simulate, then prove it in the challenges.</p><div class="tabs" id="mtabs" style="margin:14px 0">' + SECTIONS.map(s => '<button data-s="' + s[0] + '" class="' + (s[0] === sec ? 'on' : '') + '">' + (seen[s[0]] ? '✓ ' : '') + s[1] + '</button>').join('') + '</div><div id="msec"></div>';
      const mark = k => { if (!seen[k]) { seen[k] = 1; CV.save(); } };
      const SEC = {};

      SEC.story = m => {
        const facts = [['🌿', 'Easy to grow', 'Peas are cheap, hardy and grow in a small garden.'], ['⏱️', 'Short life cycle', 'Several generations can be studied in a few years.'], ['🫛', 'Many offspring', 'Each plant produces lots of seeds, giving large samples.'], ['🔍', 'Clear traits', 'Traits come in two obvious forms, such as tall or short.'], ['🔁', 'Self- or cross-pollination', 'Mendel could let a plant fertilize itself or move pollen between plants himself.']];
        m.innerHTML = '<div class="grid g21"><div class="card"><h3>Gregor Johann Mendel (1822–1884)</h3><p>Known as the <b>Father of Genetics</b>, Mendel studied about <b>30,000 pea plants</b> and published his findings in <b>1866</b>. Press each card to see why peas were a perfect choice.</p><div class="grid g2" id="wy">' + facts.map((f, i) => '<button class="card flat topic-card" data-f="' + i + '"><span style="font-size:1.6rem">' + f[0] + '</span><h4>' + f[1] + '</h4><span class="sm mu" style="display:none">' + f[2] + '</span></button>').join('') + '</div></div><div class="stack"><div class="card"><h4>Key words</h4><p class="sm"><b>Heredity:</b> passing traits from parents to offspring.<br><b>Genetics:</b> the study of heredity and variation.<br><b>Trait:</b> an inherited characteristic.</p></div><div class="card"><div class="eyebrow">Check</div><div id="sq1"></div></div></div></div>';
        const opened = new Set(); CV.on(m, 'click', '[data-f]', (e, b) => { b.querySelector('span.sm').style.display = 'block'; opened.add(b.dataset.f); if (opened.size === facts.length) mark('story'); });
        CV.mcq($('#sq1', m), { q: 'Which is NOT a reason pea plants were useful for Mendel?', o: ['They take decades to mature', 'They produce many offspring', 'They show clear contrasting traits', 'They can self-pollinate or be cross-pollinated'], a: 0, e: 'Peas have a short life cycle, which let Mendel follow several generations quickly.' }, ok => { if (ok) { mark('story'); CV.award('mend-q1', 10, 'Correct'); } });
      };
      SEC.traits = m => {
        let cur = 0; const shown = new Set();
        const d = () => { const t = T[cur]; m.innerHTML = '<p class="mu">Mendel studied seven traits. Select a trait to compare its dominant and recessive forms.</p><div class="trait-grid">' + T.map((x, i) => '<button class="trait ' + (i === cur ? 'on' : '') + '" data-t="' + i + '">' + traitSVG(x, false) + '<b>' + x.n + '</b><span>' + x.dom + ' / ' + x.rec + '</span></button>').join('') + '</div><div class="grid g2" style="margin-top:14px"><div class="card center"><span class="tag ok">Dominant</span><div style="font-size:1rem">' + traitSVG(t, false).replace('<svg', '<svg style="width:110px;height:98px"') + '</div><h3>' + t.dom + '</h3><div class="mu sm">written <b>' + t.L + '</b> (capital letter)</div></div><div class="card center"><span class="tag bad">Recessive</span><div>' + traitSVG(t, true).replace('<svg', '<svg style="width:110px;height:98px"') + '</div><h3>' + t.rec + '</h3><div class="mu sm">written <b>' + t.L.toLowerCase() + '</b> (lowercase). Shows only with two copies: <b>' + t.L.toLowerCase() + t.L.toLowerCase() + '</b></div></div></div><div class="card" style="margin-top:14px"><div class="eyebrow">Check</div><div id="sq2"></div></div>'; shown.add(cur); if (shown.size >= 7) mark('traits'); CV.mcq($('#sq2', m), { q: 'Which phenotype does a plant with the genotype <b>' + t.L + t.L.toLowerCase() + '</b> show for ' + t.n.toLowerCase() + '?', o: [t.dom, t.rec, 'A blend of both', 'Neither'], a: 0, e: 'The dominant allele shows when at least one copy is present, so ' + t.L + t.L.toLowerCase() + ' plants show the dominant trait (' + t.dom.toLowerCase() + ').' }); };
        CV.on(m, 'click', '[data-t]', (e, b) => { cur = +b.dataset.t; d(); }); d();
      };
      SEC.pollen = m => {
        const steps = ['Select the parent plants', 'Remove the anthers from the flower that will receive pollen', 'Transfer pollen from the donor’s anther to the other flower’s stigma', 'Allow fertilization to occur', 'Collect the seeds and plant them'];
        m.innerHTML = '<div class="grid g2"><div class="card"><h3>Controlled pollination</h3><p><b>Pollination</b> is the transfer of pollen from an anther to a stigma. <b>Fertilization</b> is the later fusion of male and female gametes. To stop plants fertilizing themselves, Mendel did the steps below.</p><p class="sm mu">Put the steps in the correct order, then practise them for real in the <a href="#/labs">Pea Cross Lab</a>.</p><div id="ord"></div></div><div class="card center"><svg viewBox="0 0 220 200" style="max-width:300px;width:100%"><path d="M110 190V90" stroke="#22c55e" stroke-width="5"/>' + [0, 72, 144, 216, 288].map(a => '<ellipse cx="110" cy="50" rx="20" ry="38" fill="#a855f7" opacity=".85" transform="rotate(' + a + ' 110 85)"/>').join('') + '<path d="M110 85V35" stroke="#f9a8d4" stroke-width="4"/><circle cx="110" cy="33" r="8" fill="#f472b6"/><g stroke="#fde047" stroke-width="3">' + [-1, 1].map(s => '<path d="M110 85q' + s * 22 + ' -30 ' + s * 30 + ' -38"/>').join('') + '</g><circle cx="80" cy="47" r="7" fill="#facc15"/><circle cx="140" cy="47" r="7" fill="#facc15"/><text x="30" y="30" fill="currentColor" font-size="11">anther (pollen)</text><text x="125" y="20" fill="currentColor" font-size="11">stigma</text></svg><p class="sm mu">Anthers make pollen (male). The stigma receives it (female).</p></div></div>';
        mkOrder($('#ord', m), steps, () => { mark('pollen'); CV.award('mend-order', 15, 'Steps ordered'); });
      };
      SEC.gens = m => {
        let stage = 0, f2 = null;
        const plant = (c, w = 34) => '<svg viewBox="0 0 40 50" width="' + w + '" height="' + (w * 1.25) + '"><path d="M20 48V22" stroke="#22c55e" stroke-width="3"/>' + [0, 72, 144, 216, 288].map(a => '<ellipse cx="20" cy="12" rx="4.5" ry="8" fill="' + c + '" stroke="#0003" transform="rotate(' + a + ' 20 19)"/>').join('') + '<circle cx="20" cy="19" r="3" fill="#fde047"/></svg>';
        const d = () => {
          const rows = [['P generation', 'PP × pp', '<span class="tag">Purple true-breeding</span> × <span class="tag">White true-breeding</span>', plant('#a855f7') + ' × ' + plant('#f5f3ff')]];
          if (stage >= 1) rows.push(['F1 generation', 'Pp (all)', 'All offspring are <b>Pp and purple</b>. The white trait is <b>hidden</b>, not lost.', plant('#a855f7') + plant('#a855f7') + plant('#a855f7') + plant('#a855f7')]);
          if (stage >= 2) rows.push(['F2 generation', 'Pp × Pp', f2 ? 'Result of ' + f2.n + ' plants: <b>' + f2.pu + ' purple : ' + f2.wh + ' white</b> (' + (f2.wh ? (f2.pu / f2.wh).toFixed(2) : '∞') + ' : 1). Expected: 3 purple : 1 white, genotype 1 PP : 2 Pp : 1 pp.' : 'Cross two F1 plants (Pp × Pp).', f2 ? plant('#a855f7', 22).repeat(Math.min(f2.pu, 18)) + plant('#f5f3ff', 22).repeat(Math.min(f2.wh, 6)) : '']);
          m.innerHTML = '<div class="grid g21"><div class="stack">' + rows.map(r => '<div class="card"><div class="row sp"><h4 style="margin:0">' + r[0] + '</h4><span class="tag a">' + r[1] + '</span></div><p class="sm" style="margin:8px 0">' + r[2] + '</p><div class="row" style="gap:2px">' + r[3] + '</div></div>').join('') + '<div class="row">' + (stage === 0 ? '<button class="btn pri" data-n="1">Cross the P plants → F1</button>' : stage === 1 ? '<button class="btn pri" data-n="2">Self-pollinate F1 → F2</button>' : '<button class="btn pri" data-f2="24">Grow 24 plants</button><button class="btn" data-f2="400">Grow 400 plants</button><button class="btn" data-f2="5000">Grow 5000</button>') + '</div></div><div class="stack"><div class="card"><h4>What happened?</h4><ul class="sm" style="padding-left:1.1em"><li><b>Dominant allele (P):</b> capital letter; shows with at least one copy.</li><li><b>Recessive allele (p):</b> lowercase; shows only with two copies.</li><li>A small sample can stray from 3:1. Large samples get closer, as Mendel’s 30,000 plants did.</li></ul></div><div class="card"><div class="eyebrow">Check</div><div id="sq4"></div></div></div></div>';
          CV.mcq($('#sq4', m), { q: 'Why did white flowers reappear in the F2 generation?', o: ['The p allele was hidden in the Pp F1 plants and one quarter of F2 are pp', 'The F1 plants mutated', 'White is the dominant trait', 'Purple pollen was lost'], a: 0, e: 'F1 plants are Pp. When two Pp plants cross, 1/4 of offspring receive p from both parents (pp) and show white.' }, ok => { if (ok) { mark('gens'); CV.award('mend-q4', 10, 'Correct'); } });
        };
        CV.on(m, 'click', '[data-n]', (e, b) => { stage = +b.dataset.n; d(); });
        CV.on(m, 'click', '[data-f2]', (e, b) => { const n = +b.dataset.f2; let wh = 0; for (let i = 0; i < n; i++) if (Math.random() < .25) wh++; f2 = { n, wh, pu: n - wh }; if (n >= 400) mark('gens'); d(); });
        d();
      };
      SEC.vocab = m => {
        const V = [['Allele', 'An alternative version of a gene'], ['Dominant allele', 'Shows when at least one copy is present (capital letter)'], ['Recessive allele', 'Shows only when two copies are present (lowercase)'], ['Genotype', 'The allele combination, e.g. Pp'], ['Phenotype', 'The observable trait, e.g. purple flowers'], ['Homozygous', 'Two of the same allele, e.g. PP or pp'], ['Heterozygous', 'Two different alleles, e.g. Pp']];
        const terms = CV.shuffle(V.map(v => v[0]));
        m.innerHTML = '<div class="card"><h3>Match each definition to its word</h3><p class="mu sm">Remember: dominant does not mean “most common”, “stronger” or “better”.</p>' + V.map((v, i) => '<div class="row" style="margin:8px 0"><span style="flex:1;min-width:240px">' + v[1] + '</span><select data-v="' + i + '" aria-label="Term for: ' + esc(v[1]) + '"><option value="">Choose…</option>' + terms.map(t => '<option>' + t + '</option>').join('') + '</select></div>').join('') + '<div class="row"><button class="btn pri" id="vc">Check</button><span id="vr" class="sm"></span></div></div>';
        $('#vc', m).onclick = () => { let ok = 0; $$('[data-v]', m).forEach(s => { const g = s.value === V[+s.dataset.v][0]; s.style.borderColor = g ? 'var(--ok)' : 'var(--bad)'; if (g) ok++; }); $('#vr', m).innerHTML = ok === V.length ? '<b style="color:var(--ok)">✓ All correct!</b>' : ok + ' / ' + V.length + ' correct'; if (ok === V.length) { mark('vocab'); CV.award('mend-vocab', 15, 'Vocabulary matched'); } };
      };
      SEC.laws = m => {
        let geno = 'Pp', log = [];
        const d = () => { const dihy = geno.length === 4, gs = G.gametes(geno); const cnt = {}; log.forEach(g => cnt[g] = (cnt[g] || 0) + 1);
          m.innerHTML = '<div class="grid g2"><div class="card"><h3>Law of Segregation</h3><p>The two alleles of a gene <b>separate when gametes form</b>, so each gamete receives <b>one</b> allele.</p><h3>Law of Independent Assortment</h3><p>Alleles of different genes can be distributed to gametes <b>independently</b> (especially when genes are on different chromosomes or far apart).</p></div><div class="card"><h4>Gamete maker</h4><div class="row"><label>Parent genotype <select id="gg">' + ['Pp', 'PP', 'RrYy', 'RRYy'].map(g => '<option ' + (g === geno ? 'selected' : '') + '>' + g + '</option>').join('') + '</select></label><button class="btn pri" data-mk="10">Make 10 gametes</button><button class="btn" data-mk="200">Make 200</button><button class="btn ghost" data-mk="0">Reset</button></div><div style="margin-top:10px">' + gs.map(g => '<div class="row" style="margin:4px 0"><span class="tok" data-nodrag="1" style="cursor:default;min-width:54px;text-align:center">' + g + '</span><div class="bar" style="flex:1"><i style="width:' + (log.length ? (cnt[g] || 0) / log.length * 100 : 0) + '%"></i></div><span class="sm" style="min-width:90px">' + (cnt[g] || 0) + ' (' + (log.length ? Math.round((cnt[g] || 0) / log.length * 100) : 0) + '%)</span></div>').join('') + '</div><p class="sm mu">' + (dihy ? 'For RrYy each of RY, Ry, rY and ry is expected 25% of the time because the genes are assorted independently.' : geno === 'Pp' ? 'A Pp parent makes P and p gametes about 50% each.' : 'A homozygous parent makes only one kind of gamete.') + '</p></div></div><div class="card" style="margin-top:14px"><div class="eyebrow">Check</div><div id="sq6"></div></div>';
          CV.mcq($('#sq6', m), { q: 'Which gametes can an RrYy parent make?', o: ['RY, Ry, rY, ry', 'Rr, Yy only', 'RR, rr, YY, yy', 'Only RY and ry'], a: 0, e: 'Each gamete gets one allele of each gene, and the genes assort independently, giving four equally likely gamete types.' }, ok => { if (ok) { mark('laws'); CV.award('mend-q6', 10, 'Correct'); } }); };
        CV.on(m, 'change', '#gg', (e, s) => { geno = s.value; log = []; d(); });
        CV.on(m, 'click', '[data-mk]', (e, b) => { const n = +b.dataset.mk; if (!n) log = []; else { const gs = G.gametes(geno); const gl = G.genes(geno); for (let i = 0; i < n; i++) log.push(gl.map(p => p[Math.random() < .5 ? 0 : 1]).join('')); } if (log.length >= 100) mark('laws'); d(); });
        d();
      };
      SEC.beyond = m => {
        let a = 'IAi', b = 'IBi'; const BG = g => { const s = g.replace(/I/g, ''); return s.includes('A') && s.includes('B') ? 'AB' : s.includes('A') ? 'A' : s.includes('B') ? 'B' : 'O'; };
        const al = g => g === 'ii' ? ['i', 'i'] : [g.slice(0, 2), g.slice(2)].map(x => x).reduce((r, x) => r, []);
        const opts = ['IAIA', 'IAi', 'IBIB', 'IBi', 'IAIB', 'ii'], gam = g => g === 'ii' ? ['i'] : g === 'IAIA' ? ['IA'] : g === 'IBIB' ? ['IB'] : g === 'IAIB' ? ['IA', 'IB'] : g === 'IAi' ? ['IA', 'i'] : ['IB', 'i'];
        const lab = g => g.replace('IA', 'I<sup>A</sup>').replace('IB', 'I<sup>B</sup>');
        let height = null; const d = () => { const kids = {}; gam(a).forEach(x => gam(b).forEach(y => { const k = BG([x, y].sort().join('')); kids[k] = (kids[k] || 0) + 1; })); const tot = Object.values(kids).reduce((p, q) => p + q, 0);
          m.innerHTML = '<div class="grid g2"><div class="card"><h3>Co-dominance: ABO blood groups</h3><p>In co-dominance <b>both alleles are fully expressed</b>. I<sup>A</sup> and I<sup>B</sup> are co-dominant (genotype I<sup>A</sup>I<sup>B</sup> gives blood group AB); both are dominant over i.</p><div class="row"><label>Parent 1 <select id="b1">' + opts.map(o => '<option value="' + o + '" ' + (o === a ? 'selected' : '') + '>' + o.replace(/I/g, 'I').replace('IA', 'Iᴬ').replace('IB', 'Iᴮ') + ' → ' + BG(o) + '</option>').join('') + '</select></label><label>Parent 2 <select id="b2">' + opts.map(o => '<option value="' + o + '" ' + (o === b ? 'selected' : '') + '>' + o.replace('IA', 'Iᴬ').replace('IB', 'Iᴮ') + ' → ' + BG(o) + '</option>').join('') + '</select></label></div><p><b>Possible children:</b> ' + Object.keys(kids).map(k => '<span class="tag a">' + k + ' ' + Math.round(kids[k] / tot * 100) + '%</span>').join(' ') + '</p></div>' +
            '<div class="card"><h3>Polygenic inheritance</h3><p>Traits like <b>height</b> are controlled by two or more genes and vary continuously. Roll a population with different numbers of genes:</p><div class="row">' + [1, 2, 4, 8].map(n => '<button class="btn sm" data-pg="' + n + '">' + n + ' gene' + (n > 1 ? 's' : '') + '</button>').join('') + '</div><svg id="hist" viewBox="0 0 300 120" style="width:100%;margin-top:8px"></svg><p class="sm mu" id="hn">Each gene adds a small effect, so more genes give a smooth bell-shaped range.</p></div></div>' +
            '<div class="card" style="margin-top:14px"><h3>Environment also shapes phenotype</h3><p class="sm">Same genotype, different conditions. Move the slider to change sunlight, water and nutrients for identical pea seedlings.</p><input type="range" id="env" min="0" max="100" value="50" aria-label="Growing conditions"><svg viewBox="0 0 300 100" id="envs" style="width:100%"></svg></div><div class="card" style="margin-top:14px"><div class="eyebrow">Check</div><div id="sq7"></div></div>';
          const envd = () => { const v = +$('#env', m).value; $('#envs', m).innerHTML = [0, 1, 2, 3, 4].map(i => { const h = 18 + v * .55 + (i - 2) * 2; return '<path d="M' + (30 + i * 60) + ' 95V' + (95 - h) + '" stroke="#22c55e" stroke-width="5"/><ellipse cx="' + (22 + i * 60) + '" cy="' + (95 - h * .6) + '" rx="10" ry="5" fill="#4ade80"/><ellipse cx="' + (38 + i * 60) + '" cy="' + (95 - h * .85) + '" rx="10" ry="5" fill="#4ade80"/>'; }).join(''); }; $('#env', m).oninput = envd; envd();
          CV.mcq($('#sq7', m), { q: 'In co-dominance…', o: ['Both alleles are fully expressed in the heterozygote', 'One allele always hides the other', 'The heterozygote is always a blend', 'Only recessive alleles show'], a: 0, e: 'Example: genotype IᴬIᴮ gives blood group AB because both alleles are expressed.' }, ok => { if (ok) { mark('beyond'); CV.award('mend-q7', 10, 'Correct'); } }); };
        CV.on(m, 'change', '#b1', (e, s) => { a = s.value; d(); }); CV.on(m, 'change', '#b2', (e, s) => { b = s.value; d(); });
        CV.on(m, 'click', '[data-pg]', (e, bt) => { const n = +bt.dataset.pg, bins = Array(n + 1).fill(0); for (let i = 0; i < 400; i++) { let k = 0; for (let j = 0; j < n * 2; j++) if (Math.random() < .5) k++; bins[Math.round(k / 2)]++; } const mx = Math.max(...bins), w = 300 / bins.length; $('#hist', m).innerHTML = bins.map((v, i) => '<rect x="' + (i * w + 2) + '" y="' + (115 - v / mx * 105) + '" width="' + (w - 4) + '" height="' + (v / mx * 105) + '" fill="var(--a2)" rx="2"/>').join(''); $('#hn', m).textContent = n + ' gene' + (n > 1 ? 's' : '') + ': ' + bins.length + ' possible phenotype classes in 400 plants.'; if (n >= 4) mark('beyond'); });
        d();
      };

      /* ---- challenges ---- */
      SEC.chal = m => {
        const done = id => !!S.labs['mc-' + id];
        const win = (id, xp) => { if (!S.labs['mc-' + id]) { S.labs['mc-' + id] = 1; CV.award('mc-' + id, xp, 'Challenge solved'); if (chalDone() >= chalIds.length) { mark('chal'); CV.award('mendel-chal', 40, 'All challenges solved'); CV.completeLesson('mendel'); } CV.save(); $('#cprog', m).textContent = chalDone() + ' / ' + chalIds.length; $('[data-cid=' + id + ']', m).classList.add('done'); } };
        const exp = !!S.shop.owned.expert;
        m.innerHTML = '<div class="row sp"><h3 style="margin:0">Genetics challenges</h3><span class="tag a">Solved <span id="cprog">' + chalDone() + ' / ' + chalIds.length + '</span></span></div><p class="mu">Solve all seven to complete the lesson. Each one is a real genetics skill from the study guide.</p><div class="grid g2" id="cgrid" style="margin-top:10px">' +
          chalIds.map((c, i) => '<div class="chal ' + (done(c) ? 'done' : '') + '" data-cid="' + c + '"><div class="eyebrow">Challenge ' + (i + 1) + '</div><div id="ch-' + c + '"></div></div>').join('') + '</div>' +
          '<h3 style="margin-top:26px">Expert challenges ' + (exp ? '<span class="tag ok">Unlocked</span>' : '<span class="tag">🔒 Store</span>') + '</h3>' + (exp ? '<div class="grid g2" id="xgrid"></div>' : '<div class="card flat"><p class="mu" style="margin:0">Five extra-hard problems (dihybrid test crosses, probability, chromosome counting). Unlock them in the <a href="#/store">XP Store</a>.</p></div>');

        /* C1: genotype → phenotype table */
        { const pairs = ['PP', 'Pp', 'pP', 'pp', 'Tt', 'tt'].slice(0, 6), mm = $('#ch-c1', m); const ans = {}; pairs.forEach(g => ans[g] = g.toLowerCase() === g ? 'rec' : 'dom');
          mm.innerHTML = '<h4>Genotype → phenotype</h4><p class="sm mu">Purple (P) and tall (T) are dominant. Sort each genotype.</p>' + pairs.map(g => '<div class="row" style="margin:5px 0"><span class="tok" data-nodrag="1" style="min-width:50px;text-align:center;cursor:default">' + g + '</span><select data-g1="' + g + '"><option value="">?</option><option value="dom">Dominant phenotype</option><option value="rec">Recessive phenotype</option></select></div>').join('') + '<button class="btn pri sm" id="c1b">Check</button> <span id="c1r" class="sm"></span>';
          $('#c1b', mm).onclick = () => { let ok = 0; $$('[data-g1]', mm).forEach(s => { const g = s.value === ans[s.dataset.g1]; s.style.borderColor = g ? 'var(--ok)' : 'var(--bad)'; if (g) ok++; }); $('#c1r', mm).textContent = ok + ' / ' + pairs.length; if (ok === pairs.length) win('c1', 15); }; }
        /* C2: F1 prediction */
        CV.mcq($('#ch-c2', m), { q: '<span class="eyebrow">Predict the F1</span><br>A true-breeding purple plant (PP) is crossed with a true-breeding white plant (pp). What are the F1 offspring?', o: ['All Pp and purple', '3 purple : 1 white', 'All pp and white', 'Half purple, half white'], a: 0, e: 'PP gametes are all P and pp gametes are all p, so every offspring is Pp. P is dominant, so they are all purple.' }, ok => { if (ok) win('c2', 15); });
        /* C3: test cross detective (simulation) */
        { const mm = $('#ch-c3', m); const hidden = Math.random() < .5 ? 'TT' : 'Tt'; let kids = [], guess = null;
          const d3 = () => { mm.innerHTML = '<h4>Test-cross detective</h4><p class="sm mu">A tall plant (T_) has an unknown genotype. Cross it with a short plant (tt) and look at the offspring. Make enough offspring to decide!</p><div class="row"><button class="btn sm pri" data-k="5">+5 offspring</button><button class="btn sm" data-k="20">+20</button><button class="btn sm ghost" data-k="0">New plant</button></div><div class="row sm" style="margin:8px 0">Tall: <b>' + kids.filter(k => k === 'T').length + '</b> · Short: <b>' + kids.filter(k => k === 't').length + '</b></div><div class="row"><button class="btn sm" data-gg="TT">Unknown is TT</button><button class="btn sm" data-gg="Tt">Unknown is Tt</button></div><div id="c3r" class="sm" style="margin-top:6px"></div>'; };
          const reset3 = () => { mm._h = Math.random() < .5 ? 'TT' : 'Tt'; kids = []; d3(); }; mm._h = hidden; d3();
          mm.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k !== undefined) { const n = +b.dataset.k; if (!n) { reset3(); return; } for (let i = 0; i < n; i++) kids.push(mm._h === 'TT' ? 'T' : Math.random() < .5 ? 'T' : 't'); d3(); } else if (b.dataset.gg) { const r = $('#c3r', mm); if (kids.length < 8) { r.innerHTML = '<span style="color:var(--warn)">Too few offspring to be sure. Make at least 8.</span>'; return; } if (b.dataset.gg === mm._h) { r.innerHTML = '<b style="color:var(--ok)">✓ Correct, it was ' + mm._h + '.</b> ' + (mm._h === 'Tt' ? 'Short offspring appeared, so the tall parent carried a t allele.' : 'No short offspring appeared, so the tall parent had no t allele.'); win('c3', 20); } else { r.innerHTML = '<span style="color:var(--bad)">Not quite. ' + (b.dataset.gg === 'TT' ? 'A short offspring (tt) can only appear if the tall parent passed on a t allele.' : 'If it were Tt, about half the offspring would be short. After many tall offspring and no short ones, TT is more likely. Make more offspring.') + '</span>'; } } }; }
        /* C4: reverse problem */
        CV.mcq($('#ch-c4', m), { q: '<span class="eyebrow">Reverse problem</span><br>Two purple plants produce 75 purple and 25 white offspring. What are the parents’ genotypes?', o: ['Pp × Pp', 'PP × Pp', 'PP × PP', 'Pp × pp'], a: 0, e: 'A 3:1 ratio with white (pp) offspring means both parents carry p, so both are Pp.' }, ok => { if (ok) win('c4', 20); });
        /* C5: dihybrid gametes (multi-select) */
        { const mm = $('#ch-c5', m); const cand = ['RY', 'Ry', 'rY', 'ry', 'Rr', 'Yy', 'RR', 'YY'], right = new Set(['RY', 'Ry', 'rY', 'ry']), pick = new Set();
          const d5 = () => { mm.innerHTML = '<h4>Dihybrid gametes</h4><p class="sm mu">Select <b>all</b> the gametes an <b>RrYy</b> plant can make.</p><div class="row">' + cand.map(c => '<button class="btn sm ' + (pick.has(c) ? 'pri' : '') + '" data-c="' + c + '">' + c + '</button>').join('') + '</div><div class="row" style="margin-top:8px"><button class="btn sm ok" id="c5b">Check</button><span id="c5r" class="sm"></span></div>'; }; d5();
          mm.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { pick.has(b.dataset.c) ? pick.delete(b.dataset.c) : pick.add(b.dataset.c); d5(); } else if (b.id === 'c5b') { const ok = pick.size === 4 && [...pick].every(x => right.has(x)); $('#c5r', mm).innerHTML = ok ? '<b style="color:var(--ok)">✓ RY, Ry, rY, ry (25% each)</b>' : '<span style="color:var(--bad)">Each gamete has one allele of each gene, and every combination is possible.</span>'; if (ok) win('c5', 20); } }; }
        /* C6: dihybrid ratio calculation */
        { const mm = $('#ch-c6', m); mm.innerHTML = '<h4>Dihybrid ratio</h4><p class="sm mu">RrYy × RrYy gives 160 offspring. How many are expected in each class? (round yellow, round green, wrinkled yellow, wrinkled green)</p><div class="row">' + ['R_Y_', 'R_yy', 'rrY_', 'rryy'].map((k, i) => '<label class="sm">' + k + ' <input type="number" class="ratio-in" data-d6="' + i + '"></label>').join('') + '</div><div class="row" style="margin-top:8px"><button class="btn sm ok" id="c6b">Check</button><span id="c6r" class="sm"></span></div>';
          $('#c6b', mm).onclick = () => { const v = $$('[data-d6]', mm).map(i => +i.value), good = [90, 30, 30, 10], ok = v.every((x, i) => x === good[i]); $('#c6r', mm).innerHTML = ok ? '<b style="color:var(--ok)">✓ 9:3:3:1 of 160 = 90 : 30 : 30 : 10</b>' : '<span style="color:var(--bad)">Use the 9 : 3 : 3 : 1 ratio and divide 160 into 16 parts (10 each).</span>'; if (ok) win('c6', 25); }; }
        /* C7: blood group */
        CV.mcq($('#ch-c7', m), { q: '<span class="eyebrow">Co-dominance</span><br>One parent is I<sup>A</sup>I<sup>B</sup> and the other is ii. Which blood groups are possible in their children?', o: ['A or B', 'AB only', 'O only', 'A, B, AB and O'], a: 0, e: 'Children get I<sup>A</sup> or I<sup>B</sup> from one parent and i from the other: I<sup>A</sup>i (group A) or I<sup>B</sup>i (group B).' }, ok => { if (ok) win('c7', 25); });

        if (exp) {
          const X = [
            { q: 'A dihybrid test cross RrYy × rryy. What is the expected phenotype ratio?', o: ['1 : 1 : 1 : 1', '9 : 3 : 3 : 1', '3 : 1', '1 : 1'], a: 0, e: 'The rryy parent makes only ry gametes, so offspring phenotypes mirror the four equally likely gametes of RrYy.' },
            { q: 'RrYy × Rryy. What fraction of offspring are round and yellow (R_Y_)?', o: ['3/8', '9/16', '1/4', '3/16'], a: 0, e: 'R_: 3/4 (Rr × Rr). Y_: 1/2 (Yy × yy). 3/4 × 1/2 = 3/8.' },
            { q: 'Two Pp parents have two children. What is the probability exactly one has the recessive phenotype?', o: ['3/8', '1/4', '1/2', '9/16'], a: 0, e: 'P(pp) = 1/4. Exactly one of two: 2 × (1/4)(3/4) = 3/8.' },
            { q: 'Pea plants have 2n = 14 chromosomes. How many different chromosome combinations can independent assortment alone give in a gamete?', o: ['128 (2⁷)', '14', '49', '16384'], a: 0, e: 'With 7 homologous pairs, 2⁷ = 128 combinations before crossing over.' },
            { q: 'IAi × IBi. What fraction of children have blood group O?', o: ['1/4', '1/2', '0', '3/4'], a: 0, e: 'Children are IAIB (AB), IAi (A), IBi (B) and ii (O), each 1/4.' }
          ];
          $('#xgrid', m).innerHTML = X.map((q, i) => '<div class="chal"><div class="eyebrow">Expert ' + (i + 1) + '</div><div id="x' + i + '"></div></div>').join(''); X.forEach((q, i) => CV.mcq($('#x' + i, m), q, ok => { if (ok) CV.award('mx-' + i, 20, 'Expert solved'); }));
        }
      };

      const go = s => { sec = s; $$('#mtabs button', el).forEach(b => b.classList.toggle('on', b.dataset.s === s)); const host = $('#msec', el); host.innerHTML = ''; SEC[s](host); if (!['chal'].includes(s) && s !== 'story' && s !== 'traits' && s !== 'gens' && s !== 'vocab' && s !== 'laws' && s !== 'beyond' && s !== 'pollen') mark(s); const ready = ['story', 'traits', 'pollen', 'gens', 'vocab', 'laws', 'beyond'].filter(k => seen[k]).length; };
      el.innerHTML = head() + '<div class="card" style="margin-top:20px" id="mfoot"></div>';
      const foot = () => { const g = ['story', 'traits', 'pollen', 'gens', 'vocab', 'laws', 'beyond'].filter(k => seen[k]).length; $('#mfoot', el).innerHTML = '<div class="row sp"><div><b>Lesson progress</b><div class="sm mu">Parts 1–7 explored: ' + g + ' / 7 · Challenges: ' + chalDone() + ' / 7</div></div><div class="row"><a class="btn" href="#/punnett">🟦 Practise in the Punnett Lab</a><a class="btn" href="#/labs">🫛 Pea Cross Lab</a><span class="tag ' + (S.lessons.mendel ? 'ok' : '') + '">' + (S.lessons.mendel ? '✓ Lesson complete' : 'Solve all 7 challenges to finish') + '</span></div></div>'; };
      foot();
      CV.on(el, 'click', '[data-s]', (e, b) => { go(b.dataset.s); foot(); $('#mtabs', el).querySelectorAll('button').forEach((x, i) => x.textContent = (seen[SECTIONS[i][0]] ? '✓ ' : '') + SECTIONS[i][1]); });
      el.addEventListener('click', foot); go(sec);
    }
  });
})();
