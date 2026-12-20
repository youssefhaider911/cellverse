/* DragBoard: a small SVG engine for drag-and-drop (mouse, touch and keyboard) used by the Chromosome Studio and labs. */
(function () {
  'use strict';
  const CV = window.CV;
  const NS = 'http://www.w3.org/2000/svg';
  const BLUE = '#38bdf8', PINK = '#f472b6';
  CV.COL = { blue: BLUE, pink: PINK };

  /* Chromosome drawing. kind 'X' = replicated chromosome (cols: [TL,TR,BL,BR]); 'I' = single chromatid (cols: [top,bottom]). */
  CV.chrSVG = (kind, L, cols) => {
    if (kind === 'X') return '<path class="arm" d="M0 0 L-9 ' + -L + '" stroke="' + cols[0] + '"/><path class="arm" d="M0 0 L9 ' + -L + '" stroke="' + cols[1] + '"/><path class="arm" d="M0 0 L-9 ' + L + '" stroke="' + cols[2] + '"/><path class="arm" d="M0 0 L9 ' + L + '" stroke="' + cols[3] + '"/><circle class="cen" r="5.5"/>';
    return '<path class="arm" d="M0 ' + -L + ' L0 0" stroke="' + cols[0] + '"/><path class="arm" d="M0 0 L0 ' + L + '" stroke="' + cols[1] + '"/><circle class="cen" r="4.5"/>';
  };

  CV.Board = class {
    constructor(host, o = {}) {
      this.W = o.w || 600; this.H = o.h || 340; this.items = new Map(); this.zones = new Map(); this.sel = null; this.locked = false; this.mistakes = 0;
      host.innerHTML = '<svg class="board" viewBox="0 0 ' + this.W + ' ' + this.H + '" role="group" aria-label="' + (o.label || 'Interactive board') + '"><g class="bg"></g><g class="zs"></g><g class="is"></g><g class="fx"></g></svg>';
      this.svg = host.firstChild; this.gbg = this.svg.querySelector('.bg'); this.gz = this.svg.querySelector('.zs'); this.gi = this.svg.querySelector('.is'); this.gfx = this.svg.querySelector('.fx');
      this.onDrop = () => true; this.onChange = () => { }; this.onMsg = () => { };
      this._bind();
    }
    pt(e) { const p = this.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(this.svg.getScreenCTM().inverse()); return { x: q.x, y: q.y }; }
    bg(html) { this.gbg.innerHTML = html; }
    fx(html) { this.gfx.innerHTML = html; }
    clear() { this.gbg.innerHTML = ''; this.gz.innerHTML = ''; this.gi.innerHTML = ''; this.gfx.innerHTML = ''; this.items.clear(); this.zones.clear(); this.sel = null; }
    /* zone: {id,x,y,w,h,label,slots:[[x,y]..],cap,round,slotFn(item)} */
    zone(z) {
      z.items = []; const g = document.createElementNS(NS, 'g'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'Drop zone: ' + (z.label || z.id)); g.dataset.zone = z.id;
      g.innerHTML = '<rect class="zone" x="' + z.x + '" y="' + z.y + '" width="' + z.w + '" height="' + z.h + '" rx="' + (z.round || 14) + '"/>' + (z.label ? '<text class="zlabel" x="' + (z.x + z.w / 2) + '" y="' + (z.y + 15) + '">' + z.label + '</text>' : '');
      this.gz.appendChild(g); z.el = g; this.zones.set(z.id, z); return z;
    }
    /* item: {id,x,y,kind:'X'|'I'|'C'|'N'|'H'|'T',L,cols,pair,fixed,onTap,html,label} */
    item(it) {
      it.home = { x: it.x, y: it.y }; it.zone = null; const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'chr'); g.dataset.id = it.id;
      if (!it.fixed || it.onTap) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); } g.setAttribute('aria-label', it.label || it.id);
      it.el = g; this.items.set(it.id, it); this.gi.appendChild(g); this.draw(it); return it;
    }
    draw(it) {
      let h;
      if (it.html) h = it.html;
      else if (it.kind === 'C') h = '<circle r="11" fill="#fde68a" stroke="#f59e0b" stroke-width="2"/><path d="M-7 0H7M0 -7V7M-5 -5L5 5M5 -5L-5 5" stroke="#b45309" stroke-width="1.6"/>';
      else if (it.kind === 'N') h = '<ellipse rx="' + (it.rx || 62) + '" ry="' + (it.ry || 78) + '" fill="rgba(139,92,246,.12)" stroke="#c4b5fd" stroke-width="3" stroke-dasharray="5 4"/><text class="lbl" y="4">nuclear envelope</text>';
      else if (it.kind === 'H') h = '<rect x="-22" y="-11" width="44" height="22" rx="11" fill="#f97316" stroke="#fed7aa" stroke-width="2"/><text class="lbl" y="4" style="fill:#fff">pinch</text>';
      else if (it.kind === 'T') h = '<circle r="15" fill="#facc15" stroke="#fff" stroke-width="2"/><text class="lbl" y="4" style="fill:#422">⚡</text>';
      else h = CV.chrSVG(it.kind, it.L || 40, it.cols) + (it.tag ? '<text class="lbl" y="' + ((it.L || 40) + 16) + '">' + it.tag + '</text>' : '');
      const hw = it.kind === 'N' ? 70 : it.kind === 'I' ? 10 : 24;
      it.el.innerHTML = '<g class="in"><rect x="-' + hw + '" y="-' + ((it.kind === 'N') ? 85 : (it.L || 24) + 10) + '" width="' + hw * 2 + '" height="' + ((it.kind === 'N') ? 170 : ((it.L || 24) + 10) * 2) + '" fill="transparent"/>' + h + '</g>';
      this.move(it, it.x, it.y);
    }
    move(it, x, y) { it.x = x; it.y = y; it.el.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    remove(id) { const it = this.items.get(id); if (!it) return; if (it.zone) { const z = this.zones.get(it.zone); z.items = z.items.filter(i => i !== it); } it.el.remove(); this.items.delete(id); }
    inZone(zid) { return this.zones.get(zid).items; }
    zoneAt(x, y) { let best = null; for (const z of this.zones.values()) if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) best = z; return best; }
    slotFor(z, it) {
      if (z.slotFn) return z.slotFn(it, z);
      if (z.slots) { const used = z.items.filter(i => i !== it).map(i => i.slot); for (let k = 0; k < z.slots.length; k++) if (!used.includes(k)) { it.slot = k; return z.slots[k]; } return z.slots[z.slots.length - 1]; }
      return [it.x, it.y];
    }
    place(it, zid, silent) {
      if (it.zone) { const z0 = this.zones.get(it.zone); z0.items = z0.items.filter(i => i !== it); }
      it.zone = zid || null;
      if (zid) { const z = this.zones.get(zid); z.items.push(it); const p = this.slotFor(z, it); this.move(it, p[0], p[1]); } else this.move(it, it.home.x, it.home.y);
      this.setSel(null); this.flash();
    }
    flash(cls, ids) { for (const z of this.zones.values()) z.el.firstChild.setAttribute('class', 'zone' + (cls && (!ids || ids.includes(z.id)) ? ' ' + cls : '')); }
    setSel(it) { if (this.sel) this.sel.el.classList.remove('sel'); this.sel = it; if (it) it.el.classList.add('sel'); }
    shake(it) { const n = it.el.firstChild; n.classList.remove('wrongflash'); void it.el.getBBox(); n.classList.add('wrongflash'); setTimeout(() => n.classList.remove('wrongflash'), 450); }
    /* try dropping item into zone id (or null). returns boolean */
    tryDrop(it, zid) {
      const r = zid ? this.onDrop(it, zid, this) : 'Drop it on one of the highlighted zones.';
      if (r === true) { this.place(it, zid); this.onChange(it); return true; }
      this.mistakes++; this.onMsg(r || 'That is not the right place.', 'bad');
      const prev = it.zone ? this.zones.get(it.zone) : null; if (prev) { const p = this.slotFor(prev, it); this.move(it, p[0], p[1]); } else this.move(it, it.home.x, it.home.y); this.shake(it); this.setSel(null); this.flash(); return false;
    }
    _bind() {
      const s = this.svg; let drag = null;
      s.addEventListener('pointerdown', e => {
        if (this.locked) return; const g = e.target.closest('.chr'); if (!g) { const zg = e.target.closest('[data-zone]'); if (zg && this.sel) { this._drop(this.sel, zg.dataset.zone); } return; }
        const it = this.items.get(g.dataset.id); if (!it) return;
        if (it.fixed && !it.onTap) return; e.preventDefault(); const p = this.pt(e);
        drag = { it, sx: p.x, sy: p.y, ox: it.x, oy: it.y, moved: false, id: e.pointerId }; try { s.setPointerCapture(e.pointerId); } catch (_) { }
      });
      s.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return; const p = this.pt(e), dx = p.x - drag.sx, dy = p.y - drag.sy;
        if (!drag.moved && Math.hypot(dx, dy) < 5) return; if (drag.it.fixed) return;
        if (!drag.moved) { drag.moved = true; drag.it.el.classList.add('drag'); this.gi.appendChild(drag.it.el); }
        this.move(drag.it, CV.clamp(drag.ox + dx, 10, this.W - 10), CV.clamp(drag.oy + dy, 10, this.H - 10));
        const z = this.zoneAt(drag.it.x, drag.it.y); this.flash('hot', z ? [z.id] : []);
      });
      const end = e => {
        if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; d.it.el.classList.remove('drag');
        if (!d.moved) { this._tap(d.it); return; }
        const z = this.zoneAt(d.it.x, d.it.y); this.tryDrop(d.it, z ? z.id : null);
      };
      s.addEventListener('pointerup', end); s.addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.id) { const d = drag; drag = null; d.it.el.classList.remove('drag'); this.move(d.it, d.ox, d.oy); this.flash(); } });
      s.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return; if (this.locked) return;
        const g = e.target.closest('.chr'), zg = e.target.closest('[data-zone]');
        if (g) { e.preventDefault(); this._tap(this.items.get(g.dataset.id)); } else if (zg && this.sel) { e.preventDefault(); this._drop(this.sel, zg.dataset.zone); }
      });
    }
    _tap(it) { if (it.onTap) { it.onTap(it, this); return; } if (it.fixed) return; this.setSel(this.sel === it ? null : it); if (this.sel) this.onMsg('Selected. Now tap or press Enter on the zone where it belongs.', 'info'); }
    _drop(it, zid) { this.setSel(null); this.tryDrop(it, zid); }
  };
})();
