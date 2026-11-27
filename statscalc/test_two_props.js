//////////////////////////////////////////////////////////////////////////////
// Test for Two Proportions
//////////////////////////////////////////////////////////////////////////////

var ptest2_board = JXG.JSXGraph.initBoard('prop-test_2samp', {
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

var ptest2_alt = ptest2_board.create('text', [0.5, 9, 'Alternative Hypothesis:'], textParam);

var ptest2_cb_ne = JSXCheckbox(ptest2_board, 4, 9, '&ne;', true,
	function() {
		setCheckbox(ptest2_cb_ne, true);
		setCheckbox(ptest2_cb_lt, false);
		setCheckbox(ptest2_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ptest2_cb_lt = JSXCheckbox(ptest2_board, 5, 9, '&lt;', false,
	function() {
		setCheckbox(ptest2_cb_ne, false);
		setCheckbox(ptest2_cb_lt, true);
		setCheckbox(ptest2_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ptest2_cb_gt = JSXCheckbox(ptest2_board, 6, 9, '&gt;', false,
	function() {
		setCheckbox(ptest2_cb_ne, false);
		setCheckbox(ptest2_cb_lt, false);
		setCheckbox(ptest2_cb_gt, true);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ptest2_x1 = ptest2_board.create('input', [0.5, 8, '', '<i>x<sub>1</sub></i> = '], inputParam);
ptest2_x1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ptest2_docalc(); } };

var ptest2_n1 = ptest2_board.create('input', [0.5, 7, '', '<i>n<sub>1</sub></i> = '], inputParam);
ptest2_n1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ptest2_docalc(); } };

var ptest2_x2 = ptest2_board.create('input', [5.5, 8, '', '<i>x<sub>2</sub></i> = '], inputParam);
ptest2_x2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ptest2_docalc(); } };

var ptest2_n2 = ptest2_board.create('input', [5.5, 7, '', '<i>n<sub>2</sub></i> = '], inputParam);
ptest2_n2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ptest2_docalc(); } };

var ptest2_output = ptest2_board.create('text', [1, 5, ''], textParam);

var ptest2_calculate = ptest2_board.create('button', [7, 6, 'Calculate',
	function() { ptest2_docalc(); }], buttonParam);

function ptest2_docalc() {

	var x1 = evalstr(ptest2_x1.rendNodeInput.value);
	var n1 = evalstr(ptest2_n1.rendNodeInput.value);
	var x2 = evalstr(ptest2_x2.rendNodeInput.value);
	var n2 = evalstr(ptest2_n2.rendNodeInput.value);

	if (isNaN(x1) || isNaN(n1) || isNaN(x2) || isNaN(n2)) {
		ptest2_output.setText('One or more input variables is blank or invalid.<br/>&nbsp;&nbsp;&nbsp;Please check your input.');
	} else if (n1 < 0 || n2 < 0) {
		ptest2_output.setText('Oops! The sample sizes must be<br/>&nbsp;&nbsp;&nbsp;greater than or equal to zero.');
	} else if (x1 > n1 || x2 > n2) {
		ptest2_output.setText('Oops! The sample sizes must be<br/>&nbsp;&nbsp;&nbsp;greater than or equal<br/>&nbsp;&nbsp;&nbsp;to the values of <i>x</i>.');
	} else {

		var p1 = x1 / n1;
		var p2 = x2 / n2;

		var p = (x1 + x2) / (n1 + n2);
		var z = (p1 - p2) / sqrt( p * (1 - p) / n1 + p * (1 - p) / n2 );;

		if(isChecked(ptest2_cb_ne)) {
			p = 2 * jStat.normal.cdf(-Math.abs(z), 0, 1);
		} else if(isChecked(ptest2_cb_lt)) {
			p = jStat.normal.cdf(z, 0, 1);
		} else if(ptest2_cb_gt.Value()) {
			p = 1 - jStat.normal.cdf(z, 0, 1);
		}

		ptest2_output.setText(
			'<i>z</i> = ' + round(z, PRECISION)
			+ '<br/><i>p</i>-value = ' + round(p, PRECISION));
	}

}
