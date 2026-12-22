/* =====================================
   CHURCHCOUNT - VERSION 1.3
   ATTENDANCE MANAGEMENT SYSTEM
===================================== */

// 1. GET HTML ELEMENTS

const menInput = document.getElementById("men");
const womenInput = document.getElementById("women");
const childrenInput = document.getElementById("children");
const visitorsInput = document.getElementById("visitors");

const communionMenInput = document.getElementById("communionMen");
const communionWomenInput = document.getElementById("communionWomen");

const communionDay = document.getElementById("communionDay");
const communionSection = document.getElementById("communionSection");

const serviceType = document.getElementById("serviceType");
const serviceDate = document.getElementById("serviceDate");

const calculatedTotal = document.getElementById("calculatedTotal");
const calculatedCommunion = document.getElementById("calculatedCommunion");

const totalAttendance = document.getElementById("totalAttendance");
const totalCommunion = document.getElementById("totalCommunion");
const totalServices = document.getElementById("totalServices");
const averageAttendance = document.getElementById("averageAttendance");

const saveButton = document.getElementById("saveRecord");
const cancelEditButton = document.getElementById("cancelEdit");
const historyList = document.getElementById("historyList");

// REPORT ELEMENTS

const reportPeriod = document.getElementById("reportPeriod");
const monthlyFilter = document.getElementById("monthlyFilter");
const yearlyFilter = document.getElementById("yearlyFilter");

const reportMonth = document.getElementById("reportMonth");
const reportYear = document.getElementById("reportYear");
const reportService = document.getElementById("reportService");

const reportTitle = document.getElementById("reportTitle");

const reportAttendance = document.getElementById("reportAttendance");
const reportCommunion = document.getElementById("reportCommunion");
const reportServices = document.getElementById("reportServices");
const reportAverage = document.getElementById("reportAverage");

const reportMen = document.getElementById("reportMen");
const reportWomen = document.getElementById("reportWomen");
const reportChildren = document.getElementById("reportChildren");
const reportVisitors = document.getElementById("reportVisitors");

const reportCommunionMen = document.getElementById("reportCommunionMen");
const reportCommunionWomen = document.getElementById("reportCommunionWomen");

const reportMessage = document.getElementById("reportMessage");

// 2. STORAGE

const STORAGE_KEY = "churchCountRecords";

let records = [];
let editingRecordId = null;

try {
  const savedRecords = localStorage.getItem(STORAGE_KEY);

  records = savedRecords ? JSON.parse(savedRecords) : [];

  if (!Array.isArray(records)) {
    records = [];
  }
} catch (error) {
  records = [];

  alert("Could not read saved records.");
}

// 3. SET TODAY'S DATE

function setTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  serviceDate.value = `${year}-${month}-${day}`;
}

setTodayDate();

// 4. GET NUMBER VALUES

function getCount(element) {
  const value = Number(element.value);

  if (
    element.value.trim() === "" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    return 0;
  }

  return value;
}

// 5. CALCULATE ATTENDANCE

function calculateAttendance() {
  const men = getCount(menInput);
  const women = getCount(womenInput);
  const children = getCount(childrenInput);
  const visitors = getCount(visitorsInput);

  const total = men + women + children + visitors;

  calculatedTotal.textContent = total;

  return total;
}

// 6. CALCULATE COMMUNION

function calculateCommunion() {
  const men = getCount(communionMenInput);
  const women = getCount(communionWomenInput);

  const total = men + women;

  calculatedCommunion.textContent = total;

  return total;
}

// 7. SHOW OR HIDE COMMUNION

function toggleCommunion() {
  communionSection.hidden = !communionDay.checked;

  if (!communionDay.checked) {
    communionMenInput.value = 0;
    communionWomenInput.value = 0;
  }

  calculateCommunion();
}

// 8. SAVE RECORDS TO STORAGE

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));

    return true;
  } catch (error) {
    alert("Unable to save records. Check phone storage.");

    return false;
  }
}

// 9. UPDATE DASHBOARD

