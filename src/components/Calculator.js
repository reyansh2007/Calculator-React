import { useState } from 'react';
import './Calculator.css';

const buttons = [
  { label: 'C', type: 'function' },
  { label: '±', type: 'function' },
  { label: '%', type: 'function' },
  { label: '÷', type: 'operator' },
  { label: '7' },
  { label: '8' },
  { label: '9' },
  { label: '×', type: 'operator' },
  { label: '4' },
  { label: '5' },
  { label: '6' },
  { label: '−', type: 'operator' },
  { label: '1' },
  { label: '2' },
  { label: '3' },
  { label: '+', type: 'operator' },
  { label: '0', className: 'zero' },
  { label: '.' },
  { label: '=', type: 'equals' },
];

const isOperator = (char) => ['+', '−', '×', '÷'].includes(char);

const sanitizeExpression = (expression) => {
  return expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-');
};

const evaluateExpression = (expression) => {
  const source = sanitizeExpression(expression);
  const tokens = source.match(/\d+(?:\.\d+)?|[+\-*/]/g);
  if (!tokens) return NaN;

  const precedence = { '+': 1, '-': 1, '*': 2, '/': 2 };
  const operatorStack = [];
  const valueStack = [];

  const applyOp = () => {
    const operator = operatorStack.pop();
    const right = valueStack.pop();
    const left = valueStack.pop();
    if (operator === '+') valueStack.push(left + right);
    else if (operator === '-') valueStack.push(left - right);
    else if (operator === '*') valueStack.push(left * right);
    else if (operator === '/') valueStack.push(left / right);
  };

  for (const token of tokens) {
    if (/^-?\d*\.?\d+$/.test(token)) {
      valueStack.push(parseFloat(token));
      continue;
    }
    while (
      operatorStack.length > 0 &&
      precedence[operatorStack[operatorStack.length - 1]] >= precedence[token]
    ) {
      applyOp();
    }
    operatorStack.push(token);
  }

  while (operatorStack.length > 0) {
    applyOp();
  }

  return valueStack[0];
};

const Calculator = () => {
  const [display, setDisplay] = useState('0');

  const clearAll = () => setDisplay('0');

  const appendDigit = (digit) => {
    setDisplay((previous) => {
      if (previous === 'Error') return digit;
      if (previous === '0' && digit !== '.') return digit;
      return previous + digit;
    });
  };

  const appendOperator = (operator) => {
    setDisplay((previous) => {
      if (previous === 'Error') return operator === '−' ? operator : `0${operator}`;
      const lastChar = previous.slice(-1);
      if (isOperator(lastChar)) {
        return previous.slice(0, -1) + operator;
      }
      return previous + operator;
    });
  };

  const appendDecimal = () => {
    setDisplay((previous) => {
      if (previous === 'Error') return '0.';
      const parts = previous.split(/([+−×÷])/);
      const lastSegment = parts[parts.length - 1];
      if (lastSegment.includes('.')) return previous;
      if (isOperator(previous.slice(-1))) return previous + '0.';
      return previous + '.';
    });
  };

  const toggleSign = () => {
    setDisplay((previous) => {
      if (previous === 'Error') return '0';
      const lastChar = previous.slice(-1);
      if (isOperator(lastChar)) return previous;
      const index = Math.max(
        previous.lastIndexOf('+'),
        previous.lastIndexOf('−'),
        previous.lastIndexOf('×'),
        previous.lastIndexOf('÷')
      );
      const prefix = previous.slice(0, index + 1);
      const value = previous.slice(index + 1);
      if (value.startsWith('-')) {
        return prefix + value.slice(1);
      }
      return prefix + `-${value}`;
    });
  };

  const applyPercent = () => {
    setDisplay((previous) => {
      if (previous === 'Error') return '0';
      if (isOperator(previous.slice(-1))) return previous;
      const result = evaluateExpression(previous);
      return Number.isFinite(result) ? String(result / 100) : 'Error';
    });
  };

  const evaluate = () => {
    setDisplay((previous) => {
      if (previous === 'Error') return 'Error';
      if (isOperator(previous.slice(-1))) return previous;
      const result = evaluateExpression(previous);
      return Number.isFinite(result) ? String(result) : 'Error';
    });
  };

  const handleButtonClick = (label) => {
    if (label === 'C') return clearAll();
    if (label === '±') return toggleSign();
    if (label === '%') return applyPercent();
    if (label === '=') return evaluate();
    if (label === '.') return appendDecimal();
    if (isOperator(label)) return appendOperator(label);
    appendDigit(label);
  };

  return (
    <div className="calculator-shell">
      <div className="calculator">
        <div className="calculator-screen" aria-label="Calculator display">
          {display}
        </div>
        <div className="button-grid">
          {buttons.map((button) => (
            <button
              key={button.label}
              type="button"
              className={`calc-button ${button.type || ''} ${button.className || ''}`}
              onClick={() => handleButtonClick(button.label)}
            >
              {button.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Calculator;
