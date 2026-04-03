const STORAGE_KEY = "alishera-live-v1";

const incomeInput = document.getElementById("incomeInput");
const topIncomeInput = document.getElementById("topIncomeInput");
const selectedDate = document.getElementById("selectedDate");
const selectedMonth = document.getElementById("selectedMonth");
const usdRateInput = document.getElementById("usdRateInput");

const followersInput = document.getElementById("followersInput");
const clicksInput = document.getElementById("clicksInput");
const qualityLeadInput = document.getElementById("qualityLeadInput");
const buyersInput = document.getElementById("buyersInput");
const conversionView = document.getElementById("conversionView");

const addItemBtn = document.getElementById("addItemBtn");
const saveDayBtn = document.getElementById("saveDayBtn");
const settingsBtn = document.getElementById("settingsBtn");
const resetBtn = document.getElementById("resetBtn");

const itemsContainer = document.getElementById("itemsContainer");
const emptyState = document.getElementById("emptyState");

const incomeView = document.getElementById("incomeView");
const totalDeductionView = document.getElementById("totalDeductionView");
const remainingView = document.getElementById("remainingView");

const itemTemplate = document.getElementById("itemTemplate");
const settingTemplate = document.getElementById("settingTemplate");
const employeeTemplate = document.getElementById("employeeTemplate");

const settingsList = document.getElementById("settingsList");
const settingsEmpty = document.getElementById("settingsEmpty");
const addCategoryInSettingsBtn = document.getElementById("addCategoryInSettingsBtn");

const historyTitle = document.getElementById("historyTitle");
const historyList = document.getElementById("historyList");

const salarySection = document.getElementById("salarySection");
const salaryMonthView = document.getElementById("salaryMonthView");
const salaryFundView = document.getElementById("salaryFundView");
const totalDoneView = document.getElementById("totalDoneView");
const taskPriceView = document.getElementById("taskPriceView");
const addEmployeeBtn = document.getElementById("addEmployeeBtn");
const vedomostBtn = document.getElementById("vedomostBtn");
const employeeList = document.getElementById("employeeList");
const employeeEmpty = document.getElementById("employeeEmpty");

const employeeProfileTitle = document.getElementById("employeeProfileTitle");
const employeeProfileSummary = document.getElementById("employeeProfileSummary");
const employeeProfileHistory = document.getElementById("employeeProfileHistory");
const deleteEmployeeBtn = document.getElementById("deleteEmployeeBtn");

const vedomostMonthView = document.getElementById("vedomostMonthView");
const vedomostFundView = document.getElementById("vedomostFundView");
const vedomostAdvanceView = document.getElementById("vedomostAdvanceView");
const vedomostRemainingView = document.getElementById("vedomostRemainingView");
const vedomostTableBody = document.getElementById("vedomostTableBody");
const vedomostEmpty = document.getElementById("vedomostEmpty");
const printVedomostBtn = document.getElementById("printVedomostBtn");
const excelVedomostBtn = document.getElementById("excelVedomostBtn");

const settingsModal = new bootstrap.Modal(document.getElementById("settingsModal"));
const historyModal = new bootstrap.Modal(document.getElementById("historyModal"));
const vedomostModal = new bootstrap.Modal(document.getElementById("vedomostModal"));
const employeeProfileModal = new bootstrap.Modal(document.getElementById("employeeProfileModal"));

let activeSalaryCategoryId = null;
let activeEmployeeId = null;

const now = new Date();
const currentMonthDefault = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
const currentDateDefault = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;

let state = {
  month: currentMonthDefault,
  date: currentDateDefault,
  income: 0,
  usdRate: 12600,
  metrics: {
    followers: 0,
    clicks: 0,
    qualityLead: 0,
    buyers: 0,
    topIncome: 0
  },
  items: []
};

