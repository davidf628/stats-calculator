//////////////////////////////////////////////////////////////////////////////
// The drawings for the Stats-menu plots: dot plot, box plot, scatter plot, histogram.
//
// Every function here is a plain calculation that turns numbers into an SVG picture; none of them
// reads the page.  statscalc/plot_pages.js reads the lists and calls these.  Each one returns
//
//     { svg: <svg>, description: 'a sentence or two for people who cannot see the picture',
//       table: { head: [...], rows: [[...], ...], caption: '...', note: '...' }  (or null) }
//
// The pictures are drawn in a 600-wide box and scale to fit the screen.  Their colors and line widths
// come from the pl-* rules in css/stats_calculator.css (PlotTools copies them into the saved picture).
//////////////////////////////////////////////////////////////////////////////

var PlotCharts = (function () {
	'use strict';

	var NS = 'http://www.w3.org/2000/svg';
	var W = 600;

	function el(tag, attrs, text) {
		var e = document.createElementNS(NS, tag);
		for (var k in attrs) { e.setAttribute(k, attrs[k]); }
		if (text !== undefined) { e.textContent = text; }
		return e;
	}
	function f1(v) { return v.toFixed(1); }
	function minus(s) { return String(s).replace('-', '−'); }

	// A number as short text (no 0.30000000000000004).
	function num(v) { return String(Number(Number(v).toPrecision(10))); }
	function short(v) { return String(Number(Number(v).toPrecision(5))); }

	// ---- axis scales ----------------------------------------------------------------------

	// A round step (1, 2 or 5 times a power of ten) and the tick marks it gives from below `lo` to above `hi`.
	// { integer: true } never uses a step smaller than 1 (for counts).
	function niceTicks(lo, hi, o) {
		o = o || {};
		if (!(hi > lo)) { var c = lo; lo = c - 1; hi = c + 1; }
		var raw = (hi - lo) / (o.target || 6), pow = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / pow;
		var step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow;
		if (o.integer && step < 1) { step = 1; }
		var min = Math.floor(lo / step + 1e-9) * step, max = Math.ceil(hi / step - 1e-9) * step;
		var dec = Math.max(0, -Math.floor(Math.log(step) / Math.LN10 + 1e-9)), ticks = [];
		for (var i = 0; min + i * step <= max + step / 2; i++) {
			var v = Number((min + i * step).toFixed(dec + 2));
			ticks.push({ v: v, label: minus(v.toFixed(dec)) });
		}
		return { min: Number(min.toFixed(dec + 2)), max: Number(max.toFixed(dec + 2)), step: step, ticks: ticks };
	}

	// ---- the frame: svg, title, axis labels, room for the axes ------------------------------

	function frame(o) {
		var H = o.height || 340;
		var m = { left: o.left || 62, right: 24, top: o.title ? 46 : 20, bottom: o.xLabel ? 62 : 42 };
		var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': o.description, 'class': 'pl-svg', focusable: 'false' });
		svg.appendChild(el('title', {}, o.title || o.kind));
		var plot = { l: m.left, r: W - m.right, t: m.top, b: H - m.bottom };
		if (o.title) { svg.appendChild(el('text', { x: W / 2, y: 28, 'class': 'pl-title', 'text-anchor': 'middle' }, o.title)); }
		if (o.xLabel) { svg.appendChild(el('text', { x: f1((plot.l + plot.r) / 2), y: H - 12, 'class': 'pl-axislabel', 'text-anchor': 'middle' }, o.xLabel)); }
		if (o.yLabel) { svg.appendChild(el('text', { x: -f1((plot.t + plot.b) / 2), y: 18, transform: 'rotate(-90)', 'class': 'pl-axislabel', 'text-anchor': 'middle' }, o.yLabel)); }
		return { svg: svg, plot: plot, H: H };
	}

	// the horizontal axis along the bottom; `ticks` = [{ v, label }]; `labelled` says which ticks get a number
	function xAxis(fr, X, ticks, labelEvery) {
		var p = fr.plot;
		fr.svg.appendChild(el('line', { x1: f1(p.l), y1: f1(p.b), x2: f1(p.r), y2: f1(p.b), 'class': 'pl-axis' }));
		ticks.forEach(function (t, i) {
			fr.svg.appendChild(el('line', { x1: f1(X(t.v)), y1: f1(p.b), x2: f1(X(t.v)), y2: f1(p.b + 6), 'class': 'pl-tick' }));
			if (!labelEvery || i % labelEvery === 0) {
				fr.svg.appendChild(el('text', { x: f1(X(t.v)), y: f1(p.b + 22), 'class': 'pl-ticklabel', 'text-anchor': 'middle' }, t.label));
			}
		});
	}
	function yAxis(fr, Y, ticks, grid) {
		var p = fr.plot;
		if (grid) {
			ticks.forEach(function (t) { fr.svg.appendChild(el('line', { x1: f1(p.l), y1: f1(Y(t.v)), x2: f1(p.r), y2: f1(Y(t.v)), 'class': 'pl-grid' })); });
		}
		fr.svg.appendChild(el('line', { x1: f1(p.l), y1: f1(p.t), x2: f1(p.l), y2: f1(p.b), 'class': 'pl-axis' }));
		ticks.forEach(function (t) {
			fr.svg.appendChild(el('line', { x1: f1(p.l - 6), y1: f1(Y(t.v)), x2: f1(p.l), y2: f1(Y(t.v)), 'class': 'pl-tick' }));
			fr.svg.appendChild(el('text', { x: f1(p.l - 10), y: f1(Y(t.v) + 4.5), 'class': 'pl-ticklabel', 'text-anchor': 'end' }, t.label));
		});
	}

	// ---- dot plot ---------------------------------------------------------------------------
	// groups = [{ name, values: [distinct, ascending], counts: [how many of each] }]
	// One list is drawn alone; several lists are drawn one above the other on the same horizontal axis.
	function dot(groups, o) {
		var many = groups.length > 1, lo = Infinity, hi = -Infinity, maxCount = 0, i, g;
		groups.forEach(function (gr) {
			gr.n = 0; gr.top = 0;
			for (i = 0; i < gr.values.length; i++) { gr.n += gr.counts[i]; gr.top = Math.max(gr.top, gr.counts[i]); }
			lo = Math.min(lo, gr.values[0]); hi = Math.max(hi, gr.values[gr.values.length - 1]); maxCount = Math.max(maxCount, gr.top);
		});
		var pad = (hi - lo) * 0.04 || 0.5, ax = niceTicks(lo - pad, hi + pad);
		var description = (many ? 'Dot plots of ' + groups.map(function (gr) { return gr.name; }).join(', ') + ' on the same axis. ' : 'Dot plot of ' + groups[0].name + '. ')
			+ groups.map(function (gr) {
				var tallest = [];
				for (i = 0; i < gr.values.length; i++) { if (gr.counts[i] === gr.top) { tallest.push(num(gr.values[i])); } }
				return (many ? gr.name + ': ' : '') + gr.n + (gr.n === 1 ? ' value' : ' values') + ', from ' + num(gr.values[0]) + ' to ' + num(gr.values[gr.values.length - 1]) + '. '
					+ (gr.top > 1 ? 'The tallest stack has ' + gr.top + ' dots, at ' + tallest.join(' and ') + '.' : 'No value is repeated.');
			}).join(' ');
		// the dots are as big as they can be (up to a radius of 10) without touching their neighbors sideways,
		// and each strip is only as tall as the tallest stack needs
		var left = many ? 56 : 30, right = W - 24, X = function (v) { return left + (v - ax.min) / (ax.max - ax.min) * (right - left); };
		var minGap = Infinity;
		groups.forEach(function (gr) { for (i = 1; i < gr.values.length; i++) { minGap = Math.min(minGap, X(gr.values[i]) - X(gr.values[i - 1])); } });
		var r = Math.min(10, isFinite(minGap) ? minGap / 2 - 0.3 : 10, (many ? 150 : 220) / (maxCount * 2));
		r = Math.max(r, 1.5);
		var stripH = Math.max(many ? 70 : 110, maxCount * 2 * r + 12);
		var fr = frame({ kind: 'Dot plot', height: stripH * groups.length + (o.title ? 46 : 20) + (o.xLabel ? 62 : 42), title: o.title, xLabel: o.xLabel, description: description, left: left });
		var p = fr.plot;
		groups.forEach(function (gr, gi) {
			var base = p.t + stripH * (gi + 1), dots = el('g', { 'class': 'pl-dots', 'data-name': gr.name });
			for (i = 0; i < gr.values.length; i++) {
				for (var k = 0; k < gr.counts[i]; k++) {
					dots.appendChild(el('circle', { cx: f1(X(gr.values[i])), cy: f1(base - r - 1 - k * 2 * r), r: f1(r), 'class': 'pl-dot', 'data-value': num(gr.values[i]) }));
				}
			}
			fr.svg.appendChild(dots);
			if (many) {
				fr.svg.appendChild(el('line', { x1: f1(p.l), y1: f1(base), x2: f1(p.r), y2: f1(base), 'class': gi === groups.length - 1 ? 'pl-axis' : 'pl-grid' }));
				fr.svg.appendChild(el('text', { x: f1(p.l - 10), y: f1(base - stripH / 2 + 5), 'class': 'pl-grouplabel', 'text-anchor': 'end' }, gr.name));
			}
		});
		xAxis(fr, X, ax.ticks);

		var table;
		if (!many) {
			g = groups[0];
			table = { head: ['Value', 'Number of dots'], rows: g.values.map(function (v, j) { return [num(v), String(g.counts[j])]; }), caption: 'The values in the dot plot of ' + g.name };
		} else {
			var all = {}, keys = [];
			groups.forEach(function (gr, gi) { gr.values.forEach(function (v, j) { if (!(v in all)) { all[v] = []; keys.push(v); } all[v][gi] = gr.counts[j]; }); });
			keys.sort(function (a, b) { return a - b; });
			table = { head: ['Value'].concat(groups.map(function (gr) { return 'Dots in ' + gr.name; })),
				rows: keys.map(function (v) { return [num(v)].concat(groups.map(function (gr, gi) { return String(all[v][gi] || 0); })); }),
				caption: 'The values in the dot plots' };
		}
		return { svg: fr.svg, description: description, table: table };
	}

	// ---- box plot ---------------------------------------------------------------------------
	// groups = [{ name, n, min, q1, median, q3, max, lowEnd, highEnd, outliers: [{ v, count }] }]
	// lowEnd and highEnd are where the whiskers stop; outliers are drawn as separate circles.
	function box(groups, o) {
		var lo = Infinity, hi = -Infinity;
		groups.forEach(function (g) { lo = Math.min(lo, g.min); hi = Math.max(hi, g.max); });
		var pad = (hi - lo) * 0.04 || 0.5, ax = niceTicks(lo - pad, hi + pad);
		var rowH = 76, plotH = rowH * groups.length;
		var description = (o.modified ? 'Modified box plot' : 'Box plot') + (groups.length > 1 ? 's' : '') + ' of ' + groups.map(function (g) { return g.name; }).join(', ') + '. '
			+ groups.map(function (g) {
				return g.name + ': minimum ' + num(g.min) + ', first quartile ' + num(g.q1) + ', median ' + num(g.median) + ', third quartile ' + num(g.q3) + ', maximum ' + num(g.max)
					+ (o.modified ? (g.outliers.length ? '; outliers at ' + g.outliers.map(function (x) { return num(x.v); }).join(', ') : '; no outliers') : '') + '.';
			}).join(' ');
		var fr = frame({ kind: 'Box plot', height: plotH + (o.title ? 46 : 20) + (o.xLabel ? 62 : 42), title: o.title, xLabel: o.xLabel, description: description, left: 56 });
		var p = fr.plot, X = function (v) { return p.l + (v - ax.min) / (ax.max - ax.min) * (p.r - p.l); };

		groups.forEach(function (g, i) {
			var cy = p.t + rowH * i + rowH / 2, hh = 20;
			var grp = el('g', { 'class': 'pl-boxgroup', 'data-name': g.name, 'data-q1': num(g.q1), 'data-median': num(g.median), 'data-q3': num(g.q3),
				'data-low': num(g.lowEnd), 'data-high': num(g.highEnd), 'data-outliers': g.outliers.map(function (x) { return num(x.v); }).join(',') });
			grp.appendChild(el('line', { x1: f1(X(g.lowEnd)), y1: f1(cy), x2: f1(X(g.q1)), y2: f1(cy), 'class': 'pl-whisker' }));
			grp.appendChild(el('line', { x1: f1(X(g.q3)), y1: f1(cy), x2: f1(X(g.highEnd)), y2: f1(cy), 'class': 'pl-whisker' }));
			grp.appendChild(el('line', { x1: f1(X(g.lowEnd)), y1: f1(cy - hh / 2), x2: f1(X(g.lowEnd)), y2: f1(cy + hh / 2), 'class': 'pl-whisker' }));
			grp.appendChild(el('line', { x1: f1(X(g.highEnd)), y1: f1(cy - hh / 2), x2: f1(X(g.highEnd)), y2: f1(cy + hh / 2), 'class': 'pl-whisker' }));
			grp.appendChild(el('rect', { x: f1(X(g.q1)), y: f1(cy - hh * 1.1), width: f1(Math.max(X(g.q3) - X(g.q1), 1)), height: f1(hh * 2.2), 'class': 'pl-box' }));
			grp.appendChild(el('line', { x1: f1(X(g.median)), y1: f1(cy - hh * 1.1), x2: f1(X(g.median)), y2: f1(cy + hh * 1.1), 'class': 'pl-median' }));
			g.outliers.forEach(function (x) { grp.appendChild(el('circle', { cx: f1(X(x.v)), cy: f1(cy), r: 4.5, 'class': 'pl-outlier', 'data-value': num(x.v) })); });
			fr.svg.appendChild(grp);
			fr.svg.appendChild(el('text', { x: f1(p.l - 10), y: f1(cy + 5), 'class': 'pl-grouplabel', 'text-anchor': 'end' }, g.name));
		});
		xAxis(fr, X, ax.ticks);

		var heads = ['Statistic'].concat(groups.map(function (g) { return g.name; }));
		var rows = [['Number of values'].concat(groups.map(function (g) { return String(g.n); })),
			['Minimum'].concat(groups.map(function (g) { return num(g.min); })),
			['First quartile, Q₁'].concat(groups.map(function (g) { return num(g.q1); })),
			['Median'].concat(groups.map(function (g) { return num(g.median); })),
			['Third quartile, Q₃'].concat(groups.map(function (g) { return num(g.q3); })),
			['Maximum'].concat(groups.map(function (g) { return num(g.max); }))];
		if (o.modified) {
			rows.push(['Whiskers reach'].concat(groups.map(function (g) { return num(g.lowEnd) + ' to ' + num(g.highEnd); })));
			rows.push(['Outliers'].concat(groups.map(function (g) {
				return g.outliers.length ? g.outliers.map(function (x) { return num(x.v) + (x.count > 1 ? ' (×' + x.count + ')' : ''); }).join(', ') : 'none';
			})));
		}
		return { svg: fr.svg, description: description,
			table: { head: heads, rows: rows, open: true, caption: 'Five-number summary', note: o.modified
				? 'Outliers are values more than 1.5 × IQR below Q₁ or above Q₃ (IQR = Q₃ − Q₁); each is drawn as a circle, and the whiskers stop at the most extreme values that are not outliers.'
				: 'The whiskers reach the minimum and the maximum.' } };
	}

	// ---- scatter plot -----------------------------------------------------------------------
	// d = { xs, ys, xName, yName };  o.line = { a: slope, b: intercept } to draw the least-squares line
	function scatter(d, o) {
		var xs = d.xs, ys = d.ys, n = xs.length, i;
		var xlo = Math.min.apply(null, xs), xhi = Math.max.apply(null, xs), ylo = Math.min.apply(null, ys), yhi = Math.max.apply(null, ys);
		var px = (xhi - xlo) * 0.05 || 0.5, py = (yhi - ylo) * 0.05 || 0.5;
		var ax = niceTicks(xlo - px, xhi + px), ay = niceTicks(ylo - py, yhi + py);
		var description = 'Scatter plot of ' + d.yName + ' (vertical) against ' + d.xName + ' (horizontal): ' + n + ' points. ' + d.xName + ' runs from ' + num(xlo) + ' to ' + num(xhi)
			+ ' and ' + d.yName + ' from ' + num(ylo) + ' to ' + num(yhi) + '.'
			+ (o.line ? ' The least-squares line is y = ' + short(o.line.a) + 'x ' + (o.line.b < 0 ? '−' : '+') + ' ' + short(Math.abs(o.line.b)) + '.' : '');
		var fr = frame({ kind: 'Scatter plot', height: 380, title: o.title, xLabel: o.xLabel, yLabel: o.yLabel, description: description, left: o.yLabel ? 72 : 62 });
		var p = fr.plot;
		var X = function (v) { return p.l + (v - ax.min) / (ax.max - ax.min) * (p.r - p.l); };
		var Y = function (v) { return p.b - (v - ay.min) / (ay.max - ay.min) * (p.b - p.t); };
		yAxis(fr, Y, ay.ticks, true);
		xAxis(fr, X, ax.ticks);
		if (o.line) {
			var a = o.line.a, b = o.line.b, xa = xlo, xb = xhi, ok = true;
			if (a !== 0) {
				var e1 = (ay.min - b) / a, e2 = (ay.max - b) / a;
				xa = Math.max(xa, Math.min(e1, e2)); xb = Math.min(xb, Math.max(e1, e2));
			} else if (b < ay.min || b > ay.max) { ok = false; }
			if (ok && xa < xb) {
				fr.svg.appendChild(el('line', { x1: f1(X(xa)), y1: f1(Y(a * xa + b)), x2: f1(X(xb)), y2: f1(Y(a * xb + b)), 'class': 'pl-line' }));
			}
		}
		var pts = el('g', { 'class': 'pl-points' });
		for (i = 0; i < n; i++) { pts.appendChild(el('circle', { cx: f1(X(xs[i])), cy: f1(Y(ys[i])), r: 4.5, 'class': 'pl-point', 'data-x': num(xs[i]), 'data-y': num(ys[i]) })); }
		fr.svg.appendChild(pts);
		return { svg: fr.svg, description: description, table: null };
	}

	// ---- histogram --------------------------------------------------------------------------

	// A round bin width for about 5 to 20 bins (the number of bins Sturges' rule gives, kept in that range).
	function autoWidth(min, max, n) {
		if (!(max > min)) { return 1; }
		var k = Math.min(20, Math.max(5, Math.ceil(Math.log(n) / Math.LN2 + 1))), raw = (max - min) / k;
		var pow = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), steps = [1, 2, 2.5, 5, 10];
		for (var i = 0; i < steps.length; i++) { if (steps[i] * pow >= raw * (1 - 1e-9)) { return Number((steps[i] * pow).toPrecision(12)); } }
		return 10 * pow;
	}

	// Count the values in bins [start, start+width), [start+width, start+2*width), ...  A value on a boundary
	// belongs to the bin on its right, and the bins run far enough to hold the largest value.
	function makeBins(values, counts, start, width) {
		var max = -Infinity, i;
		for (i = 0; i < values.length; i++) { if (counts[i] > 0 && values[i] > max) { max = values[i]; } }
		var nb = Math.floor((max - start) / width + 1e-9) + 1, bins = [];
		for (i = 0; i < nb; i++) { bins.push({ lo: Number((start + i * width).toPrecision(12)), hi: Number((start + (i + 1) * width).toPrecision(12)), count: 0 }); }
		for (i = 0; i < values.length; i++) {
			if (!(counts[i] > 0)) { continue; }
			var k = Math.floor((values[i] - start) / width + 1e-9);
			if (k < 0) { k = 0; }
			if (k >= nb) { k = nb - 1; }
			bins[k].count += counts[i];
		}
		return bins;
	}

	// d = { name, bins: [{ lo, hi, count }], n }
	function hist(d, o) {
		var bins = d.bins, nb = bins.length, maxCount = 0, tall = 0, i;
		for (i = 0; i < nb; i++) { if (bins[i].count > maxCount) { maxCount = bins[i].count; tall = i; } }
		var width = bins[0].hi - bins[0].lo;
		var description = 'Histogram of ' + d.name + ': ' + d.n + (d.n === 1 ? ' value' : ' values') + ' in ' + nb + (nb === 1 ? ' bin' : ' bins') + ' of width ' + num(width)
			+ ', starting at ' + num(bins[0].lo) + '. The tallest bar is from ' + num(bins[tall].lo) + ' up to ' + num(bins[tall].hi) + ', with ' + maxCount + (maxCount === 1 ? ' value.' : ' values.');
		var ay = niceTicks(0, maxCount, { integer: true, target: 5 });
		var fr = frame({ kind: 'Histogram', height: 360, title: o.title, xLabel: o.xLabel, yLabel: o.yLabel, description: description, left: o.yLabel ? 72 : 62 });
		var p = fr.plot, x0 = bins[0].lo, x1 = bins[nb - 1].hi;
		var X = function (v) { return p.l + (v - x0) / (x1 - x0) * (p.r - p.l); };
		var Y = function (v) { return p.b - v / ay.max * (p.b - p.t); };
		yAxis(fr, Y, ay.ticks, true);
		var bars = el('g', { 'class': 'pl-bars' });
		bins.forEach(function (b) {
			bars.appendChild(el('rect', { x: f1(X(b.lo)), y: f1(Y(b.count)), width: f1(X(b.hi) - X(b.lo)), height: f1(p.b - Y(b.count)), 'class': 'pl-bar', 'data-lo': num(b.lo), 'data-hi': num(b.hi), 'data-count': b.count }));
			if (o.showCounts && nb <= 20 && b.count > 0) {
				bars.appendChild(el('text', { x: f1((X(b.lo) + X(b.hi)) / 2), y: f1(Y(b.count) - 5), 'class': 'pl-count', 'text-anchor': 'middle' }, String(b.count)));
			}
		});
		fr.svg.appendChild(bars);
		var edges = bins.map(function (b) { return { v: b.lo, label: minus(num(b.lo)) }; });
		edges.push({ v: x1, label: minus(num(x1)) });
		xAxis(fr, X, edges, Math.ceil(edges.length / 11));
		var rows = bins.map(function (b) { return [num(b.lo) + ' ≤ x < ' + num(b.hi), String(b.count)]; });
		return { svg: fr.svg, description: description,
			table: { head: ['Bin', 'Count'], rows: rows, caption: 'The bins of the histogram of ' + d.name, note: 'A value equal to the upper edge of a bin is counted in the next bin.' } };
	}

	return { dot: dot, box: box, scatter: scatter, hist: hist, niceTicks: niceTicks, autoWidth: autoWidth, makeBins: makeBins, num: num };
})();
