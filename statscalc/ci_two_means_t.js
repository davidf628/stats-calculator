//////////////////////////////////////////////////////////////////////////////
// Confidence Interval for Two Means (T)
//////////////////////////////////////////////////////////////////////////////

var tint2_board = JXG.JSXGraph.initBoard('t-int_2samp', {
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


var tint2_mean1 = tint2_board.create('input', [0.5, 9, '', '<i>x&#772;<sub>1</sub></i> = '], inputParam);
tint2_mean1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint2_docalc(); } };

var tint2_std1 = tint2_board.create('input', [0.5, 8, '', '<i>s<sub>1</sub></i> = '], inputParam);
tint2_std1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint2_docalc(); } };

var tint2_n1 = tint2_board.create('input', [0.5, 7, '', '<i>n<sub>1</sub></i> = '], inputParam);
tint2_n1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint2_docalc(); } };

var tint2_list1 = tint2_board.create('input', [0.5, 6, 'L1', '<i>List<sub>1</sub></i>: '], inputParam);
tint2_list1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
tint2_list1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint2_docalc(); } };

var tint2_mean2 = tint2_board.create('input', [4, 9, '', '<i>x&#772;<sub>2</sub></i> = '], inputParam);
tint2_mean2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint2_docalc(); } };

var tint2_std2 = tint2_board.create('input', [4, 8, '', '<i>s<sub>2</sub></i> = '], inputParam);
tint2_std2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint2_docalc(); } };

var tint2_n2 = tint2_board.create('input', [4, 7, '', '<i>n<sub>2</sub></i> = '], inputParam);
tint2_n2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint2_docalc(); } };

var tint2_list2 = tint2_board.create('input', [4, 6, 'L2', '<i>List<sub>2</sub></i>: '], inputParam);
tint2_list2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
tint2_list2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint2_docalc(); } };

var tint2_c = tint2_board.create('input', [0.5, 5, '', '<i>c</i> = '], inputParam);
tint2_c.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint2_docalc(); } };

var tint2_interval = tint2_board.create('text', [0.5, 4, ''], textParam);