function uid() {
  return Date.now().toString() + Math.random().toString(16).slice(2);
}
function num(v) {
  return Number(v) || 0;
}
function formatMoney(value) {
  const formatted = Math.round(num(value)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return formatted + " so'm";
}
function formatUsd(valueSom, usdRate) {
  const rate = num(usdRate);
  if (!rate) return "$ 0.00";
  return "$ " + new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num(valueSom) / rate);
}
function formatMonth(monthStr) {
  if (!monthStr) return "-";
  const [y, m] = monthStr.split("-");
  return `${m}.${y}`;
}
function getConversion() {
  const leads = num(state.metrics.qualityLead);
  const buyers = num(state.metrics.buyers);
  if (leads <= 0) return 0;
  return (buyers / leads) * 100;
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try {
    const parsed = JSON.parse(saved);
    state = {
      month: parsed.month || currentMonthDefault,
      date: parsed.date || currentDateDefault,
      income: num(parsed.income),
      usdRate: num(parsed.usdRate) || 12600,
      metrics: {
        followers: num(parsed.metrics?.followers),
        clicks: num(parsed.metrics?.clicks),
        qualityLead: num(parsed.metrics?.qualityLead),
        buyers: num(parsed.metrics?.buyers),
        topIncome: num(parsed.metrics?.topIncome || parsed.income)
      },
      items: Array.isArray(parsed.items) ? parsed.items : []
    };
  } catch (e) {
    console.error(e);
  }
}
function ensureItemShape(item) {
  if (!Array.isArray(item.history)) item.history = [];
  if (!Array.isArray(item.employees)) item.employees = [];
  if (typeof item.name !== "string") item.name = "";
  item.percent = num(item.percent);
}
function ensureEmployeeShape(emp) {
  if (!Array.isArray(emp.history)) emp.history = [];
  if (typeof emp.name !== "string") emp.name = "";
  emp.plan = num(emp.plan);
  emp.done = num(emp.done);
  emp.days = num(emp.days);
  emp.advance = num(emp.advance);
}
function syncIncomeFromTop() {
  state.income = num(state.metrics.topIncome);
  if (incomeInput) {
    incomeInput.value = state.income ? String(Math.round(state.income)) : "";
  }
}
function syncTopFromIncome() {
  state.metrics.topIncome = num(state.income);
}
function calculateAmountByPercent(percent) {
  return num(state.income) * num(percent) / 100;
}
function getCurrentCategoryAmount(item) {
  return calculateAmountByPercent(item.percent);
}
function getSalaryFund(item) {
  return getCurrentCategoryAmount(item);
}
function getTotalDone(item) {
  return item.employees.reduce((sum, emp) => {
    ensureEmployeeShape(emp);
    return sum + num(emp.done);
  }, 0);
}
function getTaskPrice(item) {
  const fund = getSalaryFund(item);
  const totalDone = getTotalDone(item);
  if (fund <= 0 || totalDone <= 0) return 0;
  return fund / totalDone;
}
function getDaysRatio(days) {
  const d = Math.max(0, Math.min(26, num(days)));
  return d / 26;
}
function calcEmployeeNumbers(item, emp) {
  ensureEmployeeShape(emp);
  const taskPrice = getTaskPrice(item);
  const taskSalaryRaw = num(emp.done) * taskPrice;
  const ratio = getDaysRatio(emp.days);
  const calculatedSalary = taskSalaryRaw * ratio;
  const remaining = Math.max(calculatedSalary - num(emp.advance), 0);
  return { taskPrice, ratio, taskSalaryRaw, calculatedSalary, remaining };
}

function renderMetrics() {
  followersInput.value = state.metrics.followers || "";
  clicksInput.value = state.metrics.clicks || "";
  qualityLeadInput.value = state.metrics.qualityLead || "";
  buyersInput.value = state.metrics.buyers || "";
  if (topIncomeInput) topIncomeInput.value = state.metrics.topIncome || "";
  conversionView.textContent = getConversion().toFixed(2) + "%";
}

