//////////////////////////////////////////////////////////////////////////////
// A probability curve drawn as inline SVG, with draggable points on the
// x-axis.  It scales to the width of the screen, and the points work with a
// finger, a mouse or the keyboard (arrow keys), so no extra library is needed.
//
//   var g = DistGraph.create(containerElement, { onMove: function (id, x) {...} });
//   g.render({
//       pdf, xmin, xmax,                  the curve and the range of x to draw
//       ticks: [{ x, label }],            labels under the axis
//       shade: [[lo, hi], ...],           areas to shade
//       handles: [{ id, x, label, name, valuetext, step, anchor, visible, draggable }],
//       description                       text read by screen readers
//   });
// onMove is called while a point is dragged (or moved with the keys) with the new x,
// already rounded to `step`.  The caller then calls render() again.
//////////////////////////////////////////////////////////////////////////////

var DistGraph = (function () {
	'use strict';

	var NS = 'http://www.w3.org/2000/svg';
	var W = 480, H = 270;
	var M = { left: 16, right: 16, top: 34, bottom: 46 };
	var AXIS_Y = H - M.bottom;

	function el(tag, attrs, text) {
		var e = document.createElementNS(NS, tag);
		for (var k in attrs) { e.setAttribute(k, attrs[k]); }
		if (text !== undefined) { e.textContent = text; }
		return e;
	}

	function create(container, opts) {
		var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'class': 'dg-svg', focusable: 'false' });
		var title = el('title', {}); var desc = el('desc', {});
		svg.appendChild(title); svg.appendChild(desc);
		var statics = el('g', {}); svg.appendChild(statics);
		var handleLayer = el('g', {}); svg.appendChild(handleLayer);
		container.innerHTML = '';
		container.appendChild(svg);

		var handles = {};       // id -> { g, ... }
		var cur = null;         // the spec last drawn

		function px(x) { return M.left + (x - cur.xmin) / (cur.xmax - cur.xmin) * (W - M.left - M.right); }
		function xFromClient(cx, cy) {
			var pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
			var q = pt.matrixTransform(svg.getScreenCTM().inverse());
			return cur.xmin + (q.x - M.left) / (W - M.left - M.right) * (cur.xmax - cur.xmin);
		}

		function snap(h, x) {
			if (h.step) { x = Math.round(x / h.step) * h.step; }
			return Math.max(cur.xmin, Math.min(cur.xmax, x));
		}

		function makeHandle(id) {
			var g = el('g', { 'class': 'dg-handle', tabindex: '0', role: 'slider' });
			var line = el('line', { 'class': 'dg-hline', x1: 0, x2: 0, y1: 0, y2: 0 });
			var label = el('text', { 'class': 'dg-hlabel', y: 0 });
			var hit = el('circle', { 'class': 'dg-hit', r: 34, cy: 0 });
			var dot = el('circle', { 'class': 'dg-dot', r: 9, cy: 0 });
			[line, label, hit, dot].forEach(function (c) { g.appendChild(c); });
			var h = { id: id, g: g, line: line, label: label, spec: null };
			handles[id] = h;
			handleLayer.appendChild(g);

			function move(x) { if (h.spec && h.spec.draggable) { opts.onMove(id, snap(h.spec, x)); } }
			g.addEventListener('pointerdown', function (e) {
				if (!h.spec || !h.spec.draggable) { return; }
				e.preventDefault();
				g.setPointerCapture(e.pointerId); h.dragging = true; g.classList.add('dg-active'); g.focus();
			});
			g.addEventListener('pointermove', function (e) { if (h.dragging) { move(xFromClient(e.clientX, e.clientY)); } });
			function stop(e) { h.dragging = false; g.classList.remove('dg-active'); }
			g.addEventListener('pointerup', stop); g.addEventListener('pointercancel', stop);
			g.addEventListener('keydown', function (e) {
				if (!h.spec || !h.spec.draggable) { return; }
				var s = h.spec, sd = s.step * 10, d = 0;      // arrow = 10 steps, Shift+arrow = 1 step
				if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { d = -1; }
				else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { d = 1; }
				else if (e.key === 'PageDown') { d = -1; sd = s.step * 100; }
				else if (e.key === 'PageUp') { d = 1; sd = s.step * 100; }
				else if (e.key === 'Home') { e.preventDefault(); move(cur.xmin); return; }
				else if (e.key === 'End') { e.preventDefault(); move(cur.xmax); return; }
				else { return; }
				e.preventDefault();
				move(s.x + d * (e.shiftKey ? s.step : sd));
			});
			return h;
		}

		function render(spec) {
			cur = spec;
			var plotW = W - M.left - M.right, plotH = AXIS_Y - M.top;
			// the curve
			var N = 240, ys = [], ymax = 0, i;
			for (i = 0; i <= N; i++) { var xx = spec.xmin + (spec.xmax - spec.xmin) * i / N; var yy = spec.pdf(xx); ys.push(yy); if (yy > ymax) { ymax = yy; } }
			if (!(ymax > 0)) { ymax = 1; }
			function py(y) { return AXIS_Y - y / ymax * plotH * 0.96; }
			cur.py = py;

			statics.innerHTML = '';
			(spec.shade || []).forEach(function (r) {
				var lo = Math.max(r[0], spec.xmin), hi = Math.min(r[1], spec.xmax);
				if (!(hi > lo)) { return; }
				var pts = [px(lo) + ',' + AXIS_Y];
				for (var k = 0; k <= 120; k++) { var x = lo + (hi - lo) * k / 120; pts.push(px(x).toFixed(2) + ',' + py(spec.pdf(x)).toFixed(2)); }
				pts.push(px(hi) + ',' + AXIS_Y);
				statics.appendChild(el('polygon', { 'class': 'dg-shade', points: pts.join(' ') }));
			});
			var d = '';
			for (i = 0; i <= N; i++) { d += (i ? 'L' : 'M') + px(spec.xmin + (spec.xmax - spec.xmin) * i / N).toFixed(2) + ' ' + py(ys[i]).toFixed(2); }
			statics.appendChild(el('path', { 'class': 'dg-curve', d: d }));
			statics.appendChild(el('line', { 'class': 'dg-axis', x1: M.left, x2: W - M.right, y1: AXIS_Y, y2: AXIS_Y }));
			(spec.ticks || []).forEach(function (t) {
				statics.appendChild(el('line', { 'class': 'dg-tick', x1: px(t.x), x2: px(t.x), y1: AXIS_Y - 4, y2: AXIS_Y + 4 }));
				statics.appendChild(el('text', { 'class': 'dg-ticklabel', x: px(t.x), y: AXIS_Y + 30, 'text-anchor': 'middle' }, t.label));
			});

			title.textContent = spec.title || 'Probability curve';
			desc.textContent = spec.description || '';
			svg.setAttribute('aria-label', (spec.title || 'Probability curve') + '. ' + (spec.description || ''));

			var seen = {};
			(spec.handles || []).forEach(function (hs) {
				seen[hs.id] = true;
				var h = handles[hs.id] || makeHandle(hs.id);
				h.spec = hs;
				h.g.style.display = hs.visible === false ? 'none' : '';
				h.g.setAttribute('transform', 'translate(' + px(Math.max(spec.xmin, Math.min(spec.xmax, hs.x))).toFixed(2) + ' ' + AXIS_Y + ')');
				var top = py(spec.pdf(Math.max(spec.xmin, Math.min(spec.xmax, hs.x)))) - AXIS_Y;
				h.line.setAttribute('y2', Math.min(-12, top));
				h.label.setAttribute('y', Math.min(-12, top) - 6);
				h.label.setAttribute('text-anchor', hs.anchor || 'middle');
				h.label.setAttribute('dx', hs.anchor === 'end' ? -4 : (hs.anchor === 'start' ? 4 : 0));
				h.label.textContent = hs.label;
				h.g.setAttribute('aria-label', hs.name);
				h.g.setAttribute('aria-valuemin', spec.xmin); h.g.setAttribute('aria-valuemax', spec.xmax);
				h.g.setAttribute('aria-valuenow', hs.x); h.g.setAttribute('aria-valuetext', hs.valuetext || hs.label);
				h.g.setAttribute('aria-orientation', 'horizontal');
				h.g.classList.toggle('dg-fixed', !hs.draggable);
				if (hs.draggable) { h.g.setAttribute('tabindex', '0'); } else { h.g.removeAttribute('tabindex'); }
			});
			for (var id in handles) { if (!seen[id]) { handles[id].g.style.display = 'none'; handles[id].spec = null; } }
		}

		return { render: render, svg: svg };
	}

	return { create: create };
})();
