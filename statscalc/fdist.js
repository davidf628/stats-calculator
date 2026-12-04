//////////////////////////////////////////////////////////////////////////////
// F Distribution.  The page itself is built by statscalc/dist_page.js; this
// file says what is specific to the F curve.
//
// The curve starts at 0 and leans to the right, so the "between" x-value
// calculation uses equal areas in the two tails.  The mean and standard
// deviation are shown for reference (they do not exist when the denominator df is small).
//////////////////////////////////////////////////////////////////////////////

window.FPage = DistPage.create({
	id: 'f-distribution',
	store: 'f',
	columns: 2,

	fields: [
		{ id: 'df1', label: 'Numerator <i>df</i><sub>1</sub>', name: 'the numerator degrees of freedom', default: '12',
			rule: [function (x) { return x > 0; }, 'greater than 0'] },
		{ id: 'df2', label: 'Denominator <i>df</i><sub>2</sub>', name: 'the denominator degrees of freedom', default: '10',
			rule: [function (x) { return x > 0; }, 'greater than 0'] }
	],
	info: [
		{ id: 'mean', label: 'Mean, <i>&mu;</i>', value: function (v) { return v.df2 > 2 ? StatCalcs.formatNumber(round(v.df2 / (v.df2 - 2), 4)) : 'undefined'; } },
		{ id: 'sd', label: 'Standard deviation, <i>&sigma;</i>', value: function (v) {
			if (!(v.df2 > 4)) { return 'undefined'; }
			return StatCalcs.formatNumber(round(Math.sqrt(2 * v.df2 * v.df2 * (v.df1 + v.df2 - 2) / (v.df1 * (v.df2 - 2) * (v.df2 - 2) * (v.df2 - 4))), 4));
		} }
	],

	helpExtra: '<li>For a middle area, <b>Inverse</b> finds the lower and upper bounds with the same area in each tail.</li><li>A TI calculator has no inverse for this distribution, so <b>Copy calculator command</b> works only in <b>Area</b> mode.</li>',
	commandNames: '<code>Fcdf</code>',
	noCommand: 'A TI calculator has no inverse for this distribution, so there is no command to copy.',

	model: function (v) {
		var d1 = v.df1, d2 = v.df2;
		var axis = DistPage.niceAxis(jStat.centralF.inv(0.001, d1, d2), jStat.centralF.inv(0.995, d1, d2));
		return {
			cdf: function (x) { return jStat.centralF.cdf(x, d1, d2); },
			pdf: function (x) { return jStat.centralF.pdf(x, d1, d2); },
			inv: function (q) { return jStat.centralF.inv(q, d1, d2); },
			median: jStat.centralF.inv(0.5, d1, d2),
			xmin: axis.xmin, xmax: axis.xmax, ticks: axis.ticks, step: axis.step,
			defaults: [jStat.centralF.inv(0.025, d1, d2), jStat.centralF.inv(0.975, d1, d2)],
			// the curve rises without limit at 0 when df1 is below 2; the heights below are the ones the original page used
			ymax: d1 < 2 ? 2.5 : (d1 < 3 ? 1.5 : jStat.centralF.pdf(jStat.centralF.mode(d1, d2), d1, d2) * 1.1)
		};
	},

	// the matching TI command (the TI has no inverse for F)
	command: function (o) {
		if (o.mode !== 'area') { return null; }
		if (o.region === 'between') { return 'Fcdf(' + o.a + ', ' + o.b + ', ' + o.df1 + ', ' + o.df2 + ')'; }
		if (o.region === 'left') { return 'Fcdf(0, ' + o.b + ', ' + o.df1 + ', ' + o.df2 + ')'; }
		return 'Fcdf(' + o.a + ', E99, ' + o.df1 + ', ' + o.df2 + ')';
	},

	title: function (v, fmt) { return 'F curve with ' + fmt(v.df1) + ' and ' + fmt(v.df2) + ' degrees of freedom'; }
});