function renderSummary() {
  const totalDeduction = state.items.reduce((sum, item) => {
    ensureItemShape(item);
    return sum + getCurrentCategoryAmount(item);
  }, 0);

  incomeView.textContent = formatMoney(state.income);
  totalDeductionView.textContent = formatMoney(totalDeduction);
  remainingView.textContent = formatMoney(num(state.income) - totalDeduction);
}

function renderItems() {
  itemsContainer.innerHTML = "";
  emptyState.style.display = state.items.length ? "none" : "block";

  state.items.forEach(item => {
    ensureItemShape(item);

    const fragment = itemTemplate.content.cloneNode(true);
    fragment.querySelector(".item-name-view").textContent = item.name || "Nomsiz kategoriya";
    fragment.querySelector(".item-percent-view").textContent = num(item.percent) + "%";
    fragment.querySelector(".amount-view").textContent = formatMoney(getCurrentCategoryAmount(item));

    fragment.querySelector(".remove-btn").addEventListener("click", () => {
      state.items = state.items.filter(x => x.id !== item.id);
      saveState();
      fullRender();
      renderSettings();
    });

    fragment.querySelector(".view-btn").addEventListener("click", () => openHistory(item.id));
    itemsContainer.appendChild(fragment);
  });
}

function renderSettings() {
  settingsList.innerHTML = "";
  settingsEmpty.style.display = state.items.length ? "none" : "block";

  state.items.forEach(item => {
    ensureItemShape(item);

    const fragment = settingTemplate.content.cloneNode(true);
    const nameInput = fragment.querySelector(".setting-name");
    const percentInput = fragment.querySelector(".setting-percent");

    nameInput.value = item.name || "";
    percentInput.value = item.percent || "";

    nameInput.addEventListener("input", e => {
      item.name = e.target.value;
      saveState();
      fullRender();
      renderSettings();
    });

    percentInput.addEventListener("input", e => {
      item.percent = num(e.target.value);
      saveState();
      fullRender();
      renderSettings();
    });

    fragment.querySelector(".setting-remove-btn").addEventListener("click", () => {
      state.items = state.items.filter(x => x.id !== item.id);
      saveState();
      fullRender();
      renderSettings();
    });

    settingsList.appendChild(fragment);
  });
}

function addCategory() {
  state.items.push({
    id: uid(),
    name: "",
    percent: 0,
    history: [],
    employees: []
  });
  saveState();
  fullRender();
}

function addCategoryFromSettings() {
  state.items.push({
    id: uid(),
    name: "",
    percent: 0,
    history: [],
    employees: []
  });
  saveState();
  fullRender();
  renderSettings();

  setTimeout(() => {
    const lastNameInput = document.querySelector("#settingsList .setting-card:last-child .setting-name");
    if (lastNameInput) lastNameInput.focus();
  }, 0);
}

function saveEmployeeHistory(item) {
  const taskPrice = getTaskPrice(item);

  item.employees.forEach(emp => {
    ensureEmployeeShape(emp);
    const calc = calcEmployeeNumbers(item, emp);

    const record = {
      month: state.month,
      date: state.date,
      plan: num(emp.plan),
      done: num(emp.done),
      days: num(emp.days),
      advance: num(emp.advance),
      taskPrice: taskPrice,
      salary: calc.calculatedSalary,
      remaining: calc.remaining
    };

    const idx = emp.history.findIndex(x => x.date === state.date && x.month === state.month);
    if (idx >= 0) emp.history[idx] = record;
    else emp.history.push(record);
  });
}

