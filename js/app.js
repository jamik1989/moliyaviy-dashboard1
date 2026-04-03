const STORAGE_KEY = "alishera-dashboard-stable-v1";

const selectedDate = document.getElementById("selectedDate");
const selectedPeriod = document.getElementById("selectedPeriod");
const followersInput = document.getElementById("followersInput");
const clicksInput = document.getElementById("clicksInput");
const qualityLeadInput = document.getElementById("qualityLeadInput");
const buyersView = document.getElementById("buyersView");
const conversionView = document.getElementById("conversionView");
const avgCheckView = document.getElementById("avgCheckView");
const incomeViewTop = document.getElementById("incomeViewTop");

const addItemBtn = document.getElementById("addItemBtn");
const saveDayBtn = document.getElementById("saveDayBtn");
const settingsBtn = document.getElementById("settingsBtn");
const monitoringBtn = document.getElementById("monitoringBtn");
const resetBtn = document.getElementById("resetBtn");

const tariffSalesContainer = document.getElementById("tariffSalesContainer");
const itemsContainer = document.getElementById("itemsContainer");
const emptyState = document.getElementById("emptyState");
const remainingView = document.getElementById("remainingView");

const itemTemplate = document.getElementById("itemTemplate");
const settingTemplate = document.getElementById("settingTemplate");
const tariffSettingTemplate = document.getElementById("tariffSettingTemplate");
const employeeSettingTemplate = document.getElementById("employeeSettingTemplate");
const tariffSalesTemplate = document.getElementById("tariffSalesTemplate");
const employeeTemplate = document.getElementById("employeeTemplate");

const settingsList = document.getElementById("settingsList");
const settingsEmpty = document.getElementById("settingsEmpty");
const addCategoryInSettingsBtn = document.getElementById("addCategoryInSettingsBtn");
const addTariffBtn = document.getElementById("addTariffBtn");
const tariffSettingsList = document.getElementById("tariffSettingsList");
const addEmployeeSettingBtn = document.getElementById("addEmployeeSettingBtn");
const employeeSettingsList = document.getElementById("employeeSettingsList");

const historyTitle = document.getElementById("historyTitle");
const historyList = document.getElementById("historyList");

const salarySection = document.getElementById("salarySection");
const salaryMonthView = document.getElementById("salaryMonthView");
const salaryFundView = document.getElementById("salaryFundView");
const taskPriceView = document.getElementById("taskPriceView");
const employeeSelectForSalary = document.getElementById("employeeSelectForSalary");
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
const vedomostRemainingView = document.getElementById("vedomostRemainingView");
const vedomostTableBody = document.getElementById("vedomostTableBody");
const vedomostEmpty = document.getElementById("vedomostEmpty");
const printVedomostBtn = document.getElementById("printVedomostBtn");
const excelVedomostBtn = document.getElementById("excelVedomostBtn");

const monitorDatePeriod = document.getElementById("monitorDatePeriod");
const monitorConversion = document.getElementById("monitorConversion");
const monitorAvgCheck = document.getElementById("monitorAvgCheck");
const monitorIncome = document.getElementById("monitorIncome");
const monitorPremiumValue = document.getElementById("monitorPremiumValue");
const monitorVipValue = document.getElementById("monitorVipValue");
const monitorPremiumBar = document.getElementById("monitorPremiumBar");
const monitorVipBar = document.getElementById("monitorVipBar");
const monitorBars = document.getElementById("monitorBars");

const settingsModal = new bootstrap.Modal(document.getElementById("settingsModal"));
const monitoringModal = new bootstrap.Modal(document.getElementById("monitoringModal"));
const historyModal = new bootstrap.Modal(document.getElementById("historyModal"));
const vedomostModal = new bootstrap.Modal(document.getElementById("vedomostModal"));
const employeeProfileModal = new bootstrap.Modal(document.getElementById("employeeProfileModal"));

let activeSalaryCategoryId = null;
let activeEmployeeId = null;

const now = new Date();
const currentDateDefault = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

