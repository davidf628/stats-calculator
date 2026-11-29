//////////////////////////////////////////////////////////////////////////////
// Test for a Mean (Normal)
//////////////////////////////////////////////////////////////////////////////

var ztest_board = JXG.JSXGraph.initBoard('z-test', {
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

var ztest_mu = ztest_board.create('input', [0.5, 9, '', 'Null Hypothesis: <i>&mu;</i> = '], inputParam);
ztest_mu.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest_docalc(); } };

var ztest_alt = ztest_board.create('text', [0.5, 8, 'Alternative Hypothesis:'], textParam);

var ztest_cb_ne = JSXCheckbox(ztest_board, 4, 8, '&ne;', true,
	function() {
		setCheckbox(ztest_cb_ne, true);
		setCheckbox(ztest_cb_lt, false);
		setCheckbox(ztest_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});
var ztest_cb_lt = JSXCheckbox(ztest_board, 5, 8, '&lt;', false,
	function() {
		setCheckbox(ztest_cb_ne, false);
		setCheckbox(ztest_cb_lt, true);
		setCheckbox(ztest_cb_gt, false);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});
var ztest_cb_gt = JSXCheckbox(ztest_board, 6, 8, '&gt;', false,
	function() {
		setCheckbox(ztest_cb_ne, false);
		setCheckbox(ztest_cb_lt, false);
		setCheckbox(ztest_cb_gt, true);
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ztest_mean = ztest_board.create('input', [0.5, 7, '', '<i>x&#772;</i> = '], inputParam);
ztest_mean.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest_docalc(); } };

var ztest_std = ztest_board.create('input', [0.5, 6, '', '<i>&sigma;</i> = '], inputParam);
ztest_std.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest_docalc(); } };

var ztest_n = ztest_board.create('input', [0.5, 5, '', '<i>n</i> = '], inputParam);
ztest_n.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest_docalc(); } };

var ztest_list = ztest_board.create('input', [0.5, 4, 'L1', '<i>List:</i> '], inputParam);
ztest_list.setAttribute({ disabled: true, strokeColor: 'lightgray' });
ztest_list.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { ztest_docalc(); } };

var ztest_output = ztest_board.create('text', [0.5, 3, ''], textParam);

var ztest_cb_stats = JSXCheckbox(ztest_board, 6, 7, 'Input from Stats', true,
	function() {
		setCheckbox(ztest_cb_stats, true);
		setCheckbox(ztest_cb_data, false);
		ztest_list.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ztest_mean.setAttribute({ disabled: false, strokeColor: 'black' });
		ztest_n.setAttribute({ disabled: false, strokeColor: 'black' });
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var ztest_cb_data = JSXCheckbox(ztest_board, 6, 6, 'Input from Data', false,
	function() {
		setCheckbox(ztest_cb_stats, false);
		setCheckbox(ztest_cb_data, true);
		ztest_list.setAttribute({ disabled: false, strokeColor: 'black' });
		ztest_mean.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		ztest_n.setAttribute({ disabled: true, strokeColor: 'lightgray' });
	}, { fontSize: 18, anchorY: 'top', frozen: true });

var ztest_calculate = ztest_board.create('button', [6, 5, 'Calculate',
	function() { ztest_docalc(); }], buttonParam);

function ztest_docalc() {

	var std = evalstr(ztest_std.rendNodeInput.value);
	var mu = evalstr(ztest_mu.rendNodeInput.value);
	var p = NaN, n = NaN, mean = NaN;
	var listerror = false;

	if(ztest_cb_stats.Value()) {
		n = evalstr(ztest_n.rendNodeInput.value);
		mean = evalstr(ztest_mean.rendNodeInput.value);
	} else {
		var list = ztest_list.rendNodeInput.value;
		if (list.includes(',')) {
			var lists = list.split(',');
			var xdata = getRawData(getListByName(lists[0]));
			var fdata = getRawData(getListByName(lists[1]));
			if (xdata !== undefined && fdata !== undefined) {
				n = stats.wn(xdata, fdata);   // with frequencies, n is the SUM of the frequencies
				mean = stats.wmean(xdata, fdata);
			} else {
				listerror = true;
			}
		} else {
			xdata = getRawData(getListByName(list));
			if (xdata !== undefined) {
				mean = stats.mean(xdata);
				n = xdata.length;
			} else {
				listerror = true;
			}
		}
	}

	if(isNaN(mu) || isNaN(mean) || isNaN(std) || isNaN(n)) {
		if (listerror) {
			ztest_output.setText('One of your lists was not found,<br/>&nbsp;&nbsp;&nbsp;try using L1 or L2 as the name of your lists.');
		} else {
			ztest_output.setText('One or more input variables is blank or invalid.<br/>&nbsp;&nbsp;&nbsp;Please check your input.');
		}
	} else if (n <= 0) {
		ztest_output.setText('Oops! The sample size, <i>n</i> must be greater than zero.');
	} else {

		var z = (mean - mu) / (std / sqrt(n));

		if(isChecked(ztest_cb_ne)) {
			p = 2 * jStat.normal.cdf(-Math.abs(z), 0, 1);
		} else if(isChecked(ztest_cb_lt)) {
			p = jStat.normal.cdf(z, 0, 1);
		} else {
			p = 1 - jStat.normal.cdf(z, 0, 1);
		}

		ztest_output.setText(
			'<i>z</i> = ' + round(z, PRECISION) + '<br/>'
			+ '<i>p</i>-value = ' + round(p, PRECISION) + '<br/><br/>'
			+ '<i>x&#772;</i> = ' + round(mean, PRECISION) + '<br/>'
			+ '<i>&sigma;</i> = ' + round(std, PRECISION) + '<br/>'
			+ '<i>n</i> = ' + n);
	}
}