function updateDashboard() {
  if (records.length === 0) {
    totalAttendance.textContent = 0;
    totalCommunion.textContent = 0;
    totalServices.textContent = 0;
    averageAttendance.textContent = 0;

    return;
  }

  const attendanceSum = records.reduce(
    (sum, record) => sum + (Number(record.total) || 0),
    0,
  );

  const communionSum = records.reduce(
    (sum, record) => sum + (Number(record.communionTotal) || 0),
    0,
  );

  const serviceCount = records.length;

  const average = attendanceSum / serviceCount;

  totalAttendance.textContent = attendanceSum;
  totalCommunion.textContent = communionSum;
  totalServices.textContent = serviceCount;
  averageAttendance.textContent = average.toFixed(1);
}

// 10. UPDATE ATTENDANCE REPORTS

function updateReport() {
  // RESET REPORT VALUES

  reportAttendance.textContent = 0;
  reportCommunion.textContent = 0;
  reportServices.textContent = 0;
  reportAverage.textContent = "0.0";

  reportMen.textContent = 0;
  reportWomen.textContent = 0;
  reportChildren.textContent = 0;
  reportVisitors.textContent = 0;

  reportCommunionMen.textContent = 0;
  reportCommunionWomen.textContent = 0;

  reportMessage.textContent = "";

  // GET FILTER VALUES

  const period = reportPeriod.value;
  const selectedService = reportService.value;

  let filteredRecords = [];
  let title = "";

  // MONTHLY REPORT

  if (period === "monthly") {
    const selectedMonth = reportMonth.value;

    if (!selectedMonth) {
      reportTitle.textContent = "Monthly Report";
      reportMessage.textContent = "Please select a month.";

      return;
    }

    filteredRecords = records.filter((record) => {
      return (
        typeof record.date === "string" && record.date.startsWith(selectedMonth)
      );
    });

    const [year, month] = selectedMonth.split("-");

    const monthName = new Date(
      Number(year),
      Number(month) - 1,
      1,
    ).toLocaleString("en", { month: "long" });

    title = `${monthName} ${year} Report`;
  }

  // YEARLY REPORT
  else if (period === "yearly") {
    const selectedYear = Number(reportYear.value);

    if (
      reportYear.value.trim() === "" ||
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000 ||
      selectedYear > 2100
    ) {
      reportTitle.textContent = "Yearly Report";
      reportMessage.textContent =
        "Please enter a valid year between 2000 and 2100.";

      return;
    }

    filteredRecords = records.filter((record) => {
      return (
        typeof record.date === "string" &&
        record.date.startsWith(`${selectedYear}-`)
      );
    });

    title = `${selectedYear} Annual Report`;
  }

  // SERVICE TYPE FILTER

  if (selectedService !== "all") {
    filteredRecords = filteredRecords.filter((record) => {
      return record.service === selectedService;
    });

    title += ` - ${selectedService}`;
  }

  reportTitle.textContent = title;

  // NO MATCHING RECORDS

  if (filteredRecords.length === 0) {
    reportMessage.textContent =
      "No attendance records found for this selection.";

    return;
  }

  // CALCULATE REPORT TOTALS

  const summary = filteredRecords.reduce(
    (totals, record) => {
      totals.attendance += Number(record.total) || 0;

      totals.communion += Number(record.communionTotal) || 0;

      totals.men += Number(record.men) || 0;
      totals.women += Number(record.women) || 0;
      totals.children += Number(record.children) || 0;
      totals.visitors += Number(record.visitors) || 0;

      totals.communionMen += Number(record.communionMen) || 0;
      totals.communionWomen += Number(record.communionWomen) || 0;

      return totals;
    },
    {
      attendance: 0,
      communion: 0,
      men: 0,
      women: 0,
      children: 0,
      visitors: 0,
      communionMen: 0,
      communionWomen: 0,
    },
  );

  // CALCULATE AVERAGE

  const serviceCount = filteredRecords.length;

  const average = summary.attendance / serviceCount;

  // DISPLAY SUMMARY

  reportAttendance.textContent = summary.attendance;

  reportCommunion.textContent = summary.communion;

  reportServices.textContent = serviceCount;

  reportAverage.textContent = average.toFixed(1);

  // DISPLAY ATTENDANCE BREAKDOWN

  reportMen.textContent = summary.men;

  reportWomen.textContent = summary.women;

  reportChildren.textContent = summary.children;

  reportVisitors.textContent = summary.visitors;

  // DISPLAY COMMUNION BREAKDOWN

  reportCommunionMen.textContent = summary.communionMen;

  reportCommunionWomen.textContent = summary.communionWomen;

  // REPORT MESSAGE

  reportMessage.textContent = `Report contains ${serviceCount} attendance record(s).`;
}