let state = {
  date: currentDateDefault,
  period: "day",
  metrics: {
    followers: 0,
    clicks: 0,
    qualityLead: 0
  },
  tariffs: [
    { id: uid(), name: "Premium", price: 2400000, soldCount: 0 },
    { id: uid(), name: "VIP", price: 2900000, soldCount: 0 }
  ],
  items: [],
  employeeSettings: []
};

function uid() {
  return Date.now().toString() + Math.random().toString(16).slice(2);
}

function num(v) {
  return Number(v) || 0;
}

function parseFormattedNumber(value) {
  return num(String(value ?? "").replace(/[^\d]/g, ""));
}

function formatNumberSpaces(value) {
  const n = Math.round(num(value));
  if (!n) return "0";
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function formatPlainNumber(value) {
  return formatNumberSpaces(value);
}

function formatMoney(value) {
  return `${formatNumberSpaces(value)} so'm`;
}

function formatPeriodLabel() {
  const map = {
    day: "Kunlik",
    week: "Haftalik",
    month: "Oylik"
  };
  return `${state.date || "-"} / ${map[state.period] || "-"}`;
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
      date: parsed.date || currentDateDefault,
      period: parsed.period || "day",
      metrics: {
        followers: num(parsed.metrics?.followers),
        clicks: num(parsed.metrics?.clicks),
        qualityLead: num(parsed.metrics?.qualityLead)
      },
      tariffs: Array.isArray(parsed.tariffs) && parsed.tariffs.length
        ? parsed.tariffs
        : [
            { id: uid(), name: "Premium", price: 2400000, soldCount: 0 },
            { id: uid(), name: "VIP", price: 2900000, soldCount: 0 }
          ],
      items: Array.isArray(parsed.items) ? parsed.items : [],
      employeeSettings: Array.isArray(parsed.employeeSettings) ? parsed.employeeSettings : []
    };
  } catch (e) {
    console.error(e);
  }
}

function ensureItemShape(item) {
  if (!Array.isArray(item.history)) item.history = [];
  if (!Array.isArray(item.employees)) item.employees = [];
  if (typeof item.name !== "string") item.name = "";
  item.amount = num(item.amount);
}

function ensureTariffShape(t) {
  if (typeof t.name !== "string") t.name = "";
  t.price = num(t.price);
  t.soldCount = num(t.soldCount);
}

function ensureEmployeeSettingShape(e) {
  if (typeof e.fullName !== "string") e.fullName = "";
  if (typeof e.role !== "string") e.role = "";
  e.salary = num(e.salary);
}

function ensureEmployeeShape(emp) {
  if (!Array.isArray(emp.history)) emp.history = [];
  emp.plan = num(emp.plan);
  emp.done = num(emp.done);
  emp.days = num(emp.days);
  emp.advance = num(emp.advance);
}

function getTariffRevenue(tariff) {
  return num(tariff.price) * num(tariff.soldCount);
}

function getTotalRevenue() {
  return state.tariffs.reduce((sum, t) => sum + getTariffRevenue(t), 0);
}

function getTotalSold() {
  return state.tariffs.reduce((sum, t) => sum + num(t.soldCount), 0);
}

function getAverageCheck() {
  const totalSold = getTotalSold();
  if (totalSold <= 0) return 0;
  return getTotalRevenue() / totalSold;
}

function getConversion() {
  const leads = num(state.metrics.qualityLead);
  const buyers = getTotalSold();
  if (leads <= 0) return 0;
  return (buyers / leads) * 100;
}

function getTotalDeduction() {
  return state.items.reduce((sum, item) => sum + num(item.amount), 0);
}

function getOverallRemaining() {
  return getTotalRevenue() - getTotalDeduction();
}

function getEmployeeSettingById(id) {
  return state.employeeSettings.find(e => e.id === id);
}

function getSalaryFund(item) {
  return num(item.amount);
}

function getDaysRatio(days) {
  const d = Math.max(0, Math.min(26, num(days)));
  return d / 26;
}

