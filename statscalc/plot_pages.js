//////////////////////////////////////////////////////////////////////////////
// The Stats-menu plots: Dot Plot, Box Plot, Scatter Plot and Histogram, drawn from the lists L1-L3.
//
//   PlotPage.create({ id, name, fields: [...], build: function (read) { ... } })
//
// The engine below does what every plot page shares: it builds the form, reads the lists, shows any
// message beside the form, draws the picture, writes the description under it, offers a table of the
// numbers behind it, and attaches the Copy image / Download PNG tools.  Each page (at the bottom of this
// file) says only which entries it needs and how to turn the numbers into a picture (statscalc/plot_charts.js).
//
// A field is one of
//   { type: 'list',   id, label, hint, optional }   a drop-down of L1, L2, L3 (optional adds "None")
//   { type: 'lists',  id, label, defaults }         tick boxes: one or more of L1, L2, L3
//   { type: 'number', id, label, name }             an optional number (blank = let the page choose)
//   { type: 'check',  id, label, checked }          a tick box
//   { type: 'choice', id, label, options: [[value, text], ...] }   radio buttons
//////////////////////////////////////////////////////////////////////////////

var PlotPage = (function () {
	'use strict';

	var LISTS = ['L1', 'L2', 'L3'];
	var MAX_BINS = 100;

	function escapeHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

	// ---- reading the lists ------------------------------------------------------------------

	// The numbers in a list, plus the matching frequencies when a frequency list is named ({ x, f } with f null when not).
	function readColumn(xName, fName) {
		var x = readListValues(xName);
		if (x.length === 0) { throw new Error('List ' + xName + ' is empty. Enter your data in the List Editor first.'); }
		var f = null;
		if (fName) {
			f = readListValues(fName);
			if (f.length !== x.length) {
				throw new Error('List ' + xName + ' has ' + x.length + ' values but frequency list ' + fName + ' has ' + f.length + '. They must be the same length.');
			}
			for (var i = 0; i < f.length; i++) {
				if (f[i] < 0 || Math.floor(f[i]) !== f[i]) { throw new Error('Frequencies in ' + fName + ' must be whole numbers, 0 or greater.'); }
			}
		}
		return { x: x, f: f };
	}

	// Drop the entries whose frequency is 0 (they stand for no data).
	function present(col) {
		if (!col.f) { return { x: col.x.slice(), f: null }; }
		var x = [], f = [];
		for (var i = 0; i < col.x.length; i++) { if (col.f[i] > 0) { x.push(col.x[i]); f.push(col.f[i]); } }
		return { x: x, f: f };
	}

	function total(col) {
		if (!col.f) { return col.x.length; }
		var s = 0; col.f.forEach(function (v) { s += v; }); return s;
	}

	// Distinct values (ascending) with how many times each occurs; `step` rounds the values first (0 = do not round).
	function tally(col, step) {
		var map = {}, keys = [];
		for (var i = 0; i < col.x.length; i++) {
			var v = col.x[i], c = col.f ? col.f[i] : 1;
			if (c === 0) { continue; }
			if (step > 0) { v = Number((Math.round(v / step) * step).toPrecision(12)); }
			if (!(v in map)) { map[v] = 0; keys.push(v); }
			map[v] += c;
		}
		keys.sort(function (a, b) { return a - b; });
		return { values: keys, counts: keys.map(function (k) { return map[k]; }) };
	}

	// ---- the engine -------------------------------------------------------------------------

	function create(cfg) {
		var ID = cfg.id, P = ID + '-';
		var root = document.getElementById(ID);
		if (!root) { return null; }
		root.classList.add('plot-page');

		function fieldHtml(f) {
			var fid = P + f.id, h = '', i;
			if (f.type === 'list') {
				h += '<div class="field"><label for="' + fid + '">' + f.label + (f.hint ? ' <small>(' + f.hint + ')</small>' : '') + '</label><select id="' + fid + '">';
				if (f.optional) { h += '<option value="">None</option>'; }
				for (i = 0; i < LISTS.length; i++) { h += '<option value="' + LISTS[i] + '"' + (LISTS[i] === f.default ? ' selected' : '') + '>' + LISTS[i] + '</option>'; }
				h += '</select></div>';
			} else if (f.type === 'lists') {
				h += '<fieldset class="field plot-lists"><legend>' + f.label + '</legend>';
				for (i = 0; i < LISTS.length; i++) {
					h += '<label class="check"><input type="checkbox" id="' + fid + '-' + LISTS[i] + '" value="' + LISTS[i] + '"' + (f.defaults.indexOf(LISTS[i]) >= 0 ? ' checked' : '') + '> ' + LISTS[i] + '</label>';
				}
				h += '</fieldset>';
			} else if (f.type === 'number') {
				h += '<div class="field"><label for="' + fid + '">' + f.label + ' <small>(optional)</small></label>'
					+ '<input type="text" id="' + fid + '" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false"></div>';
			} else if (f.type === 'check') {
				h += '<div class="field"><label class="check"><input type="checkbox" id="' + fid + '"' + (f.checked ? ' checked' : '') + '> ' + f.label + '</label></div>';
			} else if (f.type === 'choice') {
				h += '<fieldset class="field plot-choice"><legend>' + f.label + '</legend>';
				f.options.forEach(function (o, k) {
					h += '<label class="check"><input type="radio" name="' + fid + '" value="' + o[0] + '"' + (k === 0 ? ' checked' : '') + '> ' + o[1] + '</label>';
				});
				h += '</fieldset>';
			}
			return h;
		}

		// the entries, in rows: a field marked newRow starts a new row; the Draw button ends the last row
		var rows = '<div class="plot-row">';
		cfg.fields.forEach(function (f, i) { rows += (f.newRow && i > 0 ? '</div><div class="plot-row">' : '') + fieldHtml(f); });
		rows += '<button type="submit" class="btn">Draw</button></div>';

		root.innerHTML = '<form id="' + P + 'form" class="plot-form" novalidate>' + rows + '</form>'
			+ '<p class="hint">Enter your data in the <a href="#tool=list-editor" data-tool-link="list-editor">List Editor</a> first.</p>'
			+ '<details class="alpha-opt plot-labels"><summary>Title and axis labels (optional)</summary>'
			+ '<div class="field"><label for="' + P + 'title">Title</label><input type="text" id="' + P + 'title" autocomplete="off"></div>'
			+ (cfg.axes.x ? '<div class="field"><label for="' + P + 'xlabel">Horizontal axis label</label><input type="text" id="' + P + 'xlabel" autocomplete="off" placeholder="' + escapeHtml(cfg.axes.x) + '"></div>' : '')
			+ (cfg.axes.y ? '<div class="field"><label for="' + P + 'ylabel">Vertical axis label</label><input type="text" id="' + P + 'ylabel" autocomplete="off" placeholder="' + escapeHtml(cfg.axes.y) + '"></div>' : '')
			+ '</details>'
			+ '<div id="' + P + 'error" class="error" role="alert" hidden></div>'
			+ '<div id="' + P + 'out" class="plot-out" hidden>'
			+ '<figure class="plot-figure"><div id="' + P + 'graph" class="plot-graph"></div><figcaption id="' + P + 'caption" class="sr-only"></figcaption></figure>'
			+ '<div id="' + P + 'table"></div></div>'
			+ '<p id="' + P + 'live" class="sr-only" role="status" aria-live="polite"></p>';

		function $(s) { return document.getElementById(P + s); }
		var errorBox = $('error'), out = $('out'), graph = $('graph'), caption = $('caption');

		function showError(msg) {
			errorBox.textContent = 'Error: ' + msg;
			errorBox.hidden = false;
			out.hidden = true;
		}

		// what the page's build() function can ask for
		var read = {
			value: function (id) { return $(id).value; },
			list: function (id) { return $(id).value; },                       // 'L1' ... or '' for None
			lists: function (id) { return LISTS.filter(function (n) { return $(id + '-' + n).checked; }); },
			check: function (id) { return $(id).checked; },
			choice: function (id) { var r = root.querySelector('input[name="' + P + id + '"]:checked'); return r ? r.value : ''; },
			// an optional number: undefined when blank
			number: function (id, name) {
				var t = $(id).value.trim().replace(/−/g, '-');
				if (t === '') { return undefined; }
				var v = Number(t);
				if (!isFinite(v)) { try { v = math.evaluate(t); } catch (e) { v = NaN; } }
				if (typeof v !== 'number' || !isFinite(v)) { throw new Error('Enter ' + name + ' as a number (or leave it blank).'); }
				return v;
			},
			title: function () { return $('title').value.trim(); },
			xLabel: function (dflt) { var e = $('xlabel'); return e && e.value.trim() ? e.value.trim() : dflt; },
			yLabel: function (dflt) { var e = $('ylabel'); return e && e.value.trim() ? e.value.trim() : dflt; },
			column: readColumn, present: present, total: total, tally: tally
		};

		function tableHtml(t) {
			var h = '<details class="plot-data"' + (t.open ? ' open' : '') + '><summary>' + escapeHtml(t.caption) + '</summary>'
				+ '<table class="results"><caption class="sr-only">' + escapeHtml(t.caption) + '</caption><thead><tr>';
			t.head.forEach(function (c) { h += '<th scope="col">' + escapeHtml(c) + '</th>'; });
			h += '</tr></thead><tbody>';
			t.rows.forEach(function (r) {
				h += '<tr><th scope="row">' + escapeHtml(r[0]) + '</th>';
				for (var i = 1; i < r.length; i++) { h += '<td>' + escapeHtml(r[i]) + '</td>'; }
				h += '</tr>';
			});
			h += '</tbody></table>' + (t.note ? '<p class="hint">' + escapeHtml(t.note) + '</p>' : '') + '</details>';
			return h;
		}

		function draw() {
			errorBox.hidden = true;
			var res;
			try { res = cfg.build(read); } catch (err) { showError(err.message); return; }
			graph.innerHTML = '';
			graph.appendChild(res.svg);
			caption.textContent = res.description;
			$('table').innerHTML = res.table ? tableHtml(res.table) : '';
			out.hidden = false;
			$('live').textContent = cfg.name + ' drawn. ' + res.description;
		}

		$('form').addEventListener('submit', function (e) { e.preventDefault(); draw(); });
		PlotTools.attach({ graph: graph, name: cfg.fileName });          // the description under the picture is for screen readers only, so it is not printed on the image

		return { draw: draw };
	}

	return { create: create, MAX_BINS: MAX_BINS };
})();


