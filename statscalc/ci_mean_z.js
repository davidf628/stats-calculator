//////////////////////////////////////////////////////////////////////////////
// Confidence Interval for the Mean (Normal)
//////////////////////////////////////////////////////////////////////////////

var zint_board = JXG.JSXGraph.initBoard('z-interval', {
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

var zint_mean = zint_board.create('input', [0.5, 9, '', '<i>x&#772;</i> = '], inputParam);
zint_mean.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint_docalc(); } };

var zint_stdev = zint_board.create('input', [0.5, 8, '', '<i>&sigma;</i> = '], inputParam);
zint_stdev.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint_docalc(); } };

var zint_n = zint_board.create('input', [0.5, 7, '', '<i>n</i> = '], inputParam);
zint_n.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint_docalc(); } };

var zint_list = zint_board.create('input', [0.5, 6, 'L1', 'List: '], inputParam);
zint_list.setAttribute( { disabled: true, strokeColor: 'lightgray' });
zint_list.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint_docalc(); } };

var zint_c = zint_board.create('input', [0.5, 5, '', '<i>c</i> = '], inputParam);
zint_c.rendNodeInput.onkeypress = function(e) { if(e.which == 13) { zint_docalc(); } };

var zint_interval = zint_board.create('text', [0.5, 4, ''], textParam);

var zint_cb_stats = JSXCheckbox(zint_board, 6, 8, 'Input from Stats', true,
	function() {
		setCheckbox(zint_cb_stats, true);
		setCheckbox(zint_cb_data, false);
		zint_list.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		zint_mean.setAttribute({ disabled: false, strokeColor: 'black' });
		zint_n.setAttribute({ disabled: false, strokeColor: 'black' });
	}, { fontSize: 18, frozen: true, anchorY: 'top'});

var zint_cb_data = JSXCheckbox(zint_board, 6, 7, 'Input from Data', false,
	function() {
		setCheckbox(zint_cb_stats, false);
		setCheckbox(zint_cb_data, true);
		zint_list.setAttribute({ disabled: false, strokeColor: 'black' });
		zint_mean.setAttribute({ disabled: true, strokeColor: 'lightgray' });
		zint_n.setAttribute({ disabled: true, strokeColor: 'lightgray' });
	}, { fontSize: 18, anchorY: 'top', frozen: true });

var zint_calculate = zint_board.create('button', [6, 6, 'Calculate',
	function() { zint_docalc(); }], buttonParam);

function zint_docalc() {

	var c = evalstr(zint_c.rendNodeInput.value);
	var stdev = evalstr(zint_stdev.rendNodeInput.value);
	var n = NaN, mean = NaN;
	var listerror = false;

	if(zint_cb_stats.Value()) {
		n = evalstr(zint_n.rendNodeInput.value);
		mean = evalstr(zint_mean.rendNodeInput.value);
	} else {
		var list = zint_list.rendNodeInput.value;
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

	if (isNaN(c) || isNaN(n) || isNaN(mean) || isNaN(stdev)) {
		if (listerror) {
			zint_interval.setText('One of your lists was not found,<br/>&nbsp;&nbsp;&nbsp;try using L1 or L2 as the name of your lists.');
		} else {
			zint_interval.setText('Oops! All inupt values must be either numeric or<br/>'
				+ '&nbsp;&nbsp;&nbsp;mathematical expressions that evalaute to numbers.<br/><br/>'
				+ 'One or more value is either missing or invalid.');
		}
	} else if (n <= 0) {
		zint_interval.setText('Oops! The sample size, <i>n</i>, must be greater than zero.');
	} else if ((c < 0) || (c >= 1)) {
		zint_interval.setText('Oops! The level of confidence, <i>c</i>, must be a value<br/>'
			+ '&nbsp;&nbsp;&nbsp; greater than or equal to zero and less than one.');
	} else {

		var z = Math.abs(jStat.normal.inv((1 - c) / 2, 0, 1));
		var me = z * stdev / sqrt(n);
		var lb = mean - me;
		var ub = mean + me;

		zint_interval.setText(
			'(' + round(lb, PRECISION) + ', '
			+ round(ub, PRECISION) + ')<br/>'
			+ 'z<sub>c</sub> = ' + round(z, PRECISION) + '<br/>'
			+ 'E = ' + round(me, PRECISION) + '<br/><br/>'
			+ 'x&#772; = ' + round(mean, PRECISION) + '<br/>'
			+ '&sigma; = ' + round(stdev, PRECISION) + '<br/>'
			+ 'n = ' + n);
	}
}