function saveDayRecord() {
  if (!state.month) {
    alert("Avval oyni tanlang.");
    return;
  }
  if (!state.date) {
    alert("Avval sanani tanlang.");
    return;
  }
  if (!(num(state.income) > 0)) {
    alert("Avval tushum summasini kiriting.");
    return;
  }
  if (!state.items.length) {
    alert("Kamida bitta kategoriya qo'shing.");
    return;
  }

  state.items.forEach(item => {
    ensureItemShape(item);
    const amount = getCurrentCategoryAmount(item);

    const record = {
      month: state.month,
      date: state.date,
      income: num(state.income),
      percent: num(item.percent),
      amount: amount,
      usdRate: num(state.usdRate),
      amountUsd: num(state.usdRate) > 0 ? amount / num(state.usdRate) : 0
    };

    const existingIndex = item.history.findIndex(x => x.date === state.date && x.month === state.month);
    if (existingIndex >= 0) item.history[existingIndex] = record;
    else item.history.push(record);

    if ((item.name || "").trim().toLowerCase() === "oylik") {
      saveEmployeeHistory(item);
    }
  });

  saveState();
  fullRender();
  alert("Ma'lumot saqlandi.");
}

function renderCategoryHistory(item) {
  const history = [...item.history]
    .filter(h => !state.month || h.month === state.month)
    .sort((a,b) => (b.date || "").localeCompare(a.date || ""));

  if (!history.length) {
    historyList.innerHTML = '<div class="text-muted">Hozircha tarix yo‘q.</div>';
    return;
  }

  historyList.innerHTML = history.map(entry => `
    <div class="history-entry">
      <div class="history-date">Oy: ${formatMonth(entry.month)} | Sana: ${entry.date}</div>
      <div>Summa: <strong>${formatMoney(entry.amount)}</strong></div>
      <div>Dollar: <strong>${formatUsd(entry.amount, entry.usdRate)}</strong></div>
    </div>
  `).join("");
}

function openHistory(itemId) {
  const item = state.items.find(x => x.id === itemId);
  if (!item) return;

  ensureItemShape(item);
  historyTitle.textContent = (item.name || "Kategoriya") + " - Ko‘rish";
  renderCategoryHistory(item);

  if ((item.name || "").trim().toLowerCase() === "oylik") {
    activeSalaryCategoryId = item.id;
    salarySection.classList.remove("d-none");
    renderSalaryStats();
    renderEmployees();
  } else {
    activeSalaryCategoryId = null;
    salarySection.classList.add("d-none");
    employeeList.innerHTML = "";
  }

  historyModal.show();
}

function getActiveSalaryCategory() {
  if (!activeSalaryCategoryId) return null;
  const item = state.items.find(x => x.id === activeSalaryCategoryId);
  if (!item) return null;
  ensureItemShape(item);
  return item;
}

function renderSalaryStats() {
  const item = getActiveSalaryCategory();
  if (!item) {
    salaryMonthView.textContent = "-";
    salaryFundView.textContent = "0 so'm";
    totalDoneView.textContent = "0";
    taskPriceView.textContent = "0 so'm";
    return;
  }

  salaryMonthView.textContent = formatMonth(state.month);
  salaryFundView.textContent = formatMoney(getSalaryFund(item));
  totalDoneView.textContent = new Intl.NumberFormat("uz-UZ").format(getTotalDone(item));
  taskPriceView.textContent = formatMoney(getTaskPrice(item));
}

