/* Virtual Labs: Mendel's Pea Cross Lab (controlled pollination) and the Mitotic Index microscope lab. */
(function () {
  'use strict';
  const CV = window.CV, $ = CV.$, $$ = CV.$$, esc = CV.esc;

  /* ================= PEA CROSS LAB ================= */
  const flower = (cx, cy, color, s = 1, anthers = 0) => [0, 72, 144, 216, 288].map(a => '<ellipse cx="' + cx + '" cy="' + (cy - 34 * s) + '" rx="' + 20 * s + '" ry="' + 34 * s + '" fill="' + color + '" stroke="#0003" stroke-width="2" transform="rotate(' + a + ' ' + cx + ' ' + cy + ')"/>').join('');
  function peaLab(host) {
    const S = CV.S(); const T = CV.TRAITS;
    let ti = 2, step = 0, removed = new Set(), loaded = false, pollinated = false, bagged = false, f1 = null, runs = [], board = null, contam = 0;
    const tr = () => T[ti];
    const stepsN = ['Choose trait', 'Remove anthers', 'Transfer pollen', 'Bag & wait', 'F1 seeds', 'Grow F2'];
    const ANTH = [[250, 120], [290, 100], [330, 110], [260, 175], [305, 165], [345, 175]];
    function draw() {
      const t = tr(); host.innerHTML = '<div class="stepper">' + stepsN.map((n, i) => '<div class="s ' + (i < step ? 'done' : i === step ? 'on' : '') + '">' + (i + 1) + '. ' + n + '</div>').join('') + '</div><div id="pbody" style="margin-top:12px"></div>';
      const b = $('#pbody', host);
      if (step === 0) {
        b.innerHTML = '<div class="card"><h3>Set up the experiment</h3><p>Plant A is a true-breeding <b>' + t.dom.toLowerCase() + '</b> plant (' + t.L + t.L + '). Plant B is a true-breeding <b>' + t.rec.toLowerCase() + '</b> plant (' + t.L.toLowerCase() + t.L.toLowerCase() + '). You will cross A (pollen donor) with B (receiver).</p><label>Trait <select id="tsel">' + T.map((x, i) => '<option value="' + i + '" ' + (i === ti ? 'selected' : '') + '>' + x.n + ': ' + x.dom + ' / ' + x.rec + '</option>').join('') + '</select></label><div class="callout tip" style="margin-top:12px"><b class="t">Why not just let them mix?</b>Pea flowers normally <b>self-pollinate</b>. To get a true cross, Mendel had to stop Plant B pollinating itself.</div><div class="row" style="margin-top:12px"><button class="btn pri" id="go">Begin →</button></div></div>';
        $('#tsel', b).onchange = e => { ti = +e.target.value; draw(); }; $('#go', b).onclick = () => { step = 1; removed = new Set(); draw(); };
      } else if (step === 1) {
        b.innerHTML = '<div class="card"><h3>Step 1: Remove the anthers from Plant B</h3><p>Click each <b style="color:#ca8a04">yellow anther</b> to remove it before it can shed pollen. <span class="tag" id="ac">Removed 0 / 6</span></p><div id="bd"></div><div id="bm" class="fb" style="margin:10px 0"></div><button class="btn pri" id="nx">Continue →</button></div>';
        board = new CV.Board($('#bd', b), { label: 'Plant B flower' });
        board.bg('<rect width="600" height="340" fill="transparent"/>' + flower(300, 190, t.rc === '#f5f3ff' ? '#f5f3ff' : '#e9d5ff', 1.4) + '<circle cx="300" cy="148" r="14" fill="#f9a8d4" stroke="#be185d"/><text class="zlabel" x="300" y="318">Plant B (' + t.rec.toLowerCase() + ') · the stigma (pink) is in the centre</text>');
        ANTH.forEach((p, i) => board.item({ id: 'a' + i, x: p[0], y: p[1], kind: 'T', fixed: true, label: 'Anther ' + (i + 1) + ' (click to remove)', html: '<circle r="11" fill="#facc15" stroke="#a16207" stroke-width="2"/>', onTap(it) { removed.add(it.id); board.remove(it.id); $('#ac', b).textContent = 'Removed ' + removed.size + ' / 6'; $('#bm', b).innerHTML = removed.size === 6 ? '✓ All anthers removed. Plant B can no longer pollinate itself.' : 'Good. Keep going.'; } }));
        $('#bm', b).textContent = 'Anthers produce pollen (male). Removing them prevents self-pollination.';
        $('#nx', b).onclick = () => { step = 2; contam = (6 - removed.size) / 6; draw(); };
      } else if (step === 2) {
        b.innerHTML = '<div class="card"><h3>Step 2: Transfer pollen from Plant A to Plant B</h3>' + (removed.size < 6 ? '<div class="callout warn"><b class="t">Mistake detected</b>You left ' + (6 - removed.size) + ' anther(s) on Plant B. Some seeds will be self-pollinated and ruin the cross. You will see this in the F1 results.</div>' : '') + '<p>Drag the brush to Plant A’s anthers to pick up pollen, then drag it to Plant B’s stigma.</p><div id="bd"></div><div id="bm" class="fb" style="margin:10px 0"></div><button class="btn pri" id="nx" disabled>Continue →</button></div>';
        loaded = false; pollinated = false;
        board = new CV.Board($('#bd', b), { label: 'Pollen transfer' });
        board.bg(flower(130, 190, t.dc === '#a855f7' ? '#a855f7' : '#c084fc', 1.1) + flower(470, 190, t.rc === '#f5f3ff' ? '#f5f3ff' : '#e9d5ff', 1.1) + '<circle cx="470" cy="160" r="10" fill="#f9a8d4" stroke="#be185d"/><text class="zlabel" x="130" y="318">Plant A (' + t.dom.toLowerCase() + ') · donor</text><text class="zlabel" x="470" y="318">Plant B (' + t.rec.toLowerCase() + ') · receiver</text>' + [[105, 150], [130, 135], [155, 150]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#facc15" stroke="#a16207" stroke-width="2"/>').join(''));
        board.zone({ id: 'anth', x: 85, y: 115, w: 90, h: 62, label: 'Anthers (pollen)', slots: [[130, 150]] }); board.zone({ id: 'stig', x: 430, y: 125, w: 80, h: 60, label: 'Stigma', slots: [[470, 158]] });
        board.item({ id: 'brush', x: 300, y: 80, kind: 'T', label: 'Paint brush', html: '<g transform="rotate(35)"><rect x="-3" y="-28" width="6" height="34" rx="3" fill="#92400e"/><path d="M-6 6L6 6L3 22L-3 22Z" fill="#fde68a" stroke="#92400e" id="tip"/></g>' });
        board.onDrop = (it, z) => { if (z === 'anth') { loaded = true; $('#tip', b) && $('#tip', b).setAttribute('fill', '#eab308'); $('#bm', b).innerHTML = '✓ Pollen collected on the brush. Now take it to the stigma of Plant B.'; return true; } if (z === 'stig') { if (!loaded) return 'The brush has no pollen yet. Touch Plant A’s anthers first.'; pollinated = true; $('#bm', b).innerHTML = '✓ Pollen transferred to the stigma. Fertilization can now occur.'; $('#nx', b).disabled = false; return true; } return 'Drop the brush on Plant A’s anthers or Plant B’s stigma.'; };
        board.onMsg = (m, k) => { $('#bm', b).innerHTML = (k === 'bad' ? '⚠ ' : '') + m; };
        $('#nx', b).onclick = () => { step = 3; draw(); };
      } else if (step === 3) {
        b.innerHTML = '<div class="card"><h3>Step 3: Protect the flower and allow fertilization</h3><p>Pollen must reach the ovules and fertilization must happen before seeds form. A small bag stops stray pollen from other plants.</p><div class="row"><button class="btn ' + (bagged ? 'ok' : '') + '" id="bag">' + (bagged ? '✓ Flower bagged' : '🛍 Cover the flower with a bag') + '</button><button class="btn pri" id="nx">Wait for seeds → collect &amp; plant them</button></div></div>';
        $('#bag', b).onclick = () => { bagged = true; draw(); }; $('#nx', b).onclick = () => {
          const pc = (contam * .6) + (bagged ? 0 : .12), n = 24; let off = [], bad = 0; for (let i = 0; i < n; i++) { if (Math.random() < pc) { off.push('self'); bad++; } else off.push('hyb'); } f1 = { n, bad, off, bagged }; step = 4; draw();
        };
      } else if (step === 4) {
        const ok = f1.bad === 0, L = t.L;
        b.innerHTML = '<div class="card"><h3>Step 4: The F1 generation</h3><p>You planted ' + f1.n + ' seeds. They grew into:</p><div class="row" style="gap:3px">' + f1.off.map(o => '<span title="' + (o === 'hyb' ? L + L.toLowerCase() : L.toLowerCase() + L.toLowerCase()) + '" style="display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:' + (o === 'hyb' ? t.dc : t.rc) + ';border:2px solid var(--line2);font-size:.6rem;color:' + (o === 'hyb' ? '#fff' : '#333') + '">' + (o === 'hyb' ? L + L.toLowerCase() : L.toLowerCase() + L.toLowerCase()) + '</span>').join('') + '</div>' +
          (ok ? '<div class="callout good" style="margin-top:12px"><b class="t">Clean cross</b>All ' + f1.n + ' F1 plants are <b>' + L + L.toLowerCase() + '</b> and show the dominant trait (' + t.dom.toLowerCase() + '). The recessive trait is hidden, not lost.</div><button class="btn pri" id="nx" style="margin-top:12px">Self-pollinate the F1 plants →</button>'
            : '<div class="callout badc" style="margin-top:12px"><b class="t">Contaminated!</b>' + f1.bad + ' plant(s) show the recessive trait. They came from <b>self-pollination</b> of Plant B' + (removed.size < 6 ? ' because ' + (6 - removed.size) + ' anther(s) were not removed' : '') + (!f1.bagged ? (removed.size < 6 ? ' and' : ' because') + ' the flower was not bagged, so stray pollen could land' : '') + '. A real F1 must be all ' + L + L.toLowerCase() + '. Repeat the cross carefully.</div><button class="btn pri" id="redo" style="margin-top:12px">↺ Repeat the cross</button>') + '</div>';
        if (ok) $('#nx', b).onclick = () => { step = 5; draw(); }; else $('#redo', b).onclick = () => { step = 1; removed = new Set(); bagged = false; draw(); };
      } else {
        const L = t.L; b.innerHTML = '<div class="card"><h3>Step 5: Grow the F2 generation (Pp × Pp)</h3><p>Self-pollinate the F1 plants and grow different numbers of F2 plants. Mendel grew thousands; see what sample size does to the ratio.</p><div class="row"><label>Plants to grow <select id="ns">' + [12, 40, 200, 1000, 5000].map(n => '<option>' + n + '</option>').join('') + '</select></label><button class="btn pri" id="grow">🌱 Grow F2</button></div><div class="grid g2" style="margin-top:12px"><div><div class="tblwrap"><table class="tbl"><thead><tr><th>Plants</th><th>' + t.dom + '</th><th>' + t.rec + '</th><th>Ratio</th></tr></thead><tbody id="rt"></tbody></table></div><p class="sm mu">Expected ratio: <b>3 : 1</b> (1 ' + L + L + ' : 2 ' + L + L.toLowerCase() + ' : 1 ' + L.toLowerCase() + L.toLowerCase() + ')</p></div><div><svg id="rc" viewBox="0 0 320 170" style="width:100%"></svg><p class="sm mu center">Ratio (dominant : recessive) vs. sample size. The dashed line is 3.</p></div></div><div id="q5"></div></div>';
        const dr = () => { $('#rt', b).innerHTML = runs.map(r => '<tr><td>' + r.n + '</td><td>' + r.d + '</td><td>' + r.r + '</td><td><b>' + (r.r ? (r.d / r.r).toFixed(2) : '∞') + ' : 1</b></td></tr>').join('') || '<tr><td colspan="4" class="mu">Run an experiment.</td></tr>';
          const xs = n => 20 + Math.log10(n / 10) / Math.log10(500) * 270, ys = v => 160 - CV.clamp(v, 0, 6) / 6 * 150; $('#rc', b).innerHTML = '<path d="M20 ' + ys(3) + 'H300" stroke="var(--ok)" stroke-dasharray="5 4"/><text x="302" y="' + (ys(3) + 4) + '" fill="var(--ok)" font-size="10">3</text><path d="M20 10V160H300" stroke="var(--line2)" fill="none"/>' + runs.filter(r => r.r).map(r => '<circle cx="' + xs(r.n) + '" cy="' + ys(r.d / r.r) + '" r="5" fill="var(--a1)"/>').join('') + [12, 200, 5000].map(n => '<text x="' + xs(n) + '" y="168" font-size="9" fill="currentColor" text-anchor="middle">' + n + '</text>').join(''); };
        dr();
        $('#grow', b).onclick = () => { const n = +$('#ns', b).value; let r = 0; for (let i = 0; i < n; i++) if (Math.random() < .25) r++; runs.push({ n, d: n - r, r }); dr(); const big = runs.some(x => x.n >= 1000), many = new Set(runs.map(x => x.n)).size >= 3; if (big && many && !S.games.peaLab) { S.games.peaLab = 1; CV.award('peaLab', 50, 'Pea Cross Lab complete'); CV.confetti(); CV.touch(); CV.mcq($('#q5', b), { q: '<b>Why is the ratio closer to 3 : 1 with 5000 plants than with 12?</b>', o: ['Chance has less effect in large samples', 'Large samples change the alleles', 'Recessive alleles become more common', 'The dominant allele gets stronger'], a: 0, e: 'Each plant is a chance event, like flipping a coin. Small samples vary a lot; large samples average out to the predicted ratio. This is why Mendel’s 30,000 plants were convincing.' }, ok => { if (ok) CV.award('pea-q', 15, 'Correct'); }); } };
      }
    }
    draw();
  }

  /* ================= MITOTIC INDEX LAB ================= */
  const PH = ['Interphase', 'Prophase', 'Metaphase', 'Anaphase', 'Telophase'], PCOL = ['#94a3b8', '#a78bfa', '#f472b6', '#fbbf24', '#34d399'];
  function cellSVG(ph, w, h, r) {
    const rnd = (a, b) => a + r() * (b - a); let s = '<rect x="2" y="2" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="5" fill="#e9f5d9" stroke="#8dac6b" stroke-width="2"/>'; const cx = w / 2, cy = h / 2, pc = '#6d3a9c';
    if (ph === 0) s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rnd(11, 14) + '" fill="#c9a4e8" stroke="#8b5cb8"/><circle cx="' + (cx + 3) + '" cy="' + (cy - 3) + '" r="3.2" fill="#5b2a86"/>';
    else if (ph === 1) { s += '<circle cx="' + cx + '" cy="' + cy + '" r="14" fill="#d9bdf0" stroke="#8b5cb8" stroke-dasharray="3 2"/>'; for (let i = 0; i < 5; i++) { const a = r() * 6.28, d = r() * 8; s += '<path d="M' + (cx + Math.cos(a) * d - 5) + ' ' + (cy + Math.sin(a) * d) + 'q4 -5 10 0" stroke="' + pc + '" stroke-width="2.2" fill="none"/>'; } }
    else if (ph === 2) { s += '<path d="M' + cx + ' 8V' + (h - 8) + '" stroke="#cbd5e1" stroke-dasharray="2 3"/>'; for (let i = 0; i < 5; i++) s += '<rect x="' + (cx - 6) + '" y="' + (12 + i * ((h - 28) / 4)) + '" width="12" height="3.6" rx="1.8" fill="' + pc + '"/>'; }
    else if (ph === 3) { for (let i = 0; i < 4; i++) s += '<rect x="' + (cx - 20) + '" y="' + (14 + i * ((h - 34) / 3)) + '" width="7" height="3.4" rx="1.7" fill="' + pc + '"/><rect x="' + (cx + 13) + '" y="' + (14 + i * ((h - 34) / 3)) + '" width="7" height="3.4" rx="1.7" fill="' + pc + '"/>'; }
    else { s += '<circle cx="' + (cx - 14) + '" cy="' + cy + '" r="8" fill="#c9a4e8" stroke="#8b5cb8"/><circle cx="' + (cx + 14) + '" cy="' + cy + '" r="8" fill="#c9a4e8" stroke="#8b5cb8"/><path d="M' + cx + ' 6V' + (h - 6) + '" stroke="#8dac6b" stroke-width="3"/>'; }
    return s;
  }
  function scopeLab(host) {
    const S = CV.S(); let seed = Math.floor(Math.random() * 1e6) + 1; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const COLS = 10, ROWS = 6, W = 66, H = 62, truth = [], labels = [];
    const counts = [0, 6, 4, 2, 3]; counts[0] = COLS * ROWS - counts.slice(1).reduce((a, b) => a + b, 0); const bag = CV.shuffle(counts.flatMap((n, i) => Array(n).fill(i))); bag.forEach(p => truth.push(p)); truth.forEach(() => labels.push(-1));
    let tool = 1, checked = false; window.__scopeTruth = truth;
    function draw() {
      const r = (() => { let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
      const cells = truth.map((p, i) => { const c = i % COLS, rw = Math.floor(i / COLS); return '<g data-i="' + i + '" transform="translate(' + (c * W + 8) + ',' + (rw * H + 8) + ')" style="cursor:pointer" tabindex="0" role="button" aria-label="Cell ' + (i + 1) + '">' + cellSVG(p, W - 4, H - 4, r) + (labels[i] >= 0 ? '<rect x="2" y="2" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="5" fill="none" stroke="' + PCOL[labels[i]] + '" stroke-width="3.5"' + (checked ? (labels[i] === p ? '' : ' stroke-dasharray="4 3"') : '') + '/><circle cx="' + (W - 14) + '" cy="10" r="8" fill="' + (checked ? (labels[i] === p ? '#16a34a' : '#dc2626') : PCOL[labels[i]]) + '"/><text x="' + (W - 14) + '" y="13.5" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">' + (checked ? (labels[i] === p ? '✓' : '✗') : PH[labels[i]][0]) + '</text>' : '') + '</g>'; }).join('');
      const cnt = PH.map((_, k) => labels.filter(x => x === k).length), dividing = cnt.slice(1).reduce((a, b) => a + b, 0), lab = labels.filter(x => x >= 0).length;
      host.innerHTML = '<div class="grid g21"><div><svg id="scope" viewBox="0 0 ' + (COLS * W + 16) + ' ' + (ROWS * H + 16) + '" style="width:100%;border-radius:14px;border:1px solid var(--line2);background:#f7fbef">' + cells + '</svg></div><div class="stack"><div class="card"><h4>1. Classify the cells</h4><p class="sm mu">Pick a phase, then click each cell in that phase. Click a labelled cell again to clear it.</p><div class="pbtns">' + PH.map((n, k) => '<button data-t="' + k + '" class="' + (tool === k ? 'on' : '') + '"><i style="background:' + PCOL[k] + '"></i>' + n + ' (' + cnt[k] + ')</button>').join('') + '</div><p class="xs mu" style="margin:8px 0 0">Interphase: round nucleus · Prophase: thread-like chromosomes · Metaphase: chromosomes in a line · Anaphase: two groups moving apart · Telophase: two nuclei and a new wall.</p><div class="row" style="margin-top:8px"><span class="tag">Labelled ' + lab + ' / ' + truth.length + '</span><button class="btn sm pri" id="chk" ' + (lab < truth.length ? 'disabled' : '') + '>Check my labels</button></div><div id="res" class="sm" style="margin-top:8px"></div></div><div class="card"><h4>2. Calculate the mitotic index</h4><p class="sm mu">Mitotic index = cells in mitosis ÷ total cells × 100. Dividing cells (from your labels): <b>' + dividing + '</b> of <b>' + truth.length + '</b>.</p><div class="row"><input type="number" id="mi" class="ratio-in" step="0.1" aria-label="Mitotic index percent"> %<button class="btn sm" id="mic">Check</button></div><div id="mires" class="sm" style="margin-top:6px"></div></div></div></div><div class="card" style="margin-top:14px"><div id="sq"></div></div>';
      $('#scope', host).dataset.seed = seed;
    }
    CV.on(host, 'click', '[data-t]', (e, b) => { tool = +b.dataset.t; draw(); });
    const clickCell = g => { if (checked) return; const i = +g.dataset.i; labels[i] = labels[i] === tool ? -1 : tool; draw(); };
    CV.on(host, 'click', '[data-i]', (e, g) => clickCell(g));
    CV.on(host, 'keydown', '[data-i]', (e, g) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clickCell(g); } });
    CV.on(host, 'click', '#chk', () => {
      checked = true; const right = labels.filter((l, i) => l === truth[i]).length, acc = Math.round(right / truth.length * 100); draw();
      $('#res', host).innerHTML = acc >= 80 ? '<b style="color:var(--ok)">' + acc + '% correct.</b> ' + (acc === 100 ? 'Perfect classification!' : 'Nice work. Dashed outlines show mistakes.') : '<b style="color:var(--bad)">' + acc + '% correct.</b> Dashed outlines are mistakes. Re-read the clues, then press “New slide” to try again.';
      $('#res', host).innerHTML += ' <button class="btn sm" id="newslide">New slide</button>';
      S.labs.scopeAcc = Math.max(S.labs.scopeAcc || 0, acc); if (acc >= 80) { S.labs.scopeOK = 1; if (S.labs.scopeMI) finish(); }
    });
    CV.on(host, 'click', '#newslide', () => { host.innerHTML = ''; scopeLab(host); });
    CV.on(host, 'click', '#mic', () => {
      const real = truth.filter(p => p > 0).length / truth.length * 100, v = parseFloat($('#mi', host).value), r = $('#mires', host);
      if (isNaN(v)) { r.textContent = 'Enter a number.'; return; }
      if (Math.abs(v - real) <= 0.5) { r.innerHTML = '<b style="color:var(--ok)">✓ Mitotic index ≈ ' + real.toFixed(1) + '%.</b> Most cells are in interphase because it is the longest part of the cell cycle.'; S.labs.scopeMI = 1; if (S.labs.scopeOK) finish(); else r.innerHTML += ' Now classify all cells with at least 80% accuracy.'; }
      else r.innerHTML = '<span style="color:var(--bad)">Not quite.</span> Count every cell that is NOT in interphase (' + truth.filter(p => p > 0).length + ' of ' + truth.length + ' on this slide), divide by the total, then multiply by 100.';
    });
    function finish() { if (S.games.microscope) return; S.games.microscope = 1; CV.award('microscope', 50, 'Mitotic Index Lab complete'); CV.confetti(); CV.touch(); CV.mcq($('#sq', host), { q: '<b>A student finds a very low mitotic index in a tissue sample. What does this suggest?</b>', o: ['Few cells in that sample are dividing at that moment', 'All cells are in anaphase', 'The cells have no DNA', 'The cells are dividing very quickly'], a: 0, e: 'A low mitotic index means few cells were in mitosis when the sample was taken. Growing tissue such as a root tip has a higher index than mature tissue.' }, ok => { if (ok) CV.award('scope-q', 15, 'Correct'); }); }
    draw();
  }

  CV.register({
    id: 'labs', title: 'Virtual Labs', icon: '🔬', short: 'Labs',
    render(el) {
      const S = CV.S(); let tab = (location.hash.split('tab=')[1] || 'pea').split('&')[0]; if (!['pea', 'scope'].includes(tab)) tab = 'pea';
      el.innerHTML = '<div class="eyebrow">Hands-on</div><h1>Virtual <span class="grad-text">Labs</span></h1><p class="mu" style="max-width:70ch">Two experiments you control. Mistakes have consequences, just like at a real bench. The tomato DNA extraction lab has its own page: <a href="#/dnalab">open it</a>.</p><div class="tabs" style="margin:14px 0"><button data-t="pea">🫛 Pea Cross Lab ' + (S.games.peaLab ? '✓' : '') + '</button><button data-t="scope">🔬 Mitotic Index Lab ' + (S.games.microscope ? '✓' : '') + '</button></div><div id="lh"></div>';
      const go = t => { tab = t; $$('.tabs button', el).forEach(b => b.classList.toggle('on', b.dataset.t === t)); const h = $('#lh', el); h.innerHTML = ''; (t === 'pea' ? peaLab : scopeLab)(h); };
      CV.on(el, 'click', '.tabs [data-t]', (e, b) => go(b.dataset.t)); go(tab);
    }
  });
})();
