//////////////////////////////////////////////////////////////////////////////
// Confidence Interval for the Mean (T)
//////////////////////////////////////////////////////////////////////////////

var tint_board = JXG.JSXGraph.initBoard('t-interval', {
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

var tint_mean = tint_board.create('input', [0.5, 9, '', '<i>x&#772;</i> = '], inputParam);
tint_mean.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint_docalc(); } };

var tint_stdev = tint_board.create('input', [0.5, 8, '', '<i>s</i> = '], inputParam);
tint_stdev.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint_docalc(); } };

var tint_n = tint_board.create('input', [0.5, 7, '', '<i>n</i> = '], inputParam);
tint_n.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint_docalc(); } };

var tint_list = tint_board.create('input', [0.5, 6, 'L1', 'List: '], inputParam);
tint_list.setAttribute({ disabled: true, strokeColor: 'lightgray' });
tint_list.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint_docalc(); } };

var tint_c = tint_board.create('input', [0.5, 5, '', '<i>c</i> = '], inputParam);
tint_c.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { tint_docalc(); } };

var tint_interval = tint_board.create('text', [0.5, 4, ''], textParam);

var tint_cb_stats = JSXCheckbox(tint_board, 6, 8, 'Input from Stats', true,
	function() {
		setCheckbox(tint_cb_stats, true);
		setCheckbox(tint_cb_data, false);
		tint_list.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		tint_mean.setAttribute({ disabled: false, strokeColor: 'black' });
		tint_stdev.setAttribute({ disabled: false, strokeColor: 'black' });
		tint_n.setAttribute({ disabled: false, strokeColor: 'black' });
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var tint_cb_data = JSXCheckbox(tint_board, 6, 7, 'Input from Data', false,
	function() {
		setCheckbox(tint_cb_stats, false);
		setCheckbox(tint_cb_data, true);
		tint_list.setAttribute({ disabled: false, strokeColor: 'black' });
		tint_mean.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		tint_n.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		tint_stdev.setAttribute({ disabled: true, strokeColor: 'lightgray' });
	}, { fontSize: 18, anchorY: 'top', frozen: true });

var tint_calculate_button = tint_board.create('button', [6, 6, 'Calculate',
	function() { tint_docalc(); }], buttonParam);

function tint_docalc() {

	var c = evalstr(tint_c.rendNodeInput.value);
	var n = NaN, stdev = NaN, mean = NaN;
	var listerror = false;

	if(tint_cb_stats.Value()) {
		n = evalstr(tint_n.rendNodeInput.value);
		mean = evalstr(tint_mean.rendNodeInput.value);
		stdev = evalstr(tint_stdev.rendNodeInput.value);
	} else {
		var list = tint_list.rendNodeInput.value;
		if (list.includes(',')) {
			var lists = list.split(',');
			var xdata = getRawData(getListByName(lists[0]));
			var fdata = getRawData(getListByName(lists[1]));
			if (xdata !== undefined && fdata !== undefined) {
				n = stats.wn(xdata, fdata);   // with frequencies, n is the SUM of the frequencies
				mean = stats.wmean(xdata, fdata);
				stdev = stats.wstdev(xdata, fdata);
			} else {
				listerror = true;
			}
		} else {
			xdata = getRawData(getListByName(list));
			if (xdata !== undefined) {
				mean = stats.mean(xdata);
				stdev = stats.stdev(xdata);
				n = xdata.length;
			} else {
				listerror = true;
			}
		}
	}

	if(isNaN(c) || isNaN(n) || isNaN(mean) || isNaN(stdev)) {
		if (listerror) {
			tint_interval.setText('One of your lists was not found,<br/>&nbsp;&nbsp;&nbsp;try using L1 or L2 as the name of your lists.');
		} else {
			tint_interval.setText('Oops! All inupt values must be either numeric or<br/>'
				+ '&nbsp;&nbsp;&nbsp;mathematical expressions that evalaute to numbers.<br/><br/>'
				+ 'One or more value is either missing or invalid.');
			}
	} else if (n <= 0) {
		tint_interval.setText('Oops! The sample size, <i>n</i>, must be greater than zero.');
	} else if ((c < 0) || (c >= 1)) {
		tint_interval.setText('Oops! The level of confidence, <i>c</i>, must be a value<br/>'
			+ '&nbsp;&nbsp;&nbsp; greater than or equal to zero and less than one.');
	} else {
		var t = Math.abs(jStat.studentt.inv((1 - c) / 2, n - 1));
		var me = t * stdev / sqrt(n);
		var lb = mean - me;
		var ub = mean + me;

		tint_interval.setText(
			'(' + round(lb, PRECISION) + ', '
			+ round(ub, PRECISION) + ')<br/>'
			+ 't<sub>c</sub> = ' + round(t, PRECISION) + '<br/>'
			+ 'E = ' + round(me, PRECISION) + '<br/><br/>'
			+ 'x&#772; = ' + round(mean, PRECISION) + '<br/>'
			+ 's = ' + round(stdev, PRECISION) + '<br/>'
			+ 'n = ' + n);
	}
}
