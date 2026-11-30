//////////////////////////////////////////////////////////////////////////////
// Normal Distribution
//
// Find an area (normalcdf) or an x-value (invNorm), for the left tail, the
// right tail, or between two values.  Type the numbers, or drag / use the
// arrow keys on the points on the graph; each updates the other.
//////////////////////////////////////////////////////////////////////////////

// ---- the calculations (plain functions, no page elements) ---------------------
var NormalCalc = (function () {
	'use strict';
	function cdf(x, mu, se) { return jStat.normal.cdf(x, mu, se); }
	function sf(x, mu, se) { return jStat.normal.cdf(2 * mu - x, mu, se); }   // right tail, accurate far out

	// region: 'left' (P(X < b)), 'right' (P(X > a)), 'between' (P(a < X < b));  se = sigma / sqrt(n)
	function area(o) {
		if (o.region === 'left') { return cdf(o.b, o.mu, o.se); }
		if (o.region === 'right') { return sf(o.a, o.mu, o.se); }
		return o.a >= o.mu ? sf(o.a, o.mu, o.se) - sf(o.b, o.mu, o.se) : cdf(o.b, o.mu, o.se) - cdf(o.a, o.mu, o.se);
	}

	// The x-value(s) with the given area (0 < p < 1).  'between' is centered on the mean.
	function inverse(o) {
		if (o.region === 'left') { return { b: jStat.normal.inv(o.p, o.mu, o.se) }; }
		if (o.region === 'right') { return { a: 2 * o.mu - jStat.normal.inv(o.p, o.mu, o.se) }; }
		var a = jStat.normal.inv((1 - o.p) / 2, o.mu, o.se);
		return { a: a, b: 2 * o.mu - a };
	}

	// The matching TI command
	function command(o) {
		var sd = String(o.sd);
		if (o.mode === 'area') {
			if (o.region === 'between') { return 'normalcdf(' + o.a + ', ' + o.b + ', ' + o.mu + ', ' + sd + ')'; }
			if (o.region === 'left') { return 'normalcdf(-E99, ' + o.b + ', ' + o.mu + ', ' + sd + ')'; }
			return 'normalcdf(' + o.a + ', E99, ' + o.mu + ', ' + sd + ')';
		}
		return 'invNorm(' + o.p + ', ' + o.mu + ', ' + sd + ', ' + { between: 'CENTER', left: 'LEFT', right: 'RIGHT' }[o.region] + ')';
	}
	return { area: area, inverse: inverse, command: command };
})();