//////////////////////////////////////////////////////////////////////////////
// The four pages
//////////////////////////////////////////////////////////////////////////////

// ---- Dot plot: one dot for each value, stacked where values repeat; several lists share one axis ----
PlotPage.create({
	id: 'plot-dot', name: 'Dot plot', fileName: 'dot-plot', axes: { x: '(the list name)' },
	fields: [
		{ type: 'lists', id: 'use', label: 'Data lists', defaults: ['L1'] },
		{ type: 'number', id: 'round', label: 'Round values to the nearest', name: 'the rounding step', newRow: true }
	],
	build: function (r) {
		var names = r.lists('use'), step = r.number('round', 'the rounding step');
		if (names.length === 0) { throw new Error('Tick at least one list to draw.'); }
		if (step !== undefined && !(step > 0)) { throw new Error('The rounding step must be greater than 0 (or leave it blank).'); }
		var groups = names.map(function (name) {
			var col = r.column(name, null);
			if (col.x.length > 500) { throw new Error('A dot plot draws one dot for each value, so it is limited to 500 values (' + name + ' has ' + col.x.length + '). Try a histogram instead.'); }
			var d = r.tally(col, step || 0);
			return { name: name, values: d.values, counts: d.counts };
		});
		return PlotCharts.dot(groups, { title: r.title(), xLabel: r.xLabel(names.length === 1 ? names[0] : '') });
	}
});

