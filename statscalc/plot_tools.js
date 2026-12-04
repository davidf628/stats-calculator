//////////////////////////////////////////////////////////////////////////////
// Picture tools for every graph: a size slider, "Copy image" and "Download PNG".
//
//   PlotTools.attach({
//       graph:   the element that holds the graph's <svg> (the graph is redrawn into it whenever the numbers change),
//       name:    a file name for the download, without ".png"  (a function, or text),
//       caption: optional function returning text to print under the picture (the sentence under a graph)
//   });
//
// How the picture is made (the same steps for every graph):
//   1. copy the <svg> and write each element's colors, line widths and fonts into the copy (the page's style
//      sheet does not travel with an SVG that is turned into a picture, so it has to be spelled out),
//   2. paint the copy onto a white <canvas> at the width chosen with the slider (the height follows),
//   3. print the caption under it, if there is one,
//   4. turn the canvas into a PNG, then either put it on the clipboard or hand it to the browser as a download.
// Until the slider is moved the graph fills the space it has, as before.  Once it is moved, the graph is drawn
// exactly that many pixels wide on the screen, even if that is wider than the calculator (the page then scrolls
// sideways), so what you see is in proportion to what you will get.
// PlotTools builds the buttons and slider next to the graph; statscalc/page_help.js moves them into the page's
// Help section.
//////////////////////////////////////////////////////////////////////////////