function getTaskPrice(item) {
  if (!item || !Array.isArray(item.employees) || !item.employees.length) return 0;

  const prices = item.employees
    .map(emp => {
      const setting = getEmployeeSettingById(emp.settingId) || { salary: 0 };
      const plan = num(emp.plan);
      const salary = num(setting.salary);
      if (plan <= 0 || salary <= 0) return 0;
      return salary / plan;
    })
    .filter(v => v > 0);

  if (!prices.length) return 0;
  return prices.reduce((a, b) => a + b, 0) / prices.length;
}

function calcEmployeeNumbers(item, emp) {
  ensureEmployeeShape(emp);
  const setting = getEmployeeSettingById(emp.settingId) || { salary: 0 };

  const salary = num(setting.salary);
  const plan = num(emp.plan);
  const done = num(emp.done);
  const days = num(emp.days || 26);
  const advance = num(emp.advance);
  const ratio = getDaysRatio(days);

  let oneTaskPrice = 0;
  if (salary > 0 && plan > 0) {
    oneTaskPrice = salary / plan;
  }

  const taskSalaryRaw = oneTaskPrice * done;
  const calculatedBeforeAdvance = taskSalaryRaw * ratio;
  const calculatedSalary = Math.max(calculatedBeforeAdvance, 0);
  const remaining = Math.max(calculatedSalary - advance, 0);

  return {
    taskPrice: oneTaskPrice,
    ratio,
    taskSalaryRaw,
    calculatedSalary,
    remaining
  };
}

function attachStableNumericInput(input, getValue, setValue, afterChange, mode = "plain") {
  const paint = () => {
    const v = getValue();
    if (!v) {
      input.value = "";
      return;
    }
    input.value = mode === "money" ? formatMoney(v) : formatPlainNumber(v);
  };

  paint();

  input.addEventListener("focus", () => {
    input.dataset.typing = "1";
    const v = getValue();
    input.value = v ? String(v) : "";
    requestAnimationFrame(() => {
      try {
        input.setSelectionRange(input.value.length, input.value.length);
      } catch {}
    });
  });

  input.addEventListener("input", e => {
    const rawText = String(e.target.value || "").replace(/[^\d]/g, "");
    const raw = rawText ? Number(rawText) : 0;
    setValue(raw);
    saveState();
    if (afterChange) afterChange();
  });

  input.addEventListener("blur", () => {
    input.dataset.typing = "0";
    paint();
  });
}

function renderTop() {
  selectedDate.value = state.date || "";
  selectedPeriod.value = state.period || "day";
  buyersView.textContent = formatPlainNumber(getTotalSold());
  conversionView.textContent = `${getConversion().toFixed(2)}%`;
  avgCheckView.textContent = formatMoney(getAverageCheck());
  incomeViewTop.textContent = formatMoney(getTotalRevenue());
  remainingView.textContent = formatMoney(getOverallRemaining());
}

function renderKpiInputs() {
  if (document.activeElement !== followersInput && followersInput.dataset.typing !== "1") {
    followersInput.value = state.metrics.followers ? formatPlainNumber(state.metrics.followers) : "";
  }
  if (document.activeElement !== clicksInput && clicksInput.dataset.typing !== "1") {
    clicksInput.value = state.metrics.clicks ? formatPlainNumber(state.metrics.clicks) : "";
  }
  if (document.activeElement !== qualityLeadInput && qualityLeadInput.dataset.typing !== "1") {
    qualityLeadInput.value = state.metrics.qualityLead ? formatPlainNumber(state.metrics.qualityLead) : "";
  }
}

function renderTariffSales() {
  tariffSalesContainer.innerHTML = "";
  state.tariffs.forEach(tariff => {
    ensureTariffShape(tariff);
    const fragment = tariffSalesTemplate.content.cloneNode(true);
    fragment.querySelector(".tariff-sale-name").textContent = tariff.name || "Tarif";
    const countInput = fragment.querySelector(".tariff-sale-count");

    attachStableNumericInput(
      countInput,
      () => tariff.soldCount,
      v => { tariff.soldCount = v; },
      () => {
        renderTop();
        renderMonitoring();
      },
      "plain"
    );

    tariffSalesContainer.appendChild(fragment);
  });
}