// ---- the page --------------------------------------------------------------
(function () {
	'use strict';
	var ID = 'standard_normal', P = ID + '-', STORE = 'statscalc.form.normal.';
	var root = document.getElementById(ID);
	if (!root) { return; }

	var DEFAULTS = { mean: '0', sd: '1', a: '-2', b: '2', prob: '', mode: 'area', region: 'between', touched: '0' };

	function segmented(name, labelId, opts, checked) {
		var h = '<div class="segmented" role="radiogroup" aria-labelledby="' + labelId + '">';
		opts.forEach(function (o) {
			h += '<label><input type="radio" name="' + P + name + '" value="' + o[0] + '"' + (o[0] === checked ? ' checked' : '') + '>'
				+ '<span aria-hidden="true">' + o[1] + '</span><span class="sr-only">' + o[2] + '</span></label>';
		});
		return h + '</div>';
	}
	function field(id, label, extra) {
		return '<div class="field" id="' + P + id + '-wrap"><label for="' + P + id + '">' + label + '</label>'
			+ '<input type="text" id="' + P + id + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ' + (extra || '') + '>'
			+ '<div class="field-error" id="' + P + id + '-error" hidden></div></div>';
	}

	root.innerHTML = '<form class="stat-form dist-form" novalidate>'
		+ '<div class="dist-params">' + field('mean', 'Mean, <i>&mu;</i>') + field('sd', 'Standard deviation, <i>&sigma;</i>') + '</div>'
		+ '<div class="dist-selectors"><div class="source-line"><span class="hyp-text" id="' + P + 'mode-label">Find</span>'
		+ segmented('mode', P + 'mode-label', [['area', 'Area', 'Area (probability) from x-values'], ['inverse', '<i>x</i>-value', 'x-value from an area']], 'area') + '</div>'
		+ '<div class="source-line"><span class="hyp-text" id="' + P + 'region-label">Region</span>'
		+ segmented('region', P + 'region-label', [['left', 'Left', 'Left tail, P(X less than b)'], ['between', 'Between', 'Between two values'], ['right', 'Right', 'Right tail, P(X greater than a)']], 'between') + '</div></div>'
		+ '<figure class="dist-figure"><div id="' + P + 'graph" class="dist-graph"></div></figure>'
		+ '<div class="dist-echo" id="' + P + 'echo" role="status" aria-live="polite"></div>'
		+ '<div class="dist-values">'
		+ field('a', 'Lower value, <i>a</i>') + field('b', 'Upper value, <i>b</i>') + field('prob', 'Area <small>(probability)</small>')
		+ '</div>'
		+ '<details class="dist-help" id="' + P + 'help"><summary>Help</summary>'
		+ '<ul><li>White boxes are where you type; gray boxes are calculated for you.</li>'
		+ '<li>Choose <b>Area</b> to enter <i>x</i>-values and find the probability, or <b>x-value</b> to enter a probability and find the <i>x</i>-values.</li>'
		+ '<li>Drag the black points on the graph, or select one and use the arrow keys (Shift for fine steps, Page Up and Page Down for big steps). The boxes update as you move them.</li>'
		+ '<li>Numbers can be expressions, such as <code>1/4</code> or <code>sqrt(2)</code>.</li></ul>'
		+ '<div class="stat-buttons"><button type="button" class="btn-secondary" id="' + P + 'copy">Copy calculator command</button>'
		+ '<span class="copy-status" id="' + P + 'copystatus" role="status" aria-live="polite"></span></div>'
		+ '<p class="dist-hint">The command is the matching <code>normalcdf</code> or <code>invNorm</code> entry for a TI calculator.</p></details>'
		+ '</form>';

	var $ = function (s) { return document.getElementById(P + s); };
	var form = root.querySelector('form');
	var TEXT = ['mean', 'sd', 'a', 'b', 'prob'];
	var NAMES = { mean: 'the mean', sd: 'the standard deviation', a: 'the lower value, a', b: 'the upper value, b', prob: 'the area' };

	// ---- small helpers ----
	function save(k, v) { try { sessionStorage.setItem(STORE + k, v); } catch (e) { /* not remembered */ } }
	function load(k) { try { return sessionStorage.getItem(STORE + k); } catch (e) { return null; } }
	function drop(k) { try { sessionStorage.removeItem(STORE + k); } catch (e) { /* ignore */ } }
	function radio(name) { var r = form.querySelector('input[name="' + P + name + '"]:checked'); return r ? r.value : null; }
	function setRadio(name, v) { var r = form.querySelector('input[name="' + P + name + '"][value="' + v + '"]'); if (r) { r.checked = true; } }
	function fmt(v) { return StatCalcs.formatNumber(v); }
	function minus(s) { return String(s).replace('-', '−'); }
	function parse(text) {
		text = text.trim();
		if (text === '') { return null; }
		return evalstr(text);
	}
	function setErr(id, msg) {
		var i = $(id), m = $(id + '-error');
		if (msg) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', P + id + '-error'); m.textContent = msg; m.hidden = false; }
		else { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); m.hidden = true; m.textContent = ''; }
	}
	function clearErrs() { TEXT.forEach(function (id) { setErr(id, ''); }); }

	var touched = false;                         // has the person set a or b themselves?
	var applied = { mean: null, se: null };      // parameters the graph was last drawn for
	var seen = null;                             // last drawn state, for tests and the copy button

	// ---- which boxes are inputs ----
	function layout() {
		var mode = radio('mode'), region = radio('region');
		var usesA = region !== 'left', usesB = region !== 'right';
		$('a-wrap').hidden = !usesA; $('b-wrap').hidden = !usesB;
		var ro = { a: mode === 'inverse', b: mode === 'inverse', prob: mode === 'area' };
		['a', 'b', 'prob'].forEach(function (id) {
			var el = $(id);
			el.readOnly = ro[id]; el.classList.toggle('calc-box', ro[id]);
			if (ro[id]) { el.setAttribute('aria-readonly', 'true'); } else { el.removeAttribute('aria-readonly'); }
		});
		$('a').previousElementSibling.innerHTML = region === 'between' ? 'Lower value, <i>a</i>' : 'Value, <i>a</i>';
		$('b').previousElementSibling.innerHTML = region === 'between' ? 'Upper value, <i>b</i>' : 'Value, <i>b</i>';
		['a', 'b', 'prob'].forEach(function (id) {
			var lab = $(id).previousElementSibling, old = lab.querySelector('.sr-only');
			if (old) { old.remove(); }
			if (ro[id]) { lab.insertAdjacentHTML('beforeend', '<span class="sr-only"> (calculated, read only)</span>'); }
		});
	}

	// ---- reading the boxes ----
	// Returns the numbers, or null when something is not usable.  show = report problems next to the boxes.
	function read(show) {
		var mode = radio('mode'), region = radio('region'), bad = {}, v = {};
		function num(id, rule) {
			var t = $(id).value, x = parse(t);
			if (x === null) { bad[id] = 'Enter ' + NAMES[id] + '.'; return; }
			if (!isFinite(x)) { bad[id] = (NAMES[id].charAt(0).toUpperCase() + NAMES[id].slice(1)) + ' must be a number.'; return; }
			if (rule && !rule[0](x)) { bad[id] = (NAMES[id].charAt(0).toUpperCase() + NAMES[id].slice(1)) + ' must be ' + rule[1] + '.'; return; }
			v[id] = x;
		}
		num('mean'); num('sd', [function (x) { return x > 0; }, 'greater than 0']);;
		if (mode === 'area') {
			if (region !== 'right') { num('b'); }
			if (region !== 'left') { num('a'); }
			if (region === 'between' && v.a !== undefined && v.b !== undefined && !(v.a < v.b)) { bad.a = 'The lower value must be less than the upper value.'; }
		} else {
			num('prob', [function (x) { return x > 0 && x < 1; }, 'between 0 and 1 (not 0 or 1)']);
		}
		var any = Object.keys(bad).length > 0;
		if (show) { clearErrs(); for (var k in bad) { setErr(k, bad[k]); } }
		if (any) { return null; }
		v.mode = mode; v.region = region; v.se = v.sd;
		return v;
	}

	// ---- the main update: numbers -> other boxes -> graph ----
	function refresh(show) {
		var v = read(show);
		if (!v) { return false; }
		if (show) { clearErrs(); }
		var mode = v.mode, region = v.region;

		// a change of mean / spread moves the starting points with the curve, unless the person has set them
		var paramsChanged = applied.mean !== null && (Math.abs(applied.mean - v.mean) > 1e-12 || Math.abs(applied.se - v.se) > 1e-12);
		if (mode === 'area' && !touched && (paramsChanged || applied.mean === null)) {
			var places = Math.max(2, -Math.round(Math.log(stepFor(v.se)) / Math.LN10));    // fine enough for a very small spread
			v.a = round(v.mean - 2 * v.se, places); v.b = round(v.mean + 2 * v.se, places);
			$('a').value = fmt(v.a); $('b').value = fmt(v.b);
		}
		applied.mean = v.mean; applied.se = v.se;

		var o = { region: region, mu: v.mean, se: v.se };
		if (mode === 'area') {
			o.a = v.a; o.b = v.b;
			v.prob = NormalCalc.area(o);
			$('prob').value = fmt(v.prob);
		} else {
			o.p = v.prob;
			var inv = NormalCalc.inverse(o);
			if (inv.a !== undefined) { v.a = inv.a; $('a').value = fmt(inv.a); }
			if (inv.b !== undefined) { v.b = inv.b; $('b').value = fmt(inv.b); }
		}
		draw(v);
		persist();
		return true;
	}

	function stepFor(se) { return Math.pow(10, Math.floor(Math.log(se) / Math.LN10) - 2); }

	function draw(v) {
		var region = v.region, mode = v.mode, se = v.se, mu = v.mean;
		// always three standard deviations either side of the mean, with a label at each whole standard deviation
		var R = 3, ticks = [], vals = [];
		for (var k = -R; k <= R; k++) { vals.push(mu + k * se); }
		var dec = 2;                                    // two places; a third (or more) only when two would be too coarse for the spacing
		while (dec < 12 && 0.5 * Math.pow(10, -dec) > 0.05 * se) { dec++; }
		vals.forEach(function (xv) { ticks.push({ x: xv, label: minus(String(Number(xv.toFixed(dec)))) }); });
		var xmin = mu - R * se, xmax = mu + R * se, step = stepFor(se);
		var shade = region === 'left' ? [[xmin, v.b]] : (region === 'right' ? [[v.a, xmax]] : [[v.a, v.b]]);
		var A = fmt(v.prob), words;
		var aT = minus(fmt(v.a)), bT = minus(fmt(v.b));
		var aS = minus(String(round(v.a, 4))), bS = minus(String(round(v.b, 4)));      // shorter, for the labels on the graph
		if (region === 'left') { words = 'the area to the left of ' + bT; }
		else if (region === 'right') { words = 'the area to the right of ' + aT; }
		else { words = 'the area between ' + aT + ' and ' + bT; }
		var caption = 'Shaded: ' + words + ' = ' + A + '.';
		var sdText = fmt(v.sd);
		var echo = region === 'left' ? 'P(<i>X</i> &lt; ' + bT + ')' : (region === 'right' ? 'P(<i>X</i> &gt; ' + aT + ')' : 'P(' + aT + ' &lt; <i>X</i> &lt; ' + bT + ')');
		$('echo').innerHTML = echo + ' = ' + A;

		var between = region === 'between';
		var handles = [];
		if (region !== 'right') {
			handles.push({ id: 'b', x: v.b, label: bS, valuetext: bT + (v.b < xmin || v.b > xmax ? ' (off the scale)' : ''), name: between ? 'Upper value b' : 'Value b', step: step, anchor: between ? 'start' : 'middle', draggable: true });
		}
		if (region !== 'left') {
			// in "find x" mode for a middle area, a is just the mirror of b, so only b is moved
			var dragA = !(mode === 'inverse' && between);
			handles.push({ id: 'a', x: v.a, label: aS, valuetext: aT + (v.a < xmin || v.a > xmax ? ' (off the scale)' : ''), name: between ? 'Lower value a' : 'Value a', step: step, anchor: between ? 'end' : 'middle', draggable: dragA });
		}
		graph.render({
			pdf: function (x) { return jStat.normal.pdf(x, mu, se); },
			xmin: xmin, xmax: xmax, ticks: ticks, shade: shade, handles: handles,
			title: 'Normal curve, mean ' + fmt(mu) + ', standard deviation ' + sdText,
			description: caption + ' Drag the points, or use the arrow keys, to change the values.'
		});
		seen = { v: v, step: step };
	}

	// ---- moving a point (drag or keyboard) ----
	function onMove(id, x) {
		var mode = radio('mode'), region = radio('region');
		var v = read(false); if (!v) { return; }
		touched = true;
		var step = stepFor(v.se), dec = Math.max(0, -Math.round(Math.log(step) / Math.LN10));
		x = Number(x.toFixed(dec));
		var a = parse($('a').value), b = parse($('b').value);
		if (region === 'between' && mode === 'area') {          // the two points cannot cross
			if (id === 'a') { x = Math.min(x, (isFinite(b) ? b : x) - step); } else { x = Math.max(x, (isFinite(a) ? a : x) + step); }
		}
		if (mode === 'inverse' && region === 'between') {         // a mirrors b about the mean
			x = Math.max(x, v.mean + step);
			$('b').value = fmt(x); $('a').value = fmt(round(2 * v.mean - x, dec + 2));
		} else {
			$(id).value = fmt(x);
		}
		if (mode === 'inverse') {                                 // the area follows the point
			var cur = {
				a: parse($('a').value), b: parse($('b').value), mu: v.mean, se: v.se, region: region
			};
			var p = NormalCalc.area(cur);
			$('prob').value = fmt(round(p, 9));
			clampProbDisplay();
		}
		refreshKeepInputs();
	}
	// After a drag in "find x" mode the boxes already hold the right values; just redraw from them.
	function refreshKeepInputs() {
		var v = read(true); if (!v) { return; }
		var mode = v.mode, region = v.region;
		var a = parse($('a').value), b = parse($('b').value), p;
		if (mode === 'inverse') { v.a = a; v.b = b; p = parse($('prob').value); v.prob = p; }
		else { v.a = a; v.b = b; v.prob = NormalCalc.area({ region: region, mu: v.mean, se: v.se, a: a, b: b }); $('prob').value = fmt(v.prob); }
		applied.mean = v.mean; applied.se = v.se;
		draw(v); persist();
	}
	function clampProbDisplay() { /* the area from a drag is always strictly between 0 and 1 unless far out; leave as is */ }

	// ---- remembering ----
	function persist() {
		TEXT.forEach(function (id) { save(id, $(id).value); });
		save('mode', radio('mode')); save('region', radio('region')); save('touched', touched ? '1' : '0');
	}
	function restore() {
		TEXT.forEach(function (id) { var s = load(id); $(id).value = s !== null ? s : (DEFAULTS[id] || ''); });
		setRadio('mode', load('mode') || 'area'); setRadio('region', load('region') || 'between');
		touched = load('touched') === '1';
		layout();
		applied.mean = null;
		if (!refresh(false)) { refresh(true); }
	}
	// ---- copy ----
	function copyCommand() {
		var v = read(true), status = $('copystatus');
		if (!v) { status.textContent = 'Fix the entries marked above first.'; return; }
		var text = NormalCalc.command({ mode: v.mode, region: v.region, a: parse($('a').value), b: parse($('b').value), p: v.prob, prob: v.prob, mu: v.mean, sd: v.sd });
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
	var graph = DistGraph.create($('graph'), { onMove: onMove });

	TEXT.forEach(function (id) {
		var el = $(id);
		el.addEventListener('input', function () {
			if (el.readOnly) { return; }
			if (id === 'a' || id === 'b') { touched = true; }
			// update quietly while typing; problems are shown when the box is left or Enter is pressed
			if (refresh(false)) { clearErrs(); }
		});
		el.addEventListener('change', function () { refresh(true); });
		el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); refresh(true); } });
	});
	form.addEventListener('submit', function (e) { e.preventDefault(); refresh(true); });
	form.addEventListener('change', function (e) {
		if (e.target.name === P + 'mode' || e.target.name === P + 'region') { layout(); refresh(true); persist(); }
	});
	$('copy').addEventListener('click', copyCommand);
	document.addEventListener('statscalc:toolshown', function (e) { if (e.detail && e.detail.id === ID) { restore(); } });
	restore();
	window.NormalPage = { refresh: refresh, state: function () { return seen; } };
})();
