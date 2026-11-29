//////////////////////////////////////////////////////////////////////////////
// Builds an interval or test page from a short description (see
// test_mean_t.js for an example).  The page gets:
//   - labelled inputs, with a message beside any entry that is wrong
//   - the hypotheses written out, with a choice of  <  >  or  not equal
//   - a switch between summary statistics and data from the lists (L1-L3)
//   - a results table, a graph, and a "Copy results" button
//   - entries remembered for the browser session, and shared between pages
//     that use the same "key" (e.g. the sample mean on the T Test is also
//     filled in on the Z Test and the intervals for one mean)
//
// The page's own file only has to say WHAT to ask for and HOW to calculate;
// everything else is here.
//////////////////////////////////////////////////////////////////////////////

var StatPage = (function () {
	'use strict';

	var STORE = 'statscalc.form.';
	function save(key, value) { try { sessionStorage.setItem(STORE + key, value); } catch (err) { /* not remembered */ } }
	function load(key) { try { return sessionStorage.getItem(STORE + key); } catch (err) { return null; } }
	function drop(key) { try { sessionStorage.removeItem(STORE + key); } catch (err) { /* ignore */ } }

	var ALT = {
		ne: { symbol: '&ne;', plain: '\u2260', name: 'not equal to' },
		lt: { symbol: '&lt;', plain: '<',      name: 'less than' },
		gt: { symbol: '&gt;', plain: '>',      name: 'greater than' }
	};

	function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

	// Read a number from an entry.  Returns null when blank, NaN when it is not a number.
	// Expressions such as 1/3 or sqrt(2) are allowed, as elsewhere in the calculator.
	function parseNumber(text) {
		text = text.trim();
		if (text === '') { return null; }
		var v;
		try { v = math.evaluate(text); } catch (err) { return NaN; }
		return (typeof v === 'number' && isFinite(v)) ? v : NaN;
	}

	// Check one entry against its description. Returns { value } or { error }.
	function checkField(spec, text) {
		var v = parseNumber(text);
		if (v === null) { return { error: 'Enter ' + spec.name + '.' }; }
		if (isNaN(v)) { return { error: cap(spec.name) + ' must be a number.' }; }
		if (spec.integer && Math.floor(v) !== v) { return { error: cap(spec.name) + ' must be a whole number.' }; }
		if (spec.rule && !spec.rule.test(v)) { return { error: cap(spec.name) + ' must be ' + spec.rule.text + '.' }; }
		return { value: v };
	}

	// ------------------------------------------------------------ the markup

	function fieldHtml(p, spec) {
		var mode = spec.integer ? ' inputmode="numeric"' : '';
		return '<div class="field">'
			+ '<label for="' + p + spec.id + '">' + spec.label + '</label>'
			+ '<input type="text" id="' + p + spec.id + '"' + mode + ' autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">'
			+ '<div class="field-error" id="' + p + spec.id + '-error" hidden></div>'
			+ '</div>';
	}

	function listOptions(optional) {
		return (optional ? '<option value="">None</option>' : '')
			+ '<option value="L1">L1</option><option value="L2">L2</option><option value="L3">L3</option>';
	}

	function segmented(name, labelledby, options, checked) {
		var h = '<div class="segmented" role="radiogroup" aria-labelledby="' + labelledby + '">';
		options.forEach(function (o) {
			h += '<label><input type="radio" name="' + name + '" value="' + o.value + '"' + (o.value === checked ? ' checked' : '') + '>'
				+ '<span aria-hidden="true">' + o.visible + '</span><span class="sr-only">' + o.name + '</span></label>';
		});
		return h + '</div>';
	}

	function buildHtml(cfg) {
		var p = cfg.id + '-';
		var h = '<form class="stat-form" novalidate>';

		if (cfg.hypotheses) {
			var hy = cfg.hypotheses;
			h += '<fieldset class="stat-fieldset"><legend>Hypotheses</legend>'
				+ '<div class="hyp-line"><label for="' + p + hy.nullField.id + '" class="hyp-text">H<sub>0</sub>: ' + hy.parameter + ' =</label>'
				+ '<input type="text" id="' + p + hy.nullField.id + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" class="hyp-input">'
				+ '<span class="sr-only"> (null hypothesis value)</span></div>'
				+ '<div class="field-error" id="' + p + hy.nullField.id + '-error" hidden></div>'
				+ '<div class="hyp-line"><span class="hyp-text" id="' + p + 'alt-label">H<sub>a</sub>: ' + hy.parameter + '</span>'
				+ segmented(p + 'alt', p + 'alt-label', ['ne', 'lt', 'gt'].map(function (k) {
					return { value: k, visible: ALT[k].symbol, name: ALT[k].name };
				}), 'ne')
				+ '<span class="hyp-text hyp-echo" id="' + p + 'echo" aria-hidden="true"></span></div>'
				+ '</fieldset>';
		}

		if (cfg.modes.length > 1) {
			h += '<div class="source-line"><span class="hyp-text" id="' + p + 'mode-label">Sample from</span>'
				+ segmented(p + 'mode', p + 'mode-label', cfg.modes.map(function (m) {
					return { value: m.id, visible: m.short, name: m.label };
				}), cfg.modes[0].id) + '</div>';
		}

		cfg.modes.forEach(function (m, i) {
			h += '<div class="stat-fields" id="' + p + 'mode-' + m.id + '"' + (i ? ' hidden' : '') + '>';
			if (m.fields) {
				m.fields.forEach(function (spec) { h += fieldHtml(p, spec); });
			}
			if (m.lists) {
				h += '<div class="field"><label for="' + p + 'listx">Data list</label><select id="' + p + 'listx">' + listOptions(false) + '</select></div>';
				if (m.lists.frequency) {
					h += '<div class="field"><label for="' + p + 'listf">Frequency list <small>(optional)</small></label><select id="' + p + 'listf">' + listOptions(true) + '</select></div>';
				}
			}
			h += '</div>';
		});

		h += '<div class="stat-buttons"><button type="submit" class="btn">Calculate</button>'
			+ '<button type="button" class="btn-secondary" id="' + p + 'clear">Clear</button></div>'
			+ '</form>'
			+ '<div class="error" id="' + p + 'error" role="alert" hidden></div>'
			+ '<div class="stat-results" id="' + p + 'results" hidden>'
			+ '<h3 class="results-heading" id="' + p + 'heading" tabindex="-1">Results</h3>'
			+ '<p class="hyp-summary" id="' + p + 'hypsummary"></p>'
			+ '<table class="results"><caption class="sr-only">Results of the ' + cfg.title + '</caption><tbody id="' + p + 'body"></tbody></table>'
			+ '<div class="stat-actions"><button type="button" class="btn-secondary" id="' + p + 'copy">Copy results</button>'
			+ '<span class="copy-status" id="' + p + 'copystatus" role="status" aria-live="polite"></span></div>'
			+ '<details class="stat-graph" open><summary>Graph</summary>'
			+ '<figure><div id="' + p + 'graph"></div><figcaption id="' + p + 'figcaption"></figcaption></figure></details>'
			+ '</div>';
		return h;
	}

	// ------------------------------------------------------------ the behavior

	function create(cfg) {
		var root = document.getElementById(cfg.id);
		var p = cfg.id + '-';
		root.innerHTML = buildHtml(cfg);

		var $ = function (suffix) { return document.getElementById(p + suffix); };
		var form = root.querySelector('form');
		var errorBox = $('error');
		var results = $('results');

		// Every control that is remembered: { el(s), key, read(), write(v), reset() }
		var controls = [];
		function addText(spec, key) {
			var el = $(spec.id);
			controls.push({
				key: key, spec: spec, el: el,
				read: function () { return el.value; },
				write: function (v) { el.value = v; },
				reset: function () { el.value = ''; }
			});
		}
		function addSelect(suffix, key, dflt) {
			var el = $(suffix);
			if (!el) { return; }
			controls.push({ key: key, el: el, read: function () { return el.value; }, write: function (v) { el.value = v; }, reset: function () { el.value = dflt; } });
		}
		function addRadios(name, key, dflt) {
			var els = root.querySelectorAll('input[name="' + p + name + '"]');
			if (!els.length) { return; }
			controls.push({
				key: key, el: els[0],
				read: function () { var c = root.querySelector('input[name="' + p + name + '"]:checked'); return c ? c.value : dflt; },
				write: function (v) { for (var i = 0; i < els.length; i++) { els[i].checked = (els[i].value === v); } },
				reset: function () { this.write(dflt); }
			});
		}

		var textSpecs = [];
		if (cfg.hypotheses) { textSpecs.push({ spec: cfg.hypotheses.nullField, isNull: true }); }
		cfg.modes.forEach(function (m) { (m.fields || []).forEach(function (f) { textSpecs.push({ spec: f }); }); });
		textSpecs.forEach(function (t) { addText(t.spec, t.spec.key || (cfg.id + '.' + t.spec.id)); });
		if (cfg.hypotheses) { addRadios('alt', cfg.id + '.alt', 'ne'); }
		if (cfg.modes.length > 1) { addRadios('mode', cfg.group + '.mode', cfg.modes[0].id); }
		addSelect('listx', cfg.group + '.listx', 'L1');
		addSelect('listf', cfg.group + '.listf', '');

		function currentMode() {
			if (cfg.modes.length === 1) { return cfg.modes[0].id; }
			var c = root.querySelector('input[name="' + p + 'mode"]:checked');
			return c ? c.value : cfg.modes[0].id;
		}
		function currentAlt() {
			var c = root.querySelector('input[name="' + p + 'alt"]:checked');
			return c ? c.value : 'ne';
		}

		function applyMode() {
			var mode = currentMode();
			cfg.modes.forEach(function (m) { $('mode-' + m.id).hidden = (m.id !== mode); });
		}

		function updateEcho() {
			if (!cfg.hypotheses) { return; }
			var text = $(cfg.hypotheses.nullField.id).value.trim();
			$('echo').innerHTML = text === '' ? '<span class="echo-placeholder">' + cfg.hypotheses.parameter + '<sub>0</sub></span>' : '';
			if (text !== '') { $('echo').textContent = text; }
		}

		function hideResults() { results.hidden = true; }

		function clearFieldErrors() {
			textSpecs.forEach(function (t) {
				var input = $(t.spec.id), msg = $(t.spec.id + '-error');
				input.removeAttribute('aria-invalid');
				input.removeAttribute('aria-describedby');
				msg.hidden = true; msg.textContent = '';
			});
			errorBox.hidden = true; errorBox.textContent = '';
		}

		function setFieldError(spec, message) {
			var input = $(spec.id), msg = $(spec.id + '-error');
			input.setAttribute('aria-invalid', 'true');
			input.setAttribute('aria-describedby', p + spec.id + '-error');
			msg.textContent = message; msg.hidden = false;
		}

		// Bring remembered entries back (also used when this page is shown again,
		// because another page may have changed shared entries).
		function restore() {
			var changed = false;
			controls.forEach(function (c) {
				var stored = load(c.key);
				if (stored !== null && stored !== c.read()) { c.write(stored); changed = true; }
			});
			applyMode(); updateEcho();
			if (changed) { hideResults(); }
		}

		// ---- reading the form ------------------------------------------------

		function collect() {
			var values = {}, problems = 0, firstBad = null;
			var mode = currentMode();
			clearFieldErrors();

			textSpecs.forEach(function (t) {
				var spec = t.spec;
				var inActiveMode = t.isNull || cfg.modes.some(function (m) { return m.id === mode && m.fields && m.fields.indexOf(spec) >= 0; });
				if (!inActiveMode) { return; }
				var r = checkField(spec, $(spec.id).value);
				if (r.error) {
					setFieldError(spec, r.error); problems++;
					if (!firstBad) { firstBad = $(spec.id); }
				} else {
					values[spec.id] = r.value;
				}
			});

			if (problems) {
				errorBox.textContent = problems === 1 ? 'Please correct the entry marked below.' : 'Please correct the ' + problems + ' entries marked below.';
				errorBox.hidden = false;
				firstBad.focus();
				return null;
			}

			if (mode !== 'summary' && cfg.fromLists) {
				var xName = $('listx').value, fEl = $('listf'), fName = fEl ? fEl.value : '';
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
				var derived = cfg.fromLists(x, f, xName, fName);
				for (var k in derived) { values[k] = derived[k]; }
			}
			return values;
		}

		// ---- showing results ---------------------------------------------------

		function hypothesisText(values, alt) {
			var hy = cfg.hypotheses;
			var nullText = StatCalcs.formatNumber(values[hy.nullField.id]);
			return {
				html: 'H<sub>0</sub>: ' + hy.parameter + ' = ' + nullText + ' &nbsp;&nbsp; H<sub>a</sub>: ' + hy.parameter + ' ' + ALT[alt].symbol + ' ' + nullText,
				plain: ['H0: ' + hy.plain + ' = ' + nullText, 'Ha: ' + hy.plain + ' ' + ALT[alt].plain + ' ' + nullText]
			};
		}

		function showResults(values, alt, res) {
			var hyp = cfg.hypotheses ? hypothesisText(values, alt) : null;
			var body = $('body');
			body.innerHTML = '';
			res.rows.forEach(function (r) {
				var tr = document.createElement('tr');
				var th = document.createElement('th'); th.scope = 'row'; th.innerHTML = r.label;
				var td = document.createElement('td'); td.textContent = r.value;
				tr.appendChild(th); tr.appendChild(td); body.appendChild(tr);
			});
			$('hypsummary').innerHTML = hyp ? hyp.html : '';
			$('hypsummary').hidden = !hyp;

			var graph = $('graph');
			if (res.graph) {
				StatGraph.draw(graph, res.graph);
				$('figcaption').textContent = res.graph.caption;
				root.querySelector('details.stat-graph').hidden = false;
			} else {
				graph.innerHTML = '';
				root.querySelector('details.stat-graph').hidden = true;
			}

			// plain text for "Copy results"
			var lines = [cfg.title];
			if (hyp) { lines = lines.concat(hyp.plain); }
			res.rows.forEach(function (r) { lines.push(r.plain + ' = ' + r.value); });
			results.setAttribute('data-copy', lines.join('\n'));
			$('copystatus').textContent = '';

			results.hidden = false;
			$('heading').focus();
		}

		function calculate() {
			var values, alt = currentAlt();
			try {
				values = collect();
				if (values === null) { hideResults(); return; }
				var res = cfg.compute(values, alt);
				showResults(values, alt, res);
			} catch (err) {
				hideResults();
				errorBox.textContent = 'Error: ' + err.message;
				errorBox.hidden = false;
			}
		}

		function copyResults() {
			var text = results.getAttribute('data-copy') || '';
			var status = $('copystatus');
			var done = function (ok) { status.textContent = ok ? 'Results copied.' : 'Could not copy. Select the table and copy it by hand.'; };
			if (navigator.clipboard && navigator.clipboard.writeText) {
				navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
			} else {
				done(fallbackCopy(text));
			}
		}

		// For browsers or pages (such as a file opened from disk) without the clipboard API
		function fallbackCopy(text) {
			var ta = document.createElement('textarea');
			ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
			document.body.appendChild(ta); ta.select();
			var ok = false;
			try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
			document.body.removeChild(ta);
			return ok;
		}

		// ---- wiring ----------------------------------------------------------------

		form.addEventListener('submit', function (e) { e.preventDefault(); calculate(); });

		form.addEventListener('input', function (e) {
			var id = e.target.id;
			textSpecs.forEach(function (t) {
				if (id === p + t.spec.id) {                        // fix-as-you-type: drop that entry's message
					e.target.removeAttribute('aria-invalid'); e.target.removeAttribute('aria-describedby');
					var m = $(t.spec.id + '-error'); m.hidden = true; m.textContent = '';
				}
			});
			controls.forEach(function (c) { save(c.key, c.read()); });
			updateEcho(); hideResults();
		});

		form.addEventListener('change', function () {
			controls.forEach(function (c) { save(c.key, c.read()); });
			applyMode(); updateEcho(); hideResults();
		});

		$('clear').addEventListener('click', function () {
			controls.forEach(function (c) { c.reset(); drop(c.key); });
			applyMode(); updateEcho(); clearFieldErrors(); hideResults();
			var first = form.querySelector('input[type="text"]');
			if (first) { first.focus(); }
		});

		$('copy').addEventListener('click', copyResults);

		// when this page is shown again, pick up anything changed on a related page
		document.addEventListener('statscalc:toolshown', function (e) {
			if (e.detail && e.detail.id === cfg.id) { restore(); }
		});

		restore();
		return { calculate: calculate };
	}

	return { create: create };
})();