// 11. CHANGE REPORT PERIOD

function toggleReportPeriod() {
  const period = reportPeriod.value;

  monthlyFilter.hidden = period !== "monthly";

  yearlyFilter.hidden = period !== "yearly";

  updateReport();
}

// 12. SAVE OR UPDATE ATTENDANCE

function saveAttendance() {
  const date = serviceDate.value;

  if (!date) {
    alert("Please select the service date.");

    return;
  }

  // VALIDATE NUMBER INPUTS

  const inputs = [
    menInput,
    womenInput,
    childrenInput,
    visitorsInput,
    communionMenInput,
    communionWomenInput,
  ];

  for (const input of inputs) {
    const value = Number(input.value);

    if (
      input.value.trim() === "" ||
      !Number.isSafeInteger(value) ||
      value < 0
    ) {
      alert("Please enter valid whole numbers.");

      input.focus();

      return;
    }
  }

  // GET ATTENDANCE VALUES

  const men = getCount(menInput);
  const women = getCount(womenInput);
  const children = getCount(childrenInput);
  const visitors = getCount(visitorsInput);

  const communionMen = communionDay.checked ? getCount(communionMenInput) : 0;

  const communionWomen = communionDay.checked
    ? getCount(communionWomenInput)
    : 0;

  // VALIDATE COMMUNION COUNTS

  if (communionMen > men) {
    alert("Communion men cannot exceed total men.");

    return;
  }

  if (communionWomen > women) {
    alert("Communion women cannot exceed total women.");

    return;
  }

  // CREATE RECORD

  const record = {
    id: editingRecordId ?? Date.now(),

    date: date,

    service: serviceType.value,

    men: men,
    women: women,
    children: children,
    visitors: visitors,

    total: men + women + children + visitors,

    isCommunion: communionDay.checked,

    communionMen: communionMen,
    communionWomen: communionWomen,

    communionTotal: communionMen + communionWomen,
  };

  // BACKUP CURRENT RECORDS

  const previousRecords = [...records];

  // ADD OR UPDATE RECORD

  if (editingRecordId !== null) {
    const index = records.findIndex((item) => item.id === editingRecordId);

    if (index === -1) {
      alert("Record not found.");

      return;
    }

    records[index] = record;
  } else {
    records.push(record);
  }

  // SAVE TO STORAGE

  if (!saveToStorage()) {
    records = previousRecords;

    return;
  }

  // SUCCESS MESSAGE

  alert(
    editingRecordId !== null
      ? "Attendance record updated successfully!"
      : "Attendance record saved successfully!",
  );

  // RESET AND REFRESH

  resetForm();

  updateDashboard();

  updateReport();

  displayHistory();
}

// 13. RESET FORM

function resetForm() {
  editingRecordId = null;

  saveButton.textContent = "Save Attendance Record";

  cancelEditButton.hidden = true;

  menInput.value = 0;
  womenInput.value = 0;
  childrenInput.value = 0;
  visitorsInput.value = 0;

  communionMenInput.value = 0;
  communionWomenInput.value = 0;

  communionDay.checked = serviceType.value === "Communion Service";

  toggleCommunion();

  setTodayDate();

  calculateAttendance();

  calculateCommunion();
}

// 14. EDIT RECORD

function editRecord(id) {
  const record = records.find((item) => item.id === id);

  if (!record) {
    alert("Record not found.");

    return;
  }

  editingRecordId = id;

  // LOAD EXISTING INFORMATION

  serviceDate.value = record.date;

  serviceType.value = record.service;

  menInput.value = record.men;
  womenInput.value = record.women;
  childrenInput.value = record.children;
  visitorsInput.value = record.visitors;

  communionDay.checked = record.isCommunion;

  toggleCommunion();

  communionMenInput.value = record.communionMen;
  communionWomenInput.value = record.communionWomen;

  // UPDATE CALCULATIONS

  calculateAttendance();

  calculateCommunion();

  // CHANGE BUTTON

  saveButton.textContent = "Update Attendance Record";

  cancelEditButton.hidden = false;

  // SCROLL TO FORM

  document
    .querySelector(".attendance-form")
    .scrollIntoView({ behavior: "smooth" });
}

