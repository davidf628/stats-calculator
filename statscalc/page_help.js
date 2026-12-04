//////////////////////////////////////////////////////////////////////////////
// A "Help" section at the bottom of every page.
//
// Each page gets a closed <details> with advice about that page, then a "Something not working?" part
// with two buttons that make a screenshot of the whole page (statscalc/screenshot.js) to send to an
// instructor.  The distribution pages already have a Help drop-down (written by dist_page.js and
// binomdist.js); the screenshot buttons are added inside it instead of making a second one.
//
// To change what a page's Help says, edit its entry in HELP below.  The text is HTML.
// This file must load after every page has been built (it is the last script in index.html).
//////////////////////////////////////////////////////////////////////////////

var PageHelp = (function () {
	'use strict';

	// ---- the advice ----------------------------------------------------------------------------

	// Parts the interval and test pages share
	var DATA_LISTS = '<li><b>Sample from</b>: type the summary numbers, or choose <b>Data lists</b> to calculate them from numbers you entered in the <a href="#tool=list-editor" data-tool-link="list-editor">List Editor</a>. A frequency list (optional) says how many times each value occurred.</li>';
	var COMMON = '<li><b>Calculate</b> shows the results; <b>Copy results</b> puts them on the clipboard as text; <b>Clear</b> empties every box.</li>'
		+ '<li>Numbers can be expressions, such as <code>1/4</code> or <code>sqrt(2)</code>. Your entries are remembered while this browser tab is open, and boxes that mean the same thing on another page (such as the sample mean) are filled in there too.</li>';
	var PICTURE = '<li>The graph can be saved as a picture: use the <b>Image width</b> slider in this Help section (the graph on the screen takes that width, even if it is wider than the calculator), then <b>Copy image</b> or <b>Download PNG</b>.</li>';
	var TEST = '<li>Choose the alternative hypothesis, <b>H<sub>1</sub></b>, that matches your question: &ne; for &ldquo;different from&rdquo;, &lt; for &ldquo;less than&rdquo;, &gt; for &ldquo;greater than&rdquo;. The <i>p</i>-value is the shaded area on the graph.</li>'
		+ '<li>To mark the rejection region on the graph, open <b>Show rejection region on graph</b> and type a significance level <i>&alpha;</i> as <code>.05</code> or <code>5</code> (a 1 is read as 1%).</li>';
	var INTERVAL = '<li><b>Confidence level</b>: pick 90%, 95% or 99%, or choose <b>Other</b> and type a level as <code>95</code> or <code>.95</code> (a 1 is read as 1%).</li>';

	var HELP = {
		'calculation': '<ul>'
			+ '<li>Type an expression and press <b>Enter</b> or <b>=</b>. You can use the keys on the screen or your own keyboard. &times; &divide; and &minus; are accepted as well as <code>*</code>, <code>/</code> and <code>-</code>.</li>'
			+ '<li><b>Ans</b> is the previous answer. <code>^</code> is a power, <code>!</code> is a factorial, <b>nCr</b> and <b>nPr</b> count combinations and permutations, and <code>pi</code> and <code>e</code> are the constants.</li>'
			+ '<li>Open <b>Distribution functions</b> for <code>normalcdf</code>, <code>invNorm</code>, <code>tcdf</code>, <code>invT</code>, <code>&chi;&sup2;cdf</code>, <code>Fcdf</code>, <code>binompdf</code> and <code>binomcdf</code>, entered the way they are on a TI-84. <code>E99</code> is the TI&rsquo;s very large number, so <code>normalcdf(-E99, 1.5, 0, 1)</code> is the area to the left of 1.5. Capital letters do not matter.</li>'
			+ '<li>The distribution pages have a <b>Copy calculator command</b> button that makes the matching command for you to paste here.</li>'
			+ '<li>Typing <code>1-var_stats(L1)</code> or <code>lin_reg(L1, L2)</code> opens that page with the lists filled in.</li>'
			+ '<li>If the answer is red, it starts with <b>Error</b> and says what is wrong (a missing bracket, a division by zero, a number out of range).</li></ul>',

		'list-editor': '<ul>'
			+ '<li>Click a box and type a number. <b>Enter</b> moves down (<b>Shift</b>+<b>Enter</b> moves up), <b>Tab</b> moves across. A box can hold an expression such as <code>3/4</code>; it is worked out when a calculation reads the list.</li>'
			+ '<li><b>Paste</b> numbers copied from a spreadsheet or typed with commas, tabs, semicolons or spaces: click the first box to fill, then paste. A single line of numbers fills <em>down</em> one list (unless it is separated by tabs, which is how a spreadsheet row looks, so that fills across). A first row of words, such as column names, is skipped.</li>'
			+ '<li><b>Load CSV</b> replaces L1, L2 and L3 with the first three columns of a .csv or text file (up to 999 rows). Use <b>Undo</b> if that was a mistake.</li>'
			+ '<li><b>Formula</b>: type something like <code>L3 = L1 * 2 + L2</code> and press <b>Apply</b> to fill a whole list.</li>'
			+ '<li>Click a column heading to sort that list. Tick <b>Sort lists together</b> to keep each row&rsquo;s values together (like sorting L1 and carrying L2 and L3 along).</li>'
			+ '<li><b>Undo</b> reverses the last sort, clear, formula, paste or CSV load, up to 25 steps. <kbd>Ctrl</kbd>+<kbd>Z</kbd> (<kbd>Cmd</kbd>+<kbd>Z</kbd> on a Mac) does the same when focus is on a button.</li>'
			+ '<li>Entries that are not numbers are marked. The lists are remembered while this browser tab is open.</li></ul>',

		'one-var-stats': '<ul>'
			+ '<li>Choose the list that holds your data. A <b>frequency list</b> (optional) says how many times each value occurred, so a value of 5 with frequency 3 counts three times.</li>'
			+ '<li>The results are the count, mean, sample and population standard deviations (<i>s</i> and <i>&sigma;</i>), sum, sum of squares, and the five-number summary.</li>'
			+ '<li>Quartiles use the TI method: <i>Q</i><sub>1</sub> is the median of the lower half and <i>Q</i><sub>3</sub> the median of the upper half, and with an odd number of values the middle value is left out of both halves.</li>'
			+ '<li>To see the data, use <b>Box Plot</b>, <b>Histogram</b> or <b>Dot Plot</b> in the Stats menu.</li></ul>',

		'lin-reg': '<ul>'
			+ '<li>Choose the list of <i>x</i> values (the explanatory variable) and the list of <i>y</i> values (the response). They must be the same length, with at least 3 pairs.</li>'
			+ '<li>The line is <i>y</i> = <i>a</i><i>x</i> + <i>b</i>, with slope <i>a</i> and intercept <i>b</i>. <i>r</i> is the correlation and <i>r</i><sup>2</sup> the fraction of the variation in <i>y</i> that the line explains.</li>'
			+ '<li>The <i>t</i> and <i>p</i>-value test whether the true correlation is 0 (two-tailed).</li>'
			+ '<li>To see the points and the line, use <b>Scatter Plot</b> in the Stats menu and tick <b>Draw the least-squares line</b>.</li></ul>',

		'plot-dot': '<ul>'
			+ '<li>Enter your data in the List Editor, tick the lists to draw, and press <b>Draw</b>. Each value is one dot; equal values stack.</li>'
			+ '<li>Tick more than one list to draw them one above the other on the same axis, so they can be compared.</li>'
			+ '<li><b>Round values to the nearest</b> (optional) groups close values, for example <code>0.5</code> or <code>10</code>, so that they stack.</li>'
			+ '<li>A dot plot is limited to 500 values in a list; use a histogram for more.</li>'
			+ '<li>Open <b>Title and axis labels</b> to add your own wording.</li></ul>',

		'plot-box': '<ul>'
			+ '<li>Tick one or more lists and press <b>Draw</b>; several lists are drawn on the same scale so they can be compared.</li>'
			+ '<li><b>Show outliers</b> (a modified box plot) draws a value as a circle when it is more than 1.5 &times; IQR below <i>Q</i><sub>1</sub> or above <i>Q</i><sub>3</sub>; the whiskers then stop at the most extreme values that are not outliers. With it unticked, the whiskers reach the minimum and maximum.</li>'
			+ '<li>The quartiles are found the same way as in 1-Var Stats. The table under the picture lists the numbers.</li></ul>',

		'plot-scatter': '<ul>'
			+ '<li>Choose the list of <i>x</i> values (horizontal) and of <i>y</i> values (vertical); they must have the same number of values.</li>'
			+ '<li>Tick <b>Draw the least-squares line</b> to add the line found by Linear Regression.</li>'
			+ '<li>Open <b>Title and axis labels</b> to name the axes, for example &ldquo;Hours studied&rdquo; and &ldquo;Exam score&rdquo;.</li></ul>',

		'plot-hist': '<ul>'
			+ '<li>Choose the list and press <b>Draw</b>. With the two boxes left blank the calculator picks round class widths.</li>'
			+ '<li>To choose your own classes, type <b>First class starts at</b> and <b>Class width</b>. A class includes its left edge but not its right edge, so a value on an edge counts in the class to its right. The classes always extend far enough to include the largest value.</li>'
			+ '<li>A <b>frequency list</b> (optional) says how many times each value occurred. The table under the picture lists the classes and their counts.</li></ul>',

		'z-interval': '<ul><li>Use this when you know the <em>population</em> standard deviation <i>&sigma;</i>. If you only have the sample&rsquo;s standard deviation, use the T Confidence Interval.</li>' + INTERVAL + DATA_LISTS + COMMON + '</ul>',
		't-interval': '<ul><li>Use this when you only know the <em>sample</em> standard deviation <i>s</i>, which is the usual case. The degrees of freedom are <i>n</i> &minus; 1.</li>' + INTERVAL + DATA_LISTS + COMMON + '</ul>',
		'prop-interval': '<ul><li>Enter the number of successes <i>x</i> and the sample size <i>n</i>; <i>x</i> cannot be more than <i>n</i>. The sample proportion is <i>p&#770;</i> = <i>x</i> &divide; <i>n</i>.</li>' + INTERVAL + COMMON + '</ul>',
		'z-int_2samp': '<ul><li>Gives an interval for &mu;<sub>1</sub> &minus; &mu;<sub>2</sub> when both population standard deviations are known. Sample 1 and Sample 2 each have their own boxes (or their own list).</li>' + INTERVAL + DATA_LISTS + COMMON + '</ul>',
		't-int_2samp': '<ul><li>Gives an interval for &mu;<sub>1</sub> &minus; &mu;<sub>2</sub> from two samples&rsquo; standard deviations.</li>'
			+ '<li>Tick <b>Pooled variance</b> only when you can assume the two populations have the same variance. Left unticked, the degrees of freedom are worked out from the data and need not be a whole number.</li>' + INTERVAL + DATA_LISTS + COMMON + '</ul>',
		'prop-int_2samp': '<ul><li>Gives an interval for <i>p</i><sub>1</sub> &minus; <i>p</i><sub>2</sub>. Enter the successes and sample size for each sample; each <i>x</i> cannot be more than its <i>n</i>.</li>' + INTERVAL + COMMON + '</ul>',

		'z-test': '<ul><li>Use this when you know the <em>population</em> standard deviation <i>&sigma;</i>. Type the value in H<sub>0</sub> that the population mean is claimed to equal.</li>' + TEST + DATA_LISTS + COMMON + PICTURE + '</ul>',
		't-test': '<ul><li>Use this when you only know the <em>sample</em> standard deviation <i>s</i>, which is the usual case. Type the value in H<sub>0</sub> that the population mean is claimed to equal. The degrees of freedom are <i>n</i> &minus; 1.</li>' + TEST + DATA_LISTS + COMMON + PICTURE + '</ul>',
		'prop-test': '<ul><li>Type the proportion <i>p</i><sub>0</sub> in H<sub>0</sub> (a number between 0 and 1), then the number of successes <i>x</i> and the sample size <i>n</i>. The usual guideline is that <i>np</i><sub>0</sub> and <i>n</i>(1 &minus; <i>p</i><sub>0</sub>) are both at least 10.</li>' + TEST + COMMON + PICTURE + '</ul>',
		'z-test_2samp': '<ul><li>Tests H<sub>0</sub>: &mu;<sub>1</sub> = &mu;<sub>2</sub> when both population standard deviations are known.</li>' + TEST + DATA_LISTS + COMMON + PICTURE + '</ul>',
		't-test_2samp': '<ul><li>Tests H<sub>0</sub>: &mu;<sub>1</sub> = &mu;<sub>2</sub> from two samples&rsquo; standard deviations.</li>'
			+ '<li>Tick <b>Pooled variance</b> only when you can assume the two populations have the same variance. Left unticked, the degrees of freedom are worked out from the data and need not be a whole number.</li>' + TEST + DATA_LISTS + COMMON + PICTURE + '</ul>',
		'prop-test_2samp': '<ul><li>Tests H<sub>0</sub>: <i>p</i><sub>1</sub> = <i>p</i><sub>2</sub>. Enter the successes and sample size for each sample; each <i>x</i> cannot be more than its <i>n</i>.</li>' + TEST + COMMON + PICTURE + '</ul>'
	};

	var SHOT_INTRO = '<p>If something does not work or looks wrong, save a picture of this whole page to send to your instructor. It includes a line saying which page, window size and browser you are using. Anything typed on the page is in the picture.</p>';

	// ---- building the section ---------------------------------------------------------------------

	function shotButtons(id) {
		return '<div class="help-shot"><h4 id="' + id + '-shot-title">Something not working?</h4>' + SHOT_INTRO
			+ '<div class="stat-buttons" role="group" aria-labelledby="' + id + '-shot-title">'
			+ '<button type="button" class="btn-secondary hs-download">Download screenshot</button>'
			+ '<button type="button" class="btn-secondary hs-copy">Copy screenshot</button></div>'
			+ '<span class="copy-status hs-status" role="status" aria-live="polite"></span></div>';
	}

	function fileStamp() {
		var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
		return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
	}

	function toBlob(canvas) {
		return new Promise(function (resolve, reject) {
			canvas.toBlob(function (b) { if (b) { resolve(b); } else { reject(new Error('The screenshot could not be saved.')); } }, 'image/png');
		});
	}

	function wire(box, id) {
		var status = box.querySelector('.hs-status');
		function say(t) { status.textContent = t; }
		function make() { return Screenshot.capture().then(toBlob); }

		box.querySelector('.hs-download').addEventListener('click', function () {
			say('Making the screenshot…');
			make().then(function (blob) {
				var name = 'statscalc-' + id + '-' + fileStamp() + '.png';
				var url = URL.createObjectURL(blob), a = document.createElement('a');
				a.href = url; a.download = name; a.style.display = 'none';
				document.body.appendChild(a); a.click(); document.body.removeChild(a);
				setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
				say('Downloaded ' + name + '.');
			}, function (err) { say(err.message); });
		});

		box.querySelector('.hs-copy').addEventListener('click', function () {
			if (!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) {
				say('This browser cannot copy a picture. Use Download screenshot instead.');
				return;
			}
			say('Making the screenshot…');
			var item;
			try { item = new ClipboardItem({ 'image/png': make() }); }
			catch (err) { say('This browser cannot copy a picture. Use Download screenshot instead.'); return; }
			navigator.clipboard.write([item]).then(function () { say('Copied the screenshot to the clipboard.'); },
				function (err) { say(err && /screenshot/i.test(err.message) ? err.message : 'The screenshot could not be copied. Use Download screenshot instead.'); });
		});
	}

	function build(panel) {
		var id = panel.id, existing = panel.querySelector('details.dist-help');
		var holder = document.createElement('div');
		holder.innerHTML = shotButtons(id);
		var box = holder.firstChild;
		// the Image width slider and Copy image / Download PNG buttons of this page's graph live in the Help too
		var bars = Array.prototype.slice.call(panel.querySelectorAll('.plot-tools')), pic = null;
		if (bars.length) {
			pic = document.createElement('div');
			pic.className = 'help-picture';
			pic.innerHTML = '<h4>Save the graph as a picture</h4>';
			bars.forEach(function (bar) { pic.appendChild(bar); });
		}
		if (existing) {                                  // distribution pages: add to the Help that is already there
			if (pic) { existing.appendChild(pic); }
			existing.appendChild(box);
		} else {
			var details = document.createElement('details');
			details.className = 'page-help';
			details.id = id + '-pagehelp';
			var summary = document.createElement('summary');
			summary.textContent = 'Help';
			details.appendChild(summary);
			var body = document.createElement('div');
			body.className = 'page-help-body';
			body.innerHTML = HELP[id] || '';
			var about = panel.querySelector('details.about');          // the Calc page's keyboard shortcut and license text join the Help
			if (about) {
				var paras = Array.prototype.slice.call(about.querySelectorAll(':scope > p'));
				paras.forEach(function (para, k) {
					if (k === 1) { var h = document.createElement('h4'); h.textContent = 'About this calculator'; body.appendChild(h); }
					body.appendChild(para);
				});
				about.parentNode.removeChild(about);
			}
			details.appendChild(body);
			if (pic) { details.appendChild(pic); }
			details.appendChild(box);
			panel.appendChild(details);
		}
		wire(box, id);
	}

	Array.prototype.slice.call(document.querySelectorAll('.tool-panel')).forEach(build);

	return { help: HELP };
})();