var tint2_cb_pooled = JSXCheckbox(tint2_board, 4, 5, 'Pooled Variance', false,
	function() {
		toggleCheckbox(tint2_cb_pooled);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var tint2_cb_stats = JSXCheckbox(tint2_board, 7.5, 8.5, 'Statistics', true,
	function() {
		setCheckbox(tint2_cb_stats, true);
		setCheckbox(tint2_cb_data, false);

		tint2_list1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		tint2_list2.setAttribute({ disabled: true, strokeColor: 'lightgray' });

		tint2_mean1.setAttribute({ disabled: false, strokeColor: 'black' });
		tint2_std1.setAttribute({ disabled: false, strokeColor: 'black' });
		tint2_n1.setAttribute({ disabled: false, strokeColor: 'black' });

		tint2_mean2.setAttribute({ disabled: false, strokeColor: 'black' });
		tint2_std2.setAttribute({ disabled: false, strokeColor: 'black' });
		tint2_n2.setAttribute({ disabled: false, strokeColor: 'black' });
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var tint2_cb_data = JSXCheckbox(tint2_board, 7.5, 8, 'Data', false,
	function() {
		setCheckbox(tint2_cb_stats, false);
		setCheckbox(tint2_cb_data, true);

		tint2_list1.setAttribute({ disabled: false, strokeColor: 'black' });
		tint2_list2.setAttribute({ disabled: false, strokeColor: 'black' });

		tint2_mean1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		tint2_std1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		tint2_n1.setAttribute({ disabled: true, strokeColor: 'lightgray' });

		tint2_mean2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		tint2_std2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		tint2_n2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
	}, { fontSize: 18, anchorY: 'top', frozen: true });

var tint2_calculate = tint2_board.create('button', [7.5, 7, 'Calculate',
	function() { tint2_docalc(); }], { frozen: true, anchorY: 'top' });

function tint2_docalc() {

	var c = evalstr(tint2_c.rendNodeInput.value);
	var mean1 = NaN, std1 = NaN, n1 = NaN;
	var mean2 = NaN, std2 = NaN, n2 = NaN;
	var listerror = false;

	if(tint2_cb_stats.Value()) {
		mean1 = evalstr(tint2_mean1.rendNodeInput.value);
		std1 = evalstr(tint2_std1.rendNodeInput.value);
		n1 = evalstr(tint2_n1.rendNodeInput.value);
		mean2 = evalstr(tint2_mean2.rendNodeInput.value);
		std2 = evalstr(tint2_std2.rendNodeInput.value);
		n2 = evalstr(tint2_n2.rendNodeInput.value);
	} else {
		var list1 = tint2_list1.rendNodeInput.value;
		var list2 = tint2_list2.rendNodeInput.value;
		var xdata1 = getRawData(getListByName(list1));
		var xdata2 = getRawData(getListByName(list2));
		if((xdata1 !== undefined) && (xdata2 !== undefined)) {
			n1 = xdata1.length;
			n2 = xdata2.length;
			mean1 = stats.mean(xdata1);
			mean2 = stats.mean(xdata2);
			std1 = stats.stdev(xdata1);
			std2 = stats.stdev(xdata2);
		} else {
			listerror = true;
		}
	}

	var serr, df = 0;
	if (isChecked(tint2_cb_pooled)) {
		df = n1 + n2 - 2;
		var pooledsd = sqrt( ((n1 - 1) * sqr(std1) + (n2 - 1) * sqr(std2)) / df);
		serr = sqrt( sqr(pooledsd) / n1 + sqr(pooledsd) / n2);
	} else {
		serr = sqrt( sqr(std1) / n1 + sqr(std2) / n2);
		var num = sqr( sqr(std1) / n1 + sqr(std2) / n2 );
		var denom1 = (1 / (n1 - 1)) * sqr( sqr(std1) / n1 );
		var denom2 = (1 / (n2 - 1)) * sqr( sqr(std2) / n2 );
		df = num / (denom1 + denom2);
	}

	if(isNaN(c) || isNaN(std1) || isNaN(std2) || isNaN(n1) || isNaN(n2) || isNaN(mean1) || isNaN(mean2) || isNaN(df) || isNaN(serr)) {
		if(listerror) {
			tint2_interval.setText('One of your lists was not found,<br/>&nbsp;&nbsp;&nbsp;try using L1 or L2 as the name of your lists.');
		} else {
			tint2_interval.setText('One or more input variables is blank or invalid.<br/>&nbsp;&nbsp;&nbsp;Please check your input.');
		}
	} else if (n1 <= 1 || n2 <= 1) {
		tint2_interval.setText('Oops! The sample sizes must be greater than one.');
	} else if (c < 0 || c >= 1) {
		tint2_interval.setText('Oops! The level of confidence, <i>c</i>, must be a value<br/>'
			+ '&nbsp;&nbsp;&nbsp; greater than or equal to zero and less than one.');
	} else {

		var t = Math.abs(jStat.studentt.inv((1 - c) / 2, df));
		var me = t * serr;
		var center = mean1 - mean2;
		var lb = center - me;
		var ub = center + me;

		tint2_interval.setText(
			'(' + round(lb, PRECISION) + ', '
			+ round(ub, PRECISION) + ')<br/><br/>'
			+ '<i>t<sub>c</sub></i> = ' + round(t, PRECISION) + '&nbsp;&nbsp;&nbsp;&nbsp;'
			+ '<i>df</i> = ' + round(df, PRECISION)	+ '<br/>'
			+ '<i>E</i> = ' + round(me, PRECISION) + '<br/><br/>'
			+ '<table>'
			+ '<tr>'
			+ '<td style="width:160px"><i>x&#772;<sub>1</sub></i> = ' + round(mean1, PRECISION) + '</td>'
			+ '<td style="width:160px"><i>s<sub>1</sub></i> = ' + round(std1, PRECISION) + '</td>'
			+ '<td><i>n<sub>1</sub></i> = ' + n1 + '</td>'
			+ '</tr>'
			+ '<tr>'
			+ '<td><i>x&#772;<sub>2</sub></i> = ' + round(mean2, PRECISION) + '</td>'
			+ '<td><i>s<sub>2</sub></i> = ' + round(std2, PRECISION) + '</td>'
			+ '<td><i>n<sub>2</sub></i> = ' + n2 + '</td>'
			+ '</tr>'
			+ '<td><i>x&#772;<sub>1</sub></i> - <i>x&#772;<sub>2</sub></i> = ' + round(center, PRECISION) + '</td>'
			+ '<tr>'
			+ '</table>'
		);
	}

}