function renderItems() {
  itemsContainer.innerHTML = "";
  emptyState.style.display = state.items.length ? "none" : "block";

  state.items.forEach(item => {
    ensureItemShape(item);
    const fragment = itemTemplate.content.cloneNode(true);

    fragment.querySelector(".item-name-view").textContent = item.name || "Nomsiz kategoriya";

    const amountInput = fragment.querySelector(".item-amount-input");
    const removeBtn = fragment.querySelector(".remove-btn");
    const viewBtn = fragment.querySelector(".view-btn");

    attachStableNumericInput(
      amountInput,
      () => item.amount,
      v => { item.amount = v; },
      () => {
        renderTop();
        renderMonitoring();
      },
      "plain"
    );

    removeBtn.addEventListener("click", () => {
      state.items = state.items.filter(x => x.id !== item.id);
      saveState();
      fullRender();
      renderSettings();
    });

    viewBtn.addEventListener("click", () => openHistory(item.id));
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
    const removeBtn = fragment.querySelector(".setting-remove-btn");

    nameInput.value = item.name || "";

    nameInput.addEventListener("input", e => {
      item.name = e.target.value;
      saveState();
      renderItems();
    });

    removeBtn.addEventListener("click", () => {
      state.items = state.items.filter(x => x.id !== item.id);
      saveState();
      fullRender();
      renderSettings();
    });

    settingsList.appendChild(fragment);
  });

  renderTariffSettings();
  renderEmployeeSettings();
  renderEmployeeSelect();
}

function renderTariffSettings() {
  tariffSettingsList.innerHTML = "";
  state.tariffs.forEach(tariff => {
    ensureTariffShape(tariff);
    const fragment = tariffSettingTemplate.content.cloneNode(true);
    const nameInput = fragment.querySelector(".tariff-name");
    const priceInput = fragment.querySelector(".tariff-price");
    const removeBtn = fragment.querySelector(".tariff-remove-btn");

    nameInput.value = tariff.name || "";

    nameInput.addEventListener("input", e => {
      tariff.name = e.target.value;
      saveState();
      renderTariffSales();
      renderMonitoring();
    });

    attachStableNumericInput(
      priceInput,
      () => tariff.price,
      v => { tariff.price = v; },
      () => {
        fullRender();
      },
      "money"
    );

    removeBtn.addEventListener("click", () => {
      state.tariffs = state.tariffs.filter(x => x.id !== tariff.id);
      saveState();
      fullRender();
      renderSettings();
    });

    tariffSettingsList.appendChild(fragment);
  });
}

function renderEmployeeSettings() {
  employeeSettingsList.innerHTML = "";
  state.employeeSettings.forEach(emp => {
    ensureEmployeeSettingShape(emp);
    const fragment = employeeSettingTemplate.content.cloneNode(true);
    const nameInput = fragment.querySelector(".es-name");
    const roleInput = fragment.querySelector(".es-role");
    const salaryInput = fragment.querySelector(".es-salary");
    const removeBtn = fragment.querySelector(".es-remove-btn");

    nameInput.value = emp.fullName || "";
    roleInput.value = emp.role || "";

    nameInput.addEventListener("input", e => {
      emp.fullName = e.target.value;
      saveState();
      renderEmployeeSelect();
      renderEmployees();
    });

    roleInput.addEventListener("input", e => {
      emp.role = e.target.value;
      saveState();
      renderEmployeeSelect();
      renderEmployees();
    });

    attachStableNumericInput(
      salaryInput,
      () => emp.salary,
      v => { emp.salary = v; },
      () => {
        renderEmployees();
        renderSalaryStats();
      },
      "money"
    );

    removeBtn.addEventListener("click", () => {
      state.employeeSettings = state.employeeSettings.filter(x => x.id !== emp.id);
      state.items.forEach(item => {
        item.employees = item.employees.filter(x => x.settingId !== emp.id);
      });
      saveState();
      fullRender();
      renderSettings();
    });

    employeeSettingsList.appendChild(fragment);
  });
}

function renderEmployeeSelect() {
  employeeSelectForSalary.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Hodim tanlang";
  employeeSelectForSalary.appendChild(placeholder);

  state.employeeSettings.forEach(emp => {
    const option = document.createElement("option");
    option.value = emp.id;
    option.textContent = `${emp.fullName || "Nomsiz"}${emp.role ? " - " + emp.role : ""}`;
    employeeSelectForSalary.appendChild(option);
  });
}