function createEmployeeCard(emp, item) {
  ensureEmployeeShape(emp);

  const fragment = employeeTemplate.content.cloneNode(true);
  const wrapper = fragment.firstElementChild;

  const nameInput = fragment.querySelector(".emp-name");
  const planInput = fragment.querySelector(".emp-plan");
  const doneInput = fragment.querySelector(".emp-done");
  const daysInput = fragment.querySelector(".emp-days");
  const advanceInput = fragment.querySelector(".emp-advance");
  const salaryView = fragment.querySelector(".emp-salary-view");
  const remainingView = fragment.querySelector(".emp-remaining-view");
  const ratioView = fragment.querySelector(".emp-ratio-view");
  const taskSalaryView = fragment.querySelector(".emp-tasksalary-view");
  const profileBtn = fragment.querySelector(".emp-profile-btn");

  nameInput.value = emp.name || "";
  planInput.value = emp.plan || "";
  doneInput.value = emp.done || "";
  daysInput.value = emp.days || "";
  advanceInput.value = emp.advance || "";

  const draw = () => {
    const calc = calcEmployeeNumbers(item, emp);
    salaryView.textContent = formatMoney(calc.calculatedSalary);
    remainingView.textContent = formatMoney(calc.remaining);
    ratioView.textContent = Math.round(calc.ratio * 100) + "%";
    taskSalaryView.textContent = formatMoney(calc.taskSalaryRaw);
  };
  draw();

  nameInput.addEventListener("input", e => {
    emp.name = e.target.value;
    saveState();
  });
  planInput.addEventListener("input", e => {
    emp.plan = num(e.target.value);
    saveState();
  });
  doneInput.addEventListener("input", e => {
    emp.done = num(e.target.value);
    saveState();
    renderSalaryStats();
    drawAllEmployeeCards();
  });
  daysInput.addEventListener("input", e => {
    emp.days = num(e.target.value);
    saveState();
    draw();
  });
  advanceInput.addEventListener("input", e => {
    emp.advance = num(e.target.value);
    saveState();
    draw();
  });
  profileBtn.addEventListener("click", () => openEmployeeProfile(emp.id));

  wrapper._drawCard = draw;
  return fragment;
}

