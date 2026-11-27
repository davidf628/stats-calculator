//////////////////////////////////////////////////////////////////////////////
// Test for a Mean (T)
//////////////////////////////////////////////////////////////////////////////

var ttest_board = JXG.JSXGraph.initBoard('t-test', {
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

var ttest_mu = ttest_board.create('input', [0.5, 9, '', 'Null Hypothesis: <i>&mu;</i> = '], inputParam);
ttest_mu.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest_docalc(); } };

var ttest_alt = ttest_board.create('text', [0.5, 8, 'Alternative Hypothesis:'], textParam);

var ttest_cb_ne = JSXCheckbox(ttest_board, 4, 8, '&ne;', true,
	function() {
		setCheckbox(ttest_cb_ne, true);
		setCheckbox(ttest_cb_lt, false);
		setCheckbox(ttest_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});
var ttest_cb_lt = JSXCheckbox(ttest_board, 5, 8, '&lt;', false,
	function() {
		setCheckbox(ttest_cb_ne, false);
		setCheckbox(ttest_cb_lt, true);
		setCheckbox(ttest_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});
var ttest_cb_gt = JSXCheckbox(ttest_board, 6, 8, '&gt;', false,
	function() {
		setCheckbox(ttest_cb_ne, false);
		setCheckbox(ttest_cb_lt, false);
		setCheckbox(ttest_cb_gt, true);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ttest_mean = ttest_board.create('input', [0.5, 7, '', '<i>x&#772;</i> = '], inputParam);
ttest_mean.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest_docalc(); } };

var ttest_std = ttest_board.create('input', [0.5, 6, '', 's = '], inputParam);
ttest_std.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest_docalc(); } };

var ttest_n = ttest_board.create('input', [0.5, 5, '', 'n = '], inputParam);
ttest_n.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest_docalc(); } };

var ttest_list = ttest_board.create('input', [0.5, 4, 'L1', 'List: '], inputParam);
ttest_list.setAttribute({ disabled: true, strokeColor: 'lightgray' });
ttest_list.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ttest_docalc(); } };

var ttest_output = ttest_board.create('text', [0.5, 3, ''], textParam);

var ttest_cb_stats = JSXCheckbox(ttest_board, 6, 7, 'Input from Stats', true,
	function() {
		setCheckbox(ttest_cb_stats, true);
		setCheckbox(ttest_cb_data, false);
		ttest_list.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ttest_mean.setAttribute({ disabled: false, strokeColor: 'black' });
		ttest_n.setAttribute({ disabled: false, strokeColor: 'black' });
		ttest_std.setAttribute({ disabled: false, strokeColor: 'black' });
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ttest_cb_data = JSXCheckbox(ttest_board, 6, 6, 'Input from Data', false,
	function() {
		setCheckbox(ttest_cb_stats, false);
		setCheckbox(ttest_cb_data, true);
		ttest_list.setAttribute({ disabled: false, strokeColor: 'black' });
		ttest_mean.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ttest_n.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ttest_std.setAttribute({ disabled: true, strokeColor: 'lightgray' });
	}, { fontSize: 18, anchorY: 'top', frozen: true });

var ttest_calculate = ttest_board.create('button', [6, 5, 'Calculate',
	function() { ttest_docalc(); }], buttonParam);

function ttest_docalc() {

	var mu = evalstr(ttest_mu.rendNodeInput.value);
	var p = NaN, std = NaN, n = NaN, mean = NaN;
	var listerror = false;

	if(ttest_cb_stats.Value()) {
		n = evalstr(ttest_n.rendNodeInput.value);
		mean = evalstr(ttest_mean.rendNodeInput.value);
		std = evalstr(ttest_std.rendNodeInput.value);
	} else {
		var list = ttest_list.rendNodeInput.value;
		if (list.includes(',')) {
			var lists = list.split(',');
			var xdata = getRawData(getListByName(lists[0]));
			var fdata = getRawData(getListByName(lists[1]));
			if (xdata !== undefined && fdata !== undefined) {
				n = xdata.length;
				mean = stats.wmean(xdata, fdata);
				std = stats.wstdev(xdata, fdata);
			} else {
				listerror = true;
			}
		} else {
			xdata = getRawData(getListByName(list));
			if (xdata !== undefined) {
				mean = stats.mean(xdata);
				std = stats.stdev(xdata);
				n = xdata.length;
			} else {
				listerror = true;
			}
		}
	}

	if (isNaN(mu) || isNaN(mean) || isNaN(std) || isNaN(n)) {
		if (listerror) {
			ttest_output.setText('One of your lists was not found,<br/>&nbsp;&nbsp;&nbsp;try using L1 or L2 as the name of your lists.');
		} else {
			ttest_output.setText('One or more input variables is blank or invalid.<br/>&nbsp;&nbsp;&nbsp;Please check your input.');
		}
	} else if (n <= 1) {
		ttest_output.setText('Oops! The sample size, <i>n</i> must be greater than one.');
	} else {

		var t = (mean - mu) / (std / sqrt(n));

		if(isChecked(ttest_cb_ne)) {
			p = 2 * jStat.studentt.cdf(-Math.abs(t), n - 1);
		} else if(isChecked(ttest_cb_lt)) {
			p = jStat.studentt.cdf(t, n - 1);
		} else {
			p = 1 - jStat.studentt.cdf(t, n - 1);
		}

		ttest_output.setText('<i>t</i> = '
			+ round(t, PRECISION) + '<br/>'
			+ '<i>p</i>-value = ' + round(p, PRECISION) + '<br/><br/>'
			+ '<i>x&#772;</i> = ' + round(mean, PRECISION) + '<br/>'
			+ '<i>s</i> = ' + round(std, PRECISION) + '<br/>'
			+ '<i>n</i> = ' + n);
	}
}
