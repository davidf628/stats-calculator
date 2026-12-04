//////////////////////////////////////////////////////////////////////////////
// Binomial Distribution (binompdf / binomcdf).
//
// n and p across the top (with the mean and standard deviation calculated beside them),
// a region (between, left, right, or exactly one value), a bar chart whose two points can
// be dragged or moved with the arrow keys, and the probability, which is calculated for you.
//
// Large n: every bar is drawn while there are at most 100 of them (n <= 100).  Beyond that the
// graph shows the stretch of values that holds essentially all of the probability (the mean
// plus or minus 4.5 standard deviations; the rest is smaller than a pixel).  If that stretch
// still has too many bars for each to be seen, the bars are joined into one outline.  The
// probability itself is always exact, for the whole distribution.
//////////////////////////////////////////////////////////////////////////////

window.BinomPage = (function () {
	'use strict';
	var ID = 'binomial-distribution', P = ID + '-', STORE = 'statscalc.form.binom.';
	var MAXN = 100000, ALL_BARS = 100, SPAN = 4.5;
	var root = document.getElementById(ID);
	if (!root) { return null; }

	// ---- the exact probabilities (StatCalcs.binomPmf / binomRange, shared with the Calc screen) ----
	var pmf = StatCalcs.binomPmf, sumRange = StatCalcs.binomRange;

	// ---- markup ----
	function field(id, label, extra) {
		return '<div class="field" id="' + P + id + '-wrap"><label for="' + P + id + '">' + label + '</label>'
			+ '<input type="text" id="' + P + id + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ' + (extra || '') + '>'
			+ '<div class="field-error" id="' + P + id + '-error" hidden></div></div>';
	}
	var REGIONS = [['between', 'Between', 'Between the lower and upper bounds, inclusive'], ['left', 'Left', 'At most the upper bound'],
		['right', 'Right', 'At least the lower bound'], ['equal', 'Equal', 'Exactly one value']];
	var seg = '<div class="segmented" role="radiogroup" aria-labelledby="' + P + 'region-label">';
	REGIONS.forEach(function (o) {
		seg += '<label><input type="radio" name="' + P + 'region" value="' + o[0] + '"' + (o[0] === 'between' ? ' checked' : '') + '><span aria-hidden="true">' + o[1] + '</span><span class="sr-only">' + o[2] + '</span></label>';
	});
	seg += '</div>';

	root.innerHTML = '<form class="stat-form dist-form" novalidate>'
		+ '<div class="dist-params" style="--cols: 4; --cols-phone: 2">'
		+ field('n', 'Trials, <i>n</i>') + field('p', 'Probability, <i>p</i>')
		+ field('mean', 'Mean, <i>&mu;</i><span class="sr-only"> (calculated, read only)</span>', 'readonly aria-readonly="true" class="calc-box"')
		+ field('sd', 'Std. dev., <i>&sigma;</i><span class="sr-only"> (calculated, read only)</span>', 'readonly aria-readonly="true" class="calc-box"')
		+ '</div>'
		+ '<div class="dist-selectors"><div class="source-line"><span class="hyp-text" id="' + P + 'region-label">Region</span>' + seg + '</div></div>'
		+ '<figure class="dist-figure"><div id="' + P + 'graph" class="dist-graph"></div></figure>'
		+ '<div class="dist-note" id="' + P + 'note" hidden></div>'
		+ '<div class="dist-echo" id="' + P + 'echo" role="status" aria-live="polite"></div>'
		+ '<div class="dist-values">'
		+ field('a', 'Lower Bound') + field('b', 'Upper Bound')
		+ field('prob', 'Probability<span class="sr-only"> (calculated, read only)</span>', 'readonly aria-readonly="true" class="calc-box"')
		+ '</div>'
		+ '<details class="dist-help" id="' + P + 'help"><summary>Help</summary>'
		+ '<ul><li>White boxes are where you type; gray boxes are calculated for you.</li>'
		+ '<li><i>n</i> is a whole number of trials (up to ' + MAXN + '), and <i>p</i> is the probability of success on each trial. The bounds are whole numbers from 0 to <i>n</i>.</li>'
		+ '<li>The bars that are counted are dark. Drag a black point along the graph, or select it and use the arrow keys (Page Up and Page Down jump farther). The boxes update as you move it.</li>'
		+ '<li>For a large <i>n</i> the graph shows only the values that have noticeable probability; the answer still uses every value from 0 to <i>n</i>.</li>'
		+ '<li>Numbers can be expressions, such as <code>1/4</code> or <code>2*3</code>.</li></ul>'
		+ '<div class="stat-buttons"><button type="button" class="btn-secondary" id="' + P + 'copy">Copy calculator command</button>'
		+ '<span class="copy-status" id="' + P + 'copystatus" role="status" aria-live="polite"></span></div>'
		+ '<p class="dist-hint">The command is the matching <code>binompdf</code> or <code>binomcdf</code> entry for a TI calculator.</p>'
		+ '</details></form>';

	var $ = function (s) { return document.getElementById(P + s); };
	var form = root.querySelector('form');
	var TEXT = ['n', 'p', 'a', 'b'];
	var DEFAULTS = { n: '8', p: '0.75', a: '3', b: '6', region: 'between' };
	var NAMES = { n: 'the number of trials, n', p: 'the probability, p', a: 'the lower bound', b: 'the upper bound' };

	function save(k, v) { try { sessionStorage.setItem(STORE + k, v); } catch (e) { /* not remembered */ } }
	function load(k) { try { return sessionStorage.getItem(STORE + k); } catch (e) { return null; } }
	function radio() { var r = form.querySelector('input[name="' + P + 'region"]:checked'); return r ? r.value : 'between'; }
	function setRadio(v) { var r = form.querySelector('input[name="' + P + 'region"][value="' + v + '"]'); if (r) { r.checked = true; } }
	function fmt(v) { return StatCalcs.formatNumber(v); }
	function parse(t) { t = t.trim(); return t === '' ? null : evalstr(t); }
	function setErr(id, msg) {
		var i = $(id), m = $(id + '-error');
		if (msg) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', P + id + '-error'); m.textContent = msg; m.hidden = false; }
		else { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); m.hidden = true; m.textContent = ''; }
	}
	function clearErrs() { TEXT.forEach(function (id) { setErr(id, ''); }); }
	var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

	function layout() {
		var r = radio();
		$('a-wrap').hidden = r === 'left'; $('b-wrap').hidden = !(r === 'between' || r === 'left');
		$('a').previousElementSibling.innerHTML = r === 'equal' ? 'Value' : 'Lower Bound';
		$('b').previousElementSibling.innerHTML = 'Upper Bound';
	}

	// ---- reading the boxes ----
	function read(show) {
		var r = radio(), bad = {}, v = { region: r };
		function whole(id, lo, hi, text) {
			var x = parse($(id).value);
			if (x === null) { bad[id] = 'Enter ' + NAMES[id] + '.'; return; }
			if (!isFinite(x) || x !== Math.floor(x) || x < lo || x > hi) { bad[id] = cap(NAMES[id]) + ' must be ' + text + '.'; return; }
			v[id] = x;
		}
		whole('n', 1, MAXN, 'a whole number from 1 to ' + MAXN);
		var p = parse($('p').value);
		if (p === null) { bad.p = 'Enter the probability, p.'; }
		else if (!isFinite(p) || p < 0 || p > 1) { bad.p = 'The probability, p, must be between 0 and 1.'; }
		else { v.p = p; }
		var n = v.n === undefined ? MAXN : v.n, rng = 'a whole number from 0 to ' + (v.n === undefined ? 'n' : v.n);
		if (r !== 'left') { whole('a', 0, n, rng); }
		if (r === 'between' || r === 'left') { whole('b', 0, n, rng); }
		if (r === 'between' && v.a !== undefined && v.b !== undefined && v.a > v.b) { bad.a = 'The lower bound must not be greater than the upper bound.'; }
		if (show) { clearErrs(); for (var k in bad) { setErr(k, bad[k]); } }
		if (Object.keys(bad).length) { return null; }
		return v;
	}
	// the range of values counted, for the region chosen
	function bounds(v) {
		if (v.region === 'left') { return [0, v.b]; }
		if (v.region === 'right') { return [v.a, v.n]; }
		if (v.region === 'equal') { return [v.a, v.a]; }
		return [v.a, v.b];
	}

	var graph, seen = null;

	function draw(v) {
		var n = v.n, p = v.p, mu = n * p, sd = Math.sqrt(n * p * (1 - p));
		var lo = 0, hi = n, windowed = false;
		if (n > ALL_BARS) {
			lo = Math.max(0, Math.floor(mu - SPAN * sd)); hi = Math.min(n, Math.ceil(mu + SPAN * sd));
			if (hi - lo < 10) { hi = Math.min(n, lo + 10); lo = Math.max(0, hi - 10); }
			windowed = lo > 0 || hi < n;
		}
		var heights = [], k;
		for (k = lo; k <= hi; k++) { heights.push(pmf(n, p, k)); }
		var bd = bounds(v), cLo = bd[0], cHi = bd[1], prob = sumRange(n, p, cLo, cHi);
		var A = fmt(prob), echo;
		if (v.region === 'left') { echo = 'P(<i>X</i> &le; ' + v.b + ')'; }
		else if (v.region === 'right') { echo = 'P(<i>X</i> &ge; ' + v.a + ')'; }
		else if (v.region === 'equal') { echo = 'P(<i>X</i> = ' + v.a + ')'; }
		else { echo = 'P(' + v.a + ' &le; <i>X</i> &le; ' + v.b + ')'; }
		$('echo').innerHTML = echo + ' = ' + A;
		$('prob').value = A;
		$('mean').value = fmt(Number(mu.toFixed(4))); $('sd').value = fmt(Number(sd.toFixed(4)));

		var note = $('note');
		if (windowed) { note.hidden = false; note.textContent = 'Showing ' + lo + ' to ' + hi + ' of 0 to ' + n + ' (the rest has almost no probability). The answer counts every value.'; }
		else { note.hidden = true; note.textContent = ''; }

		// ticks: whole numbers, spaced so about 12 or fewer show
		var span = hi - lo, raw = span / 10, pow = Math.pow(10, Math.floor(Math.log(Math.max(raw, 1)) / Math.LN10)), f = Math.max(raw, 1) / pow;
		var tick = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow, ticks = [];
		for (var t = Math.ceil(lo / tick) * tick; t <= hi; t += tick) { ticks.push({ x: t, label: String(t) }); }

		var between = v.region === 'between', handles = [];
		var inWin = function (x) { return x >= lo && x <= hi; };
		var pageStep = Math.max(2, Math.round(span / 10));
		function H(id, x, name, anchor) {
			handles.push({ id: id, x: x, label: String(x), valuetext: String(x) + (inWin(x) ? '' : ' (off the graph)'), name: name, step: 1, arrowStep: 1, pageStep: pageStep, anchor: anchor, visible: inWin(x), draggable: true });
		}
		// when both points sit on the same bar (between, a = b) there is one label, not two on top of each other
		var same = between && v.a === v.b;
		if (v.region !== 'right' && v.region !== 'equal') { H('b', v.b, 'Upper bound', between ? 'start' : 'middle'); if (same) { handles[handles.length - 1].label = ''; } }
		if (v.region !== 'left') { H('a', v.a, v.region === 'equal' ? 'Value' : 'Lower bound', between && !same ? 'end' : 'middle'); }

		graph.render({
			xmin: lo - 0.5, xmax: hi + 0.5, handleMin: lo, handleMax: hi, ticks: ticks, shade: [], handles: handles,
			bars: { lo: lo, heights: heights, selected: function (i) { var x = lo + i; return x >= cLo && x <= cHi; } },
			pdf: function (x) { var i = Math.round(x) - lo; return heights[Math.max(0, Math.min(heights.length - 1, i))]; },
			title: 'Binomial distribution, n = ' + n + ', p = ' + fmt(p),
			description: echo.replace(/&le;/g, 'at most').replace(/&ge;/g, 'at least').replace(/<[^>]+>/g, '') + ' = ' + A + '. Drag the points, or use the arrow keys, to change the values.'
		});
		seen = { v: v, prob: prob, lo: lo, hi: hi, tick: tick };
		return true;
	}

	function refresh(show) {
		var v = read(show);
		if (!v) { return false; }
		draw(v); persist();
		return true;
	}

	function onMove(id, x) {
		var v = read(false); if (!v) { return; }
		x = Math.round(x);
		// the two points push each other along rather than cross, so a pair sitting on one bar can still be moved together
		if (v.region === 'between') {
			if (id === 'a' && x > v.b) { $('b').value = String(x); }
			if (id === 'b' && x < v.a) { $('a').value = String(x); }
		}
		$(id).value = String(x);
		refresh(true);
	}

	function persist() {
		TEXT.forEach(function (id) { save(id, $(id).value); });
		save('region', radio());
	}
	function restore() {
		TEXT.forEach(function (id) { var s = load(id); $(id).value = s !== null ? s : DEFAULTS[id]; });
		setRadio(load('region') || 'between');
		layout();
		if (!refresh(false)) { refresh(true); }
	}

	// ---- copy ----
	function command(v) {
		var n = v.n, p = v.p;
		if (v.region === 'equal') { return 'binompdf(' + n + ', ' + p + ', ' + v.a + ')'; }
		if (v.region === 'left') { return 'binomcdf(' + n + ', ' + p + ', ' + v.b + ')'; }
		if (v.region === 'right') { return v.a === 0 ? '1' : '1 - binomcdf(' + n + ', ' + p + ', ' + (v.a - 1) + ')'; }
		return v.a === 0 ? 'binomcdf(' + n + ', ' + p + ', ' + v.b + ')' : 'binomcdf(' + n + ', ' + p + ', ' + v.b + ') - binomcdf(' + n + ', ' + p + ', ' + (v.a - 1) + ')';
	}
	function copyCommand() {
		var v = read(true), status = $('copystatus');
		if (!v) { status.textContent = 'Fix the entries marked above first.'; return; }
		var text = command(v);
		var done = function (ok) { status.textContent = ok ? 'Copied: ' + text : 'Could not copy. The command is: ' + text; };
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallback(text)); });
		} else { done(fallback(text)); }
	}
	function fallback(text) {
		var ta = document.createElement('textarea');
		ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
		document.body.appendChild(ta); ta.select();
		var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
		document.body.removeChild(ta); return ok;
	}

	// ---- wiring ----
	graph = DistGraph.create($('graph'), { onMove: onMove });
	if (window.PlotTools) { PlotTools.attach({ graph: $('graph'), name: 'binomial-distribution', caption: function () { return $('echo').textContent; } }); }          // size slider, Copy image, Download PNG
	TEXT.forEach(function (id) {
		var el = $(id);
		el.addEventListener('input', function () { if (refresh(false)) { clearErrs(); } });
		el.addEventListener('change', function () {
			if (id === 'n') { clampToN(); }
			refresh(true);
		});
		el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (id === 'n') { clampToN(); } refresh(true); } });
	});
	// a smaller n pulls a and b back into 0..n, as the old page did
	function clampToN() {
		var n = parse($('n').value);
		if (n === null || !isFinite(n) || n !== Math.floor(n) || n < 1 || n > MAXN) { return; }
		['a', 'b'].forEach(function (id) {
			var x = parse($(id).value);
			if (x !== null && isFinite(x) && x > n) { $(id).value = String(n); }
		});
		var a = parse($('a').value), b = parse($('b').value);
		if (a !== null && b !== null && a > b && radio() === 'between') { $('a').value = $('b').value; }
	}
	form.addEventListener('submit', function (e) { e.preventDefault(); refresh(true); });
	form.addEventListener('change', function (e) { if (e.target.name === P + 'region') { layout(); refresh(true); } });
	$('copy').addEventListener('click', copyCommand);
	document.addEventListener('statscalc:toolshown', function (e) { if (e.detail && e.detail.id === ID) { restore(); } });
	restore();
	return { refresh: refresh, state: function () { return seen; }, pmf: pmf, sumRange: sumRange, command: command };
})();
