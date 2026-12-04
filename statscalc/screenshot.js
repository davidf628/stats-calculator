//////////////////////////////////////////////////////////////////////////////
// A picture of the whole page as it looks right now, for sending to an instructor when something
// does not work.  The Help section at the bottom of every page has the buttons (statscalc/page_help.js).
//
//   Screenshot.capture()  ->  Promise of a <canvas> holding the page and a strip of facts underneath
//                             (which page, window size, browser, time) that help with finding a problem.
//
// Two ways of making the picture; the first that works is used:
//
//   1. Our own: copy the page, write every element's computed style into the copy (so it no longer needs the
//      style sheet), put the copy inside an SVG <foreignObject>, and let the browser paint that SVG onto a
//      canvas.  Needs no internet connection.  Works in Chrome, Edge and Firefox.
//   2. html2canvas, a small library that redraws the page itself.  It is loaded from the internet the first time
//      it is needed.  This is the way for Safari, which will not hand over a canvas made through a <foreignObject>.
//
// If neither works, the person is told how to take a screenshot with their device instead.
//////////////////////////////////////////////////////////////////////////////

var Screenshot = (function () {
	'use strict';

	var VERSION = 'v17';
	var HTML2CANVAS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
	var XHTML = 'http://www.w3.org/1999/xhtml';
	var MAX_PIXELS = 40000000;                       // keep the canvas well inside what browsers allow

	// Properties a child takes from its parent.  They are always written into the copy, even when they
	// equal the browser's default, because the copy's parent may have a different value.
	var INHERITED = ['color', 'cursor', 'direction', 'font-family', 'font-size', 'font-style', 'font-variant', 'font-weight', 'font-stretch',
		'letter-spacing', 'line-height', 'list-style-type', 'list-style-position', 'text-align', 'text-indent', 'text-transform', 'visibility',
		'white-space', 'word-spacing', 'word-break', 'overflow-wrap', 'tab-size', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width',
		'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'text-anchor', 'paint-order', 'writing-mode', 'border-collapse',
		'border-spacing', 'caption-side', 'empty-cells', 'text-rendering', '-webkit-text-fill-color'];
	var ALWAYS = {};
	INHERITED.forEach(function (p) { ALWAYS[p] = true; });

	function pageSize() {
		var d = document.documentElement;
		return { w: Math.max(d.scrollWidth, d.clientWidth), h: Math.max(d.scrollHeight, d.clientHeight) };
	}

	// ---- the facts printed under the picture --------------------------------------------------

	function pad(n) { return (n < 10 ? '0' : '') + n; }
	function stamp(d) {
		return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
	}
	// What is in the list editor, one line per list, comma separated (as typed, so a mistyped entry shows too).
	function listLines() {
		var lines = [];
		for (var l = 0; l < 3; l++) {
			var cells = document.querySelectorAll('#le-body .le-cell[data-list="' + l + '"]'), vals = [];
			for (var i = 0; i < cells.length; i++) { vals.push(cells[i].value.trim()); }
			while (vals.length && vals[vals.length - 1] === '') { vals.pop(); }
			if (vals.length) { lines.push('L' + (l + 1) + ' (' + vals.length + ' rows): ' + vals.join(',')); }
		}
		return lines.length ? lines : ['Lists: L1, L2 and L3 are empty'];
	}
	function facts() {
		var h = document.getElementById('tool-heading'), size = pageSize(), now = new Date();
		var tz = -now.getTimezoneOffset(), sign = tz < 0 ? '-' : '+';
		return ['Statistics Calculator ' + VERSION + ' screenshot, ' + stamp(now) + ' (UTC' + sign + pad(Math.floor(Math.abs(tz) / 60)) + ':' + pad(Math.abs(tz) % 60) + ')',
			'Page: ' + (h && h.textContent.trim() ? h.textContent.trim() : '(none)') + '   ' + (location.hash || ''),
			'Window: ' + window.innerWidth + ' × ' + window.innerHeight + ' px, page ' + size.w + ' × ' + size.h + ' px, pixel ratio ' + (window.devicePixelRatio || 1),
			'Browser: ' + navigator.userAgent].concat(listLines());
	}

	function wrapLines(ctx, lines, maxWidth) {
		var out = [];
		lines.forEach(function (text) {
			var words = text.split(' '), line = '';
			words.forEach(function (w) {
				var test = line ? line + ' ' + w : w;
				if (line && ctx.measureText(test).width > maxWidth) { out.push(line); line = w; } else { line = test; }
				while (ctx.measureText(line).width > maxWidth && line.length > 1) {      // a long run with no spaces (the list values): cut where it no longer fits
					var cut = line.length - 1;
					while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > maxWidth) { cut--; }
					out.push(line.slice(0, cut)); line = line.slice(cut);
				}
			});
			out.push(line);
		});
		return out;
	}

	// The page picture with the strip of facts under it.
	function withFacts(canvas, scale) {
		var out = document.createElement('canvas'), ctx = out.getContext('2d');
		var fs = Math.round(12 * scale), lh = Math.round(fs * 1.45), padPx = Math.round(10 * scale);
		ctx.font = fs + 'px sans-serif';
		var lines = wrapLines(ctx, facts(), canvas.width - 2 * padPx), stripH = lines.length * lh + 2 * padPx;
		out.width = canvas.width; out.height = canvas.height + stripH;
		ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, out.width, out.height);
		ctx.drawImage(canvas, 0, 0);
		ctx.fillStyle = '#eeeeee'; ctx.fillRect(0, canvas.height, out.width, stripH);
		ctx.fillStyle = '#c8c8c8'; ctx.fillRect(0, canvas.height, out.width, Math.max(1, Math.round(scale)));
		ctx.fillStyle = '#222222'; ctx.font = fs + 'px sans-serif'; ctx.textBaseline = 'top';
		lines.forEach(function (ln, i) { ctx.fillText(ln, padPx, canvas.height + padPx + i * lh); });
		return out;
	}

	function scaleFor(size) {
		var s = Math.min(window.devicePixelRatio || 1, 2);
		while (s > 1 && size.w * s * size.h * s > MAX_PIXELS) { s -= 0.5; }
		return Math.max(s, 1);
	}

	// ---- way 1: our own, through an SVG foreignObject -------------------------------------------

	// The style the browser gives a bare element of this kind; properties equal to it need not be copied.
	function makeDefaults() {
		var frame = document.createElement('iframe');
		frame.setAttribute('aria-hidden', 'true'); frame.tabIndex = -1;
		frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;height:600px;border:0;visibility:hidden';
		document.body.appendChild(frame);
		var doc = frame.contentDocument;
		doc.open(); doc.write('<!DOCTYPE html><html><body></body></html>'); doc.close();
		var cache = {};
		return {
			of: function (el) {
				var key = el.namespaceURI + ' ' + el.localName;
				if (!cache[key]) {
					var probe = doc.createElementNS(el.namespaceURI, el.localName);
					doc.body.appendChild(probe);
					var cs = frame.contentWindow.getComputedStyle(probe), map = {};
					for (var i = 0; i < cs.length; i++) { map[cs[i]] = cs.getPropertyValue(cs[i]); }
					doc.body.removeChild(probe);
					cache[key] = map;
				}
				return cache[key];
			},
			done: function () { document.body.removeChild(frame); }
		};
	}

	// A copy of <body> that looks the same without the page's style sheet.
	function styledCopy() {
		var from = [document.body].concat(Array.prototype.slice.call(document.body.querySelectorAll('*')));
		var copy = document.body.cloneNode(true);
		var to = [copy].concat(Array.prototype.slice.call(copy.querySelectorAll('*')));
		var defaults = makeDefaults();
		try {
			for (var i = 0; i < from.length && i < to.length; i++) {
				var src = from[i], dst = to[i];
				var cs = window.getComputedStyle(src);
				if (cs.display === 'none') { dst.setAttribute('style', 'display:none'); continue; }       // nothing to draw (and nothing to copy)
				var def = defaults.of(src);
				for (var k = 0; k < cs.length; k++) {
					var name = cs[k], value = cs.getPropertyValue(name);
					if (ALWAYS[name] || value !== def[name]) { dst.style.setProperty(name, value, cs.getPropertyPriority(name)); }
				}
				// what has been typed or chosen is not in the markup, so write it in
				var tag = src.tagName;
				if (tag === 'INPUT') {
					dst.setAttribute('value', src.value);
					if (src.checked) { dst.setAttribute('checked', 'checked'); } else { dst.removeAttribute('checked'); }
				} else if (tag === 'TEXTAREA') {
					dst.textContent = src.value;
				} else if (tag === 'OPTION') {
					if (src.selected) { dst.setAttribute('selected', 'selected'); } else { dst.removeAttribute('selected'); }
				}
				// text added by the style sheet (the arrow on a drop-down heading, say) is not in the markup, so add it as a real element
				['::before', '::after'].forEach(function (pe) {
					var ps = window.getComputedStyle(src, pe), c = ps.content;
					if (!c || c === 'none' || c === 'normal' || c === '""' || c.charAt(0) !== '"') { return; }
					var span = document.createElement('span');
					span.textContent = c.slice(1, -1);
					['color', 'font-family', 'font-size', 'font-weight', 'line-height', 'margin-left', 'margin-right'].forEach(function (n) { span.style.setProperty(n, ps.getPropertyValue(n)); });
					if (pe === '::before') { dst.insertBefore(span, dst.firstChild); } else { dst.appendChild(span); }
				});
				if (src.classList && src.classList.contains('fa')) { dst.textContent = '▾'; dst.style.setProperty('font-family', 'sans-serif'); }      // the icon font is not available inside the picture
			}
		} finally { defaults.done(); }
		Array.prototype.slice.call(copy.querySelectorAll('script, noscript, link, style, iframe')).forEach(function (n) { n.parentNode.removeChild(n); });
		return copy;
	}

	function viaForeignObject() {
		return new Promise(function (resolve, reject) {
			var size = pageSize(), scale = scaleFor(size), xml;
			try {
				var copy = styledCopy();
				var body = new XMLSerializer().serializeToString(copy);
				xml = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size.w + '" height="' + size.h + '" viewBox="0 0 ' + size.w + ' ' + size.h + '">'
					+ '<foreignObject x="0" y="0" width="' + size.w + '" height="' + size.h + '">'
					+ '<div xmlns="' + XHTML + '" style="width:' + size.w + 'px;height:' + size.h + 'px;overflow:hidden;background:#ffffff">' + body + '</div>'
					+ '</foreignObject></svg>';
			} catch (err) { reject(err); return; }
			var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);          // (a blob: address would make Chrome treat the canvas as tainted on a page opened from a file)
			var img = new Image();
			img.onload = function () {
				try {
					var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
					canvas.width = Math.round(size.w * scale); canvas.height = Math.round(size.h * scale);
					ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
					ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
					canvas.toDataURL('image/png', 0.01);                     // throws when the browser treats the canvas as tainted (Safari)
					resolve(withFacts(canvas, scale));
				} catch (err) { reject(err); }
			};
			img.onerror = function () { reject(new Error('The browser could not draw the page.')); };
			img.src = url;
		});
	}

	// ---- way 2: html2canvas ------------------------------------------------------------------

	function loadHtml2Canvas() {
		if (window.html2canvas) { return Promise.resolve(window.html2canvas); }
		return new Promise(function (resolve, reject) {
			var s = document.createElement('script');
			s.src = HTML2CANVAS_URL;
			s.onload = function () { if (window.html2canvas) { resolve(window.html2canvas); } else { reject(new Error('The screenshot helper did not start.')); } };
			s.onerror = function () { reject(new Error('The screenshot helper could not be loaded (is the computer online?).')); };
			document.head.appendChild(s);
		});
	}

	function viaHtml2Canvas() {
		return loadHtml2Canvas().then(function (h2c) {
			var size = pageSize(), scale = scaleFor(size);
			return h2c(document.body, { backgroundColor: '#ffffff', scale: scale, scrollX: 0, scrollY: 0, windowWidth: size.w, windowHeight: size.h, logging: false });
		}).then(function (canvas) { return withFacts(canvas, canvas.width / pageSize().w); });
	}

	// ---- the way in ---------------------------------------------------------------------------

	var api = {
		VERSION: VERSION,
		options: { skipOwn: false },                          // the tests set this to try the second way
		facts: facts,
		drawOwn: viaForeignObject,                            // way 1 on its own (the tests call it to see why it failed)
		capture: function () {
			var first = api.options.skipOwn ? Promise.reject(new Error('skipped')) : viaForeignObject();
			return first.catch(function () { return viaHtml2Canvas(); }).catch(function () {
				throw new Error('This browser could not make the screenshot. Please use your device’s own screenshot instead (Windows: Windows key + Shift + S; Mac: Shift + Command + 4; phone: the power and volume buttons together).');
			});
		}
	};
	return api;
})();
