"use strict";

// Restaurant orders
let orders = [
  { id: 101, name: "Burger", price: 500, time: 15, status: "Completed" },
  { id: 102, name: "Pizza", price: 800, time: 20, status: "Pending" },
  { id: 103, name: "Biryani", price: 350, time: 15, status: "Pending" },
  { id: 104, name: "Sandwich", price: 250, time: 10, status: "Pending" }
];

let nextId = 105;
let numbers = [50, 20, 70, 10, 40];
let animationTimer = null;
let isSorting = false;

const $ = (id) => document.getElementById(id);

// Display orders
function renderOrders() {
  const table = $("orderTable");
  table.innerHTML = "";

  orders.forEach((order) => {
    const row = document.createElement("tr");

    [
      order.id,
      order.name,
      "Rs " + order.price,
      order.time + " min",
      order.status
    ].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    const actionCell = document.createElement("td");
    const button = document.createElement("button");

    button.textContent = order.status === "Pending"
      ? "Complete"
      : "Completed";

    button.disabled = order.status === "Completed";

    button.addEventListener("click", () => {
      order.status = "Completed";
      renderOrders();
    });

    actionCell.appendChild(button);
    row.appendChild(actionCell);
    table.appendChild(row);
  });

  $("totalOrders").textContent = orders.length;
  $("completedOrders").textContent =
    orders.filter(o => o.status === "Completed").length;
  $("pendingOrders").textContent =
    orders.filter(o => o.status === "Pending").length;
}

// Add new order
$("orderForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const name = $("foodName").value.trim();
  const price = Number($("foodPrice").value);
  const time = Number($("foodTime").value);

  if (!name || price <= 0 || time <= 0) {
    alert("Please enter valid order details.");
    return;
  }

  orders.push({
    id: nextId++,
    name: name,
    price: price,
    time: time,
    status: "Pending"
  });

  renderOrders();
  this.reset();
});

// Linear Search
$("linearBtn").addEventListener("click", function() {
  const id = Number($("searchId").value);

  if (!id) {
    $("searchResult").textContent = "Please enter an order ID.";
    return;
  }

  let found = null;
  let comparisons = 0;

  for (let i = 0; i < orders.length; i++) {
    comparisons++;

    if (orders[i].id === id) {
      found = orders[i];
      break;
    }
  }

  if (found) {
    $("searchResult").textContent =
      "Found: " + found.name +
      " | Price: Rs " + found.price +
      " | Comparisons: " + comparisons;
  } else {
    $("searchResult").textContent =
      "Order not found. Comparisons: " + comparisons;
  }
});

// Binary Search
$("binaryBtn").addEventListener("click", function() {
  const id = Number($("searchId").value);

  if (!id) {
    $("searchResult").textContent = "Please enter an order ID.";
    return;
  }

  const sorted = orders.slice().sort((a, b) => a.id - b.id);

  let left = 0;
  let right = sorted.length - 1;
  let found = null;
  let comparisons = 0;

  while (left <= right) {
    const middle = Math.floor((left + right) / 2);
    comparisons++;

    if (sorted[middle].id === id) {
      found = sorted[middle];
      break;
    } else if (sorted[middle].id < id) {
      left = middle + 1;
    } else {
      right = middle - 1;
    }
  }

  if (found) {
    $("searchResult").textContent =
      "Found: " + found.name +
      " | Price: Rs " + found.price +
      " | Comparisons: " + comparisons;
  } else {
    $("searchResult").textContent =
      "Order not found. Comparisons: " + comparisons;
  }
});

// Draw sorting bars
function drawBars(values, active = []) {
  const chart = $("sortChart");
  chart.innerHTML = "";

  const max = Math.max(...values, 1);

  values.forEach((value, index) => {
    const item = document.createElement("div");
    item.className = "bar-item";

    const label = document.createElement("span");
    label.className = "bar-value";
    label.textContent = value;

    const bar = document.createElement("div");
    bar.className = active.includes(index) ? "bar active" : "bar";
    bar.style.height = Math.max(5, (value / max) * 145) + "px";

    item.appendChild(label);
    item.appendChild(bar);
    chart.appendChild(item);
  });
}

// Display initial data
drawBars(numbers);

// Load custom numbers
$("loadData").addEventListener("click", function() {
  if (isSorting) return;

  const raw = $("customData").value.trim();

  const values = raw.split(",").map(x => Number(x.trim()));

  if (
    !raw ||
    values.length < 2 ||
    values.length > 12 ||
    values.some(x => !Number.isFinite(x) || x < 0 || x > 1000)
  ) {
    $("dataMessage").textContent =
      "Enter 2 to 12 valid numbers between 0 and 1000.";
    return;
  }

  numbers = values;
  drawBars(numbers);

  $("dataMessage").textContent =
    "Current data: " + numbers.join(", ");

  $("sortMessage").textContent = "Data loaded successfully.";
  $("complexity").textContent =
    "Choose an algorithm to see its complexity.";

  $("comparisons").textContent = "0";
  $("swaps").textContent = "0";
  $("steps").textContent = "0";
});

// Save each visual step
function createStep(state, active, comparisons, moves) {
  return {
    values: state.slice(),
    active: active.slice(),
    comparisons: comparisons,
    moves: moves
  };
}

// Bubble Sort
function bubbleSort(input) {
  const a = input.slice();
  const history = [];
  let comparisons = 0;
  let moves = 0;

  for (let i = 0; i < a.length - 1; i++) {
    for (let j = 0; j < a.length - i - 1; j++) {
      comparisons++;

      history.push(createStep(a, [j, j + 1], comparisons, moves));

      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        moves++;

        history.push(createStep(a, [j, j + 1], comparisons, moves));
      }
    }
  }

  history.push(createStep(a, [], comparisons, moves));
  return history;
}

