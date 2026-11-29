//////////////////////////////////////////////////////////////////////////////
// Calculations for the interval and test pages.  These are plain functions:
// numbers in, numbers out, no page elements involved, so they are easy to
// check against other software.
//////////////////////////////////////////////////////////////////////////////

var StatCalcs = (function () {
	'use strict';

	// n, mean and sample standard deviation of a list of values.
	// f (optional) is a list of whole-number frequencies, one per value.
	// With frequencies, n is the SUM of the frequencies, not the number of values.
	function sampleSummary(x, f) {
		if (f) {
			return { n: stats.wn(x, f), mean: stats.wmean(x, f), sd: stats.wstdev(x, f) };
		}
		return { n: x.length, mean: stats.mean(x), sd: stats.stdev(x) };
	}

	// p-value for a test statistic whose distribution is symmetric about 0.
	//   cdf(x) = P(statistic <= x)
	//   alt    = 'ne' (two-tailed), 'lt' (left-tailed), 'gt' (right-tailed)
	function tailProbability(cdf, stat, alt) {
		var p;
		if (alt === 'ne') {
			p = 2 * cdf(-Math.abs(stat));
		} else if (alt === 'lt') {
			p = cdf(stat);
		} else {
			p = cdf(-stat);       // right tail; by symmetry, more accurate than 1 - cdf(stat)
		}
		return Math.min(1, Math.max(0, p));
	}

	// T Test of a Mean: o = { mean, sd, n, mu0, alt }
	function tTestOneMean(o) {
		var df = o.n - 1;
		var se = o.sd / Math.sqrt(o.n);
		var t = (o.mean - o.mu0) / se;
		var p = tailProbability(function (x) { return jStat.studentt.cdf(x, df); }, t, o.alt);
		return { t: t, df: df, se: se, p: p };
	}

	// ---- display ----------------------------------------------------------

	function formatNumber(v) {
		return isFinite(v) ? String(round(v, PRECISION)) : 'undefined';
	}

	// Very small p-values switch to scientific notation (like the TI: 1.23457E-8)
	function formatP(p) {
		if (!isFinite(p)) { return 'undefined'; }
		if (p === 0) { return '0'; }
		if (p < 0.0001) { return p.toExponential(5).replace('e', 'E'); }
		return String(round(p, PRECISION));
	}

	return {
		sampleSummary: sampleSummary,
		tailProbability: tailProbability,
		tTestOneMean: tTestOneMean,
		formatNumber: formatNumber,
		formatP: formatP
	};
})();
