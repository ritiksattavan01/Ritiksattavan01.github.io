const num1 = document.querySelector("#num1");
const den1 = document.querySelector("#den1");
const num2 = document.querySelector("#num2");
const den2 = document.querySelector("#den2");
const operations = [...document.querySelectorAll("[data-operation]")];
const calculateButton = document.querySelector("#calculateButton");
const resetButton = document.querySelector("#resetButton");
const resultNum = document.querySelector("#resultNum");
const resultDen = document.querySelector("#resultDen");
const decimalResult = document.querySelector("#decimalResult");
const mixedResult = document.querySelector("#mixedResult");
const steps = document.querySelector("#steps");
const stepsBadge = document.querySelector("#stepsBadge");
const errorMessage = document.querySelector("#errorMessage");
const fractionDivider = document.querySelector(".result-divider");
const keys = [...document.querySelectorAll(".key[data-key]")];

let operation = "+";
let activeInput = num1;

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

function simplify(n, d) {
  if (d === 0) return { n: 0, d: 0 };
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const divisor = gcd(n, d);
  return { n: n / divisor, d: d / divisor };
}

function formatMixed(n, d) {
  if (d === 0) return "Undefined";
  if (n === 0) return "0";
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  const whole = Math.floor(abs / d);
  const remainder = abs % d;
  if (whole === 0) return `${sign}${remainder}/${d}`;
  if (remainder === 0) return `${sign}${whole}`;
  return `${sign}${whole} ${remainder}/${d}`;
}

function fractionMarkup(n, d) {
  if (d === 1) return String(n);
  return `${n}/${d}`;
}

function calculate() {
  const a = Number(num1.value);
  const b = Number(den1.value);
  const c = Number(num2.value);
  const d = Number(den2.value);
  const inputs = [num1, den1, num2, den2];

  inputs.forEach((input) => input.classList.remove("error"));
  errorMessage.textContent = "";
  if (inputs.some((input) => input.value.trim() === "")) {
    inputs.filter((input) => input.value.trim() === "").forEach((input) => input.classList.add("error"));
    return showError("Enter a value in each fraction.");
  }
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || !Number.isFinite(d)) {
    return showError("Enter a number in every field.");
  }
  if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(c) || !Number.isInteger(d)) {
    inputs.forEach((input) => {
      if (!Number.isInteger(Number(input.value))) input.classList.add("error");
    });
    return showError("Use whole numbers only.");
  }
  if (b === 0 || d === 0) {
    if (b === 0) den1.classList.add("error");
    if (d === 0) den2.classList.add("error");
    return showError("A denominator cannot be zero.");
  }
  if (operation === "/" && c === 0) {
    num2.classList.add("error");
    return showError("The second fraction cannot be zero.");
  }

  let n;
  let den;
  let explanation;
  const names = { "+": "Addition", "-": "Subtraction", "*": "Multiplication", "/": "Division" };

  if (operation === "+") {
    n = a * d + c * b;
    den = b * d;
    explanation = `Find the common denominator: ${b * d}`;
  } else if (operation === "-") {
    n = a * d - c * b;
    den = b * d;
    explanation = `Find the common denominator: ${b * d}`;
  } else if (operation === "*") {
    n = a * c;
    den = b * d;
    explanation = `Multiply numerators and denominators`;
  } else {
    n = a * d;
    den = b * c;
    explanation = `Multiply by the reciprocal`;
  }

  const result = simplify(n, den);
  resultNum.textContent = result.n;
  resultDen.textContent = result.d === 1 ? "" : result.d;
  fractionDivider.hidden = result.d === 1;
  decimalResult.textContent = (result.n / result.d).toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
  mixedResult.textContent = formatMixed(result.n, result.d);
  stepsBadge.textContent = names[operation];
  steps.innerHTML = `
    <span>${fractionMarkup(a, b)} ${operationSymbol(operation)} ${fractionMarkup(c, d)}</span>
    <span class="step-arrow">→</span>
    <span>${explanation}</span>
    <span class="step-arrow">→</span>
    <strong>${fractionMarkup(result.n, result.d)}</strong>
  `;
}

function operationSymbol(op) {
  return { "+": "+", "-": "−", "*": "×", "/": "÷" }[op];
}

function showError(message) {
  resultNum.textContent = "—";
  resultDen.textContent = "";
  fractionDivider.hidden = true;
  decimalResult.textContent = "Undefined";
  mixedResult.textContent = "Undefined";
  errorMessage.textContent = message;
  steps.innerHTML = "";
}

operations.forEach((button) => {
  button.addEventListener("click", () => {
    operations.forEach((item) => item.classList.remove("active"));
    operation = button.dataset.operation;
    operations
      .filter((item) => item.dataset.operation === operation)
      .forEach((item) => item.classList.add("active"));
    const symbol = operationSymbol(operation);
    document.querySelector(".expression > .operation").textContent = symbol;
  });
});

document.querySelectorAll(".fraction-inputs input").forEach((input) => {
  input.addEventListener("focus", () => {
    activeInput = input;
  });
  input.addEventListener("click", () => {
    activeInput = input;
  });
});

keys.forEach((button) => {
  button.addEventListener("click", () => {
    activeInput.focus({ preventScroll: true });
    const key = button.dataset.key;
    if (key === "clear") activeInput.value = "";
    else if (key === "backspace") activeInput.value = activeInput.value.slice(0, -1);
    else activeInput.value += key;
    activeInput.dispatchEvent(new Event("input", { bubbles: true }));
  });
});

calculateButton.addEventListener("click", calculate);
resetButton.addEventListener("click", () => {
  num1.value = "1";
  den1.value = "2";
  num2.value = "1";
  den2.value = "3";
  operation = "+";
  errorMessage.textContent = "";
  operations.forEach((item) => item.classList.toggle("active", item.dataset.operation === "+"));
  document.querySelector(".expression > .operation").textContent = "+";
  document.querySelectorAll("input").forEach((input) => input.classList.remove("error"));
  calculate();
});

document.querySelectorAll(".fraction-inputs input").forEach((input) => {
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") calculate();
  });
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    event.preventDefault();
    activeInput.value += event.key;
  } else if (event.key === "Backspace" && document.activeElement !== activeInput) {
    activeInput.value = activeInput.value.slice(0, -1);
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    const operationButton = operations.find((button) => button.dataset.operation === event.key);
    operationButton?.click();
  } else if (event.key === "Enter" || event.key === "=") {
    calculate();
  }
});

calculate();