// ---- Box plot: the five-number summary, with or without outliers ----
PlotPage.create({
	id: 'plot-box', name: 'Box plot', fileName: 'box-plot', axes: { x: '(none)' },
	fields: [
		{ type: 'lists', id: 'use', label: 'Data lists', defaults: ['L1'] },
		{ type: 'check', id: 'outliers', label: 'Show outliers', checked: true }
	],
	build: function (r) {
		var names = r.lists('use'), modified = r.check('outliers');
		if (names.length === 0) { throw new Error('Tick at least one list to draw.'); }
		var groups = names.map(function (name) {
			var col = r.present(r.column(name, null)), x = col.x, f = col.f, n = r.total(col);
			var q1 = f ? stats.wq1(x, f) : stats.q1(x), q3 = f ? stats.wq3(x, f) : stats.q3(x), med = f ? stats.wmedian(x, f) : stats.median(x);
			if (n === 1) { q1 = q3 = med = x[0]; }                 // one value: the quartile rule has nothing to split
			var mn = Math.min.apply(null, x), mx = Math.max.apply(null, x), iqr = q3 - q1;
			var lowEnd = mn, highEnd = mx, outliers = [];
			if (modified) {
				var fence1 = q1 - 1.5 * iqr, fence2 = q3 + 1.5 * iqr, inside = [], seen = {};
				x.forEach(function (v, i) {
					if (v < fence1 || v > fence2) {
						if (!(v in seen)) { seen[v] = { v: v, count: 0 }; outliers.push(seen[v]); }
						seen[v].count += f ? f[i] : 1;
					} else { inside.push(v); }
				});
				outliers.sort(function (a, b) { return a.v - b.v; });
				lowEnd = Math.min.apply(null, inside); highEnd = Math.max.apply(null, inside);
			}
			return { name: name, n: n, min: mn, q1: q1, median: med, q3: q3, max: mx, lowEnd: lowEnd, highEnd: highEnd, outliers: outliers };
		});
		return PlotCharts.box(groups, { modified: modified, title: r.title(), xLabel: r.xLabel('') });
	}
});

