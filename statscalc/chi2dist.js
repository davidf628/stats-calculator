//////////////////////////////////////////////////////////////////////////////
// Chi-Square Distribution.  The page itself is built by statscalc/dist_page.js;
// this file says what is specific to the chi-square curve.
//
// The curve starts at 0 and leans to the right, so the "between" x-value
// calculation uses equal areas in the two tails (the usual choice for a
// confidence interval).  The mean and standard deviation are shown for
// reference, as on the original page.
//////////////////////////////////////////////////////////////////////////////

window.ChiPage = DistPage.create({
	id: 'chi-distribution',
	store: 'chi',
	columns: 3,

	fields: [
		{ id: 'df', label: 'Deg. of Freedom, <i>df</i>', name: 'the degrees of freedom', default: '6',
			rule: [function (x) { return x > 0; }, 'greater than 0'] }
	],
	info: [
		{ id: 'mean', label: 'Mean, <i>&mu;</i>', value: function (v) { return StatCalcs.formatNumber(v.df); } },
		{ id: 'sd', label: 'Standard deviation, <i>&sigma;</i>', value: function (v) { return StatCalcs.formatNumber(round(Math.sqrt(2 * v.df), 4)); } }
	],

	helpExtra: '<li>For a middle area, <b>Inverse</b> finds the lower and upper bounds with the same area in each tail.</li><li>A TI calculator has no inverse for this distribution, so <b>Copy calculator command</b> works only in <b>Area</b> mode.</li>',
	commandNames: '<code>&chi;&sup2;cdf</code>',
	noCommand: 'A TI calculator has no inverse for this distribution, so there is no command to copy.',

	model: function (v) {
		var df = v.df;
		var axis = DistPage.niceAxis(jStat.chisquare.inv(0.001, df), jStat.chisquare.inv(0.999, df));
		return {
			cdf: function (x) { return jStat.chisquare.cdf(x, df); },
			pdf: function (x) { return jStat.chisquare.pdf(x, df); },
			inv: function (q) { return jStat.chisquare.inv(q, df); },
			median: jStat.chisquare.inv(0.5, df),
			xmin: axis.xmin, xmax: axis.xmax, ticks: axis.ticks, step: axis.step,
			defaults: [jStat.chisquare.inv(0.025, df), jStat.chisquare.inv(0.975, df)],
			ymax: df > 2 ? jStat.chisquare.pdf(Math.max(df - 2, 0), df) * 1.1 : 0.55      // the curve rises without limit at 0 when df is below 2
		};
	},

	// the matching TI command (the TI has no inverse for chi-square)
	command: function (o) {
		if (o.mode !== 'area') { return null; }
		if (o.region === 'between') { return '\u03c7\u00b2cdf(' + o.a + ', ' + o.b + ', ' + o.df + ')'; }
		if (o.region === 'left') { return '\u03c7\u00b2cdf(0, ' + o.b + ', ' + o.df + ')'; }
		return '\u03c7\u00b2cdf(' + o.a + ', E99, ' + o.df + ')';
	},

	title: function (v, fmt) { return 'Chi-square curve with ' + fmt(v.df) + ' degrees of freedom'; }
});
