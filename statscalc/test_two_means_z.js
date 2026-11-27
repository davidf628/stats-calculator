//////////////////////////////////////////////////////////////////////////////
// Test for Two Means (Normal)
//////////////////////////////////////////////////////////////////////////////

var ztest2_board = JXG.JSXGraph.initBoard('z-test_2samp', {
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

var ztest2_alt = ztest2_board.create('text', [0.5, 9, 'Alternative Hypothesis:'],
		{ fixed :true, frozen: true, anchorY: 'top', fontSize: 18 });
var ztest2_cb_ne = JSXCheckbox(ztest2_board, 4, 9, '&ne;', true,
	function() {
		setCheckbox(ztest2_cb_ne, true);
		setCheckbox(ztest2_cb_lt, false);
		setCheckbox(ztest2_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});
var ztest2_cb_lt = JSXCheckbox(ztest2_board, 5, 9, '&lt;', false,
	function() {
		setCheckbox(ztest2_cb_ne, false);
		setCheckbox(ztest2_cb_lt, true);
		setCheckbox(ztest2_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});
var ztest2_cb_gt = JSXCheckbox(ztest2_board, 6, 9, '&gt;', false,
	function() {
		setCheckbox(ztest2_cb_ne, false);
		setCheckbox(ztest2_cb_lt, false);
		setCheckbox(ztest2_cb_gt, true);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ztest2_mean1 = ztest2_board.create('input', [0.5, 8, '', '<i>x&#772;<sub>1</sub></i> = '], inputParam);
ztest2_mean1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest2_docalc(); } };

var ztest2_std1 = ztest2_board.create('input', [0.5, 7, '', '<i>&sigma;<sub>1</sub></i> = '], inputParam);
ztest2_std1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest2_docalc(); } };

var ztest2_n1 = ztest2_board.create('input', [0.5, 6, '', '<i>n<sub>1</sub></i> = '], inputParam);
ztest2_n1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest2_docalc(); } };

var ztest2_list1 = ztest2_board.create('input', [0.5, 5, 'L1', 'List<sub>1</sub>: '], inputParam);
ztest2_list1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
ztest2_list1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest2_docalc(); } };

var ztest2_mean2 = ztest2_board.create('input', [5.5, 8, '', '<i>x&#772;<sub>2</sub></i> = '], inputParam);
ztest2_mean2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest2_docalc(); } };

var ztest2_std2 = ztest2_board.create('input', [5.5, 7, '', '<i>&sigma;<sub>2</sub></i> = '], inputParam);
ztest2_std2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest2_docalc(); } };

var ztest2_n2 = ztest2_board.create('input', [5.5, 6, '', '<i>n<sub>2</sub></i> = '], inputParam);
ztest2_n2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest2_docalc(); } };

var ztest2_list2 = ztest2_board.create('input', [5.5, 5, 'L2', 'List<sub>2</sub>: '], inputParam);
ztest2_list2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
ztest2_list2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest2_docalc(); } };

var ztest2_output = ztest2_board.create('text', [1, 3, ''], textParam);

var ztest2_cb_stats = JSXCheckbox(ztest2_board, 0.5, 4, 'Input from Stats', true,
	function() {
		setCheckbox(ztest2_cb_stats, true);
		setCheckbox(ztest2_cb_data, false);
		ztest2_list1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ztest2_mean1.setAttribute({ disabled: false, strokeColor: 'black' });
		ztest2_n1.setAttribute({ disabled: false, strokeColor: 'black' });
		ztest2_list2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ztest2_mean2.setAttribute({ disabled: false, strokeColor: 'black' });
		ztest2_n2.setAttribute({ disabled: false, strokeColor: 'black' });
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ztest2_cb_data = JSXCheckbox(ztest2_board, 5, 4, 'Input from Data', false,
	function() {
		setCheckbox(ztest2_cb_stats, false);
		setCheckbox(ztest2_cb_data, true);
		ztest2_list1.setAttribute({ disabled: false, strokeColor: 'black' });
		ztest2_mean1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ztest2_n1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ztest2_list2.setAttribute({ disabled: false, strokeColor: 'black' });
		ztest2_mean2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ztest2_n2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
	}, { fontSize: 18, anchorY: 'top', frozen: true });

var ztest2_calculate = ztest2_board.create('button', [7, 3, 'Calculate',
	function() { ztest2_docalc(); }], buttonParam);

function ztest2_docalc() {

	var std1 = evalstr(ztest2_std1.rendNodeInput.value);
	var std2 = evalstr(ztest2_std2.rendNodeInput.value);
	var mean1 = NaN, mean2 = NaN, n1 = NaN, n2 = NaN;

	if(ztest2_cb_stats.Value()) {
		n1 = evalstr(ztest2_n1.rendNodeInput.value);
		n2 = evalstr(ztest2_n2.rendNodeInput.value);
		mean1 = evalstr(ztest2_mean1.rendNodeInput.value);
		mean2 = evalstr(ztest2_mean2.rendNodeInput.value);
	} else {
		var list1 = ztest2_list1.rendNodeInput.value;
		var list2 = ztest2_list2.rendNodeInput.value;
		var xdata1 = getRawData(getListByName(list1));
		var xdata2 = getRawData(getListByName(list2));
		if((xdata1 !== undefined) && (xdata2 !== undefined)) {
			n1 = xdata1.length;
			n2 = xdata2.length;
			mean1 = stats.mean(xdata1);
			mean2 = stats.mean(xdata2);
		} else {
			listerror = true;
		}
	}

	if (isNaN(mean1) || isNaN(std1) || isNaN(n1) || isNaN(mean2) || isNaN(std2) || isNaN(n2)) {
		if(listerror) {
			ztest2_output.setText('One of your lists was not found,<br/>&nbsp;&nbsp;&nbsp;try using L1 or L2 as the name of your lists.');
		} else {
			ztest2_output.setText('One or more input variables is blank or invalid.<br/>&nbsp;&nbsp;&nbsp;Please check your input.');
		}
	} else if (n1 < 0 || n2 < 0) {
		ztest2_interval.setText('Oops! The sample sizes must be positive numbers.');
	} else {

		var z = (mean1 - mean2) / sqrt( sqr(std1) / n1 + sqr(std2) / n2 );

		if(isChecked(ztest2_cb_ne)) {
			p = 2 * jStat.normal.cdf(-Math.abs(z), 0, 1);
		} else if(isChecked(ztest2_cb_lt)) {
			p = jStat.normal.cdf(z, 0, 1);
		} else {
			p = 1 - jStat.normal.cdf(z, 0, 1);
		}

		ztest2_output.setText(
			'z = ' + round(z, PRECISION) + '<br/>'
			+ '<i>p</i>-value = ' + round(p, PRECISION) + '<br/><br/>'
			+ '<table>'
			+ '<tr>'
			+ '<td style="width:160px"><i>x&#772;<sub>1</sub></i> = ' + round(mean1, PRECISION) + '</td>'
			+ '<td style="width:160px"><i>&sigma;<sub>1</sub></i> = ' + round(std1, PRECISION) + '</td>'
			+ '<td><i>n<sub>1</sub></i> = ' + n1 + '</td>'
			+ '</tr>'
			+ '<tr>'
			+ '<td><i>x&#772;<sub>2</sub></i> = ' + round(mean2, PRECISION) + '</td>'
			+ '<td><i>&sigma;<sub>2</sub></i> = ' + round(std2, PRECISION) + '</td>'
			+ '<td><i>n<sub>2</sub></i> = ' + n2 + '</td>'
			+ '</tr>'
			+ '</table>'
		);

	}

}