var PlotTools = (function () {
	'use strict';

	var NS = 'http://www.w3.org/2000/svg';
	var MIN_WIDTH = 300, MAX_WIDTH = 1400, STEP = 50, DEFAULT_WIDTH = 600;
	var counter = 0;

	// the style properties that decide how an SVG element looks
	var STYLE_PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap',
		'stroke-linejoin', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'paint-order',
		'dominant-baseline', 'visibility', 'display'];

	function inlineStyles(source, copy) {
		var from = [source].concat(Array.prototype.slice.call(source.querySelectorAll('*')));
		var to = [copy].concat(Array.prototype.slice.call(copy.querySelectorAll('*')));
		for (var i = 0; i < from.length && i < to.length; i++) {
			var cs = window.getComputedStyle(from[i]);
			for (var k = 0; k < STYLE_PROPS.length; k++) {
				var v = cs.getPropertyValue(STYLE_PROPS[k]);
				if (v) { to[i].style.setProperty(STYLE_PROPS[k], v); }
			}
		}
	}

	// Cut a line of text into lines that fit in maxWidth pixels.
	function wrap(ctx, text, maxWidth) {
		var out = [];
		String(text).split('\n').forEach(function (para) {
			var words = para.split(' '), line = '';
			words.forEach(function (w) {
				var test = line ? line + ' ' + w : w;
				if (line && ctx.measureText(test).width > maxWidth) { out.push(line); line = w; } else { line = test; }
			});
			out.push(line);
		});
		return out;
	}

	// Draw the graph at `width` pixels across.  Resolves with a <canvas>.
	function toCanvas(svg, width, captionText) {
		return new Promise(function (resolve, reject) {
			var vb = svg.viewBox && svg.viewBox.baseVal;
			if (!vb || !vb.width) { reject(new Error('This graph cannot be turned into a picture.')); return; }
			var w = Math.round(width), h = Math.round(width * vb.height / vb.width);
			var copy = svg.cloneNode(true);
			inlineStyles(svg, copy);
			copy.setAttribute('xmlns', NS);
			copy.setAttribute('width', w);
			copy.setAttribute('height', h);
			copy.style.setProperty('border', 'none');
			var bg = document.createElementNS(NS, 'rect');
			bg.setAttribute('x', vb.x); bg.setAttribute('y', vb.y); bg.setAttribute('width', vb.width); bg.setAttribute('height', vb.height);
			bg.setAttribute('fill', '#ffffff');
			copy.insertBefore(bg, copy.firstChild);
			var xml = new XMLSerializer().serializeToString(copy);

			var img = new Image();
			img.onload = function () {
				var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
				var fs = Math.max(12, Math.round(w / 38)), lh = Math.round(fs * 1.4), pad = Math.round(fs * 0.8), lines = [];
				canvas.width = w; canvas.height = h;
				if (captionText) {
					ctx.font = fs + 'px ' + (window.getComputedStyle(document.body).fontFamily || 'sans-serif');
					lines = wrap(ctx, captionText, w - 2 * pad);
					canvas.height = h + pad + lines.length * lh;
				}
				ctx.fillStyle = '#ffffff';
				ctx.fillRect(0, 0, canvas.width, canvas.height);
				ctx.drawImage(img, 0, 0, w, h);
				if (lines.length) {
					ctx.fillStyle = '#000000';
					ctx.font = fs + 'px ' + (window.getComputedStyle(document.body).fontFamily || 'sans-serif');
					ctx.textBaseline = 'top';
					lines.forEach(function (ln, i) { ctx.fillText(ln, pad, h + pad / 2 + i * lh); });
				}
				resolve(canvas);
			};
			img.onerror = function () { reject(new Error('The graph could not be turned into a picture.')); };
			img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
		});
	}

	function toBlob(canvas) {
		return new Promise(function (resolve, reject) {
			canvas.toBlob(function (b) { if (b) { resolve(b); } else { reject(new Error('The picture could not be saved.')); } }, 'image/png');
		});
	}

	function fileName(name) {
		var n = (typeof name === 'function' ? name() : name) || 'graph';
		return String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'graph';
	}

	// Hand a PNG (a Blob) to the browser as a download.
	function download(blob, name) {
		var url = URL.createObjectURL(blob), a = document.createElement('a');
		a.href = url; a.download = name; a.style.display = 'none';
		document.body.appendChild(a); a.click(); document.body.removeChild(a);
		setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
	}

	function attach(o) {
		var graph = o.graph;
		if (!graph || !graph.parentNode) { return null; }
		var id = 'plot-tools-' + (++counter);
		var bar = document.createElement('div');
		bar.className = 'plot-tools';
		bar.setAttribute('role', 'group');
		bar.setAttribute('aria-label', 'Picture of the graph');
		bar.innerHTML = '<div class="pt-size"><label for="' + id + '-w">Image width</label>'
			+ '<input type="range" id="' + id + '-w" class="pt-width" min="' + MIN_WIDTH + '" max="' + MAX_WIDTH + '" step="' + STEP + '" value="' + DEFAULT_WIDTH + '">'
			+ '<output id="' + id + '-o" for="' + id + '-w" class="pt-out"></output></div>'
			+ '<div class="pt-buttons"><button type="button" class="btn-secondary pt-copy">Copy image</button>'
			+ '<button type="button" class="btn-secondary pt-png">Download PNG</button></div>'
			+ '<span class="copy-status pt-status" role="status" aria-live="polite"></span>';
		graph.parentNode.appendChild(bar);

		var slider = bar.querySelector('.pt-width'), out = bar.querySelector('.pt-out'), status = bar.querySelector('.pt-status');
		var moved = false;
		function width() { return Number(slider.value); }
		function showWidth() {
			out.textContent = width() + ' px wide';
			slider.setAttribute('aria-valuetext', width() + ' pixels wide');
			if (moved) { graph.style.width = width() + 'px'; graph.style.maxWidth = 'none'; }
		}
		function say(text) { status.textContent = text; }
		slider.addEventListener('input', function () { moved = true; showWidth(); say(''); });
		showWidth();

		function currentSvg() { return graph.querySelector('svg'); }
		function make() {
			var svg = currentSvg();
			if (!svg) { return Promise.reject(new Error('There is no graph to save yet.')); }
			var cap = typeof o.caption === 'function' ? o.caption() : '';
			return toCanvas(svg, width(), cap).then(toBlob);
		}

		bar.querySelector('.pt-png').addEventListener('click', function () {
			say('Preparing the picture…');
			make().then(function (blob) {
				download(blob, fileName(o.name) + '.png');
				say('Downloaded ' + fileName(o.name) + '.png (' + width() + ' pixels wide).');
			}, function (err) { say(err.message); });
		});

		bar.querySelector('.pt-copy').addEventListener('click', function () {
			if (!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) {
				say('This browser cannot copy a picture. Use Download PNG instead.');
				return;
			}
			say('Preparing the picture…');
			// the promise goes in at once, so the copy still counts as the result of the click (Safari requires this)
			var item;
			try { item = new ClipboardItem({ 'image/png': make() }); }
			catch (err) { say('This browser cannot copy a picture. Use Download PNG instead.'); return; }
			navigator.clipboard.write([item]).then(function () {
				say('Copied the picture to the clipboard (' + width() + ' pixels wide).');
			}, function (err) {
				say(err && err.message && /graph|picture/.test(err.message) ? err.message : 'The picture could not be copied. Use Download PNG instead.');
			});
		});

		return { bar: bar, width: width, setWidth: function (v) { slider.value = v; moved = true; showWidth(); } };
	}

	return { attach: attach, toCanvas: toCanvas, MIN_WIDTH: MIN_WIDTH, MAX_WIDTH: MAX_WIDTH, DEFAULT_WIDTH: DEFAULT_WIDTH };
})();