// Selection Sort
function selectionSort(input) {
  const a = input.slice();
  const history = [];
  let comparisons = 0;
  let moves = 0;

  for (let i = 0; i < a.length - 1; i++) {
    let min = i;

    for (let j = i + 1; j < a.length; j++) {
      comparisons++;

      history.push(createStep(a, [min, j], comparisons, moves));

      if (a[j] < a[min]) {
        min = j;
      }
    }

    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      moves++;

      history.push(createStep(a, [i, min], comparisons, moves));
    }
  }

  history.push(createStep(a, [], comparisons, moves));
  return history;
}

// Merge Sort
function mergeSort(input) {
  const a = input.slice();
  const history = [];
  let comparisons = 0;
  let moves = 0;

  function merge(left, middle, right) {
    const temp = [];
    let i = left;
    let j = middle + 1;

    while (i <= middle && j <= right) {
      comparisons++;

      history.push(createStep(a, [i, j], comparisons, moves));

      if (a[i] <= a[j]) {
        temp.push(a[i++]);
      } else {
        temp.push(a[j++]);
      }
    }

    while (i <= middle) temp.push(a[i++]);
    while (j <= right) temp.push(a[j++]);

    for (let k = 0; k < temp.length; k++) {
      a[left + k] = temp[k];
      moves++;

      history.push(
        createStep(a, [left + k], comparisons, moves)
      );
    }
  }

  function divide(left, right) {
    if (left >= right) return;

    const middle = Math.floor((left + right) / 2);

    divide(left, middle);
    divide(middle + 1, right);
    merge(left, middle, right);
  }

  divide(0, a.length - 1);

  history.push(createStep(a, [], comparisons, moves));
  return history;
}

// Quick Sort
function quickSort(input) {
  const a = input.slice();
  const history = [];
  let comparisons = 0;
  let moves = 0;

  function partition(low, high) {
    const pivot = a[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
      comparisons++;

      history.push(createStep(a, [j, high], comparisons, moves));

      if (a[j] <= pivot) {
        i++;

        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          moves++;

          history.push(
            createStep(a, [i, j], comparisons, moves)
          );
        }
      }
    }

    if (i + 1 !== high) {
      [a[i + 1], a[high]] = [a[high], a[i + 1]];
      moves++;

      history.push(
        createStep(a, [i + 1, high], comparisons, moves)
      );
    }

    return i + 1;
  }

  function sort(low, high) {
    if (low < high) {
      const pivotIndex = partition(low, high);
      sort(low, pivotIndex - 1);
      sort(pivotIndex + 1, high);
    }
  }

  sort(0, a.length - 1);

  history.push(createStep(a, [], comparisons, moves));
  return history;
}

// Algorithm complexity information
const complexityInfo = {
  bubble:
    "Best: O(n) | Average: O(n²) | Worst: O(n²) | Space: O(1)",

  selection:
    "Best: O(n²) | Average: O(n²) | Worst: O(n²) | Space: O(1)",

  merge:
    "Best: O(n log n) | Average: O(n log n) | Worst: O(n log n) | Space: O(n)",

  quick:
    "Best: O(n log n) | Average: O(n log n) | Worst: O(n²) | Space: O(log n) average"
};

// Play steps without async/await or promises
function playSteps(history, name) {
  if (animationTimer !== null) {
    clearInterval(animationTimer);
  }

  isSorting = true;

  document.querySelectorAll("[data-sort]").forEach(button => {
    button.disabled = true;
  });

  $("loadData").disabled = true;

  $("sortMessage").textContent =
    name + " is running...";

  $("complexity").textContent = complexityInfo[name];

  let index = 0;

  function showNext() {
    if (index >= history.length) {
      clearInterval(animationTimer);
      animationTimer = null;
      isSorting = false;

      document.querySelectorAll("[data-sort]").forEach(button => {
        button.disabled = false;
      });

      $("loadData").disabled = false;

      $("sortMessage").textContent =
  "Sorting completed! Final result: " +
  history[history.length - 1].values.join(", ");

      return;
    }

    const step = history[index];

    drawBars(step.values, step.active);

    $("comparisons").textContent = step.comparisons;
    $("swaps").textContent = step.moves;
    $("steps").textContent = index + 1;

    index++;
  }

  showNext();
  animationTimer = setInterval(showNext, 120);
}

// Sorting buttons
document.querySelectorAll("[data-sort]").forEach(button => {
  button.addEventListener("click", function() {
    if (isSorting) return;

    const name = this.dataset.sort;
    let history = [];

    if (name === "bubble") history = bubbleSort(numbers);
    if (name === "selection") history = selectionSort(numbers);
    if (name === "merge") history = mergeSort(numbers);
    if (name === "quick") history = quickSort(numbers);

    if (history.length > 0) {
      playSteps(history, name);
    }
  });
});

// Complexity comparison chart
function showAnalysis() {
  const data = [
    { name: "Bubble", width: 100 },
    { name: "Selection", width: 100 },
    { name: "Merge", width: 65 },
    { name: "Quick Avg.", width: 65 },
    { name: "Linear Search", width: 55 },
    { name: "Binary Search", width: 30 }
  ];

  const chart = $("analysisChart");
  chart.innerHTML = "";

  data.forEach(item => {
    const row = document.createElement("div");
    row.className = "analysis-row";

    const name = document.createElement("span");
    name.textContent = item.name;

    const track = document.createElement("div");
    track.className = "analysis-track";

    const fill = document.createElement("div");
    fill.className = "analysis-fill";
    fill.style.width = item.width + "%";

    track.appendChild(fill);
    row.appendChild(name);
    row.appendChild(track);
    chart.appendChild(row);
  });
}

// Start application
renderOrders();
showAnalysis();