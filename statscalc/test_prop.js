//////////////////////////////////////////////////////////////////////////////
// Test for a Proportion
//////////////////////////////////////////////////////////////////////////////

var ptest_board = JXG.JSXGraph.initBoard('prop-test', {
		boundingbox: [0,10,10,0],
      	showCopyright: false,
      	showNavigation: false,
		keepaspectratio: false,
		axis: false,
		zoom: {
			factorX: 1.25,
			factorY: 1.25,
			wheel: false,
			needshift: false,
			eps: 0.1,
				enabled: false
		  },
		pan: {
			enabled: false
		},
    	keyboard: {
        	enabled: false
    	}
    });

var ptest_p = ptest_board.create('input', [0.5, 9, '', 'Null Hypothesis: <i>p</i> = '], inputParam);
ptest_p.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ptest_docalc(); } };

var ptest_alt = ptest_board.create('text', [0.5, 8, 'Alternative Hypothesis:'], textParam);

var ptest_cb_ne = JSXCheckbox(ptest_board, 4, 8, '&ne;', true,
	function() {
		setCheckbox(ptest_cb_ne, true);
		setCheckbox(ptest_cb_lt, false);
		setCheckbox(ptest_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});
var ptest_cb_lt = JSXCheckbox(ptest_board, 5, 8, '&lt;', false,
	function() {
		setCheckbox(ptest_cb_ne, false);
		setCheckbox(ptest_cb_lt, true);
		setCheckbox(ptest_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});
var ptest_cb_gt = JSXCheckbox(ptest_board, 6, 8, '&gt;', false,
	function() {
		setCheckbox(ptest_cb_ne, false);
		setCheckbox(ptest_cb_lt, false);
		setCheckbox(ptest_cb_gt, true);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ptest_x = ptest_board.create('input', [0.5, 7, '', '<i>x</i> = '], inputParam);
ptest_x.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ptest_docalc(); } };

var ptest_n = ptest_board.create('input', [0.5, 6, '', 'n = '], inputParam);
ptest_n.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ptest_docalc(); } };

var ptest_output = ptest_board.create('text', [1, 4.5, ''], textParam);

var ptest_calculate = ptest_board.create('button', [6, 6, 'Calculate',
	function() { ptest_docalc(); }], buttonParam);

function ptest_docalc() {

	var p0 = evalstr(ptest_p.rendNodeInput.value);
	var x = NaN, n = NaN, pval = NaN, phat = NaN;

	n = evalstr(ptest_n.rendNodeInput.value);
	x = evalstr(ptest_x.rendNodeInput.value);

	if(isNaN(p0) || isNaN(x) || isNaN(n)) {
		ptest_output.setText('One or more input variables is blank or invalid.<br/>&nbsp;&nbsp;&nbsp;Please check your input.');
	} else if(x > n) {
		ptest_output.setText("Oops! The sample size, <i>n</i>, must be larger than <i>x</i>.");
	} else {

		phat = x / n;

		var z = (phat - p0) / sqrt(p0 * (1 - p0) / n);

		if(isChecked(ptest_cb_ne)) {
			pval = 2 * jStat.normal.cdf(-Math.abs(z), 0, 1);
		} else if(isChecked(ptest_cb_lt)) {
			pval = jStat.normal.cdf(z, 0, 1);
		} else {
			pval = 1 - jStat.normal.cdf(z, 0, 1);
		}

		ptest_output.setText(
			'<i>p&#770;</i> = ' + round(phat, PRECISION) + '<br/><br/>'
			+ '<i>z</i> = ' + round(z, PRECISION) + '<br/>'
			+ '<i>p</i>-value = ' + round(pval, PRECISION));
	}
}
