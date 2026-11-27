//////////////////////////////////////////////////////////////////////////////
// Confidence Interval for a Proportion
//////////////////////////////////////////////////////////////////////////////

var pint_board = JXG.JSXGraph.initBoard('prop-interval', {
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

var pint_x = pint_board.create('input', [0.5, 9, '', '<i>x</i> = '], inputParam);
pint_x.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { pint_docalc(); } };

var pint_n = pint_board.create('input', [0.5, 8, '', '<i>n</i> = '], inputParam);
pint_n.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { pint_docalc(); } };

var pint_c = pint_board.create('input', [0.5, 7, '', '<i>c</i> = '], inputParam);
pint_c.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { pint_docalc(); } };

var pint_interval = pint_board.create('text', [0.5, 6, ''], textParam);

var pint_calculate = pint_board.create('button', [6, 8, 'Calculate',
	function() { pint_docalc(); }], buttonParam);

function pint_docalc() {

	var c = evalstr(pint_c.rendNodeInput.value);
	var x = evalstr(pint_x.rendNodeInput.value);
	var n = evalstr(pint_n.rendNodeInput.value);
	var p = x / n;
	var q = 1 - p;

	var z = Math.abs(jStat.normal.inv((1 - c) / 2, 0, 1));
	var me = z * sqrt(p * q / n);
	var lb = p - me;
	var ub = p + me;

	if(n < x) {
		pint_interval.setText('Oops! The sample size <i>n</i> must be larger than <i>x</i>.');
	} else if ((c < 0) || (c > 1)) {
		pint_interval.setText('Oops! The level of confidence, <i>c</i>, must be a value<br/>'
			+ '&nbsp;&nbsp;&nbsp; greater than or equal to zero and less than one.');
	} else if (isNaN(c) || isNaN(x) || isNaN(n)) {
		pint_interval.setText('One or more input values is not a number,<br/>&nbsp;&nbsp;&nbsp;please check your input.');
	} else {
		pint_interval.setText(
			'(' + round(lb, PRECISION)
			+ ', ' + round(ub, PRECISION) + ')<br/>'
			+ 'z<sub>c</sub> = ' + round(z, PRECISION) + '<br/><br/>'
			+ 'p&#770; = ' + round(p, PRECISION) + '<br/>'
			+ 'E = ' + round(me, PRECISION));
	}
}