function drawAllEmployeeCards() {
  employeeList.querySelectorAll(".employee-card").forEach(card => {
    if (typeof card._drawCard === "function") card._drawCard();
  });
}
function refreshEmployeeComputedViews() {
  drawAllEmployeeCards();
}
function renderEmployees() {
  const item = getActiveSalaryCategory();
  if (!item) {
    employeeList.innerHTML = "";
    employeeEmpty.style.display = "block";
    return;
  }
  employeeList.innerHTML = "";
  employeeEmpty.style.display = item.employees.length ? "none" : "block";
  item.employees.forEach(emp => employeeList.appendChild(createEmployeeCard(emp, item)));
}
function addEmployee() {
  const item = getActiveSalaryCategory();
  if (!item) return;

  item.employees.push({
    id: uid(),
    name: "",
    plan: 0,
    done: 0,
    days: 26,
    advance: 0,
    history: []
  });
  saveState();
  renderSalaryStats();
  renderEmployees();
}
function getEmployeeById(item, employeeId) {
  return item.employees.find(e => e.id === employeeId);
}
function openEmployeeProfile(employeeId) {
  const item = getActiveSalaryCategory();
  if (!item) return;
  const emp = getEmployeeById(item, employeeId);
  if (!emp) return;

  activeEmployeeId = employeeId;
  ensureEmployeeShape(emp);

  const calc = calcEmployeeNumbers(item, emp);
  employeeProfileTitle.textContent = (emp.name || "Hodim") + " - Profil";
  employeeProfileSummary.innerHTML = `
    <div class="profile-card">
      <div><strong>Oy:</strong> ${formatMonth(state.month)}</div>
      <div><strong>Reja:</strong> ${num(emp.plan)}</div>
      <div><strong>Bajardi:</strong> ${num(emp.done)}</div>
      <div><strong>Kelgan kun:</strong> ${num(emp.days)}</div>
      <div><strong>Avans:</strong> ${formatMoney(emp.advance)}</div>
      <div><strong>Hozirgi oyligi:</strong> ${formatMoney(calc.calculatedSalary)}</div>
      <div><strong>Qolgan:</strong> ${formatMoney(calc.remaining)}</div>
    </div>
  `;

  const history = [...emp.history]
    .filter(h => !state.month || h.month === state.month)
    .sort((a,b) => (b.date || "").localeCompare(a.date || ""));
  if (!history.length) {
    employeeProfileHistory.innerHTML = '<div class="text-muted">Hozircha tarix yo‘q.</div>';
  } else {
    employeeProfileHistory.innerHTML = history.map(row => `
      <div class="history-entry">
        <div class="history-date">Oy: ${formatMonth(row.month)} | Sana: ${row.date}</div>
        <div>Reja: <strong>${num(row.plan)}</strong></div>
        <div>Bajardi: <strong>${num(row.done)}</strong></div>
        <div>Kelgan kun: <strong>${num(row.days)}</strong></div>
        <div>1 vazifa narxi: <strong>${formatMoney(row.taskPrice)}</strong></div>
        <div>Oyligi: <strong>${formatMoney(row.salary)}</strong></div>
        <div>Avans: <strong>${formatMoney(row.advance)}</strong></div>
        <div>Qolgan: <strong>${formatMoney(row.remaining)}</strong></div>
      </div>
    `).join("");
  }
  employeeProfileModal.show();
}
function deleteActiveEmployee() {
  const item = getActiveSalaryCategory();
  if (!item || !activeEmployeeId) return;
  const emp = getEmployeeById(item, activeEmployeeId);
  if (!emp) return;
  if (!confirm(`${emp.name || "Hodim"} ni o‘chiramizmi?`)) return;

  item.employees = item.employees.filter(e => e.id !== activeEmployeeId);
  saveState();
  activeEmployeeId = null;
  employeeProfileModal.hide();
  renderSalaryStats();
  renderEmployees();
}
function openVedomost() {
  const item = getActiveSalaryCategory();
  if (!item) return;

  vedomostTableBody.innerHTML = "";
  vedomostEmpty.style.display = item.employees.length ? "none" : "block";

  let totalAdvance = 0;
  let totalRemaining = 0;
  item.employees.forEach((emp, index) => {
    ensureEmployeeShape(emp);
    const calc = calcEmployeeNumbers(item, emp);
    totalAdvance += num(emp.advance);
    totalRemaining += calc.remaining;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${emp.name || ""}</td>
      <td>${num(emp.plan)}</td>
      <td>${num(emp.done)}</td>
      <td>${num(emp.days)}</td>
      <td>${formatMoney(emp.advance)}</td>
      <td>${formatMoney(calc.calculatedSalary)}</td>
      <td>${formatMoney(calc.remaining)}</td>
    `;
    vedomostTableBody.appendChild(tr);
  });

  vedomostMonthView.textContent = formatMonth(state.month);
  vedomostFundView.textContent = formatMoney(getSalaryFund(item));
  vedomostAdvanceView.textContent = formatMoney(totalAdvance);
  vedomostRemainingView.textContent = formatMoney(totalRemaining);
  vedomostModal.show();
}
function exportVedomostToCsv() {
  const item = getActiveSalaryCategory();
  if (!item) return;
  const rows = [["Oy","Hodim","Reja","Bajardi","Kelgan kun","Avans","Hisoblangan oylik","Qolgan"]];
  item.employees.forEach(emp => {
    const calc = calcEmployeeNumbers(item, emp);
    rows.push([
      formatMonth(state.month),
      emp.name || "",
      num(emp.plan),
      num(emp.done),
      num(emp.days),
      Math.round(num(emp.advance)),
      Math.round(calc.calculatedSalary),
      Math.round(calc.remaining)
    ]);
  });

  const csv = "\uFEFF" + rows.map(r => r.join(";")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "vedomost.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function printVedomost() {
  const item = getActiveSalaryCategory();
  if (!item) return;

  let rows = "";
  item.employees.forEach((emp, index) => {
    const calc = calcEmployeeNumbers(item, emp);
    rows += `
      <tr>
        <td>${index + 1}</td>
        <td>${emp.name || ""}</td>
        <td>${num(emp.plan)}</td>
        <td>${num(emp.done)}</td>
        <td>${num(emp.days)}</td>
        <td>${formatMoney(emp.advance)}</td>
        <td>${formatMoney(calc.calculatedSalary)}</td>
        <td>${formatMoney(calc.remaining)}</td>
      </tr>
    `;
  });

  const printWindow = window.open("", "_blank");
  printWindow.document.write(`
    <html>
      <head>
        <title>Vedomost</title>
        <style>
          body{font-family:Arial,sans-serif;padding:20px;}
          h2{margin-bottom:10px;}
          p{margin:4px 0 12px;}
          table{border-collapse:collapse;width:100%;}
          th,td{border:1px solid #999;padding:8px;font-size:12px;text-align:left;}
          th{background:#f2f2f2;}
        </style>
      </head>
      <body>
        <h2>Vedomost</h2>
        <p>Oy: ${formatMonth(state.month)}</p>
        <p>Oylik fondi: ${formatMoney(getSalaryFund(item))}</p>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Hodim</th>
              <th>Reja</th>
              <th>Bajardi</th>
              <th>Kelgan kun</th>
              <th>Avans</th>
              <th>Hisoblangan oylik</th>
              <th>Qolgan</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function fullRender() {
  renderMetrics();
  renderSummary();
  renderItems();
  renderSalaryStats();
}

function render() {
  selectedMonth.value = state.month || "";
  selectedDate.value = state.date || "";
  incomeInput.value = state.income || "";
  usdRateInput.value = state.usdRate || "";
  if (topIncomeInput) topIncomeInput.value = state.metrics.topIncome || "";
  fullRender();
}

followersInput.addEventListener("input", e => {
  state.metrics.followers = num(e.target.value);
  saveState();
});
clicksInput.addEventListener("input", e => {
  state.metrics.clicks = num(e.target.value);
  saveState();
});
qualityLeadInput.addEventListener("input", e => {
  state.metrics.qualityLead = num(e.target.value);
  saveState();
  renderMetrics();
});
buyersInput.addEventListener("input", e => {
  state.metrics.buyers = num(e.target.value);
  saveState();
  renderMetrics();
});

topIncomeInput.addEventListener("input", e => {
  state.metrics.topIncome = num(e.target.value);
  syncIncomeFromTop();
  saveState();
  fullRender();
});

incomeInput.addEventListener("input", e => {
  state.income = num(e.target.value);
  syncTopFromIncome();
  saveState();
  fullRender();
});

usdRateInput.addEventListener("input", e => {
  state.usdRate = num(e.target.value);
  saveState();
});
selectedDate.addEventListener("change", e => {
  state.date = e.target.value;
  saveState();
});
selectedMonth.addEventListener("change", e => {
  state.month = e.target.value;
  saveState();
  renderSalaryStats();
});

addItemBtn.addEventListener("click", addCategory);
addCategoryInSettingsBtn.addEventListener("click", addCategoryFromSettings);
saveDayBtn.addEventListener("click", saveDayRecord);

settingsBtn.addEventListener("click", () => {
  renderSettings();
  settingsModal.show();
  setTimeout(() => renderSettings(), 0);
});

addEmployeeBtn.addEventListener("click", addEmployee);
vedomostBtn.addEventListener("click", openVedomost);
deleteEmployeeBtn.addEventListener("click", deleteActiveEmployee);
printVedomostBtn.addEventListener("click", printVedomost);
excelVedomostBtn.addEventListener("click", exportVedomostToCsv);

resetBtn.addEventListener("click", () => {
  if (!confirm("Hamma ma'lumotlarni tozalaymizmi?")) return;
  localStorage.removeItem(STORAGE_KEY);
  state = {
    month: currentMonthDefault,
    date: currentDateDefault,
    income: 0,
    usdRate: 12600,
    metrics: {
      followers: 0,
      clicks: 0,
      qualityLead: 0,
      buyers: 0,
      topIncome: 0
    },
    items: []
  };
  activeSalaryCategoryId = null;
  activeEmployeeId = null;
  render();
  renderSettings();
  employeeList.innerHTML = "";
  historyList.innerHTML = "";
});

loadState();
state.items.forEach(ensureItemShape);
if (!state.metrics.topIncome) state.metrics.topIncome = state.income;
syncIncomeFromTop();
render();
renderSettings();