// ---- Scatter plot: y against x, with the least-squares line if asked ----
PlotPage.create({
	id: 'plot-scatter', name: 'Scatter plot', fileName: 'scatter-plot', axes: { x: 'the x list name', y: 'the y list name' },
	fields: [
		{ type: 'list', id: 'x', label: 'x list', hint: 'horizontal', default: 'L1' },
		{ type: 'list', id: 'y', label: 'y list', hint: 'vertical', default: 'L2' },
		{ type: 'check', id: 'line', label: 'Draw the least-squares line', checked: false }
	],
	build: function (r) {
		var xName = r.list('x'), yName = r.list('y');
		var xs = r.column(xName, null).x, ys = r.column(yName, null).x;
		if (xs.length !== ys.length) { throw new Error('List ' + xName + ' has ' + xs.length + ' values but list ' + yName + ' has ' + ys.length + '. They must be the same length.'); }
		var line = null;
		if (r.check('line')) {
			if (xs.length < 2) { throw new Error('A line needs at least 2 points.'); }
			if (Math.min.apply(null, xs) === Math.max.apply(null, xs)) { throw new Error('All of the values in ' + xName + ' are the same, so a line cannot be fit.'); }
			var reg = stats.linreg(xs, ys);
			line = { a: reg[0], b: reg[1] };
		}
		return PlotCharts.scatter({ xs: xs, ys: ys, xName: xName, yName: yName }, { line: line, title: r.title(), xLabel: r.xLabel(xName), yLabel: r.yLabel(yName) });
	}
});

// ---- Histogram: counts in equal-width bins ----
PlotPage.create({
	id: 'plot-hist', name: 'Histogram', fileName: 'histogram', axes: { x: 'the list name', y: 'Frequency' },
	fields: [
		{ type: 'list', id: 'x', label: 'Data list', default: 'L1' },
		{ type: 'list', id: 'f', label: 'Frequency list', hint: 'optional', optional: true },
		{ type: 'number', id: 'start', label: 'First class starts at', name: 'the start of the first class', newRow: true },
		{ type: 'number', id: 'width', label: 'Class width', name: 'the class width' },
		{ type: 'check', id: 'counts', label: 'Show the count above each bar', checked: true, newRow: true }
	],
	build: function (r) {
		var xName = r.list('x'), col = r.column(xName, r.list('f') || null), n = r.total(col);
		if (!(n > 0)) { throw new Error('The frequencies in ' + r.list('f') + ' add up to zero.'); }
		var d = r.tally(col, 0), min = d.values[0], max = d.values[d.values.length - 1];
		var width = r.number('width', 'the class width'), start = r.number('start', 'the start of the first class');
		if (width !== undefined && !(width > 0)) { throw new Error('The class width must be greater than 0.'); }
		if (width === undefined) { width = PlotCharts.autoWidth(min, max, n); }
		if (start === undefined) { start = Number((Math.floor(min / width + 1e-9) * width).toPrecision(12)); }
		if (start > min) { throw new Error('The first class starts at ' + PlotCharts.num(start) + ', but the smallest value is ' + PlotCharts.num(min) + '. Start at ' + PlotCharts.num(min) + ' or lower.'); }
		var nb = Math.floor((max - start) / width + 1e-9) + 1;
		if (nb > PlotPage.MAX_BINS) { throw new Error('That would make ' + nb + ' bins (the limit is ' + PlotPage.MAX_BINS + '). Use a wider class width.'); }
		var bins = PlotCharts.makeBins(d.values, d.counts, start, width);
		return PlotCharts.hist({ name: xName, bins: bins, n: n }, { title: r.title(), xLabel: r.xLabel(xName), yLabel: r.yLabel('Frequency'), showCounts: r.check('counts') });
	}
});
