/* Chromosome Studio: drag chromosomes through every stage of mitosis and meiosis, plus the Stage Sorter. */
(function () {
  'use strict';
  const CV = window.CV, $ = CV.$, $$ = CV.$$, esc = CV.esc;
  const B = CV.COL.blue, Pk = CV.COL.pink;
  const BASE = [{ id: 'LB', pair: 'L', L: 30, col: B, tag: 'long' }, { id: 'LP', pair: 'L', L: 30, col: Pk, tag: 'long' }, { id: 'SB', pair: 'S', L: 20, col: B, tag: 'short' }, { id: 'SP', pair: 'S', L: 20, col: Pk, tag: 'short' }];
  const wall = (cx, cy, rx, ry) => '<ellipse class="cellwall" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/>';
  const spindle = (x1, x2, ys, y0 = 170) => '<g stroke="#fbbf24" stroke-width="1.4" opacity=".4">' + ys.map(y => '<path d="M' + x1 + ' ' + y0 + ' L' + x2 + ' ' + y + '"/>').join('') + '</g>';
  const spindleV = (cx, y1, y2, xs) => '<g stroke="#fbbf24" stroke-width="1.4" opacity=".4">' + xs.map(x => '<path d="M' + cx + ' ' + y1 + ' L' + x + ' ' + y2 + '"/>').join('') + '</g>';
  const nuc = (cx, cy, r, dash) => '<circle class="nuc" cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + (dash ? '' : ' style="stroke-dasharray:none"') + '/>';
  const lab = (x, y, t) => '<text x="' + x + '" y="' + y + '" class="zlabel" style="font-size:11px">' + t + '</text>';
  const EQ = [[300, 70], [300, 132], [300, 194], [300, 256]];
  const SPOS = [[262, 140], [342, 145], [272, 205], [335, 205]];
  const scat = [[190, 85], [410, 95], [205, 255], [400, 245]];

  /* ---------- stage definitions ---------- */
  function replicateStage(mode) {
    return {
      n: 'S phase: copy the DNA', task: 'Before dividing, every chromosome must be copied. <b>Click each chromosome</b> to replicate it during S phase.',
      hint: 'Tap a chromosome (or press Enter on it). Each one becomes two sister chromatids joined at the centromere.',
      counts: '4 chromosomes · 8 chromatids (2n = 4)', explain: 'In S phase every chromosome is copied into two genetically identical <b>sister chromatids</b> joined at a centromere. The chromosome count stays at 4 even though there are now 8 chromatids. DNA is copied in S phase, not during mitosis or meiosis.',
      setup(c, b) {
        b.bg(wall(300, 170, 270, 155) + nuc(300, 170, 92, false) + lab(300, 30, 'Interphase · G1 → S'));
        b.zones.clear(); c.chr.forEach((h, i) => { c.cols[h.id] = [h.col, h.col, h.col, h.col]; b.item({ id: h.id, x: SPOS[i][0], y: SPOS[i][1], kind: 'I', L: h.L * .8, cols: [h.col, h.col], fixed: true, label: 'Chromosome ' + h.tag + ' ' + (h.col === B ? 'blue' : 'pink') + ' (click to replicate)', tag: h.tag, onTap(it) { if (it.kind === 'X') return; it.kind = 'X'; it.cols = c.cols[it.id]; b.draw(it); b.onMsg('Copied! Two identical sister chromatids joined at a centromere.', 'good'); b.onChange(it); } }); });
      },
      done: (c, b) => [...b.items.values()].every(i => i.kind === 'X'), rule: () => true
    };
  }

  const MITOSIS = [
    replicateStage('mitosis'),
    {
      n: 'Prophase', task: 'Chromosomes have condensed. Drag the <b>two centrosomes</b> to opposite poles so the spindle can form.', hint: 'Drop one centrosome in each pole zone (left and right).',
      counts: '4 chromosomes · 8 chromatids', explain: 'In <b>prophase</b> chromatin condenses into visible chromosomes (each with two sister chromatids), centrosomes move toward opposite poles, the spindle begins to form and the nuclear envelope breaks down (often called prometaphase).',
      setup(c, b) {
        b.bg(wall(300, 170, 270, 155) + nuc(300, 170, 92, true) + lab(300, 30, 'Prophase'));
        b.zone({ id: 'pL', x: 20, y: 90, w: 110, h: 160, label: 'Pole', cap: 1, slots: [[75, 170]] }); b.zone({ id: 'pR', x: 470, y: 90, w: 110, h: 160, label: 'Pole', cap: 1, slots: [[525, 170]] });
        c.chr.forEach((h, i) => b.item({ id: h.id, x: SPOS[i][0], y: SPOS[i][1], kind: 'X', L: h.L, cols: c.cols[h.id], fixed: true, label: 'Condensed chromosome' }));
        b.item({ id: 'c1', x: 288, y: 90, kind: 'C', label: 'Centrosome 1' }); b.item({ id: 'c2', x: 312, y: 90, kind: 'C', label: 'Centrosome 2' });
      },
      rule: (it, z, b) => b.inZone(z).length ? 'One centrosome per pole. Put this one at the other pole.' : true,
      done: (c, b) => b.inZone('pL').length === 1 && b.inZone('pR').length === 1,
      after: (c, b) => b.bg(wall(300, 170, 270, 155) + spindle(75, 300, [110, 150, 190, 230]) + spindle(525, 300, [110, 150, 190, 230]) + lab(300, 30, 'Prophase: nuclear envelope breaking down'))
    },
    {
      n: 'Metaphase', task: 'Spindle fibres attach to every chromosome. Drag <b>all four chromosomes</b> to the equator (the metaphase plate).', hint: 'Chromosomes line up individually on the dashed equator strip in the middle of the cell.',
      counts: '4 chromosomes · 8 chromatids (at the equator)', explain: 'In <b>metaphase</b> chromosomes line up individually at the metaphase plate. Kinetochore microtubules attach from opposite poles, and the spindle checkpoint checks that attachment is correct before anaphase.',
      setup(c, b) {
        b.bg(wall(300, 170, 270, 155) + spindle(40, 300, [60, 120, 180, 240, 290]) + spindle(560, 300, [60, 120, 180, 240, 290]) + '<circle cx="40" cy="170" r="9" fill="#fde68a"/><circle cx="560" cy="170" r="9" fill="#fde68a"/>' + lab(300, 30, 'Metaphase'));
        b.zone({ id: 'pL', x: 20, y: 90, w: 80, h: 160, label: 'Pole', cap: 0 }); b.zone({ id: 'pR', x: 500, y: 90, w: 80, h: 160, label: 'Pole', cap: 0 });
        b.zone({ id: 'eq', x: 268, y: 36, w: 64, h: 268, label: 'Equator', slots: EQ });
        c.chr.forEach((h, i) => b.item({ id: h.id, x: scat[i][0], y: scat[i][1], kind: 'X', L: h.L, cols: c.cols[h.id], label: 'Chromosome ' + h.tag }));
      },
      rule: (it, z) => z === 'eq' ? true : z.startsWith('p') ? 'Not yet! Sister chromatids only separate and move to the poles in anaphase. In metaphase chromosomes line up at the equator.' : 'Drop it on the equator strip.',
      done: (c, b) => b.inZone('eq').length === 4
    },
    {
      n: 'Anaphase', task: 'Click <b>Release cohesin</b>. Then drag every sister chromatid to a pole: the two chromatids of each chromosome go to <b>opposite</b> poles.', hint: 'Each chromosome splits into two chromatids. Send one to the left pole and its sister to the right pole.',
      counts: '8 chromosomes · 8 chromatids (4 at each pole)', explain: 'In <b>anaphase</b> cohesin is released and sister chromatids separate and are pulled to opposite poles. Once separated, each chromatid is counted as an individual chromosome, so the cell briefly has 8 chromosomes. Each pole gets one copy of every chromosome.',
      action: { label: '⚡ Release cohesin', fn(c, b) { c.chr.forEach(h => { const x = b.items.get(h.id); const [c0, c1, c2, c3] = c.cols[h.id]; const y = x.y; b.remove(h.id); b.item({ id: h.id + '1', x: 290, y, kind: 'I', L: h.L, cols: [c0, c2], pair: h.id, label: 'Sister chromatid' }); b.item({ id: h.id + '2', x: 310, y, kind: 'I', L: h.L, cols: [c1, c3], pair: h.id, label: 'Sister chromatid' }); }); b.locked = false; b.onMsg('Cohesin released! Now drag each chromatid to a pole.', 'info'); b.bg(wall(300, 170, 270, 155) + spindle(40, 300, [60, 120, 180, 240, 290]) + spindle(560, 300, [60, 120, 180, 240, 290]) + lab(300, 30, 'Anaphase')); } },
      setup(c, b) {
        b.bg(wall(300, 170, 270, 155) + spindle(40, 300, [60, 120, 180, 240, 290]) + spindle(560, 300, [60, 120, 180, 240, 290]) + lab(300, 30, 'Anaphase (chromatids still joined)'));
        b.zone({ id: 'pL', x: 20, y: 60, w: 150, h: 220, label: 'Left pole', slots: [[60, 115], [120, 115], [60, 225], [120, 225]] }); b.zone({ id: 'pR', x: 430, y: 60, w: 150, h: 220, label: 'Right pole', slots: [[480, 115], [540, 115], [480, 225], [540, 225]] });
        c.chr.forEach((h, i) => b.item({ id: h.id, x: EQ[i][0], y: EQ[i][1], kind: 'X', L: h.L, cols: c.cols[h.id], fixed: true, label: 'Chromosome' })); b.locked = true;
      },
      rule: (it, z, b) => (z === 'pL' || z === 'pR') ? (b.inZone(z).some(o => o.pair === it.pair) ? 'These are sister chromatids. They must go to OPPOSITE poles so both daughter cells get a full set.' : true) : 'Drop it in one of the pole zones.',
      done: (c, b) => b.inZone('pL').length === 4 && b.inZone('pR').length === 4
    },
    {
      n: 'Telophase', task: 'Chromosomes have reached the poles. Drag a <b>nuclear envelope</b> around each group.', hint: 'Place one nuclear envelope at the left pole and one at the right.',
      counts: '4 chromosomes at each pole', explain: 'In <b>telophase</b> chromosomes arrive at the poles and begin to decondense, new nuclear envelopes form around the two chromosome sets, and the spindle breaks down.',
      setup(c, b) {
        b.bg(wall(300, 170, 285, 140) + lab(300, 30, 'Telophase'));
        b.zone({ id: 'nL', x: 20, y: 60, w: 160, h: 220, label: 'Left pole', cap: 1, slots: [[100, 170]] }); b.zone({ id: 'nR', x: 420, y: 60, w: 160, h: 220, label: 'Right pole', cap: 1, slots: [[500, 170]] });
        const col = []; c.chr.forEach(h => { col.push([h.L, h.col]); });
        [[70, 135], [130, 135], [70, 205], [130, 205]].forEach((p, i) => b.item({ id: 'tl' + i, x: p[0], y: p[1], kind: 'I', L: c.chr[i].L * .7, cols: [c.chr[i].col, c.chr[i].col], fixed: true, label: 'Chromosome' }));
        [[470, 135], [530, 135], [470, 205], [530, 205]].forEach((p, i) => b.item({ id: 'tr' + i, x: p[0], y: p[1], kind: 'I', L: c.chr[i].L * .7, cols: [c.chr[i].col, c.chr[i].col], fixed: true, label: 'Chromosome' }));
        b.item({ id: 'n1', x: 222, y: 170, kind: 'N', label: 'Nuclear envelope 1' }); b.item({ id: 'n2', x: 378, y: 170, kind: 'N', label: 'Nuclear envelope 2' });
      },
      rule: (it, z) => (z === 'nL' || z === 'nR') ? true : 'Nuclear envelopes re-form around the chromosome sets at the poles.',
      done: (c, b) => b.inZone('nL').length === 1 && b.inZone('nR').length === 1
    },
    {
      n: 'Cytokinesis', task: 'The cytoplasm divides. Drag both <b>pinch handles</b> to the middle to form the cleavage furrow.', hint: 'Bring the top and bottom handles into the Furrow strip.',
      counts: '2 cells · each 4 chromosomes (2n = 4)', explain: '<b>Cytokinesis</b> divides the cytoplasm into two daughter cells. Animal cells form a <b>cleavage furrow</b> as an actin-myosin ring tightens; plant cells build a <b>cell plate</b> that becomes a new cell wall. Each daughter cell is 2n = 4, so mitosis preserves chromosome number.',
      setup(c, b) {
        b.bg(wall(300, 170, 285, 140) + nuc(100, 170, 70, false) + nuc(500, 170, 70, false) + '<g opacity=".8">' + [[75, 140], [125, 140], [75, 200], [125, 200], [475, 140], [525, 140], [475, 200], [525, 200]].map((p, i) => '<path d="M' + p[0] + ' ' + (p[1] - 14) + 'L' + p[0] + ' ' + (p[1] + 14) + '" stroke="' + (i % 2 ? Pk : B) + '" stroke-width="6" stroke-linecap="round"/>').join('') + '</g>' + lab(300, 30, 'Cytokinesis'));
        b.zone({ id: 'fur', x: 230, y: 140, w: 140, h: 60, label: 'Furrow', cap: 2, slots: [[270, 170], [330, 170]] });
        b.item({ id: 'h1', x: 300, y: 18, kind: 'H', label: 'Pinch handle top' }); b.item({ id: 'h2', x: 300, y: 322, kind: 'H', label: 'Pinch handle bottom' });
      },
      rule: (it, z) => z === 'fur' ? true : 'Drag the handle into the Furrow strip at the cell equator.',
      done: (c, b) => b.inZone('fur').length === 2,
      after: (c, b) => { b.bg(wall(155, 170, 135, 140) + wall(445, 170, 135, 140) + nuc(155, 170, 65, false) + nuc(445, 170, 65, false) + '<g>' + [[135, 150], [175, 150], [135, 200], [175, 200], [425, 150], [465, 150], [425, 200], [465, 200]].map((p, i) => '<path d="M' + p[0] + ' ' + (p[1] - 12) + 'L' + p[0] + ' ' + (p[1] + 12) + '" stroke="' + (i % 2 ? Pk : B) + '" stroke-width="5" stroke-linecap="round"/>').join('') + '</g>' + lab(155, 325, 'Daughter cell 1: 2n = 4') + lab(445, 325, 'Daughter cell 2: 2n = 4')); b.items.forEach(i => i.el.style.display = 'none'); b.zones.forEach(z => z.el.style.display = 'none'); }
    }
  ];

  const MEIOSIS = [
    replicateStage('meiosis'),
    {
      n: 'Prophase I', task: 'Homologous chromosomes pair up (synapsis) to form <b>tetrads</b>. Drag each chromosome to the zone for its homolog. Then click the <b>⚡ chiasma</b> on each tetrad to cross over.', hint: 'Pair long with long and short with short. Each tetrad has four chromatids.',
      counts: '2 tetrads · 4 chromosomes · 8 chromatids', explain: 'In <b>prophase I</b> homologous chromosomes pair in synapsis to form a <b>tetrad</b> (four chromatids). Non-sister chromatids exchange corresponding DNA segments in <b>crossing over</b> at points called chiasmata. This creates new allele combinations.',
      setup(c, b) {
        b.bg(wall(300, 170, 270, 155) + nuc(300, 170, 150, true).replace('r="150"', 'r="0"') + lab(300, 30, 'Prophase I'));
        b.zone({ id: 'pairL', x: 40, y: 100, w: 220, h: 150, label: 'Tetrad: LONG homologs', cap: 2, slots: [[130, 175], [166, 175]] }); b.zone({ id: 'pairS', x: 340, y: 100, w: 220, h: 150, label: 'Tetrad: SHORT homologs', cap: 2, slots: [[410, 175], [446, 175]] });
        const st = [[90, 75], [240, 270], [520, 75], [360, 270]];
        c.chr.forEach((h, i) => b.item({ id: h.id, x: st[i][0], y: st[i][1], kind: 'X', L: h.L, cols: c.cols[h.id], pair: h.pair, label: 'Chromosome ' + h.tag + (h.col === B ? ' (maternal, blue)' : ' (paternal, pink)') }));
        c.crossed = {}; c.chiasma = false; c.chr.forEach(h => c.cols[h.id] = [h.col, h.col, h.col, h.col]);
      },
      rule: (it, z) => (z === 'pairL' && it.pair === 'L') || (z === 'pairS' && it.pair === 'S') ? true : (z === 'pairL' || z === 'pairS') ? 'Homologous chromosomes have the same genes in the same places, so they are the same length. Pair long with long and short with short.' : 'Drop it in one of the tetrad zones.',
      done: (c, b) => c.crossed.L && c.crossed.S,
      onChange(c, b) {
        if (b.inZone('pairL').length === 2 && b.inZone('pairS').length === 2 && !c.chiasma) {
          c.chiasma = true; b.onMsg('Tetrads formed! Click each ⚡ chiasma to cross over.', 'info');
          [['L', 'pairL', 148], ['S', 'pairS', 428]].forEach(([pr, zid, x]) => {
            const its = b.inZone(zid).slice().sort((p, q) => p.x - q.x); its.forEach(i => i.fixed = true);
            b.item({ id: 'ch' + pr, x, y: 175, kind: 'T', fixed: true, label: 'Chiasma: click to cross over', onTap(t) { const [l, r] = its; const lc = l.cols.slice(), rc = r.cols.slice(); const tmp = lc[1]; lc[1] = rc[0]; rc[0] = tmp; l.cols = lc; r.cols = rc; c.cols[l.id] = lc; c.cols[r.id] = rc; b.draw(l); b.draw(r); c.crossed[pr] = true; b.remove('ch' + pr); b.onMsg('Crossing over! Non-sister chromatids swapped a segment (see the colour change).', 'good'); b.onChange(t); } });
          });
        }
      }
    },
    {
      n: 'Metaphase I', task: 'Homologous <b>pairs</b> line up at the equator, with the two homologs facing opposite poles. Drag each chromosome to the left or right of the plate.', hint: 'Put one homolog from each pair on the left of the plate and the other on the right. Either arrangement is correct.',
      counts: '2 tetrads at the equator', explain: 'In <b>metaphase I</b> homologous pairs line up at the equator and each homolog faces a different pole. The orientation of each pair is random: that is <b>independent assortment</b>. With two pairs there are 2 × 2 = 4 equally likely arrangements (in humans, 2²³ ≈ 8.4 million).',
      setup(c, b) {
        b.bg(wall(300, 170, 270, 155) + spindle(40, 300, [70, 130, 200, 270]) + spindle(560, 300, [70, 130, 200, 270]) + '<path d="M300 30V310" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="4 4" opacity=".7"/>' + lab(300, 24, 'Metaphase I'));
        const slot = (it, z) => [z.id === 'eqL' ? 262 : 338, it.pair === 'L' ? 100 : 230];
        b.zone({ id: 'eqL', x: 210, y: 40, w: 86, h: 260, label: 'Left of plate', slotFn: slot }); b.zone({ id: 'eqR', x: 304, y: 40, w: 86, h: 260, label: 'Right of plate', slotFn: slot });
        const st = [[110, 85], [120, 255], [490, 85], [480, 255]];
        c.chr.forEach((h, i) => b.item({ id: h.id, x: st[i][0], y: st[i][1], kind: 'X', L: h.L, cols: c.cols[h.id], pair: h.pair, label: 'Chromosome ' + h.tag }));
      },
      rule: (it, z, b) => (z === 'eqL' || z === 'eqR') ? (b.inZone(z).some(o => o.pair === it.pair) ? 'The two homologs must face OPPOSITE poles, so put its partner on the other side of the plate.' : true) : 'Drop it next to the equator plate, left or right.',
      done: (c, b) => b.inZone('eqL').length === 2 && b.inZone('eqR').length === 2,
      after: (c, b) => { c.pos = {}; b.items.forEach(i => c.pos[i.id] = [i.x, i.y]); }
    },
    {
      n: 'Anaphase I', task: 'Homologous chromosomes separate. Drag each chromosome to a pole so that <b>each pole gets one from every pair</b>. Notice they stay X-shaped.', hint: 'The two homologs of a pair (same length) must go to different poles.',
      counts: '2 chromosomes at each pole (4 chromatids)', explain: 'In <b>anaphase I</b> homologous chromosomes move to opposite poles while sister chromatids stay joined. This is the <b>reduction division</b>: the chromosome sets are separated, so each pole receives one chromosome of every pair.',
      setup(c, b) {
        b.bg(wall(300, 170, 270, 155) + spindle(40, 300, [70, 130, 200, 270]) + spindle(560, 300, [70, 130, 200, 270]) + lab(300, 24, 'Anaphase I'));
        b.zone({ id: 'pA', x: 20, y: 70, w: 170, h: 200, label: 'Pole A', cap: 2, slots: [[70, 170], [130, 170]] }); b.zone({ id: 'pB', x: 410, y: 70, w: 170, h: 200, label: 'Pole B', cap: 2, slots: [[470, 170], [530, 170]] });
        c.chr.forEach(h => { const p = c.pos[h.id]; b.item({ id: h.id, x: p[0], y: p[1], kind: 'X', L: h.L, cols: c.cols[h.id], pair: h.pair, label: 'Chromosome ' + h.tag }); });
      },
      rule: (it, z, b) => (z === 'pA' || z === 'pB') ? (b.inZone(z).some(o => o.pair === it.pair) ? 'Anaphase I separates HOMOLOGS: this chromosome’s partner is already at that pole. Send it to the other pole.' : b.inZone(z).length >= 2 ? 'That pole already has its two chromosomes.' : true) : 'Drop it at Pole A or Pole B.',
      done: (c, b) => b.inZone('pA').length === 2 && b.inZone('pB').length === 2,
      after: (c, b) => { c.cell = {}; b.inZone('pA').forEach(i => c.cell[i.id] = 'A'); b.inZone('pB').forEach(i => c.cell[i.id] = 'B'); }
    },
    {
      n: 'Telophase I & cytokinesis', task: 'The cell divides into two haploid cells. Drag both <b>pinch handles</b> to the furrow.', hint: 'Bring the top and bottom handles into the Furrow strip.',
      counts: '2 cells · each 2 chromosomes (4 chromatids), n = 2', explain: 'After <b>telophase I and cytokinesis</b> there are two haploid cells (n = 2). Each chromosome still consists of two (now different) sister chromatids. There is <b>no second S phase</b>: DNA is not replicated again before meiosis II.',
      setup(c, b) {
        b.bg(wall(300, 170, 285, 140) + lab(300, 24, 'Telophase I'));
        b.zone({ id: 'fur', x: 230, y: 140, w: 140, h: 60, label: 'Furrow', cap: 2, slots: [[270, 170], [330, 170]] });
        let a = 0, bb = 0; c.chr.forEach(h => { const side = c.cell[h.id]; const k = side === 'A' ? a++ : bb++; b.item({ id: h.id, x: side === 'A' ? 70 + k * 60 : 470 + k * 60, y: 170, kind: 'X', L: h.L, cols: c.cols[h.id], fixed: true, label: 'Chromosome' }); });
        b.item({ id: 'h1', x: 300, y: 18, kind: 'H', label: 'Pinch handle top' }); b.item({ id: 'h2', x: 300, y: 322, kind: 'H', label: 'Pinch handle bottom' });
      },
      rule: (it, z) => z === 'fur' ? true : 'Drag the handle into the Furrow strip.',
      done: (c, b) => b.inZone('fur').length === 2
    },
    {
      n: 'Metaphase II', task: 'Meiosis II starts with two haploid cells. In <b>each cell</b>, drag the two chromosomes to that cell’s equator (the dashed strip).', hint: 'Cell 1 chromosomes go to the left strip; cell 2 chromosomes go to the right strip. The new spindles are at right angles to the first.',
      counts: '2 cells · each 2 chromosomes at the equator', explain: 'In <b>meiosis II</b> a new spindle forms in each haploid cell and the chromosomes line up individually at each cell’s equator, just like mitosis, but the cells are haploid and there was no DNA replication beforehand.',
      setup(c, b) {
        b.bg(wall(150, 170, 135, 155) + wall(450, 170, 135, 155) + spindleV(150, 22, 170, [60, 110, 150, 190, 240]) + spindleV(450, 22, 170, [360, 410, 450, 490, 540]) + spindleV(150, 318, 170, [60, 110, 150, 190, 240]) + spindleV(450, 318, 170, [360, 410, 450, 490, 540]) + lab(150, 328, 'Cell 1') + lab(450, 328, 'Cell 2'));
        b.zone({ id: 'eA', x: 30, y: 140, w: 240, h: 60, label: 'Equator · cell 1', cap: 2, slots: [[100, 170], [200, 170]] }); b.zone({ id: 'eB', x: 330, y: 140, w: 240, h: 60, label: 'Equator · cell 2', cap: 2, slots: [[400, 170], [500, 170]] });
        let a = 0, bb = 0; c.chr.forEach(h => { const side = c.cell[h.id]; const k = side === 'A' ? a++ : bb++; b.item({ id: h.id, x: side === 'A' ? 95 + k * 100 : 395 + k * 100, y: side === 'A' ? 75 + k * 190 - (k ? 20 : 0) : 75 + k * 190 - (k ? 20 : 0), kind: 'X', L: h.L, cols: c.cols[h.id], cell: side, label: 'Chromosome in cell ' + (side === 'A' ? 1 : 2) }); });
      },
      rule: (it, z) => (z === 'eA' || z === 'eB') ? ((z === 'eA') === (it.cell === 'A') ? true : 'That chromosome belongs to the other cell. Each cell lines up its own chromosomes.') : 'Drop it on the equator strip of its own cell.',
      done: (c, b) => b.inZone('eA').length === 2 && b.inZone('eB').length === 2
    },
    {
      n: 'Anaphase II', task: 'Click <b>Release cohesin</b>, then drag each sister chromatid to a pole of <b>its own cell</b>. Sisters go to opposite poles.', hint: 'Top pole and bottom pole of the same cell. Notice the chromatids now carry swapped segments from crossing over.',
      counts: '2 cells · each 4 chromosomes (2 per pole)', explain: 'In <b>anaphase II</b> sister chromatids finally separate and move to opposite poles. Because of crossing over, the two chromatids of a chromosome are no longer identical.',
      action: { label: '⚡ Release cohesin', fn(c, b) { c.chr.forEach(h => { const x = b.items.get(h.id); const [c0, c1, c2, c3] = c.cols[h.id]; const y = x.y, cx = x.x, cell = x.cell; b.remove(h.id); b.item({ id: h.id + '1', x: cx - 10, y, kind: 'I', L: h.L, cols: [c0, c2], pair: h.id, cell, label: 'Sister chromatid' }); b.item({ id: h.id + '2', x: cx + 10, y, kind: 'I', L: h.L, cols: [c1, c3], pair: h.id, cell, label: 'Sister chromatid' }); }); b.locked = false; b.onMsg('Released! Drag the chromatids to the poles.', 'info'); } },
      setup(c, b) {
        b.bg(wall(150, 170, 135, 155) + wall(450, 170, 135, 155) + spindleV(150, 22, 170, [60, 110, 150, 190, 240]) + spindleV(450, 22, 170, [360, 410, 450, 490, 540]) + spindleV(150, 318, 170, [60, 110, 150, 190, 240]) + spindleV(450, 318, 170, [360, 410, 450, 490, 540]));
        [['AT', 30, 24, 'Cell 1 · top pole', 'A', 75], ['AB', 30, 236, 'Cell 1 · bottom pole', 'A', 275], ['BT', 330, 24, 'Cell 2 · top pole', 'B', 75], ['BB', 330, 236, 'Cell 2 · bottom pole', 'B', 275]].forEach(([id, x, y, l, cl, sy]) => b.zone({ id, x, y, w: 240, h: 80, label: l, cell: cl, cap: 2, slots: [[x + 70, sy], [x + 170, sy]] }));
        c.chr.forEach(h => b.item({ id: h.id, x: 0, y: 170, kind: 'X', L: h.L, cols: c.cols[h.id], fixed: true, cell: c.cell[h.id], label: 'Chromosome' }));
        const eA = [100, 200], eB = [400, 500]; let a = 0, bb = 0; c.chr.forEach(h => { const it = b.items.get(h.id); it.cell === 'A' ? b.move(it, eA[a++], 170) : b.move(it, eB[bb++], 170); }); b.locked = true;
      },
      rule: (it, z, b) => { const zz = b.zones.get(z); if (!zz || !zz.cell) return 'Drop it at a pole.'; if (zz.cell !== it.cell) return 'That is the other cell’s pole. Chromatids stay in their own cell.'; if (b.inZone(z).some(o => o.pair === it.pair)) return 'Sister chromatids must go to opposite poles (one top, one bottom).'; return true; },
      done: (c, b) => ['AT', 'AB', 'BT', 'BB'].every(z => b.inZone(z).length === 2),
      after: (c, b) => { c.fin = {}; ['AT', 'AB', 'BT', 'BB'].forEach(z => c.fin[z] = b.inZone(z).map(i => i.cols.slice())); }
    },
    {
      n: 'Telophase II & cytokinesis', task: 'Nuclei re-form and each cell divides. Drag the two <b>pinch handles</b> to the furrows to make <b>four haploid cells</b>.', hint: 'One handle for each cell, into its own furrow strip.',
      counts: '4 cells · each 2 chromosomes, 1 chromatid each (n = 2)', explain: 'Meiosis usually produces <b>four haploid cells</b>. They are genetically different from each other because of <b>crossing over</b> (Prophase I) and <b>independent assortment</b> (Metaphase I). Random fertilization increases variation further.',
      setup(c, b) {
        b.bg(wall(150, 170, 135, 155) + wall(450, 170, 135, 155) + lab(150, 328, 'Cell 1') + lab(450, 328, 'Cell 2'));
        b.zone({ id: 'fA', x: 30, y: 148, w: 240, h: 44, label: 'Furrow · cell 1', cap: 1, slots: [[150, 170]], cell: 'A' }); b.zone({ id: 'fB', x: 330, y: 148, w: 240, h: 44, label: 'Furrow · cell 2', cap: 1, slots: [[450, 170]], cell: 'B' });
        const P = { AT: [100, 75], AB: [100, 265], BT: [400, 75], BB: [400, 265] };
        Object.keys(P).forEach(z => c.fin[z].forEach((cl, k) => b.item({ id: z + k, x: P[z][0] + k * 100, y: P[z][1], kind: 'I', L: 26, cols: cl, fixed: true, label: 'Chromatid' })));
        b.item({ id: 'ha', x: 150, y: 18, kind: 'H', cell: 'A', label: 'Pinch handle cell 1' }); b.item({ id: 'hb', x: 450, y: 18, kind: 'H', cell: 'B', label: 'Pinch handle cell 2' });
      },
      rule: (it, z) => (z === 'fA' || z === 'fB') ? (((z === 'fA') === (it.cell === 'A')) ? true : 'Use the handle that belongs to this cell.') : 'Drag the handle into its furrow strip.',
      done: (c, b) => b.inZone('fA').length === 1 && b.inZone('fB').length === 1,
      after: (c, b) => {
        const cellsPos = { AT: [150, 85], AB: [150, 255], BT: [450, 85], BB: [450, 255] };
        b.bg(Object.values(cellsPos).map((p, i) => '<ellipse class="cellwall" cx="' + p[0] + '" cy="' + p[1] + '" rx="105" ry="68"/>' + lab(p[0], p[1] + 62, 'Haploid cell ' + (i + 1) + ' · n = 2')).join(''));
        Object.keys(cellsPos).forEach(z => { const items = [...b.items.values()].filter(i => i.id.startsWith(z)); items.forEach((i, k) => b.move(i, cellsPos[z][0] - 25 + k * 50, cellsPos[z][1] - 6)); });
        b.items.forEach(i => { if (i.kind === 'H') i.el.style.display = 'none'; }); b.zones.forEach(z => z.el.style.display = 'none');
      }
    }
  ];

  /* ---------- runner ---------- */
  function runner(el, mode, host) {
    const S = CV.S(), STG = mode === 'mitosis' ? MITOSIS : MEIOSIS;
    const ctx = { chr: BASE, cols: {} }; let i = 0, board = null, finished = false, doneStage = false, startMistakes = 0, hintShown = 0;
    host.innerHTML = '<div class="stepper" id="stp"></div><div class="card flat" style="margin:12px 0" id="task"></div><div id="boardHost"></div><div id="msg" class="fb" style="margin:12px 0;min-height:52px" aria-live="polite"></div><div class="row sp"><div class="row"><button class="btn" id="hint">💡 Hint</button><button class="btn" id="reset">↺ Reset stage</button><button class="btn pri" id="act" style="display:none"></button></div><div class="row"><span class="tag" id="mist">Mistakes: 0</span><button class="btn pri" id="next" style="display:none">Next stage →</button></div></div><div id="final"></div>';
    const msg = (t, k) => { const m = $('#msg', host); m.className = 'fb ' + (k === 'bad' ? 'bad' : k === 'good' ? 'ok' : ''); m.innerHTML = t; };
    function stepper() { $('#stp', host).innerHTML = STG.map((s, k) => '<div class="s ' + (k < i || (k === i && doneStage) ? 'done' : k === i ? 'on' : '') + '">' + (k + 1) + '. ' + s.n.replace(' & cytokinesis', '').replace('S phase: copy the DNA', 'S phase') + '</div>').join(''); }
    function load() {
      doneStage = false; const s = STG[i];
      board = new CV.Board($('#boardHost', host), { label: s.n + ' board' }); window.__board = board; window.__ctx = ctx; board.onMsg = msg;
      board.onDrop = (it, z, b) => s.rule(it, z, b);
      board.onChange = it => { if (s.onChange) s.onChange(ctx, board); $('#mist', host).textContent = 'Mistakes: ' + (board.mistakes + startMistakes); if (!doneStage && s.done(ctx, board)) complete(); };
      s.setup(ctx, board); board.mistakes = 0;
      $('#task', host).innerHTML = '<div class="eyebrow">Stage ' + (i + 1) + ' of ' + STG.length + ' · ' + s.n + '</div><p style="margin:0">' + s.task + '</p>';
      msg('Drag with mouse or finger, or tap a chromosome then tap its target. Keyboard: Tab to a piece, press Enter, Tab to the zone, press Enter.');
      $('#next', host).style.display = 'none'; hintShown = 0;
      const a = $('#act', host); if (s.action) { a.style.display = ''; a.textContent = s.action.label; a.disabled = false; } else a.style.display = 'none';
      stepper();
    }
    function complete() {
      const s = STG[i]; doneStage = true; board.locked = true; if (s.after) s.after(ctx, board);
      startMistakes += board.mistakes; $('#mist', host).textContent = 'Mistakes: ' + startMistakes;
      msg('<b>✓ Stage complete.</b> ' + s.explain + '<br><span class="tag a" style="margin-top:8px">Now: ' + s.counts + '</span>', 'good');
      CV.award('studio-' + mode + '-' + i, 15, s.n + ' complete'); S.stats.chromo++; CV.touch();
      $('#act', host).style.display = 'none'; const nx = $('#next', host); nx.style.display = ''; nx.textContent = i === STG.length - 1 ? 'Finish →' : 'Next stage →'; stepper();
    }
    function finish() {
      finished = true; const stars = startMistakes <= 2 ? 3 : startMistakes <= 6 ? 2 : 1; CV.award('studio-' + mode + '-done', 60, mode === 'mitosis' ? 'Mitosis complete!' : 'Meiosis complete!'); S.games['studio-' + mode] = Math.max(S.games['studio-' + mode] || 0, stars); CV.confetti(); CV.touch();
      $('#task', host).style.display = 'none'; $('#stp', host).style.display = 'none'; $('#msg', host).style.display = 'none'; $$('.row.sp', host).forEach(r => r.style.display = 'none');
      const q = mode === 'mitosis' ? { q: 'Each daughter cell at the end of mitosis has how many chromosomes (the parent cell was 2n = 4)?', o: ['4 (2n = 4)', '2 (n = 2)', '8', '1'], a: 0, e: 'Mitosis preserves chromosome number: two identical diploid cells.' } : { q: 'What is true of the four cells at the end of meiosis (parent 2n = 4)?', o: ['Each has 2 chromosomes (n = 2) and they are genetically varied', 'Each has 4 chromosomes and they are identical', 'Two cells have 4 chromosomes, two have 0', 'Each has 2 chromosomes and they are identical'], a: 0, e: 'Meiosis halves the chromosome number, and crossing over plus independent assortment make the cells different.' };
      $('#final', host).innerHTML = '<div class="card center"><div class="eyebrow">' + (mode === 'mitosis' ? 'Mitosis' : 'Meiosis') + ' complete</div><div class="stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</div><p class="mu">' + startMistakes + ' misplaced piece' + (startMistakes === 1 ? '' : 's') + ' · +' + (mode === 'mitosis' ? 6 : 8) * 15 + ' XP from stages and +60 completion bonus (first time)</p><div style="text-align:left;max-width:560px;margin:14px auto" id="fq"></div><div class="row" style="justify-content:center"><button class="btn pri" id="again">Play again</button><a class="btn" href="#/quiz">Take the quiz</a></div></div>';
      CV.mcq($('#fq', host), q, ok => { if (ok) CV.award('studio-final-' + mode, 15, 'Correct'); });
      $('#again', host).onclick = () => { host.innerHTML = ''; runner(el, mode, host); };
    }
    $('#hint', host).onclick = () => { const s = STG[i]; msg('💡 ' + s.hint); };
    $('#reset', host).onclick = () => { if (!finished) { startMistakes += board.mistakes; load(); } };
    $('#act', host).onclick = () => { const s = STG[i]; if (s.action) { s.action.fn(ctx, board); $('#act', host).disabled = true; } };
    $('#next', host).onclick = () => { if (i === STG.length - 1) finish(); else { i++; load(); } };
    load();
  }

  /* ---------- stage sorter ---------- */
  const SORT = {
    cycle: { t: 'Cell cycle', items: [['G1', 'Growth, normal function, G1 checkpoint'], ['S', 'DNA replication'], ['G2', 'Check copied DNA, prepare for mitosis'], ['M', 'Mitosis and cytokinesis']] },
    mitosis: { t: 'Mitosis', items: [['Prophase', 'Chromosomes condense; spindle forms'], ['Metaphase', 'Chromosomes line up at the equator'], ['Anaphase', 'Sister chromatids separate'], ['Telophase', 'Nuclear envelopes re-form'], ['Cytokinesis', 'Cytoplasm divides']] },
    meiosis: { t: 'Meiosis', items: [['Prophase I', 'Synapsis, tetrads, crossing over'], ['Metaphase I', 'Homologous pairs at the equator'], ['Anaphase I', 'Homologs separate'], ['Telophase I', 'Two haploid cells'], ['Prophase II', 'New spindle in each cell'], ['Metaphase II', 'Chromosomes line up singly'], ['Anaphase II', 'Sister chromatids separate'], ['Telophase II', 'Four haploid cells']] }
  };
  function sorter(host) {
    const S = CV.S(); let key = 'mitosis', order = [], checked = false, drag = null;
    const start = () => { const n = SORT[key].items.length; do { order = CV.shuffle([...Array(n).keys()]); } while (order.every((v, k) => v === k)); checked = false; draw(); };
    function draw() {
      const D = SORT[key];
      host.innerHTML = '<div class="tabs" style="margin-bottom:12px">' + Object.entries(SORT).map(([k, v]) => '<button data-k="' + k + '" class="' + (k === key ? 'on' : '') + '">' + v.t + '</button>').join('') + '</div><p class="mu">Drag the cards (or use the arrow buttons) into the correct order, first at the top.</p><div id="sl" style="display:grid;gap:8px;max-width:640px">' +
        order.map((v, p) => { const ok = checked ? v === p : null; return '<div class="card flat row" data-p="' + p + '" style="padding:10px 14px;touch-action:none;' + (ok === true ? 'border-color:var(--ok)' : ok === false ? 'border-color:var(--bad)' : '') + '"><span class="tag" style="cursor:grab" data-h="1" aria-hidden="true">⠿</span><div style="flex:1"><b>' + D.items[v][0] + '</b><div class="sm mu">' + D.items[v][1] + '</div></div><button class="btn sm icon" data-up="' + p + '" aria-label="Move up" ' + (p === 0 ? 'disabled' : '') + '>▲</button><button class="btn sm icon" data-dn="' + p + '" aria-label="Move down" ' + (p === order.length - 1 ? 'disabled' : '') + '>▼</button></div>'; }).join('') +
        '</div><div class="row" style="margin-top:14px"><button class="btn pri" id="chk">Check order</button><button class="btn" id="shf">Shuffle again</button><span id="sres" class="sm"></span></div>';
    }
    const swap = (a, b) => { [order[a], order[b]] = [order[b], order[a]]; checked = false; draw(); };
    CV.on(host, 'click', '[data-k]', (e, b) => { key = b.dataset.k; start(); });
    CV.on(host, 'click', '[data-up]', (e, b) => swap(+b.dataset.up, +b.dataset.up - 1));
    CV.on(host, 'click', '[data-dn]', (e, b) => swap(+b.dataset.dn, +b.dataset.dn + 1));
    CV.on(host, 'click', '#shf', () => start());
    CV.on(host, 'click', '#chk', () => {
      checked = true; const ok = order.filter((v, p) => v === p).length, n = order.length; draw();
      const r = $('#sres', host); if (ok === n) { r.innerHTML = '<b style="color:var(--ok)">🎉 Perfect order!</b>'; S.games.sorter = 1; CV.award('sorter-' + key, 25, 'Order correct'); } else r.innerHTML = ok + ' of ' + n + ' in the right place. Fix the red cards.';
    });
    host.addEventListener('pointerdown', e => { const h = e.target.closest('[data-h]'); if (!h) return; const row = h.closest('[data-p]'); drag = { p: +row.dataset.p, id: e.pointerId }; host.setPointerCapture(e.pointerId); e.preventDefault(); });
    host.addEventListener('pointermove', e => { if (!drag) return; const rows = $$('[data-p]', host); let to = drag.p; rows.forEach((r, k) => { const bb = r.getBoundingClientRect(); if (e.clientY > bb.top + bb.height / 2 - 4 && e.clientY < bb.bottom) to = k; if (k === 0 && e.clientY < bb.top) to = 0; if (k === rows.length - 1 && e.clientY > bb.bottom) to = k; }); if (to !== drag.p) { const [m] = order.splice(drag.p, 1); order.splice(to, 0, m); drag.p = to; checked = false; draw(); } });
    const up = () => { drag = null; }; host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
    start();
  }

  CV.register({
    id: 'studio', title: 'Chromosome Studio', icon: '🧬', short: 'Studio',
    render(el) {
      let tab = (location.hash.split('tab=')[1] || 'mitosis').split('&')[0]; if (!['mitosis', 'meiosis', 'sorter'].includes(tab)) tab = 'mitosis';
      const S = CV.S();
      el.innerHTML = '<div class="eyebrow">Game · drag and drop</div><h1>Chromosome <span class="grad-text">Studio</span></h1><p class="mu" style="max-width:72ch">Do the dividing yourself. Drag chromosomes to the right place at every stage; the game only accepts correct biology and explains every mistake.</p><div class="tabs" style="margin:14px 0"><button data-t="mitosis">🧬 Mitosis ' + (S.games['studio-mitosis'] ? '✓' : '') + '</button><button data-t="meiosis">✨ Meiosis ' + (S.games['studio-meiosis'] ? '✓' : '') + '</button><button data-t="sorter">🧩 Stage Sorter ' + (S.games.sorter ? '✓' : '') + '</button></div><div id="sh"></div>';
      const go = t => { tab = t; $$('.tabs button', el).forEach(b => b.classList.toggle('on', b.dataset.t === t)); const h = $('#sh', el); h.innerHTML = ''; if (t === 'sorter') sorter(h.appendChild(document.createElement('div'))); else runner(el, t, h); };
      CV.on(el, 'click', '[data-t]', (e, b) => go(b.dataset.t));
      go(tab);
    }
  });
})();
