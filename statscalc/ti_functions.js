//////////////////////////////////////////////////////////////////////////////
// TI-style distribution functions for the Calc screen
//
//   normalpdf(x, mean, sd)            normalcdf(lower, upper, mean, sd)      invNorm(area, mean, sd)
//   tpdf(x, df)                       tcdf(lower, upper, df)                 invT(area, df)
//   chi2pdf(x, df)                    chi2cdf(lower, upper, df)
//   Fpdf(x, dfNumer, dfDenom)         Fcdf(lower, upper, dfNumer, dfDenom)
//   binompdf(n, p, x)                 binomcdf(n, p, x)
//   E99                               the TI's "very large number" (1E99), for open-ended areas
//
// They are added to math.js (math.import), so they work anywhere an expression is
// evaluated.  The "Copy calculator command" buttons on the probability pages make
// text such as  normalcdf(-E99, 1.5, 0, 1)  that can be pasted straight into the Calc screen.
// To remove this feature, delete the <script> line for this file from index.html.
//
// Each function throws an Error with a sentence a student can act on; calc.js shows it.
//////////////////////////////////////////////////////////////////////////////

window.TIFunctions = (function () {
	'use strict';

	var BIG = 1e99;

	function need(v, name) {
		if (typeof v !== 'number' || !isFinite(v)) { throw new Error(name + ' must be a number.'); }
		return v;
	}
	function positive(v, name) {
		need(v, name);
		if (!(v > 0)) { throw new Error(name + ' must be greater than 0.'); }
		return v;
	}
	function wholeFrom(v, min, name) {
		need(v, name);
		if (Math.floor(v) !== v || v < min) { throw new Error(name + ' must be a whole number, ' + min + ' or greater.'); }
		return v;
	}
	function areaOf(v) {
		need(v, 'The area');
		if (!(v > 0 && v < 1)) { throw new Error('The area must be between 0 and 1 (not 0 or 1).'); }
		return v;
	}
	function bounds(lo, hi) {
		need(lo, 'The lower bound'); need(hi, 'The upper bound');
		if (lo > hi) { throw new Error('The lower bound must not be greater than the upper bound.'); }
	}
	function given(args, i, dflt) { return args.length > i && args[i] !== undefined ? args[i] : dflt; }

	// P(lo <= X <= hi) from a cdf and its upper tail (sf).  Away from the middle the smaller tail is used, so
	// small areas far out in a tail keep all their digits.  A bound of +/-E99 means "no bound".
	function between(cdf, sf, lo, hi) {
		var loInf = lo <= -BIG, hiInf = hi >= BIG;
		if (loInf && hiInf) { return 1; }
		if (loInf) { return cdf(hi); }
		if (hiInf) { return sf(lo); }
		return lo >= 0 ? sf(lo) - sf(hi) : cdf(hi) - cdf(lo);
	}
	function clamp01(v) { return Math.max(0, Math.min(1, v)); }

	var F = {};

	// ---- normal ----
	F.normalpdf = function (x) {
		var a = arguments, mu = given(a, 1, 0), sd = given(a, 2, 1);
		need(x, 'x'); need(mu, 'The mean'); positive(sd, 'The standard deviation');
		return jStat.normal.pdf(x, mu, sd);
	};
	F.normalcdf = function (lo, hi) {
		var a = arguments, mu = given(a, 2, 0), sd = given(a, 3, 1);
		bounds(lo, hi); need(mu, 'The mean'); positive(sd, 'The standard deviation');
		var cdf = function (x) { return jStat.normal.cdf(x, mu, sd); };
		var sf = function (x) { return jStat.normal.cdf(2 * mu - x, mu, sd); };      // symmetric: P(X > x) = P(X < 2*mean - x)
		return clamp01(between(cdf, sf, lo, hi));
	};
	F.invNorm = function (area) {
		var a = arguments, mu = given(a, 1, 0), sd = given(a, 2, 1);
		areaOf(area); need(mu, 'The mean'); positive(sd, 'The standard deviation');
		return mu + sd * jStat.normal.inv(area, 0, 1);
	};

	// ---- Student's t ----
	F.tpdf = function (x, df) { need(x, 'x'); positive(df, 'The degrees of freedom'); return jStat.studentt.pdf(x, df); };
	F.tcdf = function (lo, hi, df) {
		bounds(lo, hi); positive(df, 'The degrees of freedom');
		var cdf = function (x) { return jStat.studentt.cdf(x, df); };
		var sf = function (x) { return jStat.studentt.cdf(-x, df); };
		return clamp01(between(cdf, sf, lo, hi));
	};
	F.invT = function (area, df) { areaOf(area); positive(df, 'The degrees of freedom'); return jStat.studentt.inv(area, df); };

	// ---- chi-square and F: the curves start at 0, so a negative lower bound is the same as 0 ----
	F.chi2pdf = function (x, df) { need(x, 'x'); positive(df, 'The degrees of freedom'); return x < 0 ? 0 : jStat.chisquare.pdf(x, df); };
	F.chi2cdf = function (lo, hi, df) {
		bounds(lo, hi); positive(df, 'The degrees of freedom');
		var top = hi >= BIG ? 1 : (hi <= 0 ? 0 : jStat.chisquare.cdf(hi, df));
		var bottom = lo <= 0 ? 0 : (lo >= BIG ? 1 : jStat.chisquare.cdf(lo, df));
		return clamp01(top - bottom);
	};
	F.Fpdf = function (x, d1, d2) { need(x, 'x'); positive(d1, 'The numerator degrees of freedom'); positive(d2, 'The denominator degrees of freedom'); return x < 0 ? 0 : jStat.centralF.pdf(x, d1, d2); };
	F.Fcdf = function (lo, hi, d1, d2) {
		bounds(lo, hi); positive(d1, 'The numerator degrees of freedom'); positive(d2, 'The denominator degrees of freedom');
		var top = hi >= BIG ? 1 : (hi <= 0 ? 0 : jStat.centralF.cdf(hi, d1, d2));
		var bottom = lo <= 0 ? 0 : (lo >= BIG ? 1 : jStat.centralF.cdf(lo, d1, d2));
		return clamp01(top - bottom);
	};

	// ---- binomial (exact, from StatCalcs) ----
	function binomCheck(n, p) {
		wholeFrom(n, 1, 'The number of trials, n');
		need(p, 'The probability, p');
		if (p < 0 || p > 1) { throw new Error('The probability, p, must be between 0 and 1.'); }
	}
	F.binompdf = function (n, p, x) {
		binomCheck(n, p); wholeFrom(x, 0, 'x');
		return x > n ? 0 : StatCalcs.binomPmf(n, p, x);
	};
	F.binomcdf = function (n, p, x) {
		binomCheck(n, p); need(x, 'x');
		return x < 0 ? 0 : StatCalcs.binomRange(n, p, 0, Math.floor(x));
	};

	// what the Calc screen offers, in the order shown
	var LIST = [
		{ name: 'normalpdf', label: 'normalpdf(' }, { name: 'normalcdf', label: 'normalcdf(' }, { name: 'invNorm', label: 'invNorm(' },
		{ name: 'tpdf', label: 'tpdf(' }, { name: 'tcdf', label: 'tcdf(' }, { name: 'invT', label: 'invT(' },
		{ name: 'chi2pdf', label: 'χ²pdf(' }, { name: 'chi2cdf', label: 'χ²cdf(' },
		{ name: 'Fpdf', label: 'Fpdf(' }, { name: 'Fcdf', label: 'Fcdf(' },
		{ name: 'binompdf', label: 'binompdf(' }, { name: 'binomcdf', label: 'binomcdf(' }
	];

	// Let the Calc screen accept the names however they are capitalized, and the symbol form of chi-square.
	var CANON = {};
	LIST.forEach(function (f) { CANON[f.name.toLowerCase()] = f.name; });
	CANON['χ2pdf'] = 'chi2pdf'; CANON['χ2cdf'] = 'chi2cdf';       // chi2cdf typed with the Greek letter
	CANON['e99'] = 'E99';
	function canonicalNames(text) {
		// ² (superscript 2) after the Greek chi is read as the digit 2
		return text.replace(/χ²/g, 'χ2').replace(/[A-Za-zχ][A-Za-z0-9χ]*/g, function (word) {
			var c = CANON[word.toLowerCase()];
			return c ? c : word;
		});
	}

	function install() {
		if (typeof math === 'undefined' || !math.import) { return; }
		var obj = {};
		LIST.forEach(function (f) { obj[f.name] = F[f.name]; });
		obj.E99 = BIG;
		math.import(obj, { override: true });
	}
	install();

	return { functions: F, list: LIST, canonicalNames: canonicalNames, E99: BIG };
})();
