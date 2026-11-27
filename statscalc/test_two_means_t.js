//////////////////////////////////////////////////////////////////////////////
// Test for Two Means (T)
//////////////////////////////////////////////////////////////////////////////

var ttest2_board = JXG.JSXGraph.initBoard('t-test_2samp', {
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

var ttest2_alt = ttest2_board.create('text', [0.5, 9, 'Alternative Hypothesis:'],
		{ fixed :true, frozen: true, anchorY: 'top', fontSize: 18 });
var ttest2_cb_ne = JSXCheckbox(ttest2_board, 4, 9, '&ne;', true,
	function() {
		setCheckbox(ttest2_cb_ne, true);
		setCheckbox(ttest2_cb_lt, false);
		setCheckbox(ttest2_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});
var ttest2_cb_lt = JSXCheckbox(ttest2_board, 5, 9, '&lt;', false,
	function() {
		setCheckbox(ttest2_cb_ne, false);
		setCheckbox(ttest2_cb_lt, true);
		setCheckbox(ttest2_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});
var ttest2_cb_gt = JSXCheckbox(ttest2_board, 6, 9, '&gt;', false,
	function() {
		setCheckbox(ttest2_cb_ne, false);
		setCheckbox(ttest2_cb_lt, false);
		setCheckbox(ttest2_cb_gt, true);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ttest2_mean1 = ttest2_board.create('input', [0.5, 8, '', '<i>x&#772;<sub>1</sub></i> = '], inputParam);
ttest2_mean1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest2_docalc(); } };

var ttest2_std1 = ttest2_board.create('input', [0.5, 7, '', '<i>s<sub>1</sub></i> = '], inputParam);
ttest2_std1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest2_docalc(); } };

var ttest2_n1 = ttest2_board.create('input', [0.5, 6, '', '<i>n<sub>1</sub></i> = '], inputParam);
ttest2_n1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest2_docalc(); } };

var ttest2_list1 = ttest2_board.create('input', [0.5, 5, 'L1', 'List<sub>1</sub>: '], inputParam);
ttest2_list1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
ttest2_list1.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest2_docalc(); } };

var ttest2_mean2 = ttest2_board.create('input', [4, 8, '', '<i>x&#772;<sub>2</sub></i> = '], inputParam);
ttest2_mean2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest2_docalc(); } };

var ttest2_std2 = ttest2_board.create('input', [4, 7, '', '<i>s<sub>2</sub></i> = '], inputParam);
ttest2_std2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest2_docalc(); } };

var ttest2_n2 = ttest2_board.create('input', [4, 6, '', '<i>n<sub>2</sub></i> = '], inputParam);
ttest2_n2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest2_docalc(); } };

var ttest2_list2 = ttest2_board.create('input', [4, 5, 'L2', 'List<sub>2</sub>: '], inputParam);
ttest2_list2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
ttest2_list2.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest2_docalc(); } };

var ttest2_cb_pooled = JSXCheckbox(ttest2_board, 0.5, 4, 'Pooled Variance', false,
	function() {
		toggleCheckbox(ttest2_cb_pooled);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ttest2_output = ttest2_board.create('text', [0.5, 3, ''], textParam);

var ttest2_cb_stats = JSXCheckbox(ttest2_board, 7.5, 7.5, 'Statistics', true,
	function() {
		setCheckbox(ttest2_cb_stats, true);
		setCheckbox(ttest2_cb_data, false);
		ttest2_list1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ttest2_mean1.setAttribute({ disabled: false, strokeColor: 'black' });
		ttest2_n1.setAttribute({ disabled: false, strokeColor: 'black' });
		ttest2_std1.setAttribute({ disabled: false, strokeColor: 'black' });
		ttest2_list2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ttest2_mean2.setAttribute({ disabled: false, strokeColor: 'black' });
		ttest2_n2.setAttribute({ disabled: false, strokeColor: 'black' });
		ttest2_std2.setAttribute({ disabled: false, strokeColor: 'black' });
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ttest2_cb_data = JSXCheckbox(ttest2_board, 7.5, 7, 'Data', false,
	function() {
		setCheckbox(ttest2_cb_stats, false);
		setCheckbox(ttest2_cb_data, true);
		ttest2_list1.setAttribute({ disabled: false, strokeColor: 'black' });
		ttest2_mean1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ttest2_n1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ttest2_std1.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ttest2_list2.setAttribute({ disabled: false, strokeColor: 'black' });
		ttest2_mean2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ttest2_n2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ttest2_std2.setAttribute({ disabled: true, strokeColor: 'lightgray' });
	}, { fontSize: 18, anchorY: 'top', frozen: true });

var ttest2_calculate = ttest2_board.create('button', [7.5, 6, 'Calculate',
	function() { ttest2_docalc(); }], { frozen: true, anchorY: 'top' });

function ttest2_docalc() {

	var mean1 = NaN, std1 = NaN, n1 = NaN;
	var mean2 = NaN, std2 = NaN, n2 = NaN;
	var listerror = false;

	if (ttest2_cb_stats.Value()) {
		n1 = evalstr(ttest2_n1.rendNodeInput.value);
		n2 = evalstr(ttest2_n2.rendNodeInput.value);
		mean1 = evalstr(ttest2_mean1.rendNodeInput.value);
		mean2 = evalstr(ttest2_mean2.rendNodeInput.value);
		std1 = evalstr(ttest2_std1.rendNodeInput.value);
		std2 = evalstr(ttest2_std2.rendNodeInput.value);
	} else if (ttest2_cb_data.Value()) {
		var list1 = ttest2_list1.rendNodeInput.value;
		var list2 = ttest2_list2.rendNodeInput.value;
		var xdata1 = getRawData(getListByName(list1));
		var xdata2 = getRawData(getListByName(list2));
		if ((xdata1 !== undefined) && (xdata2 !== undefined)) {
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

	if (isNaN(mean1) || isNaN(std1) || isNaN(n1) || isNaN(mean2) || isNaN(std2) || isNaN(n2)) {
		if(listerror) {
			ttest2_output.setText('One of your lists was not found,<br/>&nbsp;&nbsp;&nbsp;try using L1 or L2 as the name of your lists.');
		} else {
			ttest2_output.setText('One or more input variables is blank or invalid.<br/>&nbsp;&nbsp;&nbsp;Please check your input.');
		}
	} else if (n1 <= 1 || n2 <= 1) {
		ttest2_interval.setText('Oops! The sample sizes must be<br/>&nbsp;&nbsp;&nbsp;greater than or equal to one.');
	} else {

		var serr = 0, p = 0, df = 0;
		if (isChecked(ttest2_cb_pooled)) {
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

		var t = (mean1 - mean2) / serr;

		if(isChecked(ttest2_cb_ne)) {
			p = 2 * jStat.studentt.cdf(-Math.abs(t), df);
		} else if(isChecked(ttest2_cb_lt)) {
			p = jStat.studentt.cdf(t, df);
		} else {
			p = 1 - jStat.studentt.cdf(t, df);
		}

		ttest2_output.setText(
			'<i>t</i> = ' + round(t, PRECISION) + '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'
			+ '<i>df</i> = ' + round(df, PRECISION) + '<br/>'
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
