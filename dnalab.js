/* Tomato DNA Extraction Lab: safety briefing → equipment selection → Mash → Lyse → Filter → Precipitate → results. */
(function () {
  'use strict';
  const CV = window.CV, $ = CV.$, $$ = CV.$$, esc = CV.esc, clamp = CV.clamp;

  const GEAR = [
    ['tomato', '🍅', 'Ripe tomato', 'ok', 'Soft, ripe tissue breaks apart easily and is rich in cells.'],
    ['green', '🟢', 'Unripe green tomato', 'sub', 'Firmer tissue: harder to break open, so less DNA is released.'],
    ['knife', '🔪', 'Knife & chopping board', 'opt', 'Chopping first makes mashing more effective.'],
    ['bag', '🛍️', 'Zip-lock bag', 'ok', 'Lets you crush the tomato without a mess.'],
    ['masher', '🥣', 'Bowl & masher', 'ok', 'An alternative way to crush the tomato.'],
    ['soap', '🧴', 'Dish soap', 'ok', 'Dissolves the lipid membranes of cells and nuclei.'],
    ['salt', '🧂', 'Table salt', 'ok', 'Shields the negative charge on DNA so strands can clump.'],
    ['water', '💧', 'Warm water', 'ok', 'The base of the soap-and-salt extraction solution.'],
    ['bath', '🛁', 'Water bath + thermometer', 'opt', 'Optional: unlocks the temperature control (about 50–60 °C helps).'],
    ['coffee', '☕', 'Coffee filter', 'ok', 'Removes cell walls and debris, leaving a clear liquid.'],
    ['cheese', '🧵', 'Cheesecloth', 'ok', 'Also filters, but lets slightly more debris through.'],
    ['glass', '🥛', 'Clear glass / test tube', 'ok', 'Lets you see the DNA layer form.'],
    ['ethanol', '❄️', 'Ice-cold ethanol or isopropyl alcohol (90%+)', 'ok', 'DNA does not dissolve in cold, high-percentage alcohol.'],
    ['rub70', '🧪', 'Rubbing alcohol (70%)', 'sub', 'Contains much more water, so DNA precipitates poorly.'],
    ['stick', '🥢', 'Wooden stick', 'ok', 'For spooling the white DNA threads.'],
    ['bleach', '☣️', 'Bleach', 'bad', 'Hazardous chemical. Not part of this procedure.'],
    ['flame', '🔥', 'Candle / open flame', 'bad', 'Alcohol is flammable. Keep it away from flames.'],
    ['boil', '♨️', 'Boiling water', 'bad', 'Far too hot: scald risk and it damages DNA.']
  ];
  const NEED = [['tomato|green', 'a tomato'], ['bag|masher', 'something to crush the tomato'], ['soap', 'dish soap'], ['salt', 'salt'], ['water', 'warm water'], ['coffee|cheese', 'a filter'], ['glass', 'a clear glass or test tube'], ['ethanol|rub70', 'alcohol'], ['stick', 'a wooden stick']];
  const SAFE = [
    ['Keep the alcohol away from flames and heat because it is flammable.', true], ['Do not taste or eat any lab materials.', true], ['Wash your hands after the activity.', true], ['Wipe up spills straight away.', true],
    ['Warm the alcohol over a flame so it works faster.', false], ['Taste a drop of the extract to check it is clean.', false], ['Mix the alcohol with bleach to sterilise the glass.', false], ['Store the alcohol next to a heater so it stays warm.', false]];

  const lerp = (a, b, t) => a + (b - a) * t;
  const pct = v => Math.round(v * 100);

  CV.register({
    id: 'dnalab', title: 'Tomato DNA Lab', icon: '🍅', short: 'DNA Lab',
    render(el) {
      const S = CV.S();
      let phase = 'brief', gear = new Set(), safeSel = new Set(), safeOK = false, stage = 0, ran = false, rafId = 0, prog = 1, mistakes = 0, redo = 0;
      let P = { chop: false, mtime: 30, force: 1, soap: 5, salt: 1, temp: 22, rest: 5, stir: 'gentle', filt: 'coffee', fspeed: 'slow', squeeze: false, keep: 'filtrate', atemp: 'freezer', ratio: 1, angle: 'side', pspeed: 'slow', pstir: 'none', wait: 3 };
      let R = {}, notes = {}, log = [];
      const has = k => gear.has(k);
      const stopAnim = () => { cancelAnimationFrame(rafId); };
      const anim = (ms, fn, done) => { stopAnim(); const t0 = performance.now(); (function f(t) { prog = clamp((t - t0) / ms, 0, 1); fn(prog); if (prog < 1) rafId = requestAnimationFrame(f); else done && done(); })(t0); };
      const addLog = (t, m) => { log.push([t, m]); };

      /* ---------- benches (SVG) ---------- */
      const bench = () => {
        const g = (R.mash != null ? R.mash : 0), pr = ran ? prog : 0;
        if (phase === 'brief' || phase === 'gear') return '<svg viewBox="0 0 400 300"><rect x="20" y="250" width="360" height="16" rx="6" fill="#8b6b4a"/><text x="200" y="150" text-anchor="middle" fill="currentColor" opacity=".6" font-size="16">Lab bench</text>' + [...gear].slice(0, 9).map((k, i) => '<text x="' + (50 + i * 38) + '" y="240" font-size="30">' + GEAR.find(x => x[0] === k)[1] + '</text>').join('') + '</svg>';
        if (phase === 'run' && stage === 0) { // mash
          const p = ran ? (R.mashRun != null ? R.mashRun * pr : 0) : 0, n = Math.round(14 * (1 - p)); let ch = ''; for (let i = 0; i < n; i++) ch += '<circle cx="' + (120 + (i * 53) % 150) + '" cy="' + (150 + (i * 37) % 80) + '" r="' + (13 + (i % 3) * 3) + '" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>';
          return '<svg viewBox="0 0 400 300"><rect x="20" y="250" width="360" height="16" rx="6" fill="#8b6b4a"/><path d="M85 110h230l14 130q2 18-16 18H87q-18 0-16-18z" fill="rgba(186,230,253,.18)" stroke="#7dd3fc" stroke-width="3"/><path d="M85 110h230" stroke="#7dd3fc" stroke-width="6"/><path d="M92 ' + (258 - 120 * (.3 + p * .7)) + 'H308V250H92z" fill="rgba(220,38,38,' + (.25 + p * .55) + ')"/>' + ch + (ran && prog < 1 ? '<text x="200" y="90" text-anchor="middle" font-size="40">✊</text>' : '') + '<text x="200" y="285" text-anchor="middle" fill="currentColor" font-size="12" opacity=".7">' + (p > .7 ? 'smooth pulp' : p > .25 ? 'chunky pulp' : 'whole chunks') + '</text></svg>';
        }
        if (phase === 'run' && stage === 1) { // lyse
          const foam = ran ? R.foam * pr : 0, tint = ran ? pr : 0, lvl = 120;
          return '<svg viewBox="0 0 400 300"><rect x="20" y="250" width="360" height="16" rx="6" fill="#8b6b4a"/><path d="M130 60v180q0 14 14 14h112q14 0 14-14V60" fill="rgba(186,230,253,.12)" stroke="#7dd3fc" stroke-width="3"/><path d="M134 ' + (252 - lvl) + 'H266V248q0 4-10 4H144q-10 0-10-4z" fill="rgba(' + Math.round(lerp(220, 244, tint)) + ',' + Math.round(lerp(38, 114, tint)) + ',' + Math.round(lerp(38, 90, tint)) + ',.85)"/>' + Array.from({ length: Math.round(foam * 22) }, (_, i) => '<circle cx="' + (140 + (i * 41) % 120) + '" cy="' + (132 - (i * 17) % 28) + '" r="' + (4 + i % 4) + '" fill="rgba(255,255,255,.85)"/>').join('') + (has('bath') ? '<rect x="290" y="90" width="12" height="130" rx="6" fill="#fff" stroke="#94a3b8"/><rect x="293" y="' + (210 - (P.temp - 20) * 1.6) + '" width="6" height="' + (4 + (P.temp - 20) * 1.6) + '" fill="#ef4444"/><text x="296" y="80" text-anchor="middle" fill="currentColor" font-size="12">' + P.temp + '°C</text>' : '') + '<text x="200" y="285" text-anchor="middle" fill="currentColor" font-size="12" opacity=".7">' + (ran ? 'resting… ' + Math.round(P.rest * pr * 10) / 10 + ' min' : 'mashed tomato + soap & salt solution') + '</text></svg>';
        }
        if (phase === 'run' && stage === 2) { // filter
          const p = ran ? pr : 0, clar = ran ? R.clarity : .5, col = 'rgb(' + Math.round(lerp(251, 226, clar)) + ',' + Math.round(lerp(113, 170, clar)) + ',' + Math.round(lerp(133, 120, clar)) + ')';
          return '<svg viewBox="0 0 400 300"><rect x="20" y="268" width="360" height="14" rx="6" fill="#8b6b4a"/><path d="M110 40h180l-60 90v30h-60v-30z" fill="rgba(186,230,253,.15)" stroke="#7dd3fc" stroke-width="3"/>' + (P.filt !== 'none' ? '<path d="M128 50h144l-50 80h-44z" fill="#fff" opacity=".9" stroke="#cbd5e1"/>' : '') + '<ellipse cx="200" cy="' + (95 - (1 - p) * 20) + '" rx="' + (45 * (1 - p * .3)) + '" ry="12" fill="#b91c1c"/><path d="M185 160v' + (p > 0 && p < 1 ? 70 : 0) + '" stroke="' + col + '" stroke-width="4" stroke-dasharray="6 6"/><path d="M150 190v70q0 8 8 8h84q8 0 8-8v-70" fill="rgba(186,230,253,.12)" stroke="#7dd3fc" stroke-width="3"/><path d="M154 ' + (264 - 60 * p) + 'H246V260H154z" fill="' + col + '"/><text x="200" y="298" text-anchor="middle" fill="currentColor" font-size="12" opacity=".7">' + (ran && prog >= 1 ? (R.clarity > .7 ? 'clear liquid collected' : 'cloudy liquid collected') : 'pulp on the filter, liquid dripping') + '</text></svg>';
        }
        // precipitate / results tube
        const y = (R.filter != null ? R.filter : .8) * (R.lyse != null ? R.lyse : .8) * (R.mash != null ? R.mash : .8), layered = ran ? R.layered : 1, thr = ran ? R.threads * pr : 0, cloud = ran ? (1 - R.layered) : 0, ab = ran ? 1 : 0;
        let dna = ''; const n = Math.round(thr * 16); for (let i = 0; i < n; i++) { const x = 168 + (i * 23) % 62, yy = 142 + ((i * 11) % 12) - (i % 3) * 6; dna += '<path d="M' + x + ' ' + yy + 'q' + (6 - i % 5) + ' -14 ' + (i % 2 ? 10 : -8) + ' -26t' + (i % 3 ? 6 : -5) + ' -22" stroke="#fff" stroke-width="' + (2 + (thr > .6 ? 1 : 0)) + '" fill="none" stroke-linecap="round" opacity=".95"/>'; }
        return '<svg viewBox="0 0 400 300"><rect x="20" y="268" width="360" height="14" rx="6" fill="#8b6b4a"/><path d="M150 30v220q0 18 20 18h60q20 0 20-18V30" fill="rgba(186,230,253,.1)" stroke="#7dd3fc" stroke-width="3"/><path d="M154 ' + (ab ? 148 : 100) + 'H246V250q0 14-18 14h-56q-18 0-18-14z" fill="rgba(251,113,133,' + (.55 - cloud * .15) + ')"/>' + (ab ? '<path d="M154 40H246V' + (148 - 0) + 'H154z" fill="rgba(186,230,253,' + (.14 + cloud * .5) + ')"/>' : '') + (ab && layered > .6 ? '<path d="M154 148H246" stroke="#e0f2fe" stroke-width="2" stroke-dasharray="4 3"/><text x="262" y="96" fill="currentColor" font-size="11" opacity=".8">alcohol layer</text><text x="262" y="210" fill="currentColor" font-size="11" opacity=".8">tomato extract</text>' : '') + dna + (ran && prog >= 1 && R.spool && R.threads > .12 ? '<g transform="translate(' + (200) + ',20)"><rect x="-2" y="0" width="4" height="160" fill="#a16207" rx="2"/><path d="M-8 130q8 -18 16 0t-14 14 14 12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>' : '') + '<text x="200" y="296" text-anchor="middle" fill="currentColor" font-size="12" opacity=".7">' + (ran && prog >= 1 ? (R.layered < .6 ? 'cloudy mixture: layers mixed' : R.threads > .55 ? 'white DNA threads at the layer boundary' : R.threads > .15 ? 'a few faint threads' : 'almost no DNA visible') : 'filtered extract in a clear tube') + '</text></svg>';
      };

      /* ---------- stage logic ---------- */
      const stageFns = [
        function mash() {
          const f = P.force, base = Math.min(P.mtime, 75) / 75, s0 = base * [.7, 1, 1][f - 1] * (P.chop ? 1 : .85) * (has('green') ? .75 : 1); const n = [];
          if (P.mtime < 30) n.push(['bad', 'Mashed for only ' + P.mtime + ' s: lots of chunks remain, so most cell walls are still intact and little DNA is released.']); else if (P.mtime < 60) n.push(['warn', 'Mashed for ' + P.mtime + ' s: still chunky. About 60 to 90 s gives a smooth pulp.']); else n.push(['good', 'Mashed for ' + P.mtime + ' s: the tissue is a smooth pulp and many cell walls are broken.']);
          if (f === 1) n.push(['warn', 'Light pressure only crushes the surface. Use medium or firm pressure.']); else n.push(['good', 'Pressure was strong enough to crush cells.']);
          n.push(P.chop ? ['good', 'Chopping first gave the masher smaller pieces to work with.'] : ['warn', 'You did not chop first (the guide says chop and crush). Chopping makes crushing more effective.']);
          if (has('green')) n.push(['bad', 'Unripe green tomato tissue is firm, so far fewer cells burst open.']);
          return { s: clamp(s0, .03, 1), n, run: clamp(s0, 0, 1) };
        },
        function lyse() {
          const soapF = P.soap < 2 ? .15 + P.soap * .2 : P.soap <= 12 ? 1 : Math.max(.6, 1 - (P.soap - 12) * .05), saltF = P.salt === 0 ? .35 : P.salt <= 3 ? 1 : Math.max(.7, 1 - (P.salt - 3) * .1);
          const tempF = P.temp <= 45 ? .78 + (P.temp - 20) / 110 : P.temp <= 62 ? 1 : P.temp <= 70 ? .55 : .2, restF = .2 + .8 * Math.min(P.rest, 10) / 10, stirF = P.stir === 'vigorous' ? .7 : 1; const n = [];
          n.push(P.soap < 2 ? ['bad', 'Too little soap: membranes are not dissolved, so DNA stays trapped in the nuclei.'] : P.soap > 12 ? ['warn', 'A lot of soap: excess detergent makes foam and can interfere later.'] : ['good', 'Enough soap to dissolve the lipid membranes of the cells and nuclei.']);
          n.push(P.salt === 0 ? ['bad', 'No salt: salt shields DNA’s negative charge so strands can clump. Without it the DNA will not precipitate well.'] : P.salt > 3 ? ['warn', 'Too much salt can make the mixture hard to work with.'] : ['good', 'Salt shields DNA’s negative charge so strands can clump later.']);
          n.push(P.temp > 70 ? ['bad', P.temp + ' °C is far too hot: it damages the DNA.'] : P.temp > 62 ? ['warn', P.temp + ' °C is a little too hot.'] : P.temp >= 50 ? ['good', 'A warm bath (about 50–60 °C) helps the soap work faster.'] : ['good', 'Room temperature works, though a 50–60 °C water bath can help.']);
          n.push(P.rest < 5 ? ['bad', 'Rested only ' + P.rest + ' min: the guide says to let it rest for about 10 minutes so lysis can finish.'] : P.rest < 10 ? ['warn', 'Rested ' + P.rest + ' min: close, but about 10 minutes is better.'] : ['good', 'Rested ' + P.rest + ' min: enough time for the soap to break membranes.']);
          n.push(P.stir === 'vigorous' ? ['warn', 'Vigorous stirring makes foam and can break up long DNA strands. Stir gently.'] : ['good', 'Gentle stirring avoids foam.']);
          return { s: clamp(soapF * saltF * tempF * restF * stirF, .02, 1), n, foam: P.stir === 'vigorous' ? .9 : P.soap > 12 ? .6 : .15 };
        },
        function filter() {
          const clar = P.filt === 'coffee' ? 1 : P.filt === 'cheese' ? .8 : .1; let s = clar; const n = [];
          if (P.keep === 'pulp') { s = .04; n.push(['bad', 'You kept the pulp. The DNA is in the clear liquid (the filtrate), not in the leftover cell walls and debris.']); }
          else n.push(['good', 'You kept the clearer liquid, which contains the DNA.']);
          n.push(P.filt === 'none' ? ['bad', 'With no filter, cell walls and debris end up in your glass. The mixture is cloudy and the DNA layer will be hard to see.'] : P.filt === 'cheese' ? ['warn', 'Cheesecloth works but lets a little more debris through than a coffee filter.'] : ['good', 'The coffee filter removed cell walls and debris.']);
          let cl = clar; if (P.squeeze) { cl *= .65; s *= .8; n.push(['warn', 'Squeezing the pulp pushes debris through and makes the liquid cloudy.']); }
          if (P.fspeed === 'fast') { s *= .88; n.push(['warn', 'Pouring quickly overloads the filter: some liquid spills or clogs. Pour slowly.']); } else n.push(['good', 'Slow pouring let the liquid drip through cleanly.']);
          return { s: clamp(s, .03, 1), n, clarity: clamp(cl, .05, 1) };
        },
        function precipitate() {
          let tF = P.atemp === 'freezer' ? 1 : P.atemp === 'fridge' ? .72 : .4; const alc = has('rub70') && !has('ethanol') ? .5 : 1, ratio = P.ratio, vF = ratio < .8 ? .55 : ratio < 1 ? .85 : ratio <= 2.2 ? 1 : .92;
          const aF = P.angle === 'side' ? 1 : .45, spF = P.pspeed === 'slow' ? 1 : .6, stF = P.pstir === 'none' ? 1 : P.pstir === 'swirl' ? .55 : .15, wF = P.wait < 1 ? .5 : P.wait < 2 ? .8 : 1; const n = [];
          n.push(P.atemp === 'freezer' ? ['good', 'Ice-cold alcohol (chilled at least an hour): DNA is insoluble and clumps.'] : P.atemp === 'fridge' ? ['warn', 'Fridge-cold alcohol is OK but not ideal. Chill it in the freezer for at least one hour.'] : ['bad', 'Room-temperature alcohol gives fewer, harder-to-see threads.']);
          if (alc < 1) n.push(['bad', 'Rubbing alcohol (70%) contains a lot of water. The DNA precipitates poorly. Use 90% or higher.']);
          n.push(ratio < 1 ? ['warn', 'Not enough alcohol (' + ratio.toFixed(1) + '× the extract). Use about equal volume or more.'] : ['good', 'About ' + ratio.toFixed(1) + '× the volume of extract: enough alcohol to form a layer.']);
          n.push(P.angle === 'side' ? ['good', 'Poured down the side of a tilted glass so the alcohol floats on top without mixing.'] : ['bad', 'Pouring straight into the middle splashes the layers together, so no clear layer forms.']);
          n.push(P.pspeed === 'slow' ? ['good', 'Slow pouring kept two separate layers.'] : ['warn', 'Pouring fast mixes the layers and gives a cloudy mixture.']);
          n.push(P.pstir === 'none' ? ['good', 'You did not stir, so DNA clumped at the boundary between the layers.'] : P.pstir === 'swirl' ? ['warn', 'Swirling disturbs the layers and breaks up the DNA clumps.'] : ['bad', 'Stirring mixed the alcohol into the extract. This is the most common mistake: no layer, cloudy mixture, few threads.']);
          if (P.wait < 2) n.push(['warn', 'Give it a couple of minutes: threads need time to appear.']);
          const layered = clamp(aF * spF * stF, .05, 1), s = clamp(tF * alc * vF * aF * spF * stF * wF, .02, 1);
          return { s, n, layered, up: aF * spF * stF };
        }
      ];

      function finalCompute() {
        const m = R.mash, l = R.lyse, f = R.filter, p = R.prec, tech = Math.round((m * .2 + l * .3 + f * .2 + p * .3) * 100);
        const yieldF = clamp(m * l * f * p, 0, 1); return { tech, yieldF };
      }

      /* ---------- rendering ---------- */
      function head(extra) { return '<div class="eyebrow">Lesson 6 · Virtual laboratory</div><h1>Tomato <span class="grad-text">DNA Lab</span></h1>' + extra; }
      function safetyBar() { return '<div class="callout safe" style="margin:12px 0"><b class="t">Safety</b>Alcohol is flammable: keep it away from flames. Do not taste any lab materials. Wash your hands afterwards.</div>'; }
      function draw() {
        stopAnim();
        if (phase === 'brief') return drawBrief(); if (phase === 'gear') return drawGear(); if (phase === 'run') return drawRun(); if (phase === 'end') return drawEnd();
      }
      function drawBrief() {
        el.innerHTML = head('<p class="mu" style="max-width:72ch">The activity releases DNA from tomato cells and makes it visible by precipitation. The white stringy material is <b>many DNA molecules clumped together</b>, not one visible double helix. Four steps: <b>Mash → Lyse → Filter → Precipitate</b>.</p>') +
          '<div class="grid g2" style="margin-top:14px"><div class="card"><h3>Safety briefing</h3><p class="mu sm">Before you touch anything: select <b>every</b> correct safety rule.</p>' + SAFE.map((s, i) => '<label class="sfy ' + (safeOK && s[1] ? 'ok' : '') + '"><input type="checkbox" data-sf="' + i + '" ' + (safeSel.has(i) ? 'checked' : '') + '><span>' + s[0] + '</span></label>').join('') + '<div class="row"><button class="btn pri" id="sfc">Confirm safety rules</button></div><div id="sfm"></div></div>' +
          '<div class="stack"><div class="card"><h3>The four stages</h3><div class="stack sm"><div><b>1 · Mash</b> Chop and crush the tomato to break cell walls.</div><div><b>2 · Lyse</b> Soap dissolves lipid membranes; salt shields DNA’s negative charge. Rest about 10 minutes.</div><div><b>3 · Filter</b> Keep the clearer liquid; remove cell walls and debris.</div><div><b>4 · Precipitate</b> Pour ice-cold alcohol slowly down the side; do not stir. White threads appear.</div></div></div><div class="card"><div class="eyebrow">Skills you practise</div><p class="sm mu" style="margin:0">Choosing equipment, setting controls, spotting mistakes from observations, and explaining why each step works.</p></div></div></div>';
      }
      function drawGear() {
        const need = NEED.filter(([g]) => !g.split('|').some(k => has(k))).map(n => n[1]), bad = GEAR.filter(g => g[3] === 'bad' && has(g[0]));
        el.innerHTML = head('<p class="mu">Step 1 of 2: choose your equipment. Select what you need for the procedure. Some items are optional, some reduce your yield, and some are unsafe.</p>') + safetyBar() +
          '<div class="lab"><div class="stack"><div class="bench">' + bench() + '</div><div class="card flat"><b>Bench check</b><div id="chk" class="sm" style="margin-top:6px">' + (need.length ? 'Still needed: ' + need.join(', ') + '.' : '<span style="color:var(--ok)">All required items are on the bench.</span>') + '</div>' + (bad.length ? '<div class="callout badc" style="margin-top:8px"><b class="t">Unsafe item on bench</b>' + bad.map(b => b[1] + ' <b>' + b[2] + '</b>: ' + b[4]).join('<br>') + '<br>Remove it before you can start.</div>' : '') + '</div></div>' +
          '<div class="card"><h3>Equipment shelf</h3><div class="equip">' + GEAR.map(g => '<button class="eq ' + (has(g[0]) ? 'on' : '') + '" data-gear="' + g[0] + '" title="' + esc(g[4]) + '"><span class="e">' + g[1] + '</span><span>' + g[2] + '</span></button>').join('') + '</div><p class="xs mu" id="gi" style="margin-top:10px">Select an item to put it on the bench (select again to remove). Hover for what it does.</p><div class="row" style="margin-top:12px"><button class="btn pri" id="start" ' + (need.length || bad.length ? 'disabled' : '') + '>Start the experiment →</button></div></div></div>';
      }
      const STG = ['Mash', 'Lyse', 'Filter', 'Precipitate'];
      function ctrlHTML() {
        const sl = (id, label, min, max, step, val, unit, dis, hint) => '<div class="ctrl"><div class="top"><label for="' + id + '">' + label + '</label><b id="' + id + 'v">' + val + unit + '</b></div><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" ' + (dis ? 'disabled' : '') + '>' + (hint ? '<span class="xs mu">' + hint + '</span>' : '') + '</div>';
        const sel = (id, label, opts, val, dis) => '<div class="ctrl"><label for="' + id + '">' + label + '</label><select id="' + id + '" ' + (dis ? 'disabled' : '') + '>' + opts.map(o => '<option value="' + o[0] + '" ' + (String(val) === String(o[0]) ? 'selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>';
        const tg = (id, label, val) => '<label class="sfy" style="margin:6px 0"><input type="checkbox" id="' + id + '" ' + (val ? 'checked' : '') + '><span>' + label + '</span></label>';
        if (stage === 0) return tg('chop', 'Chop the tomato into small pieces first' + (has('knife') ? '' : ' (needs the knife: not on your bench)'), P.chop && has('knife')) + sl('mtime', 'Mashing time', 0, 120, 5, P.mtime, ' s') + sel('force', 'Pressure', [[1, 'Light'], [2, 'Medium'], [3, 'Firm']], P.force);
        if (stage === 1) return sl('soap', 'Dish soap', 0, 20, 1, P.soap, ' mL') + sl('salt', 'Salt', 0, 6, 1, P.salt, ' pinch' + (P.salt === 1 ? '' : 'es')) + sl('temp', 'Water temperature', 20, 80, 1, has('bath') ? P.temp : 22, ' °C', !has('bath'), has('bath') ? 'Water bath available. About 50–60 °C helps.' : 'No water bath on your bench: stuck at room temperature.') + sl('rest', 'Resting time', 0, 15, 1, P.rest, ' min') + sel('stir', 'Stirring', [['gentle', 'Gently'], ['vigorous', 'Vigorously']], P.stir);
        if (stage === 2) return sel('filt', 'Filter', [['coffee', 'Coffee filter', 1], ['cheese', 'Cheesecloth'], ['none', 'No filter (just pour)']].filter(o => o[0] === 'none' || has(o[0] === 'coffee' ? 'coffee' : 'cheese')), P.filt) + sel('fspeed', 'Pouring speed', [['slow', 'Slow'], ['fast', 'Fast']], P.fspeed) + tg('squeeze', 'Squeeze the pulp to get more liquid', P.squeeze) + sel('keep', 'Which part do you keep for the next step?', [['filtrate', 'The clearer liquid (filtrate)'], ['pulp', 'The pulp left on the filter']], P.keep);
        return sel('atemp', 'Alcohol temperature', [['freezer', 'Ice-cold: freezer ≥ 1 hour'], ['fridge', 'Fridge-cold'], ['room', 'Room temperature']], P.atemp) + sl('ratio', 'Alcohol volume (× volume of extract)', .5, 3, .1, P.ratio, '×') + sel('angle', 'How to pour', [['side', 'Slowly down the side of a tilted glass'], ['mid', 'Straight into the middle']], P.angle) + sel('pspeed', 'Pouring speed', [['slow', 'Slow'], ['fast', 'Fast']], P.pspeed) + sel('pstir', 'After pouring', [['none', 'Leave it alone'], ['swirl', 'Swirl the glass'], ['stir', 'Stir with a stick']], P.pstir) + sl('wait', 'Wait time', 0, 5, 1, P.wait, ' min');
      }
      function drawRun() {
        const done = R.keys && R.keys.includes(stage), nt = notes[stage] || [];
        el.innerHTML = head('<p class="mu">Step 2 of 2: run the procedure. Set the controls for each stage, press <b>Run</b>, and read the observations.</p>') + safetyBar() +
          '<div class="stepper" style="margin:8px 0 14px">' + STG.map((n, i) => '<div class="s ' + (i < stage || (i === stage && done) ? 'done' : i === stage ? 'on' : '') + '">' + (i + 1) + '. ' + n + '</div>').join('') + '</div>' +
          '<div class="lab"><div class="stack"><div class="bench" id="bn">' + bench() + '</div><div class="card flat"><b>Lab notebook</b><div class="log" style="margin-top:6px" id="lg">' + (log.length ? log.map(l => '<div class="' + (l[0] === 'good' ? 'g' : l[0] === 'bad' ? 'b' : 'w') + '">' + l[1] + '</div>').join('') : '<span class="mu sm">Observations appear here.</span>') + '</div></div></div>' +
          '<div class="card"><h3>Stage ' + (stage + 1) + ': ' + STG[stage] + '</h3><p class="sm mu">' + ['Break open the cell walls so the cell contents are released.', 'Dissolve the membranes and let the DNA come free. Rest about 10 minutes.', 'Separate the DNA-containing liquid from cell walls and debris.', 'Pour the alcohol carefully and watch the DNA appear.'][stage] + '</p><div id="ctl">' + ctrlHTML() + '</div><div class="row" style="margin-top:10px"><button class="btn pri" id="run" ' + (done ? 'disabled' : '') + '>▶ Run ' + STG[stage].toLowerCase() + '</button>' + (done ? '<button class="btn" id="redo">↺ Redo this stage</button>' : '') + (done ? '<button class="btn pri" id="next">' + (stage === 3 ? 'See results →' : 'Next stage →') + '</button>' : '') + '</div><div id="obs" style="margin-top:12px">' + (done ? obsHTML(nt) : '') + '</div></div></div>';
      }
      const obsHTML = nt => '<b class="sm">Observations</b>' + nt.map(x => '<div class="fb ' + (x[0] === 'good' ? 'ok' : x[0] === 'bad' ? 'bad' : '') + '" style="margin:6px 0;padding:8px 12px;font-size:.88rem">' + (x[0] === 'good' ? '✓ ' : x[0] === 'bad' ? '✗ ' : '⚠ ') + x[1] + '</div>').join('');
      function readControls() {
        const g = id => $('#' + id, el); const num = id => g(id) ? +g(id).value : P[id];
        if (stage === 0) { P.chop = g('chop') ? g('chop').checked && has('knife') : false; P.mtime = num('mtime'); P.force = num('force'); }
        if (stage === 1) { P.soap = num('soap'); P.salt = num('salt'); P.temp = has('bath') ? num('temp') : 22; P.rest = num('rest'); P.stir = g('stir').value; }
        if (stage === 2) { P.filt = g('filt').value; P.fspeed = g('fspeed').value; P.squeeze = g('squeeze').checked; P.keep = g('keep').value; }
        if (stage === 3) { P.atemp = g('atemp').value; P.ratio = num('ratio'); P.angle = g('angle').value; P.pspeed = g('pspeed').value; P.pstir = g('pstir').value; P.wait = num('wait'); }
      }
      function runStage() {
        readControls(); if (stage === 0 && P.chop === false && $('#chop') && $('#chop').checked && !has('knife')) { CV.toast('You have no knife on the bench.'); }
        const r = stageFns[stage](); ran = true; R.keys = R.keys || []; if (!R.keys.includes(stage)) R.keys.push(stage);
        const key = ['mash', 'lyse', 'filter', 'prec'][stage]; R[key] = r.s; notes[stage] = r.n; if (stage === 0) R.mashRun = r.run; if (stage === 1) R.foam = r.foam; if (stage === 2) R.clarity = r.clarity; if (stage === 3) { R.layered = r.layered; R.spool = false; }
        const tot = r.n.filter(x => x[0] === 'bad').length; mistakes += tot; r.n.forEach(x => addLog(x[0], '<b>' + STG[stage] + ':</b> ' + x[1]));
        if (stage === 3) { const y = clamp(R.mash * R.lyse * R.filter * R.prec, 0, 1); R.threads = clamp(Math.pow(y, .75) * (.15 + .85 * r.layered), 0, 1); if (R.layered < .6) R.threads *= .5; }
        $('#run', el).disabled = true; const dur = stage === 1 ? 2200 : 1800;
        anim(dur, p => { const bn = $('#bn', el); if (bn) bn.innerHTML = bench(); }, () => { drawRun(); });
      }
      function drawEnd() {
        const F = finalCompute(), stars = F.tech >= 90 ? 3 : F.tech >= 70 ? 2 : 1;
        const rows = [['Mash', R.mash, .2], ['Lyse', R.lyse, .3], ['Filter', R.filter, .2], ['Precipitate', R.prec, .3]];
        el.innerHTML = head('') + '<div class="grid g2"><div class="stack"><div class="bench" id="bn">' + bench() + '</div><div class="card flat center"><div class="row" style="justify-content:center"><button class="btn pri" id="spool" ' + (R.spool ? 'disabled' : '') + '>🥢 ' + (R.spool ? 'DNA spooled!' : 'Spool the DNA onto the stick') + '</button></div><p class="sm mu" style="margin:8px 0 0" id="spm">' + (R.spool ? (R.threads > .5 ? 'A white, stringy clump wound onto the stick. It is many DNA molecules together, not one double helix.' : R.threads > .15 ? 'Only a small wisp of material came up.' : 'There was almost nothing to collect.') : 'Dip the stick into the alcohol layer and twirl gently.') + '</p></div></div>' +
          '<div class="stack"><div class="card center"><div class="eyebrow">Technique score</div><div class="score-big grad-text">' + F.tech + '%</div><div class="stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</div><p class="sm mu">DNA yield: <b>' + (F.yieldF > .6 ? 'excellent' : F.yieldF > .3 ? 'moderate' : F.yieldF > .1 ? 'low' : 'very low') + '</b> · mistakes made: ' + mistakes + (redo ? ' · redone stages: ' + redo : '') + '</p>' + rows.map(r => '<div class="row" style="margin:6px 0"><span style="min-width:90px;text-align:left" class="sm">' + r[0] + '</span><div class="bar" style="flex:1"><i style="width:' + pct(r[1]) + '%"></i></div><b class="sm">' + pct(r[1]) + '%</b></div>').join('') + '</div>' +
          '<div class="card"><h4>Troubleshooting report</h4><div class="stack sm" id="tr"></div></div></div></div><div class="card" style="margin-top:16px"><div class="eyebrow">Lab reflection</div><div class="grid g2" id="refl"></div></div><div class="callout tip" style="margin:16px 0"><b class="t">Is it pure DNA?</b>No. The extract can also contain RNA and proteins. In a real laboratory, <b>protease</b> removes proteins and <b>RNase</b> removes RNA. A warm water bath of about 50–60 °C can help, although room temperature also works. Other ripe, soft fruits such as strawberry or banana can also work.</div><div class="row"><button class="btn pri" id="again">↺ Run the lab again</button><a class="btn" href="#/quiz">Take the DNA quiz</a><a class="btn" href="#/study?c=dna">Study guide chapter</a></div>';
        const tr = [];
        if (R.layered < .6) tr.push('<b>Cloudy mixture, no clear layer:</b> the alcohol was stirred in or poured too fast or straight in. Pour slowly down the side and do not stir.');
        if (R.threads < .3 && R.layered >= .6) tr.push('<b>Very little DNA or no threads:</b> a step was skipped or rushed. Check ' + [R.mash < .6 && 'mashing', R.lyse < .6 && 'lysis (soap, salt, resting time)', R.filter < .6 && 'filtering', R.prec < .6 && 'alcohol temperature or volume'].filter(Boolean).join(', ') + '.');
        if (R.filter < .6) tr.push('<b>Threads hard to see:</b> pulp was not filtered out or the wrong part was kept.');
        if (R.prec < .6 && R.layered >= .6) tr.push('<b>Few threads:</b> the alcohol may not have been cold enough or the volume was too small.');
        if (!tr.length) tr.push('Great technique. Your layers stayed separate and the DNA clumped at the boundary.'); $('#tr', el).innerHTML = tr.map(t => '<div>' + t + '</div>').join('');
        const Q = [{ q: 'Why is soap added?', o: ['It dissolves the lipid membranes of the cells and nuclei', 'It makes DNA glow', 'It filters out the pulp', 'It cools the mixture'], a: 0, e: 'Soap breaks down the lipid membranes, releasing the DNA.' }, { q: 'Why is salt added?', o: ['It shields the negative charge on DNA so strands can clump', 'It dissolves DNA', 'It kills the tomato cells', 'It warms the water'], a: 0, e: 'Salt neutralises DNA’s negative charge, helping the strands clump when alcohol is added.' }, { q: 'Why is the alcohol poured slowly down the side without stirring?', o: ['To keep two layers so DNA clumps at the boundary', 'To warm the mixture', 'To dissolve the DNA faster', 'To remove the salt'], a: 0, e: 'DNA is insoluble in cold alcohol and clumps where the layers meet. Stirring mixes the layers.' }, { q: 'The white threads are…', o: ['Many DNA molecules clumped together (with some RNA and protein)', 'A single visible double helix', 'Tomato seeds', 'Soap residue only'], a: 0, e: 'They are many DNA molecules clumped together, not pure DNA.' }];
        Q.forEach((q, i) => { const d = document.createElement('div'); $('#refl', el).appendChild(d); CV.mcq(d, q, ok => { if (ok) CV.award('dna-r' + i, 8, 'Correct'); }); });
        if (!R.final) { R.final = true; S.dna.runs++; S.dna.best = Math.max(S.dna.best, F.tech); S.dna.mistakes += mistakes; S.games.dnaLab = Math.max(S.games.dnaLab || 0, stars); if (S.dna.runs === 1) CV.award('dna-run1', 50, 'DNA extracted!'); else CV.grant(5, 'Lab repeated'); if (F.tech >= 90) CV.award('dna-perfect', 40, 'Perfect technique'); if (F.tech >= 70) { CV.award('dna-ok', 20, 'Lab passed'); CV.completeLesson('dna'); } CV.touch(); if (F.tech >= 90) CV.confetti(); }
        ran = true; prog = 1;
      }

      /* ---------- events ---------- */
      CV.on(el, 'change', '[data-sf]', (e, c) => { c.checked ? safeSel.add(+c.dataset.sf) : safeSel.delete(+c.dataset.sf); });
      CV.on(el, 'click', '#sfc', () => {
        const ok = SAFE.every((s, i) => s[1] === safeSel.has(i)); const m = $('#sfm', el);
        if (ok) { safeOK = true; m.innerHTML = '<div class="fb ok" style="margin-top:10px"><b>Safety check passed.</b> Alcohol is flammable, nothing in the lab is tasted, and you wash your hands afterwards.</div><button class="btn pri" id="togear" style="margin-top:10px">Choose equipment →</button>'; }
        else { const wrong = SAFE.filter((s, i) => s[1] !== safeSel.has(i)).length; m.innerHTML = '<div class="fb bad" style="margin-top:10px"><b>Not yet.</b> ' + wrong + ' statement(s) are wrong. Remember: alcohol is flammable (no flames or heat), never taste lab materials, and never mix chemicals randomly.</div>'; }
      });
      CV.on(el, 'click', '#togear', () => { phase = 'gear'; draw(); });
      CV.on(el, 'click', '[data-gear]', (e, b) => { const k = b.dataset.gear, g = GEAR.find(x => x[0] === k); if (has(k)) gear.delete(k); else { gear.add(k); if (g[3] === 'bad') CV.toast('⚠ ' + g[2] + ': ' + g[4]); else if (g[3] === 'sub') CV.toast('Heads up: ' + g[4]); } draw(); });
      CV.on(el, 'click', '#start', () => { phase = 'run'; stage = 0; ran = false; R = {}; notes = {}; log = []; mistakes = 0; redo = 0; P.temp = has('bath') ? 55 : 22; draw(); });
      CV.on(el, 'input', '#ctl input[type=range]', (e, r) => { const v = $('#' + r.id + 'v', el); if (v) { const u = v.textContent.replace(/^[\d.\-]+/, ''); v.textContent = (r.id === 'ratio' ? (+r.value).toFixed(1) : r.value) + (r.id === 'salt' ? (+r.value === 1 ? ' pinch' : ' pinches') : u); } });
      CV.on(el, 'click', '#run', () => runStage());
      CV.on(el, 'click', '#redo', () => { R.keys = R.keys.filter(k => k !== stage); redo++; mistakes++; ran = false; drawRun(); });
      CV.on(el, 'click', '#next', () => { if (stage === 3) { phase = 'end'; draw(); } else { stage++; ran = false; drawRun(); } });
      CV.on(el, 'click', '#spool', () => { R.spool = true; $('#spool', el).disabled = true; $('#bn', el).innerHTML = bench(); $('#spm', el).textContent = R.threads > .5 ? 'A white, stringy clump wound onto the stick. It is many DNA molecules together, not one double helix.' : R.threads > .15 ? 'Only a small wisp of material came up.' : 'There was almost nothing to collect.'; });
      CV.on(el, 'click', '#again', () => { phase = 'gear'; R = {}; notes = {}; log = []; ran = false; draw(); });
      draw();
      return () => stopAnim();
    }
  });
})();
