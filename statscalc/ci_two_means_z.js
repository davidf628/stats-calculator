//////////////////////////////////////////////////////////////////////////////
// Confidence Interval for Two Means (Normal)
//////////////////////////////////////////////////////////////////////////////

var zint2_board = JXG.JSXGraph.initBoard('z-int_2samp', {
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

var zint2_mean1 = zint2_board.create('input', [0.5, 9, '', '<i>x&#772;<sub>1</sub></i> = '], inputParam);
zint2_mean1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint2_docalc(); } };

var zint2_std1 = zint2_board.create('input', [0.5, 8, '', '<i>&sigma;<sub>1</sub></i> = '], inputParam);
zint2_std1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint2_docalc(); } };

var zint2_n1 = zint2_board.create('input', [0.5, 7, '', '<i>n<sub>1</sub></i> = '], inputParam);
zint2_n1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint2_docalc(); } };

var zint2_list1 = zint2_board.create('input', [0.5, 6, 'L1', '<i>List<sub>1</sub></i>: '], inputParam);
zint2_list1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
zint2_list1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint2_docalc(); } };

var zint2_mean2 = zint2_board.create('input', [4, 9, '', '<i>x&#772;<sub>2</sub></i> = '], inputParam);
zint2_mean2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint2_docalc(); } };

var zint2_std2 = zint2_board.create('input', [4, 8, '', '<i>&sigma;<sub>2</sub></i> = '], inputParam);
zint2_std2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint2_docalc(); } };

var zint2_n2 = zint2_board.create('input', [4, 7, '', '<i>n<sub>2</sub></i> = '], inputParam);
zint2_n2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint2_docalc(); } };

var zint2_list2 = zint2_board.create('input', [4, 6, 'L2', '<i>List<sub>2</sub></i>: '], inputParam);
zint2_list2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
zint2_list2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint2_docalc(); } };

var zint2_c = zint2_board.create('input', [0.5, 5, '', '<i>c</i> = '], inputParam);
zint2_c.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint2_docalc(); } };

var zint2_interval = zint2_board.create('text', [0.5, 4, ''], textParam);

var zint2_cb_stats = JSXCheckbox(zint2_board, 7.5, 8.5, 'Statistics', true,
	function() {
		setCheckbox(zint2_cb_stats, true);
		setCheckbox(zint2_cb_data, false);
		zint2_list1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		zint2_mean1.setAttribute({ disabled: false, strokeColor: 'black' });
		zint2_n1.setAttribute({ disabled: false, strokeColor: 'black' });
		zint2_list2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		zint2_mean2.setAttribute({ disabled: false, strokeColor: 'black' });
		zint2_n2.setAttribute({ disabled: false, strokeColor: 'black' });
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var zint2_cb_data = JSXCheckbox(zint2_board, 7.5, 8, 'Data', false,
	function() {
		setCheckbox(zint2_cb_stats, false);
		setCheckbox(zint2_cb_data, true);
		zint2_list1.setAttribute({ disabled: false, strokeColor: 'black' });
		zint2_mean1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		zint2_n1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		zint2_list2.setAttribute({ disabled: false, strokeColor: 'black' });
		zint2_mean2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		zint2_n2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
	}, { fontSize: 18, anchorY: 'top', frozen: true });

var zint2_calculate = zint2_board.create('button', [7.5, 7, 'Calculate',
	function() { zint2_docalc(); }], buttonParam);

function zint2_docalc() {

	var c = evalstr(zint2_c.rendNodeInput.value);
	var std1 = evalstr(zint2_std1.rendNodeInput.value);
	var std2 = evalstr(zint2_std2.rendNodeInput.value);
	var n1 = Number.NaN, n2 = Number.NaN, mean1 = Number.NaN, mean2 = Number.NaN;
	var listerror = false;

	if(zint2_cb_stats.Value()) {
		n1 = evalstr(zint2_n1.rendNodeInput.value);
		mean1 = evalstr(zint2_mean1.rendNodeInput.value);
		n2 = evalstr(zint2_n2.rendNodeInput.value);
		mean2 = evalstr(zint2_mean2.rendNodeInput.value);
	} else {
		var list1 = zint2_list1.rendNodeInput.value;
		var list2 = zint2_list2.rendNodeInput.value;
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

	if(isNaN(c) || isNaN(std1) || isNaN(std2) || isNaN(n1) || isNaN(n2) || isNaN(mean1) || isNaN(mean2)) {
		if(listerror) {
			zint2_interval.setText('One of your lists was not found,<br/>&nbsp;&nbsp;&nbsp;try using L1 or L2 as the name of your lists.');
		} else {
			zint2_interval.setText('One or more input variables is blank or invalid.<br/>&nbsp;&nbsp;&nbsp;Please check your input.');
		}
	} else if (n1 < 0 || n2 < 0) {
		zint2_interval.setText('Oops! The sample sizes must be positive numbers.');
	} else if (c < 0 || c >= 1) {
		zint2_interval.setText('Oops! The level of confidence, <i>c</i>, must be a value<br/>'
			+ '&nbsp;&nbsp;&nbsp; greater than or equal to zero and less than one.');
	} else {

		var z = Math.abs(jStat.normal.inv((1 - c) / 2, 0, 1));
		var me = z * sqrt( sqr(std1) / n1 + sqr(std2) / n2);
		var center = mean1 - mean2;
		var lb = center - me;
		var ub = center + me;

		zint2_interval.setText(
			'(' + round(lb, PRECISION) + ', '
			+ round(ub, PRECISION) + ')<br/><br/>'
			+ 'z<sub>c</sub> = ' + round(z, PRECISION) + '<br/>'
			+ 'E = ' + round(me, PRECISION) + '<br/><br/>'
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
			+ '<tr>'
			+ '<td><i>x&#772;<sub>1</sub></i> - <i>x&#772;<sub>2</sub></i> = ' + round(center, PRECISION) + '</td>'
			+ '</tr>'
			+ '</table>'
		);
	}
}
