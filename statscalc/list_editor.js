//////////////////////////////////////////////////////////////////////////////
// List Editor
//////////////////////////////////////////////////////////////////////////////

var list_board = JXG.JSXGraph.initBoard('list-editor', {
		boundingbox: [0,10,10,0],
      	showCopyright: false,
      	showNavigation: true,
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
			enabled: true
		},
    	keyboard: {
        	enabled: false
    	}
    });

var list1_data = [];
var list2_data = [];
var list3_data = [];

// These status flags can be 'unsorted', 'ascending', or 'descending', depending on the
// current sort order, this just allows the button to toggle the sort order

let list_sortStatus = {
    l1: 'unsorted',
    l2: 'unsorted',
    l3: 'unsorted',
}

let list_title1 = list_board.create('button', [1.25, 9.6, 'L1', () => {
    list_sortStatus.l1 = list_sort(list1_data, list_sortStatus.l1);
}], { fixed: true, fontSize: 18 });

let list_title2 = list_board.create('button', [3.25, 9.6, 'L2', () => {
    list_sortStatus.l2 = list_sort(list2_data, list_sortStatus.l2);
}], { fixed: true, fontSize: 18 });

let list_title3 = list_board.create('button', [5.25, 9.6, 'L3', () => {
    list_sortStatus.l3 = list_sort(list3_data, list_sortStatus.l3);
}], { fixed: true, fontSize: 18 });

function list_getValues(list) {
    let a = list.map( (x) => math.evaluate(x.rendNodeInput.value));
    return a.filter( (x) => x !== undefined)
}

function list_setValues(list, data) {
    data.forEach( (x, i) => list[i].rendNodeInput.value = data[i]);
}

function list_clearList(list) {
    list.forEach( (x, i) => list[i].rendNodeInput.value = "");
}

function list_sort(list, order) {
    let data = list_getValues(list);
    if (order === 'ascending') {
        data.sort( (a, b) => b - a );
        order = 'descending';
    } else {
        data.sort( (a, b) => a - b );
        order = 'ascending';
    }
    list_clearList(list);
    list_setValues(list, data);
    return order;
}

var list_clear_button1 = list_board.create('button', [7.5, 8, 'Clear L1', () => { list_clearList(list1_data) }]);
var list_clear_button2 = list_board.create('button', [7.5, 7.5, 'Clear L2', () => { list_clearList(list2_data) }]);
var list_clear_button2 = list_board.create('button', [7.5, 7, 'Clear L3', () => { list_clearList(list3_data) }]);

var list_formula = list_board.create('input', [7.5, 5.5, '', ''], { fontSize: 18, cssStyle: 'width: 100px', fixed: true });
list_formula.rendNodeInput.onkeypress = function(e) {
	if(e.which == 13) {
		list_calculate();
	}
};

var list_calculate_button = list_board.create('button', [7.5, 4.5, 'Apply Formula', function() { list_calculate(); }], { fixed : true });

function list_calculate() {

	var formula = list_formula.rendNodeInput.value.toLowerCase();

	if (formula.startsWith('l1')) {

		var parts = formula.split('=');
		for(var i = 0; i < list1_data.length; i++) {
			if (list2_data[i].rendNodeInput.value !== '') {
				var val2 = evalstr(list2_data[i].rendNodeInput.value);
				var val3 = evalstr(list3_data[i].rendNodeInput.value);
				var scope = { l2: val2, l3: val3 };
				list1_data[i].rendNodeInput.value = round(math.evaluate(formula, scope), PRECISION);
			}
		}

	} else if (formula.startsWith('l2')) {

		var parts = formula.split('=');
		for(var i = 0; i < list2_data.length; i++) {
			if (list1_data[i].rendNodeInput.value !== '') {
				var val1 = evalstr(list1_data[i].rendNodeInput.value);
				var val3 = evalstr(list3_data[i].rendNodeInput.value);
				var scope = { l1: val1, l3: val3 };
				list2_data[i].rendNodeInput.value = round(math.evaluate(formula, scope), PRECISION);
			}
		}
	} else if (formula.startsWith('l3')) {

		var parts = formula.split('=');
		for(var i = 0; i < list3_data.length; i++) {
			if (list1_data[i].rendNodeInput.value !== '') {
				var val1 = evalstr(list1_data[i].rendNodeInput.value);
				var val2 = evalstr(list2_data[i].rendNodeInput.value);
				var scope = { l1: val1, l2: val2 };
				list3_data[i].rendNodeInput.value = round(math.evaluate(formula, scope), PRECISION);
			}
		}

	} else {
		alert('Error in list formula. The formula must begin with L1=, L2=, or L3= ');
	}

}

// These are done in groups to make the tab order more sensible
for (var i = 0; i < MAXLISTSIZE; i++) {
	list1_data[i] = list_board.create('input', [0.5, 9 - i * 0.5, '', ''],
		{ cssStyle: 'width: 100px', fixed: true, fontSize: 18 });
}

for (var i = 0; i < MAXLISTSIZE; i++) {
    list2_data[i] = list_board.create('input', [2.5, 9 - i * 0.5, '', ''],
        { cssStyle: 'width: 100px', fixed: true, fontSize: 18 });
}

for (var i = 0; i < MAXLISTSIZE; i++) {
    list3_data[i] = list_board.create('input', [4.5, 9 - i * 0.5, '', ''],
		{ cssStyle: 'width: 100px', fixed: true, fontSize: 18 });
}

for(let i = 0; i < MAXLISTSIZE; i++) {
    list1_data[i].rendNodeInput.onkeypress = function(e) {
        if(e.which == 13) {
            list2_data[0].rendNodeInput.focus();
        }
    };
    list2_data[i].rendNodeInput.onkeypress = function(e) {
        if(e.which == 13) {
            list3_data[0].rendNodeInput.focus();
        }
    };
    list3_data[i].rendNodeInput.onkeypress = function(e) {
        if(e.which == 13) {
            list1_data[0].rendNodeInput.focus();
        }
    };
}