function addCategory() {
  state.items.push({
    id: uid(),
    name: "",
    amount: 0,
    history: [],
    employees: []
  });
  saveState();
  fullRender();
  renderSettings();
}

function addTariff() {
  state.tariffs.push({
    id: uid(),
    name: "",
    price: 0,
    soldCount: 0
  });
  saveState();
  fullRender();
  renderSettings();
}

function addEmployeeSetting() {
  state.employeeSettings.push({
    id: uid(),
    fullName: "",
    role: "",
    salary: 0
  });
  saveState();
  renderSettings();
}

function saveEmployeeHistory(item) {
  item.employees.forEach(emp => {
    const calc = calcEmployeeNumbers(item, emp);
    const record = {
      date: state.date,
      period: state.period,
      plan: num(emp.plan),
      done: num(emp.done),
      days: num(emp.days),
      advance: num(emp.advance),
      taskPrice: calc.taskPrice,
      salary: calc.calculatedSalary,
      remaining: calc.remaining
    };
    const idx = emp.history.findIndex(x => x.date === state.date && x.period === state.period);
    if (idx >= 0) emp.history[idx] = record;
    else emp.history.push(record);
  });
}

function saveDayRecord() {
  if (!state.date) {
    alert("Avval sanani tanlang.");
    return;
  }
  if (!(getTotalRevenue() > 0)) {
    alert("Avval tariflar bo'yicha tushumni kiriting.");
    return;
  }

  state.items.forEach(item => {
    const record = {
      date: state.date,
      period: state.period,
      income: getTotalRevenue(),
      amount: num(item.amount)
    };

    const existingIndex = item.history.findIndex(x => x.date === state.date && x.period === state.period);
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
  const history = [...item.history].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  if (!history.length) {
    historyList.innerHTML = '<div class="text-muted">Hozircha tarix yo‘q.</div>';
    return;
  }

  historyList.innerHTML = history.map(entry => `
    <div class="history-entry">
      <div class="history-date">Sana: ${entry.date} | Period: ${entry.period}</div>
      <div>Summa: <strong>${formatMoney(entry.amount)}</strong></div>
    </div>
  `).join("");
}

function openHistory(itemId) {
  const item = state.items.find(x => x.id === itemId);
  if (!item) return;

  historyTitle.textContent = `${item.name || "Kategoriya"} - Ko‘rish`;
  renderCategoryHistory(item);

  if ((item.name || "").trim().toLowerCase() === "oylik") {
    activeSalaryCategoryId = item.id;
    salarySection.classList.remove("d-none");
    renderSalaryStats();
    renderEmployeeSelect();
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
  return state.items.find(x => x.id === activeSalaryCategoryId) || null;
}

function renderSalaryStats() {
  const item = getActiveSalaryCategory();
  if (!item) {
    salaryMonthView.textContent = "-";
    salaryFundView.textContent = "0 so'm";
    taskPriceView.textContent = "0 so'm";
    return;
  }

  salaryMonthView.textContent = formatPeriodLabel();
  salaryFundView.textContent = formatMoney(getSalaryFund(item));
  taskPriceView.textContent = formatMoney(getTaskPrice(item));
}

function createEmployeeCard(emp, item) {
  ensureEmployeeShape(emp);
  const setting = getEmployeeSettingById(emp.settingId) || { fullName: "", role: "", salary: 0 };

  const fragment = employeeTemplate.content.cloneNode(true);
  const wrapper = fragment.firstElementChild;

  const nameView = fragment.querySelector(".emp-name-view");
  const roleView = fragment.querySelector(".emp-role-view");
  const baseView = fragment.querySelector(".emp-base-view");
  const planInput = fragment.querySelector(".emp-plan");
  const doneInput = fragment.querySelector(".emp-done");
  const daysInput = fragment.querySelector(".emp-days");
  const advanceInput = fragment.querySelector(".emp-advance");
  const salaryView = fragment.querySelector(".emp-salary-view");
  const remainingView = fragment.querySelector(".emp-remaining-view");
  const taskSalaryView = fragment.querySelector(".emp-tasksalary-view");
  const profileBtn = fragment.querySelector(".emp-profile-btn");
  const removeBtn = fragment.querySelector(".emp-remove-btn");

  nameView.textContent = setting.fullName || "";
  roleView.textContent = setting.role || "";
  baseView.textContent = formatMoney(setting.salary || 0);

  const draw = () => {
    const calc = calcEmployeeNumbers(item, emp);
    salaryView.textContent = formatMoney(calc.calculatedSalary);
    remainingView.textContent = formatMoney(calc.remaining);
    taskSalaryView.textContent = formatMoney(calc.taskPrice);
  };

  attachStableNumericInput(
    planInput,
    () => emp.plan,
    v => { emp.plan = v; },
    () => {},
    "plain"
  );

  attachStableNumericInput(
    doneInput,
    () => emp.done,
    v => { emp.done = v; },
    () => {
      renderSalaryStats();
      drawAllEmployeeCards();
    },
    "plain"
  );

  attachStableNumericInput(
    daysInput,
    () => emp.days,
    v => { emp.days = v; },
    () => {
      draw();
    },
    "plain"
  );

  attachStableNumericInput(
    advanceInput,
    () => emp.advance,
    v => { emp.advance = v; },
    () => {
      draw();
    },
    "money"
  );

  profileBtn.addEventListener("click", () => openEmployeeProfile(emp.settingId));
  removeBtn.addEventListener("click", () => {
    item.employees = item.employees.filter(x => x.settingId !== emp.settingId);
    saveState();
    renderEmployees();
    renderSalaryStats();
  });

  draw();
  wrapper._drawCard = draw;
  return fragment;
}

function drawAllEmployeeCards() {
  employeeList.querySelectorAll(".employee-card").forEach(card => {
    if (typeof card._drawCard === "function") card._drawCard();
  });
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

function addEmployeeToSalary() {
  const item = getActiveSalaryCategory();
  if (!item) return;

  const selectedId = employeeSelectForSalary.value;
  if (!selectedId) {
    alert("Avval hodim tanlang.");
    return;
  }

  const exists = item.employees.some(x => x.settingId === selectedId);
  if (exists) {
    alert("Bu hodim allaqachon qo'shilgan.");
    return;
  }

  item.employees.push({
    settingId: selectedId,
    plan: 0,
    done: 0,
    days: 26,
    advance: 0,
    history: []
  });

  saveState();
  renderEmployees();
  renderSalaryStats();
}

function openEmployeeProfile(settingId) {
  const item = getActiveSalaryCategory();
  if (!item) return;

  const emp = item.employees.find(x => x.settingId === settingId);
  const setting = getEmployeeSettingById(settingId);
  if (!emp || !setting) return;

  activeEmployeeId = settingId;
  const calc = calcEmployeeNumbers(item, emp);

  employeeProfileTitle.textContent = `${setting.fullName || "Hodim"} - Profil`;
  employeeProfileSummary.innerHTML = `
    <div class="profile-card">
      <div><strong>Lavozimi:</strong> ${setting.role || ""}</div>
      <div><strong>Bazaviy oyligi:</strong> ${formatMoney(setting.salary || 0)}</div>
      <div><strong>Reja:</strong> ${formatPlainNumber(emp.plan)}</div>
      <div><strong>Bajardi:</strong> ${formatPlainNumber(emp.done)}</div>
      <div><strong>Kelgan kun:</strong> ${formatPlainNumber(emp.days)}</div>
      <div><strong>Avans:</strong> ${formatMoney(emp.advance)}</div>
      <div><strong>Hisoblangan oyligi:</strong> ${formatMoney(calc.calculatedSalary)}</div>
      <div><strong>Qolgan:</strong> ${formatMoney(calc.remaining)}</div>
    </div>
  `;

  const history = [...emp.history].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  if (!history.length) {
    employeeProfileHistory.innerHTML = '<div class="text-muted">Hozircha tarix yo‘q.</div>';
  } else {
    employeeProfileHistory.innerHTML = history.map(row => `
      <div class="history-entry">
        <div class="history-date">Sana: ${row.date} | Period: ${row.period}</div>
        <div>Reja: <strong>${formatPlainNumber(row.plan)}</strong></div>
        <div>Bajardi: <strong>${formatPlainNumber(row.done)}</strong></div>
        <div>Kelgan kun: <strong>${formatPlainNumber(row.days)}</strong></div>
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

  item.employees = item.employees.filter(x => x.settingId !== activeEmployeeId);
  saveState();
  activeEmployeeId = null;
  employeeProfileModal.hide();
  renderEmployees();
  renderSalaryStats();
}

function openVedomost() {
  const item = getActiveSalaryCategory();
  if (!item) return;

  vedomostTableBody.innerHTML = "";
  vedomostEmpty.style.display = item.employees.length ? "none" : "block";

  let totalRemaining = 0;
  item.employees.forEach((emp, index) => {
    const setting = getEmployeeSettingById(emp.settingId) || { fullName: "", role: "", salary: 0 };
    const calc = calcEmployeeNumbers(item, emp);
    totalRemaining += calc.remaining;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${setting.fullName || ""}</td>
      <td>${setting.role || ""}</td>
      <td>${formatMoney(setting.salary || 0)}</td>
      <td>${formatPlainNumber(emp.plan)}</td>
      <td>${formatPlainNumber(emp.done)}</td>
      <td>${formatPlainNumber(emp.days)}</td>
      <td>${formatMoney(emp.advance)}</td>
      <td>${formatMoney(calc.calculatedSalary)}</td>
      <td>${formatMoney(calc.remaining)}</td>
    `;
    vedomostTableBody.appendChild(tr);
  });

  vedomostMonthView.textContent = formatPeriodLabel();
  vedomostFundView.textContent = formatMoney(getSalaryFund(item));
  vedomostRemainingView.textContent = formatMoney(totalRemaining);
  vedomostModal.show();
}

function exportVedomostToCsv() {
  const item = getActiveSalaryCategory();
  if (!item) return;

  const rows = [["Period","Hodim","Lavozim","Baza oylik","Reja","Bajardi","Kelgan kun","Avans","Hisoblangan oylik","Qolgan"]];
  item.employees.forEach(emp => {
    const setting = getEmployeeSettingById(emp.settingId) || { fullName: "", role: "", salary: 0 };
    const calc = calcEmployeeNumbers(item, emp);
    rows.push([
      formatPeriodLabel(),
      setting.fullName || "",
      setting.role || "",
      Math.round(num(setting.salary)),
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
    const setting = getEmployeeSettingById(emp.settingId) || { fullName: "", role: "", salary: 0 };
    const calc = calcEmployeeNumbers(item, emp);
    rows += `
      <tr>
        <td>${index + 1}</td>
        <td>${setting.fullName || ""}</td>
        <td>${setting.role || ""}</td>
        <td>${formatMoney(setting.salary || 0)}</td>
        <td>${formatPlainNumber(emp.plan)}</td>
        <td>${formatPlainNumber(emp.done)}</td>
        <td>${formatPlainNumber(emp.days)}</td>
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
        <p>Period: ${formatPeriodLabel()}</p>
        <p>Oylik fondi: ${formatMoney(getSalaryFund(item))}</p>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Hodim</th>
              <th>Lavozim</th>
              <th>Baza oylik</th>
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

function renderMonitoring() {
  const totalRevenue = getTotalRevenue();
  const premium = state.tariffs.find(t => (t.name || "").trim().toLowerCase() === "premium");
  const vip = state.tariffs.find(t => (t.name || "").trim().toLowerCase() === "vip");
  const premiumRevenue = premium ? getTariffRevenue(premium) : 0;
  const vipRevenue = vip ? getTariffRevenue(vip) : 0;

  monitorDatePeriod.textContent = formatPeriodLabel();
  monitorConversion.textContent = `${getConversion().toFixed(2)}%`;
  monitorAvgCheck.textContent = formatMoney(getAverageCheck());
  monitorIncome.textContent = formatMoney(totalRevenue);
  monitorPremiumValue.textContent = formatMoney(premiumRevenue);
  monitorVipValue.textContent = formatMoney(vipRevenue);

  const maxTariff = Math.max(premiumRevenue, vipRevenue, 1);
  monitorPremiumBar.style.width = `${(premiumRevenue / maxTariff) * 100}%`;
  monitorVipBar.style.width = `${(vipRevenue / maxTariff) * 100}%`;

  const metrics = [
    { label: "Konversiya %", value: getConversion(), max: 100, kind: "percent" },
    { label: "O‘rtacha chek", value: getAverageCheck(), max: Math.max(getAverageCheck(), totalRevenue, 1), kind: "money" },
    { label: "Tushum", value: totalRevenue, max: Math.max(totalRevenue, 1), kind: "money" },
    { label: "Premium tushum", value: premiumRevenue, max: Math.max(totalRevenue, 1), kind: "money" },
    { label: "VIP tushum", value: vipRevenue, max: Math.max(totalRevenue, 1), kind: "money" }
  ];

  monitorBars.innerHTML = metrics.map(m => {
    const width = m.max > 0 ? (m.value / m.max) * 100 : 0;
    const display = m.kind === "percent" ? `${m.value.toFixed(2)}%` : formatMoney(m.value);
    return `
      <div class="monitor-bar-row">
        <div>${m.label}</div>
        <div class="monitor-track"><div class="monitor-fill" style="width:${width}%"></div></div>
        <div><strong>${display}</strong></div>
      </div>
    `;
  }).join("");
}

function fullRender() {
  renderTop();
  renderKpiInputs();
  renderTariffSales();
  renderItems();
  renderSalaryStats();
  renderMonitoring();
}

function render() {
  fullRender();
}

selectedDate.addEventListener("change", e => {
  state.date = e.target.value;
  saveState();
  fullRender();
});

selectedPeriod.addEventListener("change", e => {
  state.period = e.target.value;
  saveState();
  fullRender();
});

attachStableNumericInput(
  followersInput,
  () => state.metrics.followers,
  v => { state.metrics.followers = v; },
  () => {},
  "plain"
);

attachStableNumericInput(
  clicksInput,
  () => state.metrics.clicks,
  v => { state.metrics.clicks = v; },
  () => {},
  "plain"
);

attachStableNumericInput(
  qualityLeadInput,
  () => state.metrics.qualityLead,
  v => { state.metrics.qualityLead = v; },
  () => {
    renderTop();
    renderMonitoring();
  },
  "plain"
);

addItemBtn.addEventListener("click", addCategory);
addCategoryInSettingsBtn.addEventListener("click", addCategory);
addTariffBtn.addEventListener("click", addTariff);
addEmployeeSettingBtn.addEventListener("click", addEmployeeSetting);
addEmployeeBtn.addEventListener("click", addEmployeeToSalary);
saveDayBtn.addEventListener("click", saveDayRecord);

settingsBtn.addEventListener("click", () => {
  renderSettings();
  settingsModal.show();
});

monitoringBtn.addEventListener("click", () => {
  renderMonitoring();
  monitoringModal.show();
});

vedomostBtn.addEventListener("click", openVedomost);
deleteEmployeeBtn.addEventListener("click", deleteActiveEmployee);
printVedomostBtn.addEventListener("click", printVedomost);
excelVedomostBtn.addEventListener("click", exportVedomostToCsv);

resetBtn.addEventListener("click", () => {
  if (!confirm("Hamma ma'lumotlarni tozalaymizmi?")) return;

  localStorage.removeItem(STORAGE_KEY);
  state = {
    date: currentDateDefault,
    period: "day",
    metrics: {
      followers: 0,
      clicks: 0,
      qualityLead: 0
    },
    tariffs: [
      { id: uid(), name: "Premium", price: 2400000, soldCount: 0 },
      { id: uid(), name: "VIP", price: 2900000, soldCount: 0 }
    ],
    items: [],
    employeeSettings: []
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
state.tariffs.forEach(ensureTariffShape);
state.employeeSettings.forEach(ensureEmployeeSettingShape);
render();
renderSettings();