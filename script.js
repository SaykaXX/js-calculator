document.addEventListener('DOMContentLoaded', () => {
  const keys = document.getElementById('keys');
  const display = document.getElementById('display');
  const clearButton = document.getElementById('clear-btn');

  if (!keys || !display || !clearButton) {
    console.error('Не найдены обязательные элементы калькулятора (#keys, #display, #clear-btn).');
    return;
  }

  const state = {
    firstValue: null,
    operator: null,
    modValue: null,
    previousKeyType: null,
  };

  const OPERATIONS = {
    add: (a, b) => a + b,
    subtract: (a, b) => a - b,
    multiply: (a, b) => a * b,
    divide: (a, b) => (b === 0 ? null : a / b),
  };

  function calculate(n1, operator, n2) {
    const num1 = Number(n1);
    const num2 = Number(n2);
    const fn = OPERATIONS[operator];

    if (!fn || Number.isNaN(num1) || Number.isNaN(num2)) {
      return 'Error';
    }

    const rawResult = fn(num1, num2);
    if (rawResult === null || !Number.isFinite(rawResult)) {
      return 'Error';
    }

    return String(Math.round(rawResult * 1e10) / 1e10);
  }

  function getKeyType(key) {
    const action = key.dataset.action;
    if (!action) return 'number';
    if (action in OPERATIONS) return 'operator';
    return action;
  }

  function clearOperatorHighlights() {
    keys.querySelectorAll('.key--operator.is-depressed').forEach((btn) => {
      btn.classList.remove('is-depressed');
    });
  }

  function setDisplay(value) {
    display.textContent = String(value);
  }

  function handleNumber(digit, displayedNum) {
    const shouldReset =
      displayedNum === '0' ||
      displayedNum === 'Error' ||
      state.previousKeyType === 'operator' ||
      state.previousKeyType === 'calculate';

    setDisplay(shouldReset ? digit : displayedNum + digit);
    clearButton.textContent = 'CE';
  }

  function handleDecimal(displayedNum) {
    if (
      state.previousKeyType === 'operator' ||
      state.previousKeyType === 'calculate' ||
      displayedNum === 'Error'
    ) {
      setDisplay('0.');
    } else if (!displayedNum.includes('.')) {
      setDisplay(`${displayedNum}.`);
    }
    clearButton.textContent = 'CE';
  }

  function handleOperator(key, displayedNum) {
    key.classList.add('is-depressed');

    const canChain =
      state.firstValue !== null &&
      state.operator &&
      state.previousKeyType !== 'operator' &&
      state.previousKeyType !== 'calculate';

    if (canChain) {
      const calcValue = calculate(state.firstValue, state.operator, displayedNum);
      setDisplay(calcValue);
      state.firstValue = calcValue === 'Error' ? null : calcValue;
    } else {
      state.firstValue = displayedNum === 'Error' ? '0' : displayedNum;
    }

    state.operator = key.dataset.action;
  }

  function handleClear() {
    if (clearButton.textContent === 'AC') {
      state.firstValue = null;
      state.operator = null;
      state.modValue = null;
    } else {
      clearButton.textContent = 'AC';
    }
    setDisplay('0');
  }

  function handleCalculate(displayedNum) {
    if (state.firstValue === null || !state.operator) return;

    let firstVal = state.firstValue;
    let secondVal = displayedNum;

    if (state.previousKeyType === 'calculate' && state.modValue !== null) {
      firstVal = displayedNum;
      secondVal = state.modValue;
    }

    const result = calculate(firstVal, state.operator, secondVal);
    setDisplay(result);
    state.modValue = secondVal;
    state.firstValue = result === 'Error' ? null : result;
  }

  keys.addEventListener('click', (event) => {
    const key = event.target.closest('button');
    if (!key || !keys.contains(key)) return;

    const keyType = getKeyType(key);
    const keyContent = key.textContent.trim();
    const displayedNum = display.textContent;

    clearOperatorHighlights();

    switch (keyType) {
      case 'number':
        handleNumber(keyContent, displayedNum);
        break;
      case 'decimal':
        handleDecimal(displayedNum);
        break;
      case 'operator':
        handleOperator(key, displayedNum);
        break;
      case 'clear':
        handleClear();
        break;
      case 'calculate':
        handleCalculate(displayedNum);
        break;
      default:
        break;
    }

    state.previousKeyType = keyType;
  });
});