// 15. CANCEL EDITING

function cancelEditing() {
  resetForm();
}

// 16. DELETE RECORD

function deleteRecord(id) {
  const confirmed = confirm(
    "Are you sure you want to delete this attendance record?",
  );

  if (!confirmed) {
    return;
  }

  const previousRecords = [...records];

  records = records.filter((item) => item.id !== id);

  if (!saveToStorage()) {
    records = previousRecords;

    return;
  }

  if (editingRecordId === id) {
    resetForm();
  }

  updateDashboard();

  updateReport();

  displayHistory();

  alert("Attendance record deleted.");
}

// 17. DISPLAY ATTENDANCE HISTORY

function displayHistory() {
  historyList.innerHTML = "";

  if (records.length === 0) {
    historyList.textContent = "No attendance records yet.";

    return;
  }

  // NEWEST RECORDS FIRST

  const sortedRecords = [...records].sort(
    (a, b) => b.date.localeCompare(a.date) || b.id - a.id,
  );

  sortedRecords.forEach((record) => {
    const card = document.createElement("div");

    card.className = "record-card";

    // SERVICE TITLE

    const title = document.createElement("h3");

    title.textContent = record.service;

    // DATE

    const date = document.createElement("p");

    date.textContent = "Date: " + record.date;

    // ATTENDANCE

    const attendance = document.createElement("p");

    attendance.textContent =
      "Men: " +
      record.men +
      " | Women: " +
      record.women +
      " | Children: " +
      record.children +
      " | Visitors: " +
      record.visitors;

    // TOTAL

    const total = document.createElement("h3");

    total.textContent = "Total attendance: " + record.total;

    card.appendChild(title);

    card.appendChild(date);

    card.appendChild(attendance);

    card.appendChild(total);

    // COMMUNION INFORMATION

    if (record.isCommunion) {
      const communion = document.createElement("p");

      communion.textContent =
        "Communion men: " +
        record.communionMen +
        " | Communion women: " +
        record.communionWomen +
        " | Total: " +
        record.communionTotal;

      card.appendChild(communion);
    }

    // EDIT BUTTON

    const editButton = document.createElement("button");

    editButton.textContent = "Edit";

    editButton.className = "edit-btn";

    editButton.addEventListener("click", () => {
      editRecord(record.id);
    });

    // DELETE BUTTON

    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";

    deleteButton.className = "delete-btn";

    deleteButton.addEventListener("click", () => {
      deleteRecord(record.id);
    });

    card.appendChild(editButton);

    card.appendChild(deleteButton);

    historyList.appendChild(card);
  });
}

// 18. EVENT LISTENERS

const attendanceInputs = [menInput, womenInput, childrenInput, visitorsInput];

attendanceInputs.forEach((input) => {
  input.addEventListener("input", calculateAttendance);
});

communionMenInput.addEventListener("input", calculateCommunion);

communionWomenInput.addEventListener("input", calculateCommunion);

communionDay.addEventListener("change", toggleCommunion);

// AUTOMATIC COMMUNION SELECTION

serviceType.addEventListener("change", function () {
  communionDay.checked = serviceType.value === "Communion Service";

  toggleCommunion();
});

// REPORT FILTER EVENTS

reportPeriod.addEventListener("change", toggleReportPeriod);

reportMonth.addEventListener("change", updateReport);

reportYear.addEventListener("input", updateReport);

reportService.addEventListener("change", updateReport);

// SAVE BUTTON

saveButton.addEventListener("click", saveAttendance);

// CANCEL BUTTON

cancelEditButton.addEventListener("click", cancelEditing);

// 19. INITIALISE APPLICATION

calculateAttendance();

calculateCommunion();

toggleCommunion();

displayHistory();

updateDashboard();

// SET DEFAULT REPORT DATE

const today = new Date();

reportMonth.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

reportYear.value = today.getFullYear();

// INITIALISE REPORTS

toggleReportPeriod();
