/* Cell Explorer (3D with 2D fallback), Cell Cycle, Mitosis and Meiosis simulations. */
(function () {
  'use strict';
  const CV = window.CV, $ = CV.$, $$ = CV.$$, esc = CV.esc;

  /* shared lesson progress panel */
  CV.lessonPanel = (id) => {
    const S = CV.S();
    const items = [
      ['Read the study-guide chapter', !!S.chapters[id], '#/study?c=' + id],
      ['Explore the simulation', !!S.labs['sim-' + id], null],
      ['Practise with a game', id === 'cycle' ? !!S.games.sorter : id === 'cell' ? !!S.labs.cellFind : !!S.games['studio-' + id], id === 'cycle' ? '#/studio?tab=sorter' : id === 'cell' ? null : '#/studio'],
      ['Take the topic quiz', S.quiz.best[id] != null, '#/quiz']
    ];
    if (id === 'cell') items[0] = ['Inspect 8 different structures', S.cellSeen.length >= 8, null];
    return '<div class="card"><div class="row sp"><h3 style="margin:0">Lesson checklist</h3><span class="tag ' + (S.lessons[id] ? 'ok' : '') + '">' + (S.lessons[id] ? '✓ Lesson complete' : 'In progress') + '</span></div><div class="stack" style="margin-top:10px">' +
      items.map(i => '<div class="row"><span style="color:' + (i[1] ? 'var(--ok)' : 'var(--mu2)') + '">' + (i[1] ? '✔' : '○') + '</span>' + (i[2] && !i[1] ? '<a href="' + i[2] + '">' + i[0] + '</a>' : '<span>' + i[0] + '</span>') + '</div>').join('') + '</div>' +
      (S.lessons[id] || id === 'cell' ? '' : '<p class="xs mu" style="margin-top:10px">Marking the chapter complete in the Study Guide finishes this lesson (+60 XP).</p>') + '</div>';
  };

  /* ================= CELL EXPLORER ================= */
  CV.register({
    id: 'cell', title: 'Cell Explorer', icon: '🧫', short: 'Cell',
    render(el) {
      const S = CV.S(), P = CV.PARTS;
      let sel = null, target = null, score = 0, finding = false, raf = 0, renderer = null, disposed = false, onResize = null, auto = true;
      const skin = () => S.shop.equip.cell || '';
      el.innerHTML = '<div class="eyebrow">Lesson 1 · Cell structures</div><h1>Cell <span class="grad-text">Explorer</span></h1><p class="mu" style="max-width:70ch">Rotate, zoom and click the organelles. Inspect 8 different structures to complete this lesson, or switch on <b>Find it</b> mode to test yourself. (Organelles are supporting content for the cell-division lessons.)</p>' +
        '<div class="grid g21" style="margin-top:16px"><div><div id="cell3d"><div class="hint">Drag: rotate · Scroll / pinch: zoom · Click: select</div></div><div class="row sp" style="margin-top:10px"><div class="row"><button class="btn sm" id="fnd">🎯 Find it mode</button><button class="btn sm pri" id="rot">⏯ Auto-rotate</button></div><span class="tag" id="seen"></span></div></div>' +
        '<div class="stack"><div class="card" id="pinfo"></div><div id="lp"></div></div></div>';
      const W = $('#cell3d', el);
      const btns = () => Object.keys(P).map(k => '<button data-p="' + k + '" class="' + (k === sel ? 'on' : '') + '"><i style="background:' + P[k][3] + '"></i>' + P[k][0].split(' /')[0] + '</button>').join('');
      const info = () => {
        if (finding) { $('#pinfo', el).innerHTML = '<div class="eyebrow">Find it</div><h3>Click the <span class="grad-text">' + esc(P[target][0].split(' /')[0]) + '</span></h3><p class="mu">Score: <b>' + score + '</b> / 5. Click it in the cell, or use the buttons.</p><div class="pbtns">' + btns() + '</div>'; return; }
        const p = sel && P[sel];
        $('#pinfo', el).innerHTML = p ? '<h3 style="color:' + p[3] + '">' + p[0] + '</h3><p><b>Function:</b> ' + p[1] + '</p><p class="mu sm">' + p[2] + '</p><div class="pbtns">' + btns() + '</div>' : '<h3>Select a part</h3><p class="mu">Click an organelle in the cell or pick one below.</p><div class="pbtns">' + btns() + '</div>';
      };
      const refreshSeen = () => { $('#seen', el).textContent = 'Inspected ' + Math.min(S.cellSeen.length, 8) + ' / 8'; $('#lp', el).innerHTML = CV.lessonPanel('cell'); };
      let apply = () => { };
      function choose(id) {
        if (finding) {
          if (id === target) { score++; CV.toast('✓ Correct: ' + P[id][0].split(' /')[0]); if (score >= 5) { finding = false; S.labs.cellFind = 1; CV.award('cell-find', 25, 'Organelle expert'); $('#fnd', el).classList.remove('pri'); $('#fnd', el).textContent = '🎯 Find it mode'; } else target = CV.pick(Object.keys(P).filter(k => k !== target)); }
          else CV.toast('That is the ' + P[id][0].split(' /')[0] + '. Try again.');
          sel = id; info(); apply(); refreshSeen(); return;
        }
        sel = id; if (!S.cellSeen.includes(id)) { S.cellSeen.push(id); CV.touch(); if (S.cellSeen.length >= 8) { CV.award('cell-explore', 30, 'Cell explored'); CV.completeLesson('cell'); } }
        info(); apply(); refreshSeen();
      }
      CV.on(el, 'click', '[data-p]', (e, b) => choose(b.dataset.p));
      $('#fnd', el).onclick = () => { finding = !finding; score = 0; target = CV.pick(Object.keys(P)); sel = null; $('#fnd', el).classList.toggle('pri', finding); $('#fnd', el).textContent = finding ? '✕ Exit Find it' : '🎯 Find it mode'; info(); apply(); };
      $('#rot', el).onclick = () => { auto = !auto; $('#rot', el).classList.toggle('pri', auto); };
      info(); refreshSeen();

      function init3D() {
        if (!window.THREE) throw new Error('Three.js missing');
        const T = THREE; const R = renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
        W.appendChild(R.domElement);
        const scene = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, .1, 100); cam.position.z = 9;
        scene.add(new T.AmbientLight(0xffffff, .7)); const L = new T.PointLight(0xffffff, 1, 50); L.position.set(6, 6, 8); scene.add(L);
        const L2 = new T.PointLight(0x8b5cf6, .8, 50); L2.position.set(-6, -4, 4); scene.add(L2);
        const cell = new T.Group(); scene.add(cell);
        const mats = {}, pm = {};
        const crystal = { membrane: 0xf0abfc, cytoplasm: 0x67e8f9, nucleus: 0xc4b5fd, mito: 0xfda4af, rer: 0x7dd3fc, ser: 0x5eead4, ribo: 0xfde68a, golgi: 0xfdba74, lyso: 0xbef264, cent: 0xa7f3d0 };
        const col = id => skin() === 'cellCrystal' ? crystal[id] : parseInt(P[id][3].slice(1), 16);
        const M = id => mats[id] || (mats[id] = new T.MeshStandardMaterial({ color: col(id), roughness: skin() === 'cellCrystal' ? .12 : .4, metalness: skin() === 'cellCrystal' ? .5 : .1, transparent: id === 'membrane' || id === 'cytoplasm' || id === 'nucleus', opacity: id === 'membrane' ? (skin() === 'cellGlow' ? .32 : .2) : id === 'cytoplasm' ? .08 : id === 'nucleus' ? .78 : 1, depthWrite: !(id === 'membrane' || id === 'cytoplasm'), side: id === 'membrane' ? T.DoubleSide : T.FrontSide, emissive: new T.Color(skin() === 'cellGlow' ? col(id) : 0x000000), emissiveIntensity: skin() === 'cellGlow' ? .35 : 0 }));
        const add = (id, geo, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], par = cell) => { const m = new T.Mesh(geo, M(id)); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); m.userData.id = id; (pm[id] = pm[id] || []).push(m); par.add(m); return m; };
        const sph = (r, w = 24) => new T.SphereGeometry(r, w, w);
        add('membrane', sph(3.2, 48)); add('cytoplasm', sph(2.95, 32)); add('nucleus', sph(.95, 32)); add('nucleus', sph(.3), [.3, .2, .5]);
        [[2, 1, .8], [-2, -.8, 1.2], [1, -1.8, -1.4], [-1.4, 1.6, -1.3]].forEach((p, i) => add('mito', sph(1, 16), p, [i, i * 2, 0], [.6, .26, .26]));
        [1.35, 1.5, 1.65].forEach((r, i) => { const g = new T.Group(); g.rotation.set(i * .9, i * .5, i * .3); cell.add(g); add('rer', new T.TorusGeometry(r, .07, 10, 48), [0, 0, 0], [0, 0, 0], [1, 1, 1], g); for (let j = 0; j < 22; j++) { const a = j / 22 * 6.283; add('ribo', sph(.07, 8), [r * Math.cos(a), r * Math.sin(a), .09], [0, 0, 0], [1, 1, 1], g); } });
        add('ser', new T.TorusKnotGeometry(.4, .08, 64, 8), [-1.7, .2, -1.7]);
        for (let i = 0; i < 4; i++) add('golgi', new T.TorusGeometry(.55 - i * .04, .09, 8, 32), [1.9, -.5 + i * .2, 1.5], [Math.PI / 2, 0, 0], [1, 1, .6]);
        [[-2, -1.5, 1], [2.2, 1.4, -.8], [-.6, -2.3, .6], [.4, 2.2, 1.4], [-2.3, .6, .2]].forEach(p => add('lyso', sph(.22, 12), p));
        for (let i = 0; i < 26; i++) { const p = new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(1.9 + Math.random() * .8); add('ribo', sph(.07, 8), [p.x, p.y, p.z]); }
        add('cent', new T.CylinderGeometry(.1, .1, .5, 12), [-1.1, 1.5, 1.3]); add('cent', new T.CylinderGeometry(.1, .1, .5, 12), [-1.1, 1.5, 1.3], [Math.PI / 2, 0, 0]);
        apply = () => { for (const k in mats) { const on = k === sel, base = skin() === 'cellGlow' ? .35 : 0; mats[k].emissive.set(on ? 0xffffff : (skin() === 'cellGlow' ? col(k) : 0x000000)); mats[k].emissiveIntensity = on ? .55 : base; } };
        const rs = () => { const w = Math.max(1, W.clientWidth), h = Math.max(1, W.clientHeight); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
        rs(); onResize = rs; addEventListener('resize', rs);
        const cv = R.domElement, pts = new Map(), ray = new T.Raycaster(); let moved = 0, pd = 0;
        cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; });
        cv.addEventListener('pointermove', e => {
          if (!pts.has(e.pointerId)) return; const o = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
          if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) cam.position.z = CV.clamp(cam.position.z * pd / d, 3.5, 14); pd = d; moved = 99; }
          else { const dx = e.clientX - o[0], dy = e.clientY - o[1]; cell.rotation.y += dx * .008; cell.rotation.x += dy * .008; moved += Math.abs(dx) + Math.abs(dy); }
        });
        cv.addEventListener('pointerup', e => {
          if (pts.size === 1 && moved < 6) {
            const r = cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: -(e.clientY - r.top) / r.height * 2 + 1 }, cam);
            const h = ray.intersectObject(cell, true).map(x => x.object.userData.id), o = h.filter(i => i !== 'membrane' && i !== 'cytoplasm');
            if (o.length) choose(o[0]); else if (h.includes('cytoplasm')) choose('cytoplasm'); else if (h.length) choose('membrane');
          }
          pts.delete(e.pointerId); pd = 0;
        });
        cv.addEventListener('pointercancel', e => { pts.delete(e.pointerId); pd = 0; });
        cv.addEventListener('wheel', e => { e.preventDefault(); cam.position.z = CV.clamp(cam.position.z + e.deltaY * .005, 3.5, 14); }, { passive: false });
        (function loop() { if (disposed) return; raf = requestAnimationFrame(loop); if (auto && !pts.size && !sel) cell.rotation.y += .003; R.render(scene, cam); })();
        window.__cell = { mode: '3d', choose };
      }
      function init2D() {
        W.innerHTML = '<canvas aria-label="Interactive animal cell diagram"></canvas><div class="hint">Interactive 2D diagram (WebGL unavailable) · click an organelle</div>';
        const cv = $('canvas', W), g = cv.getContext('2d'); let spots = [];
        const draw = () => {
          const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.max(1, W.clientWidth), h = Math.max(1, W.clientHeight); cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
          const sc = Math.min(w, h) * .39 / 300; g.save(); g.translate(w / 2, h / 2); g.scale(sc, sc);
          const glow = skin() === 'cellGlow'; g.shadowColor = glow ? '#67e8f9' : 'transparent'; g.shadowBlur = glow ? 30 : 0;
          g.fillStyle = '#142653'; g.strokeStyle = '#48d7d0'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 280, 220, 0, 0, 7); g.fill(); g.stroke(); g.shadowBlur = 0;
          g.fillStyle = '#193a69'; g.beginPath(); g.ellipse(0, 0, 265, 205, 0, 0, 7); g.fill(); spots = [];
          const add = (id, x, y, r, color) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = color; g.fill(); g.strokeStyle = id === sel ? '#fff' : '#9bb4dd'; g.lineWidth = id === sel ? 6 : 2; g.stroke(); spots.push({ id, x, y, r: r + 12 }); };
          for (let i = 0; i < 4; i++) { g.strokeStyle = P.rer[3]; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, 115 + i * 15, 90 + i * 12, i * .3, 0, 4.7); g.stroke(); }
          spots.push({ id: 'rer', x: 0, y: -125, r: 26 });
          add('nucleus', 0, 0, 75, P.nucleus[3]); add('mito', -155, -90, 27, P.mito[3]); add('mito', 150, 90, 27, P.mito[3]); add('golgi', 130, -95, 32, P.golgi[3]); add('lyso', -120, 100, 18, P.lyso[3]); add('cent', -80, -130, 15, P.cent[3]); add('ser', 70, 150, 20, P.ser[3]);
          for (let i = 0; i < 22; i++) { const a = i * 2.4; add('ribo', Math.cos(a) * 190, Math.sin(a) * 140, 4, P.ribo[3]); }
          g.restore();
        };
        apply = draw; onResize = draw; addEventListener('resize', draw);
        cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), sc = Math.min(W.clientWidth, W.clientHeight) * .39 / 300, x = (e.clientX - r.left - W.clientWidth / 2) / sc, y = (e.clientY - r.top - W.clientHeight / 2) / sc; const hit = spots.slice().reverse().find(o => Math.hypot(x - o.x, y - o.y) < o.r); if (hit) choose(hit.id); else choose(Math.hypot(x / 280, y / 220) < 1 ? 'cytoplasm' : 'membrane'); });
        window.__cell = { mode: '2d', choose };
        draw();
      }
      try { init3D(); } catch (err) { console.warn('3D unavailable, using 2D diagram:', err.message); if (renderer) { try { renderer.dispose(); } catch (e) { } } W.innerHTML = ''; init2D(); }
      return () => { disposed = true; cancelAnimationFrame(raf); if (onResize) removeEventListener('resize', onResize); if (renderer) { try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) { } } };
    }
  });

  /* ================= CELL CYCLE ================= */
  const PH = [['G1', .40, '#38bdf8', 'G1 phase (first gap)', 'The cell grows, performs its normal functions, makes RNA and proteins, and increases the number of organelles. Cells that stop dividing enter G0, a resting state; some can re-enter the cycle later.'],
  ['S', .25, '#8b5cf6', 'S phase (synthesis)', 'DNA is replicated. Each chromosome becomes two genetically identical sister chromatids joined at a centromere. Chromosome number stays the same (46 in humans) but there are now 92 chromatids.'],
  ['G2', .20, '#22d3ee', 'G2 phase (second gap)', 'The cell grows more, makes proteins needed for division, checks the copied DNA and prepares the machinery for mitosis.'],
  ['M', .15, '#f472b6', 'M phase (mitosis + cytokinesis)', 'Mitosis divides the nucleus (prophase, metaphase, anaphase, telophase). Cytokinesis divides the cytoplasm into two daughter cells.']];
  const CP = [[.40, 'G1 checkpoint', 'Checks cell size, nutrients, growth signals and DNA condition before the cell commits to copying its DNA.'],
  [.85, 'G2 checkpoint', 'Checks that DNA replication is complete and that DNA is not damaged. It can delay division if there is a problem.'],
  [.96, 'Spindle checkpoint', 'Checks that every chromosome is properly attached to spindle microtubules before sister chromatids separate. The cell waits if not.']];

  CV.register({
    id: 'cycle', title: 'The Cell Cycle', icon: '🔄', short: 'Cycle',
    render(el) {
      const S = CV.S(), seen = new Set();
      const pt = (f, r) => { const a = (f * 360 - 90) * Math.PI / 180; return [(110 + r * Math.cos(a)).toFixed(1), (110 + r * Math.sin(a)).toFixed(1)]; };
      let acc = 0, h = '';
      PH.forEach((p, i) => { const a = acc, b = acc + p[1] - .008; acc += p[1]; const s = pt(a, 86), e = pt(b, 86), m = pt((a + b) / 2, 86); h += '<path data-c="' + i + '" d="M' + s + ' A86 86 0 ' + (p[1] > .5 ? 1 : 0) + ' 1 ' + e + '" fill="none" stroke="' + p[2] + '" stroke-width="26" style="cursor:pointer" tabindex="0" role="button" aria-label="' + p[3] + '"/><text x="' + m[0] + '" y="' + (+m[1] + 4) + '" text-anchor="middle" fill="#070b1f" font-weight="800" font-size="12" pointer-events="none">' + p[0] + '</text>'; });
      CP.forEach((c, i) => { const p = pt(c[0], 86); h += '<g data-k="' + i + '" style="cursor:pointer" tabindex="0" role="button" aria-label="' + c[1] + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#070b1f" stroke="#fff" stroke-width="2"/><text x="' + p[0] + '" y="' + (+p[1] + 4) + '" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" pointer-events="none">!</text></g>'; });
      h += '<text x="110" y="104" text-anchor="middle" fill="currentColor" opacity=".7" font-size="9">Interphase</text><text x="110" y="117" text-anchor="middle" fill="currentColor" opacity=".7" font-size="9">= G1 + S + G2</text><text x="110" y="214" text-anchor="middle" fill="currentColor" opacity=".5" font-size="6.5">segment sizes are illustrative</text>';
      el.innerHTML = '<div class="eyebrow">Lesson 2</div><h1>The Cell <span class="grad-text">Cycle</span></h1><p class="mu" style="max-width:68ch">An ordered series of events: the cell grows, copies its DNA, and divides. Interphase is preparation, not inactivity. Select a phase or a checkpoint (!).</p>' +
        '<div class="grid g2" style="margin-top:16px"><div class="card center"><svg id="ring" viewBox="0 0 220 220" style="max-width:380px;width:100%">' + h + '</svg></div><div class="stack"><div class="card" id="cinfo"></div><div id="lp"></div></div></div>' +
        '<div class="grid g2" style="margin-top:18px"><div class="card"><h3>DNA replication demo</h3><p class="mu sm">Chromosome number vs. DNA amount. Press the button for S phase.</p><svg viewBox="0 0 240 120" id="rep" style="width:100%;max-height:150px"></svg><div class="row sp"><button class="btn pri" id="repb">Copy the DNA (S phase)</button><span class="tag a" id="repc"></span></div><p class="sm" id="reptx"></p></div>' +
        '<div class="card"><h3>Chromosome &amp; chromatid counter</h3><p class="mu sm">Pick a diploid number and a point in the cycle.</p><div class="row"><label>2n = <select id="cn">' + [4, 6, 8, 46].map(n => '<option>' + n + '</option>').join('') + '</select></label><label>Stage <select id="cs"></select></label></div><div class="grid g3" style="margin-top:12px" id="cres"></div><p class="sm mu" id="cnote" style="margin-top:8px"></p></div></div>' +
        '<div class="card" style="margin-top:18px"><div class="eyebrow">Check yourself</div><div id="cq"></div></div>';
      const show = (t, x, key) => { $('#cinfo', el).innerHTML = '<h3>' + t + '</h3><p>' + x + '</p>'; if (key) { seen.add(key); if (seen.size >= 7 && !S.labs['sim-cycle']) { S.labs['sim-cycle'] = 1; CV.award('sim-cycle', 15, 'Cell cycle explored'); $('#lp', el).innerHTML = CV.lessonPanel('cycle'); } } };
      show('Start here', 'Click G1, S, G2 or M on the ring, and each checkpoint marked “!”. Explore all four phases and three checkpoints to tick off the simulation step.');
      $('#lp', el).innerHTML = CV.lessonPanel('cycle');
      const act = t => { const c = t.closest('[data-c]'), k = t.closest('[data-k]'); if (k) show(CP[k.dataset.k][1], CP[k.dataset.k][2], 'k' + k.dataset.k); else if (c) show(PH[c.dataset.c][3], PH[c.dataset.c][4], 'c' + c.dataset.c); };
      $('#ring', el).addEventListener('click', e => act(e.target)); $('#ring', el).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e.target); } });
      let rep = 0; const rg = $('#rep', el);
      const drawRep = () => {
        const arm = (x, c) => '<path d="M' + x + ' 20 L' + x + ' 100" stroke="' + c + '" stroke-width="12" stroke-linecap="round"/>'; let s = '';
        [60, 120, 180].forEach((x, i) => { const c = ['#38bdf8', '#f472b6', '#38bdf8'][i]; s += rep ? '<g transform="translate(-8,0)">' + arm(x, c) + '</g><g transform="translate(8,0)">' + arm(x, c) + '</g><circle cx="' + x + '" cy="60" r="5" fill="#fff"/>' : arm(x, c) + '<circle cx="' + x + '" cy="60" r="4" fill="#fff"/>'; });
        rg.innerHTML = s; $('#repc', el).textContent = rep ? '3 chromosomes · 6 chromatids' : '3 chromosomes · 3 chromatids';
        $('#reptx', el).textContent = rep ? 'After S phase each chromosome is two identical sister chromatids joined at the centromere (white dot). The chromosome count did not change.' : 'Before S phase: each chromosome is a single DNA molecule (one chromatid).'; $('#repb', el).textContent = rep ? 'Undo' : 'Copy the DNA (S phase)';
      };
      $('#repb', el).onclick = () => { rep ^= 1; drawRep(); }; drawRep();
      const STG = [['G1 (before S)', n => [n, n, 1], 'Each chromosome is a single chromatid.'], ['After S phase / G2', n => [n, 2 * n, 1], 'DNA doubled; chromosome number unchanged.'], ['Mitosis · metaphase', n => [n, 2 * n, 1], 'Chromosomes line up; each has two sister chromatids.'], ['Mitosis · anaphase', n => [2 * n, 2 * n, 1], 'Separated chromatids are counted as chromosomes: twice as many chromosomes in the cell.'], ['After mitosis (each daughter cell)', n => [n, n, 2], 'Two cells, each 2n.'], ['After meiosis I (each cell)', n => [n / 2, n, 2], 'Two haploid cells; chromosomes still have two chromatids.'], ['After meiosis II (each cell)', n => [n / 2, n / 2, 4], 'Four haploid cells with single-chromatid chromosomes.']];
      $('#cs', el).innerHTML = STG.map((s, i) => '<option value="' + i + '">' + s[0] + '</option>').join('');
      const cnt = () => { const n = +$('#cn', el).value, s = STG[+$('#cs', el).value], r = s[1](n); $('#cres', el).innerHTML = [['Chromosomes', r[0]], ['Chromatids', r[1]], ['Cells', r[2]]].map(x => '<div class="stat"><b>' + x[1] + '</b><span>' + x[0] + '</span></div>').join(''); $('#cnote', el).textContent = s[2] + (/each/.test(s[0]) ? ' Counts are per cell.' : ''); };
      $('#cn', el).onchange = $('#cs', el).onchange = cnt; cnt();
      CV.mcq($('#cq', el), { q: 'A human cell has 46 chromosomes in G1. After S phase it has…', o: ['46 chromosomes and 92 chromatids', '92 chromosomes and 92 chromatids', '23 chromosomes and 46 chromatids', '46 chromosomes and 46 chromatids'], a: 0, e: 'Copying DNA creates sister chromatids but does not change the chromosome count.' }, ok => { if (ok) CV.award('cycle-q', 10, 'Correct'); });
    }
  });

  /* ================= DIVISION SIMULATIONS (canvas) ================= */
  const COL = ['#38bdf8', '#f472b6', '#38bdf8', '#f472b6'], BASE = [54, 54, 34, 34], P2 = Math.PI / 2;
  const H = [[-50, -28], [38, -36], [-34, 40], [50, 26]], A = [.5, -.7, 1.9, .2];
  const eight = f => { const a = []; for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) a.push(f(k, j)); return a; };
  const inter = () => eight((k, j) => [300 + H[k][0] + j * 5, 180 + H[k][1] + j * 5, A[k] + j * .9, .55, 2, 0, 0]);
  const C1 = [300, 180, 140, 105], N1 = a => [[300, 180, 66, a], [300, 180, 66, 0]], NN = a => [[300, 180, 66, a], [300, 180, 66, 0], [300, 180, 66, 0], [300, 180, 66, 0]];
  const MIT = [
    { n: 'Interphase (after S)', ch: inter(), cells: [C1, C1], nuc: N1(1), s: '1 cell · 2n = 4', cnt: '4 chromosomes · 8 chromatids', t: ['G1, S and G2. DNA is copied in S phase.', 'Chromatin is loose and thread-like inside the nucleus.', 'Each chromosome now has 2 identical sister chromatids.'] },
    { n: 'Prophase', ch: eight((k, j) => [300 + H[k][0] * 1.1 + (j ? 3 : -3), 180 + H[k][1] * 1.1, A[k] + (j ? .15 : -.15), 1, 6, 0, 0]), cells: [C1, C1], nuc: N1(.3), s: '1 cell · 2n = 4', cnt: '4 chromosomes · 8 chromatids', t: ['Chromatin condenses into visible chromosomes, each with two sister chromatids.', 'The nuclear envelope starts to break down (prometaphase).', 'Centrosomes move to opposite poles and the spindle starts to form.'] },
    { n: 'Metaphase', ch: eight((k, j) => [300 + (j ? 4 : -4), 180 + (k - 1.5) * 40, P2, 1, 6, 0, 0]), cells: [C1, C1], nuc: N1(0), s: '1 cell · chromosomes at the metaphase plate', cnt: '4 chromosomes · 8 chromatids', t: ['Chromosomes line up individually at the cell equator (metaphase plate).', 'Spindle microtubules attach to kinetochores from opposite poles.', 'The spindle checkpoint makes sure every chromosome is attached.'] },
    { n: 'Anaphase', ch: eight((k, j) => [300 + (j ? 112 : -112), 180 + (k - 1.5) * 40, P2, 1, 6, j ? 10 : -10, 0]), cells: [[300, 180, 150, 100], [300, 180, 150, 100]], nuc: N1(0), s: 'Cell elongates · 8 chromosomes (4 per pole)', cnt: '8 chromosomes · 8 chromatids (4 per pole)', t: ['Cohesin is released; sister chromatids separate and are pulled to opposite poles.', 'Each separated chromatid is now counted as an individual chromosome.', 'The cell elongates as the spindle lengthens.'] },
    { n: 'Telophase', ch: eight((k, j) => [300 + (j ? 95 : -95), 180 + (k - 1.5) * 30, P2, .6, 3, 0, 0]), cells: [[240, 180, 100, 100], [360, 180, 100, 100]], nuc: [[205, 180, 52, 1], [395, 180, 52, 1]], s: 'Two nuclei forming', cnt: '4 chromosomes at each pole', t: ['Chromosomes reach the poles and decondense into chromatin.', 'New nuclear envelopes form around the two chromosome sets.', 'The spindle breaks down.'] },
    { n: 'Cytokinesis', ch: eight((k, j) => [300 + (j ? 80 : -80), 180 + (k - 1.5) * 26, A[k], .5, 2, 0, 0]), cells: [[220, 180, 70, 95], [380, 180, 70, 95]], nuc: [[220, 180, 50, 1], [380, 180, 50, 1]], s: '2 daughter cells · each 2n = 4', cnt: '2 cells · each 4 chromosomes, 4 chromatids', t: ['The cytoplasm divides. Animal cells pinch in with a cleavage furrow; plant cells build a cell plate.', 'Result: two cells with the same chromosome number and nearly identical genetic information.', 'Mitosis preserves chromosome number; it does not halve it.'] }];
  const OFF1 = [[-15, -9], [9, 15], [-15, -9], [9, 15]], CX1 = [250, 250, 350, 350], Y1 = [130, 130, 235, 235], OFF2 = [[-24, -16], [16, 24], [16, 24], [-24, -16]], YT = [110, 110, 250, 250], X3 = [204, 396, 396, 204], COLX = [180, 420, 420, 180], Y4 = [125, 125, 235, 235], P5 = [[150, 140], [390, 150], [450, 215], [215, 225]], A5 = [.5, .3, -.5, -.6], X6 = [140, 380, 460, 220], OFFB = [-22, -22, 22, 22];
  const rc = (k, j) => (k === 0 && j === 1) || (k === 1 && j === 0) ? 1 : 0, CC = c => [c, c, c, c], S4 = [[180, 180, 100, 100], [420, 180, 100, 100], [180, 180, 100, 100], [420, 180, 100, 100]];
  const NH = a => [[180, 180, 52, a], [420, 180, 52, a], [180, 180, 52, 0], [420, 180, 52, 0]];
  const MEI = [
    { n: 'Interphase (after S)', ch: inter(), cells: CC(C1), nuc: NN(1), s: '1 cell · 2n = 4', cnt: '4 chromosomes · 8 chromatids', t: ['DNA is replicated once, as in mitosis.', 'Each chromosome has 2 sister chromatids.'] },
    { n: 'Prophase I', ch: eight((k, j) => [CX1[k] + OFF1[k][j], Y1[k], P2, 1, 6, 0, rc(k, j)]), cells: CC(C1), nuc: NN(.3), s: 'Homologous pairs form tetrads', cnt: '2 tetrads · 4 chromosomes · 8 chromatids', t: ['Homologous chromosomes pair up (synapsis) to form tetrads (four chromatids).', 'Crossing over: non-sister chromatids exchange DNA at chiasmata. Watch the colours swap.', 'The nuclear envelope breaks down.'] },
    { n: 'Metaphase I', ch: eight((k, j) => [300 + OFF2[k][j], YT[k], P2, 1, 6, 0, rc(k, j)]), cells: CC(C1), nuc: NN(0), s: 'Homologous pairs at the equator', cnt: '2 tetrads at the equator', t: ['Homologous pairs (not single chromosomes) line up at the equator.', 'Each homolog faces a different pole.', 'The orientation of each pair is random: independent assortment (the short pair is flipped compared with Prophase I).'] },
    { n: 'Anaphase I', ch: eight((k, j) => [X3[k] + (j ? 4 : -4), YT[k], P2, 1, 6, X3[k] < 300 ? -8 : 8, rc(k, j)]), cells: CC([300, 180, 152, 100]), nuc: NN(0), s: 'Homologs separate · sister chromatids stay together', cnt: '2 chromosomes per pole · 4 chromatids per pole', t: ['Homologous chromosomes are pulled to opposite poles.', 'Sister chromatids remain joined: this is the reduction division.'] },
    { n: 'Telophase I & cytokinesis', ch: eight((k, j) => [COLX[k] + (j ? 4 : -4), Y4[k], P2, .85, 5, 0, rc(k, j)]), cells: S4, nuc: NH(.5), s: '2 haploid cells · n = 2', cnt: '2 cells · each 2 chromosomes, 4 chromatids', t: ['Two haploid cells form. Each has one chromosome from every homologous pair.', 'Each chromosome still has two (now different) chromatids.', 'There is no DNA replication before meiosis II.'] },
    { n: 'Prophase II', ch: eight((k, j) => [P5[k][0] + (j ? 3 : -3), P5[k][1], A5[k] + (j ? .15 : -.15), 1, 6, 0, rc(k, j)]), cells: S4, nuc: NH(0), s: '2 haploid cells', cnt: '2 cells · each 2 chromosomes, 4 chromatids', t: ['A new spindle forms in each haploid cell.', 'No S phase: DNA is not replicated again.'] },
    { n: 'Metaphase II', ch: eight((k, j) => [X6[k], 180 + (j ? 4 : -4), 0, 1, 6, 0, rc(k, j)]), cells: S4, nuc: NH(0), s: 'Chromosomes line up individually in each cell', cnt: '2 cells · each 2 chromosomes at the equator', t: ['Chromosomes line up individually at each cell’s equator, like mitosis.'] },
    { n: 'Anaphase II', ch: eight((k, j) => [X6[k], 180 + (j ? 60 : -60), 0, 1, 6, j ? -10 : 10, rc(k, j)]), cells: [[180, 180, 100, 112], [420, 180, 100, 112], [180, 180, 100, 112], [420, 180, 100, 112]], nuc: NH(0), s: 'Sister chromatids separate', cnt: '2 cells · each 4 chromosomes (2 per pole)', t: ['Sister chromatids separate and move to opposite poles.'] },
    { n: 'Telophase II & cytokinesis', ch: eight((k, j) => [COLX[k] + OFFB[k], j ? 260 : 100, P2, .55, 3, 0, rc(k, j)]), cells: [[180, 100, 88, 68], [420, 100, 88, 68], [180, 260, 88, 68], [420, 260, 88, 68]], nuc: [[180, 100, 40, .5], [420, 100, 40, .5], [180, 260, 40, .5], [420, 260, 40, .5]], s: '4 haploid cells · n = 2 · genetically varied', cnt: '4 cells · each 2 chromosomes, 2 chromatids', t: ['Four haploid cells form, each with one chromosome of every type.', 'They differ from each other because of crossing over and independent assortment.', 'In animals these become sperm or egg cells (or their precursors).'] }];
  const lerp = (a, b, e) => a + (b - a) * e, mix = (a, b, e) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], e)) : lerp(a, b, e), sm = x => { x = CV.clamp(x, 0, 1); return x * x * (3 - 2 * x); };

  function sim(root, ST, onAll) {
    root.innerHTML = '<canvas class="sim" width="1200" height="720" aria-label="Cell division animation"></canvas><div class="row" style="margin:12px 0"><button class="btn sm" data-a="rep">⟲ Replay</button><button class="btn sm" data-a="prev">◀ Prev</button><button class="btn pri sm" data-a="play">▶ Play</button><button class="btn sm" data-a="next">Next ▶</button><select aria-label="Speed"><option value="1">Normal speed</option><option value=".5">Slow</option><option value="2">Fast</option></select></div><input type="range" min="0" max="' + (ST.length - 1) + '" step=".01" value="0" aria-label="Stage position"><div class="stagebtns" style="margin:10px 0">' + ST.map((s, i) => '<button data-i="' + i + '">' + s.n + '</button>').join('') + '</div><div class="card flat info"></div>';
    const cv = $('canvas', root), g = cv.getContext('2d'), N = ST.length, pb = $('[data-a=play]', root), rg = $('input', root), info = $('.info', root), visited = new Set();
    let t = 0, play = false, sp = 1, last = 0, raf = 0, dead = false;
    function draw() {
      const i = Math.min(Math.floor(t), N - 2), f = t >= N - 1 ? 1 : t - i, e = sm((f - .25) / .75), a = ST[i], b = ST[i + 1], ch = mix(a.ch, b.ch, e), cells = mix(a.cells, b.cells, e), nuc = mix(a.nuc, b.nuc, e), idx = e >= .5 ? i + 1 : i;
      g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 600, 360); g.lineWidth = 4; g.strokeStyle = '#22d3ee';
      g.fillStyle = '#0d1840'; cells.forEach(c => { g.beginPath(); g.ellipse(c[0], c[1], c[2], c[3], 0, 0, 6.283); g.fill(); g.stroke(); });
      nuc.forEach(n => { if (n[3] > .01) { g.beginPath(); g.arc(n[0], n[1], n[2], 0, 6.283); g.fillStyle = 'rgba(139,92,246,' + n[3] * .22 + ')'; g.fill(); g.strokeStyle = 'rgba(196,181,253,' + n[3] + ')'; g.lineWidth = 2; g.stroke(); } });
      ch.forEach((c, q) => {
        const k = q >> 1, [x, y, an, m, w, bd, r] = c, L = BASE[k] * m / 2, ux = Math.cos(an), uy = Math.sin(an), nx = -Math.sin(an) * bd, ny = Math.cos(an) * bd;
        const p1 = [x + ux * L + nx, y + uy * L + ny], p2 = [x - ux * L + nx, y - uy * L + ny]; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = COL[k];
        g.beginPath(); g.moveTo(...p1); g.lineTo(x, y); g.lineTo(...p2); g.stroke();
        if (r > .02) { g.globalAlpha = Math.min(1, r); g.strokeStyle = COL[k ^ 1]; g.beginPath(); g.moveTo(...p1); g.lineTo(x, y); g.stroke(); g.globalAlpha = 1; }
        if (w > 3) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, w / 2, 0, 6.283); g.fill(); }
      });
      const s = ST[idx]; info.innerHTML = '<h3>' + s.n + '</h3><p class="tag a" style="margin-bottom:8px">' + s.s + '</p><p class="sm mu" style="margin:0 0 6px">Count: <b style="color:var(--tx)">' + s.cnt + '</b></p><ul style="margin:.3em 0;padding-left:1.2em">' + s.t.map(x => '<li>' + x + '</li>').join('') + '</ul>';
      rg.value = t; $$('.stagebtns button', root).forEach((bt, j) => bt.classList.toggle('on', j === idx)); pb.textContent = play ? '⏸ Pause' : '▶ Play';
      visited.add(idx); if (visited.size === N && onAll) { const f2 = onAll; onAll = null; f2(); }
    }
    function tick(now) { if (dead) return; raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (play) { t += dt * sp * .35; if (t >= N - 1) { t = N - 1; play = false; } draw(); } }
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'play') { if (!play && t >= N - 1) t = 0; play = !play; } else if (a === 'rep') { t = 0; play = true; } else if (a === 'prev') { play = false; t = Math.max(0, Math.round(t) - 1); } else if (a === 'next') { play = false; t = Math.min(N - 1, Math.round(t) + 1); } else if (b.dataset.i) { play = false; t = +b.dataset.i; } draw();
    });
    rg.oninput = () => { play = false; t = +rg.value; draw(); }; $('select', root).onchange = e => sp = +e.target.value;
    draw(); raf = requestAnimationFrame(tick);
    return () => { dead = true; cancelAnimationFrame(raf); };
  }

  const FACT = {
    mitosis: ['Chromosome number: 2n → 2n', 'One nuclear division', 'Two daughter cells', 'Nearly identical genetic information'],
    meiosis: ['Chromosome number: 2n → n', 'Two nuclear divisions', 'Usually four haploid cells', 'Genetically varied (crossing over + independent assortment)']
  };
  CV.SIMQ = {
    mitosis: { q: 'A 2n = 4 cell is in anaphase of mitosis. How many chromosomes are there in the whole cell?', o: ['4', '8', '2', '16'], a: 1, e: 'Sister chromatids have separated, and each is now counted as a chromosome: 8 chromosomes, 4 per pole.' },
    meiosis: { q: 'What separates in anaphase I of meiosis?', o: ['Sister chromatids', 'Homologous chromosomes', 'Nuclear envelopes', 'Cell walls'], a: 1, e: 'Anaphase I separates homologous chromosomes (the reduction division). Sister chromatids separate in anaphase II.' }
  };
  const mk = (id, title, ST, intro, extra) => CV.register({
    id, title, icon: id === 'mitosis' ? '🧬' : '✨', short: title,
    render(el) {
      const S = CV.S();
      el.innerHTML = '<div class="eyebrow">Lesson ' + (id === 'mitosis' ? 3 : 4) + '</div><h1>' + title + ' <span class="grad-text">simulator</span></h1><p class="mu" style="max-width:70ch">' + intro + '</p>' +
        '<div class="grid g21" style="margin-top:16px"><div class="card"><div id="sim"></div></div><div class="stack"><div class="card"><h3>At a glance</h3><ul class="sm" style="padding-left:1.1em;margin:0">' + FACT[id].map(f => '<li>' + f + '</li>').join('') + '</ul></div><div id="lp"></div><div class="card"><div class="eyebrow">Next step</div><p class="sm mu">Now do it yourself: drag the chromosomes into place in the Chromosome Studio.</p><a class="btn pri" href="#/studio?tab=' + id + '">Open Chromosome Studio →</a></div></div></div>' + extra;
      $('#lp', el).innerHTML = CV.lessonPanel(id);
      const stop = sim($('#sim', el), ST, () => { S.labs['sim-' + id] = 1; CV.award('sim-' + id, 15, 'Simulation explored'); $('#lp', el).innerHTML = CV.lessonPanel(id); });
      CV.mcq($('#sq', el), CV.SIMQ[id], ok => { if (ok) CV.award('simq-' + id, 10, 'Correct'); });
      return stop;
    }
  });
  mk('mitosis', 'Mitosis', MIT, 'Step through prophase, metaphase, anaphase, telophase and cytokinesis. Use the slider to scrub the animation and watch how the chromosome and chromatid counts change. View every stage to tick off the simulation step.', '<div class="card" style="margin-top:18px"><div class="eyebrow">Check yourself</div><div id="sq"></div></div>');
  mk('meiosis', 'Meiosis', MEI, 'Meiosis I separates homologous chromosomes; meiosis II separates sister chromatids. Watch crossing over in Prophase I (colours swap) and the random orientation in Metaphase I.', '<div class="card" style="margin-top:18px"><div class="eyebrow">Check yourself</div><div id="sq"></div></div><div class="card" style="margin-top:18px"><h3>Mitosis vs. meiosis</h3><div class="tblwrap"><table class="tbl"><thead><tr><th>Feature</th><th>Mitosis</th><th>Meiosis</th></tr></thead><tbody><tr><td>Nuclear divisions</td><td>One</td><td>Two</td></tr><tr><td>Homolog pairing</td><td>No synapsis</td><td>Yes, Prophase I</td></tr><tr><td>Products</td><td>Usually 2 cells</td><td>Usually 4 cells</td></tr><tr><td>Chromosome number</td><td>Maintained</td><td>Halved</td></tr><tr><td>Genetic similarity</td><td>Very similar</td><td>Varied</td></tr></tbody></table></div></div>');
})();
