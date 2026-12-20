/* The Greenhouse Mystery: a six-chapter story game that uses every lesson (cell cycle, mitosis, meiosis, Mendel, DNA). */
(function () {
  'use strict';
  const CV = window.CV, $ = CV.$, $$ = CV.$$, esc = CV.esc;
  const B = CV.COL.blue, Pk = CV.COL.pink;

  /* ---------- scene helpers ---------- */
  const talk = (who, text, em) => ({ t: 'talk', who, text, em });
  const ask = (q, o, a, e, hint) => ({ t: 'ask', q, o, a, e, hint });
  const calc = (q, ans, e, hint, unit) => ({ t: 'calc', q, ans, e, hint, unit });
  const MIRA = ['Dr. Mira', '🧑🏾‍🔬'], TEO = ['Teo', '🧑‍🌾'], YOU = ['You', '🧑‍🎓'];

  const CHAPTERS = [
    {
      t: 'The Stalled Seedlings', ic: '🌱', topic: 'The cell cycle', clue: 'UV damage from a cracked lamp cover trips the G2 checkpoint, so seedling cells wait instead of dividing.',
      art: '🌱', scenes: [
        talk(MIRA, 'Welcome to Verdant Labs! The tomato seedlings in Greenhouse 3 have stopped growing. Something is wrong at the cellular level. I took root-tip samples from a healthy tray (A) and a stalled tray (B).'),
        { t: 'table', head: ['Sample', 'G1', 'S', 'G2', 'M'], rows: [['A · healthy', '45%', '20%', '20%', '15%'], ['B · stalled', '30%', '20%', '48%', '2%']] },
        ask('In Sample B almost half the cells are in G2 and almost none are in M. Which checkpoint is most likely holding them back?', ['The G1 checkpoint', 'The G2 checkpoint', 'The spindle checkpoint', 'Cytokinesis'], 1, 'The G2 checkpoint checks that DNA is fully copied and undamaged before mitosis. It can delay division if there is a problem.', 'Cells are stuck AFTER S phase but BEFORE mitosis. Which checkpoint sits there?'),
        talk(TEO, 'Found it! The UV lamp above the bench has a cracked cover. UV light damages DNA.', 1),
        ask('A stalled tomato cell (2n = 24) has just finished S phase. How many chromatids does it have?', ['24', '48', '12', '96'], 1, 'Each of the 24 chromosomes is now two sister chromatids: 24 × 2 = 48 chromatids. The chromosome number is still 24.', 'Count chromosomes first, then double for sister chromatids.'),
        { t: 'order', q: 'Put the phases of the cell cycle back in order to restart the seedling cells.', items: ['G1: growth and normal function', 'S: DNA replication', 'G2: check DNA and prepare', 'M: mitosis and cytokinesis'], e: 'Interphase (G1, S, G2) comes first, then the M phase.' },
        talk(MIRA, 'Excellent. Replace the cover and the G2 checkpoint will let the cells divide again. Next, let’s watch them actually divide.')
      ]
    },
    {
      t: 'Under the Microscope', ic: '🔬', topic: 'Mitosis', clue: 'Mitosis keeps 2n = 24: healthy daughter cells are genetically near-identical to their parent.',
      scenes: [
        talk(MIRA, 'To confirm the seedlings recover, we need to see mitosis working. A tomato cell is 2n = 24, but our slide cell is simplified to 4 chromosomes. Each one is already replicated into two sister chromatids.'),
        { t: 'drag', kind: 'metaphase', q: 'The spindle has attached. Drag all four chromosomes to the cell’s equator (metaphase plate).' },
        ask('Under the next slide you see sister chromatids being pulled to opposite poles. Which stage is this?', ['Prophase', 'Metaphase', 'Anaphase', 'Telophase'], 2, 'In anaphase cohesin is released and sister chromatids separate and move to opposite poles. Each chromatid is then counted as a chromosome.', 'Sister chromatids SEPARATING is the key event.'),
        ask('A tomato cell with 24 chromosomes completes mitosis and cytokinesis. What does each daughter cell have?', ['12 chromosomes', '24 chromosomes', '48 chromosomes', '6 chromosomes'], 1, 'Mitosis preserves chromosome number: two daughter cells, each with 24 chromosomes (2n).', 'Does mitosis halve the number, or keep it?'),
        talk(TEO, 'Two healthy, identical cells. Growth is back on track!', 1)
      ]
    },
    {
      t: 'The Seed Bank', ic: '🫛', topic: 'Meiosis', clue: 'Crossing over and independent assortment make every pollen grain different, explaining the variety in the seed bank.',
      scenes: [
        talk(MIRA, 'The next problem is in the seed bank. Seeds come from flowers, and the pollen and egg cells are made by meiosis. The seeds in tray 4 are all slightly different from each other. Why?'),
        ask('A tomato body cell has 24 chromosomes. How many does a pollen grain nucleus carry?', ['24', '12', '48', '6'], 1, 'Meiosis halves the chromosome number: gametes are haploid (n = 12).', 'Gametes are haploid.'),
        { t: 'drag', kind: 'anaI', q: 'Anaphase I! Drag each chromosome to a pole so that every pole gets one chromosome from each homologous pair.' },
        ask('Which two processes in meiosis make the four pollen grains genetically different from each other?', ['DNA replication and cytokinesis', 'Crossing over (Prophase I) and independent assortment (Metaphase I)', 'Mitosis and fertilization', 'Cohesin release and spindle formation'], 1, 'Crossing over swaps DNA between non-sister chromatids in Prophase I, and random orientation of homologous pairs in Metaphase I (independent assortment) shuffles chromosomes.', 'Think about Prophase I and Metaphase I.'),
        ask('What separates in Anaphase II?', ['Homologous chromosomes', 'Sister chromatids', 'Nuclear envelopes', 'Tetrads'], 1, 'Meiosis I separates homologs; meiosis II separates sister chromatids.', 'Meiosis II looks like mitosis.'),
        talk(TEO, 'That explains it. Every pollen grain is its own unique mix.', 1)
      ]
    },
    {
      t: 'Dr. Mira’s Notebook', ic: '📓', topic: 'Mendel & inheritance', clue: 'The packet labelled Rr × Rr contained a homozygous red (RR) parent: the seed packets were swapped.',
      scenes: [
        talk(MIRA, 'My notebook says: red fruit (R) is dominant over yellow fruit (r). Packet A was labelled Rr × Rr. If that label is right, we should see about three red plants for every yellow one.'),
        calc('From a true Rr × Rr cross, about how many yellow plants do you expect among 80 offspring?', 20, 'Rr × Rr gives 1 RR : 2 Rr : 1 rr. One quarter are rr (yellow): 80 ÷ 4 = 20.', 'Yellow is recessive, so only rr plants are yellow. What fraction are rr?', 'plants'),
        talk(TEO, 'But all 80 plants in tray A came up red. Not one yellow!'),
        ask('If the label were right we would expect yellow plants. What parents best explain all-red offspring?', ['Rr × Rr', 'RR × Rr (or RR × RR): at least one parent is homozygous red', 'rr × rr', 'Rr × rr'], 1, 'With an RR parent, every offspring receives at least one R allele and shows red. Rr × Rr would give about one quarter yellow.', 'Yellow needs two r alleles. Which parent makes sure at least one R is passed on?'),
        { t: 'testcross' },
        talk(MIRA, 'So the packet labelled Rr × Rr was swapped with another one. Now we know how to identify the real genotype: a test cross with a homozygous recessive plant.', 0)
      ]
    },
    {
      t: 'The Extraction', ic: '🍅', topic: 'Tomato DNA extraction', clue: 'The extracted DNA matches the “Crimson” variety, not the “Golden” label on the packet. The suppliers mixed up their stock.',
      scenes: [
        talk(MIRA, 'To prove which variety we really have, we extract DNA from a ripe tomato. Remember: the white threads are many DNA molecules clumped together.'),
        { t: 'order', q: 'Put the four stages of the extraction in order.', items: ['Mash: chop and crush the tomato to break cell walls', 'Lyse: add soap and salt, rest about 10 minutes', 'Filter: keep the clearer liquid', 'Precipitate: add ice-cold alcohol slowly'], e: 'Break the tissue, dissolve membranes, remove debris, then precipitate the DNA.' },
        { t: 'dnaset' },
        ask('Which is a safe practice in the DNA lab?', ['Warm the alcohol over a flame', 'Taste the extract to check it', 'Keep the alcohol away from flames and wash hands afterwards', 'Mix the alcohol with bleach'], 2, 'Alcohol is flammable, nothing in the lab is tasted, and you wash your hands afterwards.', 'Think flammable, taste, hands.'),
        talk(TEO, 'White threads at the boundary. Beautiful. And the pattern matches “Crimson”, not “Golden”.', 1)
      ]
    },
    {
      t: 'The Verdict', ic: '⚖️', topic: 'Putting it all together', clue: 'Case closed: UV damage stalled division, the swapped packets hid the real parents, and genetics explains every pattern.',
      scenes: [
        talk(MIRA, 'One last test before we write the report. The supplier claims Crimson plants carry two traits we can cross: round (R) vs wrinkled (r) seeds, and yellow (Y) vs green (y) seeds.'),
        ask('For RrYy × RrYy, what phenotype ratio do we expect in the offspring?', ['9 : 3 : 3 : 1', '3 : 1', '1 : 1 : 1 : 1', '1 : 2 : 1'], 0, 'A dihybrid cross of two double heterozygotes gives 9 round-yellow : 3 round-green : 3 wrinkled-yellow : 1 wrinkled-green.', 'It is the famous dihybrid ratio.'),
        calc('Out of 160 offspring from RrYy × RrYy, how many are expected to be wrinkled and green (rryy)?', 10, 'rryy is 1 of 16 boxes: 160 ÷ 16 = 10.', 'Only 1 box in the 16-box Punnett square is rryy.', 'plants'),
        ask('Which statement best contrasts mitosis and meiosis?', ['Mitosis makes 2 near-identical diploid cells; meiosis makes 4 genetically varied haploid cells', 'Mitosis makes 4 haploid cells; meiosis makes 2 diploid cells', 'Both make 4 identical cells', 'Meiosis has one division; mitosis has two'], 0, 'Mitosis: one division, two near-identical cells with the same chromosome number. Meiosis: two divisions, usually four haploid, genetically different cells.', 'Count the divisions, the cells and the chromosome numbers.'),
        talk(MIRA, 'You have connected the cell cycle, mitosis, meiosis, Mendel and DNA to solve the case. Congratulations, scientist!', 0),
        { t: 'finale' }
      ]
    }
  ];

  CV.__story = CHAPTERS;
  CV.register({
    id: 'story', title: 'Greenhouse Mystery', icon: '📖', short: 'Story',
    render(el) {
      const S = CV.S(), st = S.story; let view = 'hub', cur = 0, idx = 0, replay = false, chMist = 0;
      const hearts = () => '<span class="hearts" aria-label="' + st.insight + ' insight points">' + '💡'.repeat(st.insight) + '<span style="opacity:.25">' + '💡'.repeat(Math.max(0, 5 - st.insight)) + '</span></span>';
      const hub = () => {
        view = 'hub';
        el.innerHTML = '<div class="story"><div class="eyebrow">Story game · all lessons</div><h1>The Greenhouse <span class="grad-text">Mystery</span></h1><p class="mu">You are the new intern at Verdant Labs. Tomato seedlings are failing and seed packets do not match their labels. Use biology to solve each problem. Wrong answers cost <b>Insight</b> 💡; lose all five and the chapter restarts.</p>' +
          '<div class="stack" style="margin:18px 0">' + CHAPTERS.map((c, i) => { const done = i < st.ch || st.finished, open = i <= st.ch || st.finished; return '<div class="card row sp" style="' + (done ? 'border-color:var(--ok)' : '') + (open ? '' : ';opacity:.5') + '"><div class="row"><span style="font-size:1.8rem">' + c.ic + '</span><div><b>Chapter ' + (i + 1) + ': ' + c.t + '</b><div class="sm mu">' + c.topic + '</div></div></div>' + (open ? '<button class="btn ' + (i === st.ch && !st.finished ? 'pri' : '') + '" data-ch="' + i + '">' + (done ? 'Replay' : i === st.ch ? (i === 0 ? 'Start ▶' : 'Continue ▶') : 'Play') + '</button>' : '<span class="tag">🔒 Locked</span>') + '</div>'; }).join('') + '</div>' +
          (st.clues.length ? '<div class="card"><h3>📓 Case journal</h3><ul class="journal sm">' + st.clues.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul></div>' : '') +
          (st.finished ? '<div class="card center" style="margin-top:14px;border-color:var(--warn)"><div class="eyebrow">Case closed</div><div class="score-big grad-text">Rank ' + st.rank + '</div><p class="mu">Total mistakes: ' + st.mistakes + '</p></div>' : '') + '</div>';
      };
      const bar = () => '<div class="row sp" style="margin-bottom:10px"><div class="row"><button class="btn sm ghost" data-hub="1">← Chapters</button><span class="tag a">Chapter ' + (cur + 1) + ' · ' + CHAPTERS[cur].t + '</span></div><div class="row">' + hearts() + '<span class="tag">Scene ' + (idx + 1) + '/' + CHAPTERS[cur].scenes.length + '</span></div></div><div class="bar thin" style="margin-bottom:12px"><i style="width:' + (idx / CHAPTERS[cur].scenes.length * 100) + '%"></i></div>';
      function lose(msg) {
        if (!replay) { st.mistakes++; chMist++; } st.insight = Math.max(0, st.insight - 1); CV.save();
        const h = $('.hearts', el); if (h) h.outerHTML = hearts();
        if (st.insight <= 0) {
          CV.modal('<h3>💡 Out of insight!</h3><p>Dr. Mira helps you regroup. The chapter restarts with a fresh batch of insight. Review the explanations and try again.</p><button class="btn pri" data-close>Restart chapter</button>', () => { st.insight = 5; idx = 0; scene(); });
          return true;
        } return false;
      }
      function scene() {
        const ch = CHAPTERS[cur], sc = ch.scenes[idx]; view = 'scene';
        const art = '<div class="art"><span aria-hidden="true">' + ch.ic + '</span></div>';
        const wrap = body => { el.innerHTML = '<div class="story">' + bar() + '<div class="scene">' + art + '<div class="body" id="sb">' + body + '</div></div></div>'; };
        const cont = (label) => '<div class="row" style="margin-top:14px"><button class="btn pri" data-next="1">' + (label || 'Continue →') + '</button></div>';
        if (sc.t === 'talk') { wrap('<div class="speaker"><span class="av">' + sc.who[1] + '</span><div><b>' + sc.who[0] + '</b><p>' + sc.text + '</p></div></div>' + cont()); }
        else if (sc.t === 'table') { wrap('<div class="tblwrap"><table class="tbl"><thead><tr>' + sc.head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + sc.rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div><p class="sm mu">Share of root-tip cells in each phase of the cell cycle.</p>' + cont()); }
        else if (sc.t === 'ask') {
          wrap('<div id="qm"></div><div id="nx"></div>');
          CV.mcq($('#qm', el), { q: sc.q, o: sc.o, a: sc.a, e: sc.e, hint: sc.hint }, ok => { if (!ok) lose(); else $('#nx', el).innerHTML = cont(); }, { retry: true });
        }
        else if (sc.t === 'calc') {
          wrap('<p><b>' + sc.q + '</b></p><div class="row"><input type="number" id="ci" class="ratio-in" aria-label="Your answer" style="width:90px"> <span class="mu">' + (sc.unit || '') + '</span><button class="btn pri" id="cb">Check</button></div><div id="cf"></div>');
          $('#cb', el).onclick = () => { const v = $('#ci', el).value; if (v === '') return; if (+v === sc.ans) { $('#cf', el).innerHTML = '<div class="fb ok" style="margin-top:10px"><b>Correct!</b> ' + sc.e + '</div>' + cont(); $('#cb', el).disabled = true; } else { $('#cf', el).innerHTML = '<div class="fb bad" style="margin-top:10px"><b>Not quite.</b> ' + sc.hint + '</div>'; lose(); } };
        }
        else if (sc.t === 'order') {
          wrap('<p><b>' + sc.q + '</b></p><div id="om"></div><div id="nx"></div>');
          CV.mkOrder($('#om', el), sc.items, () => { $('#nx', el).innerHTML = '<div class="fb ok" style="margin-top:10px">' + sc.e + '</div>' + cont(); }, () => lose());
        }
        else if (sc.t === 'drag') { wrap('<p><b>' + sc.q + '</b></p><div id="bd"></div><div id="bm" class="fb" style="margin:10px 0"></div><div id="nx"></div>'); dragScene(sc.kind); }
        else if (sc.t === 'testcross') testcross(wrap, cont);
        else if (sc.t === 'dnaset') {
          const sel = (id, label, opts) => '<label class="sm">' + label + '<br><select id="' + id + '">' + opts.map(o => '<option value="' + o[0] + '">' + o[1] + '</option>').join('') + '</select></label>';
          wrap('<p><b>Set up the final step: precipitating the DNA.</b></p><div class="grid g3">' + sel('d1', 'Alcohol', [['room', 'Room temperature'], ['cold', 'Ice-cold (chilled ≥ 1 hour)']]) + sel('d2', 'Pour', [['mid', 'Fast, straight into the middle'], ['side', 'Slowly down the side of a tilted glass']]) + sel('d3', 'Afterwards', [['stir', 'Stir with a stick'], ['none', 'Leave it alone']]) + '</div><div class="row" style="margin-top:12px"><button class="btn pri" id="db">Pour!</button></div><div id="df"></div>');
          $('#db', el).onclick = () => { const a = $('#d1', el).value, b = $('#d2', el).value, c = $('#d3', el).value; if (a === 'cold' && b === 'side' && c === 'none') { $('#df', el).innerHTML = '<div class="fb ok" style="margin-top:10px"><b>White DNA threads appear at the boundary!</b> DNA does not dissolve in cold alcohol, and leaving the layers alone lets it clump there.</div>' + cont(); $('#db', el).disabled = true; } else { const why = [a !== 'cold' && 'Warm alcohol precipitates DNA poorly', b !== 'side' && 'pouring fast or into the middle mixes the layers', c !== 'none' && 'stirring mixes the alcohol into the extract'].filter(Boolean); $('#df', el).innerHTML = '<div class="fb bad" style="margin-top:10px"><b>Cloudy or sparse result.</b> ' + why.join('; ') + '.</div>'; lose(); } };
        }
        else if (sc.t === 'finale') {
          if (!replay) { st.finished = true; if (!st.clues.includes(CHAPTERS[cur].clue)) st.clues.push(CHAPTERS[cur].clue); const m = st.mistakes; st.rank = m <= 4 ? 'S' : m <= 10 ? 'A' : 'B'; CV.award('story-done', 120, 'Case closed!'); CV.confetti(); }
          CV.touch();
          wrap('<div class="center"><div class="eyebrow">Case closed</div><div class="score-big grad-text">Rank ' + st.rank + '</div><p class="mu">You made ' + st.mistakes + ' mistake' + (st.mistakes === 1 ? '' : 's') + ' in total. Ranks: S ≤ 4 mistakes, A ≤ 10, B otherwise.</p></div><h4>Your case journal</h4><ul class="journal sm">' + st.clues.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul><div class="row" style="margin-top:14px"><button class="btn pri" data-hub="1">Back to chapters</button><a class="btn" href="#/quiz">Take a quiz</a></div>');
        }
      }
      function finishChapter() {
        const ch = CHAPTERS[cur];
        if (!replay) { if (!st.clues.includes(ch.clue)) st.clues.push(ch.clue); CV.award('story-ch' + cur, 40, 'Chapter ' + (cur + 1) + ' complete'); if (cur === st.ch) st.ch = cur + 1; st.insight = Math.min(5, st.insight + 2); CV.touch(); CV.save(); }
        CV.modal('<div class="center"><div style="font-size:3rem">' + ch.ic + '</div><h3>Chapter ' + (cur + 1) + ' complete</h3><p class="mu">New clue added to your case journal:</p><p><b>' + esc(ch.clue) + '</b></p><button class="btn pri" data-close>Continue</button></div>', () => { if (cur + 1 < CHAPTERS.length) { cur++; idx = 0; chMist = 0; scene(); } else hub(); });
      }
      /* small drag scenes built on the shared board */
      function dragScene(kind) {
        const b = new CV.Board($('#bd', el), { label: 'Chromosome board' }), msg = $('#bm', el);
        const wall = '<ellipse class="cellwall" cx="300" cy="170" rx="270" ry="155"/>';
        const L = [{ id: 'LB', pair: 'L', L: 30, c: B }, { id: 'LP', pair: 'L', L: 30, c: Pk }, { id: 'SB', pair: 'S', L: 20, c: B }, { id: 'SP', pair: 'S', L: 20, c: Pk }];
        const fin = () => { b.locked = true; $('#nx', el).innerHTML = '<div class="fb ok">✓ Correct placement.</div><div class="row" style="margin-top:12px"><button class="btn pri" data-next="1">Continue →</button></div>'; };
        b.onMsg = (m, k) => { msg.className = 'fb ' + (k === 'bad' ? 'bad' : ''); msg.innerHTML = m; };
        if (kind === 'metaphase') {
          b.bg(wall + '<g stroke="#fbbf24" opacity=".4">' + [60, 120, 180, 240, 290].map(y => '<path d="M40 170L300 ' + y + 'M560 170L300 ' + y + '"/>').join('') + '</g>');
          b.zone({ id: 'eq', x: 268, y: 36, w: 64, h: 268, label: 'Equator', slots: [[300, 70], [300, 132], [300, 194], [300, 256]] }); b.zone({ id: 'pL', x: 20, y: 90, w: 80, h: 160, label: 'Pole' }); b.zone({ id: 'pR', x: 500, y: 90, w: 80, h: 160, label: 'Pole' });
          [[190, 85], [410, 95], [205, 255], [400, 245]].forEach((p, i) => b.item({ id: L[i].id, x: p[0], y: p[1], kind: 'X', L: L[i].L, cols: [L[i].c, L[i].c, L[i].c, L[i].c], label: 'Replicated chromosome' }));
          b.onDrop = (it, z) => { if (z === 'eq') return true; lose(); return z.startsWith('p') ? 'Not yet: in metaphase chromosomes line up at the equator.' : 'Drop it on the equator strip.'; };
          b.onChange = () => { if (b.inZone('eq').length === 4) fin(); };
        } else {
          b.bg(wall + '<g stroke="#fbbf24" opacity=".4">' + [70, 130, 200, 270].map(y => '<path d="M40 170L300 ' + y + 'M560 170L300 ' + y + '"/>').join('') + '</g>');
          b.zone({ id: 'pA', x: 20, y: 70, w: 170, h: 200, label: 'Pole A', slots: [[70, 170], [130, 170]] }); b.zone({ id: 'pB', x: 410, y: 70, w: 170, h: 200, label: 'Pole B', slots: [[470, 170], [530, 170]] });
          [[255, 100], [345, 100], [255, 235], [345, 235]].forEach((p, i) => b.item({ id: L[i].id, x: p[0], y: p[1], kind: 'X', L: L[i].L, cols: [L[i].c, L[i].c, L[i].c, L[i].c], pair: L[i].pair, label: 'Chromosome' }));
          b.onDrop = (it, z) => { if (z !== 'pA' && z !== 'pB') { lose(); return 'Drop it at Pole A or Pole B.'; } if (b.inZone(z).some(o => o.pair === it.pair)) { lose(); return 'Anaphase I separates homologous chromosomes: its partner is already at that pole.'; } return true; };
          b.onChange = () => { if (b.inZone('pA').length === 2 && b.inZone('pB').length === 2) fin(); };
        }
        msg.textContent = 'Drag with mouse or touch, or tap a chromosome and then tap its zone.';
      }
      function testcross(wrap, cont) {
        let kids = null; wrap('<div id="tc"></div>');
        const d = () => { $('#tc', el).innerHTML = '<p><b>Test cross.</b> Tray A has an unknown <b>red</b> plant (R_). Cross it with a homozygous recessive <b>yellow</b> plant (rr) to reveal its genotype.</p>' + (kids ? '<div class="row" style="gap:4px">' + kids.map(k => '<span title="' + k + '" style="width:30px;height:30px;border-radius:50%;display:inline-block;background:' + (k === 'R' ? '#dc2626' : '#facc15') + ';border:2px solid var(--line2)"></span>').join('') + '</div><p class="sm">Offspring: <b>' + kids.filter(k => k === 'R').length + '</b> red, <b>' + kids.filter(k => k === 'r').length + '</b> yellow.</p><div id="tq"></div><div id="nx"></div>' : '<button class="btn pri" id="tcb">Cross with the yellow plant (rr)</button>'); if (kids) CV.mcq($('#tq', el), { q: 'What is the unknown red plant’s genotype?', o: ['RR', 'Rr', 'rr', 'Cannot tell'], a: 1, e: 'About half the offspring are yellow (rr), so the red parent must have passed on an r allele half the time. It is Rr. If it were RR, all offspring would be red.', hint: 'Yellow offspring need an r from BOTH parents.' }, ok => { if (!ok) lose(); else $('#nx', el).innerHTML = cont(); }, { retry: true }); };
        d(); CV.on($('#tc', el), 'click', '#tcb', () => { kids = ['R', 'R', 'R', 'R', 'R', 'R', 'r', 'r', 'r', 'r', 'r', 'r'].sort(() => Math.random() - .5); d(); });
      }
      CV.on(el, 'click', '[data-ch]', (e, b) => { cur = +b.dataset.ch; idx = 0; replay = st.finished || cur < st.ch; chMist = 0; if (!replay) { if (cur === st.ch && st.insight < 3) st.insight = 5; } else st.insight = 5; scene(); });
      CV.on(el, 'click', '[data-next]', () => { const sc = CHAPTERS[cur].scenes; idx++; if (idx >= sc.length) finishChapter(); else scene(); });
      CV.on(el, 'click', '[data-hub]', () => hub());
      hub();
    }
  });
})();
