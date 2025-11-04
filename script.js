const display = document.getElementById("display");
const acBtn = document.querySelector('button[onclick="ClearAll()"]');

let firstOperand = null;
let operator = null;
let lastOperator = null;
let lastOperand = null;
let overwrite = true;

function format(num) {
  if (!isFinite(num)) return "Error";
  const str = String(num);
  if (str.includes("e")) return num.toString();
  const rounded = Math.round(num * 1e10) / 1e10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toString();
}

function setDisplay(val) {
  display.value = val;
  if (display.value !== "0") acBtn.textContent = "C";
  else acBtn.textContent = "AC";
}

function ClearAll() {
  if (acBtn.textContent === "C") {
    setDisplay("0");
    overwrite = true;
    return;
  }
  firstOperand = null;
  operator = null;
  lastOperator = null;
  lastOperand = null;
  overwrite = true;
  setDisplay("0");
}

function append(value) {
  if (!value) return;

  if (/^\d$/.test(value)) {
    if (overwrite || display.value === "0") {
      setDisplay(value);
      overwrite = false;
    } else {
      setDisplay(display.value + value);
    }
    return;
  }

  if (value === ".") {
    if (overwrite) {
      setDisplay("0.");
      overwrite = false;
    } else if (!display.value.includes(".")) {
      setDisplay(display.value + ".");
    }
    return;
  }

  if (value === "+/-") {
    if (display.value === "0" || display.value === "Error") return;
    const flipped = -parseFloat(display.value);
    setDisplay(format(flipped));
    return;
  }

  if (value === "%") {
    const current = parseFloat(display.value || "0");
    if (operator !== null && firstOperand !== null) {
      const percent = firstOperand * (current / 100);
      setDisplay(format(percent));
    } else {
      setDisplay(format(current / 100));
    }
    overwrite = true; 
    return;
  }

  if (["+", "-", "*", "/"].includes(value)) {
    const current = parseFloat(display.value || "0");

    if (firstOperand === null) {
      firstOperand = current;
    } else if (!overwrite && operator !== null) {
      const result = operate(firstOperand, operator, current);
      setDisplay(format(result));
      firstOperand = result === "Error" ? null : result;
    }
    operator = value;
    overwrite = true;
    return;
  }
}

function calculate() {
  const current = parseFloat(display.value || "0");

  if (operator !== null && firstOperand !== null) {
    const result = operate(firstOperand, operator, current);
    setDisplay(format(result));
    lastOperator = operator;
    lastOperand = current;
    firstOperand = (result === "Error") ? null : result;
    operator = null;
    overwrite = true;
    return;
  }

  if (lastOperator !== null && lastOperand !== null) {
    const base = parseFloat(display.value || "0");
    const result = operate(base, lastOperator, lastOperand);
    setDisplay(format(result));
    firstOperand = (result === "Error") ? null : result;
    overwrite = true;
  }
}

function operate(a, op, b) {
  if (!isFinite(a) || !isFinite(b)) return "Error";
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? "Error" : a / b;
    default: return b;
  }
}

document.addEventListener("keydown", (e) => {
  const k = e.key;
  if (/^\d$/.test(k)) return append(k);
  if (k === ".") return append(".");
  if (["+", "-", "*", "/"].includes(k)) return append(k);
  if (k === "Enter" || k === "=") return calculate();
  if (k === "%") return append("%");
  if (k.toLowerCase() === "c" && (e.ctrlKey || e.metaKey)) return ClearAll();
  if (k === "Escape") return ClearAll();
  if (k === "Backspace" && !overwrite) {
    if (display.value.length > 1) setDisplay(display.value.slice(0, -1));
    else setDisplay("0");
  }
});
