//////////////////////////////////////////////////////////////////////////////
// Confidence Interval for Two Proportions
//////////////////////////////////////////////////////////////////////////////

var pint2_board = JXG.JSXGraph.initBoard('prop-int_2samp', {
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

var pint2_x1 = pint2_board.create('input', [0.5, 8, '', 'x<sub>1</sub> = '], inputParam);
pint2_x1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { pint2_docalc(); } };

var pint2_n1 = pint2_board.create('input', [0.5, 7, '', 'n<sub>1</sub> = '], inputParam);
pint2_n1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { pint2_docalc(); } };

var pint2_x2 = pint2_board.create('input', [5, 8, '', 'x<sub>2</sub> = '], inputParam);
pint2_x2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { pint2_docalc(); } };

var pint2_n2 = pint2_board.create('input', [5, 7, '', 'n<sub>2</sub> = '], inputParam);
pint2_n2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { pint2_docalc(); } };

var pint2_c = pint2_board.create('input', [0.5, 6, '', 'c = '], inputParam);
pint2_c.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { pint2_docalc(); } };

var pint2_interval = pint2_board.create('text', [0.5, 5, ''], textParam);

var pint2_calculate = pint2_board.create('button', [6, 5.8, 'Calculate',
	function() { pint2_docalc(); }], { frozen: true, anchorY: 'top' });

function pint2_docalc() {

	var c = evalstr(pint2_c.rendNodeInput.value);

	var x1 = evalstr(pint2_x1.rendNodeInput.value);
	var n1 = evalstr(pint2_n1.rendNodeInput.value);
	var x2 = evalstr(pint2_x2.rendNodeInput.value);
	var n2 = evalstr(pint2_n2.rendNodeInput.value);

	if (isNaN(c) || isNaN(x1) || isNaN(n1) || isNaN(x2) || isNaN(n2)) {
		pint2_interval.setText('One or more input variables is blank or invalid.<br/>&nbsp;&nbsp;&nbsp;Please check your input.');
	} else if (n1 < x1 || n2 < x2) {
		pint2_interval.setText('Oops! The sample size, <i>n</i>, must be greater than<br/>&nbsp;&nbsp;&nbsp;or equal to <i>x</i>.');
	} else if (n1 <= 0 || n2 <= 0) {
		pint2_interval.setText('Oops! The sample size, <i>n</i>, must be larger than zero.');
	} else if (x1 < 0 || x2 < 0) {
		pint2_interval.setText('Oops! The value of <i>x</i>, must be between 0 and <i>n</i>.');
	} else {

		var p1 = x1 / n1;
		var p2 = x2 / n2;

		var serr = sqrt( p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2 );

		var z = Math.abs(jStat.normal.inv((1 - c) / 2, 0, 1));
		var me = z * serr;
		var center = x1 / n1 - x2 / n2;
		var lb = center - me;
		var ub = center + me;

		pint2_interval.setText(
			'(' + round(lb, PRECISION)
			+ ', ' + round(ub, PRECISION) + ')<br/>'
			+ 'z<sub>c</sub> = ' + round(z, PRECISION) + '<br/><br/>'
			+ 'p&#770;<sub>1</sub> = ' + round(x1 / n1, PRECISION) + '<br/>'
			+ 'p&#770;<sub>2</sub> = ' + round(x2 / n2, PRECISION) + '<br/><br/>'
			+ 'p&#770;<sub>1</sub> - p&#770;<sub>2</sub> = ' + round(center, PRECISION) + '<br/>'
			+ 'E = ' + round(me, PRECISION));
	}
}
