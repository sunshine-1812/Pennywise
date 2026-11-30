// ========================================
// 1. SELECT HTML ELEMENTS
// ========================================

// Dashboard elements
const balance = document.querySelector("#balance");
const income = document.querySelector("#income");
const expenses = document.querySelector("#expenses");

const transactionList = document.querySelector("#transaction-list");
const addButton = document.querySelector("#add-btn");

const transactionForm = document.querySelector("#transaction-form");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const typeInput = document.querySelector("#type");
const categoryInput = document.querySelector("#category");
const saveButton = document.querySelector("#save-btn");

// Budget elements
const budgetCategory = document.querySelector("#budget-category");
const budgetAmount = document.querySelector("#budget-amount");
const saveBudgetBtn = document.querySelector("#save-budget-btn");
const budgetList = document.querySelector("#budget-list");

// Account elements
const accountBtn = document.querySelector("#account-btn");
const accountModal = document.querySelector("#account-modal");
const closeModal = document.querySelector("#close-modal");

const signupTab = document.querySelector("#signup-tab");
const loginTab = document.querySelector("#login-tab");

const signupForm = document.querySelector("#signup-form");
const loginForm = document.querySelector("#login-form");

const accountMessage = document.querySelector("#account-message");

const settingsAccount = document.querySelector("#settings-account");

// Search and filter elements
const searchTransaction = document.querySelector("#search-transaction");
const filterTransaction = document.querySelector("#filter-transaction");

// ========================================
// 2. LOAD SAVED DATA
// ========================================

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let budgets = JSON.parse(localStorage.getItem("budgets")) || [];

// ========================================
// 3. HELPER FUNCTIONS
// ========================================

// Format currency
function formatCurrency(amount) {
  return (
    "₹" +
    Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

// Get today's date in YYYY-MM-DD format
function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// ========================================
// 4. ADD TRANSACTION FORM
// ========================================

addButton.addEventListener("click", function () {
  transactionForm.classList.toggle("hidden");
});

// ========================================
// 5. SAVE TRANSACTION
// ========================================

saveButton.addEventListener("click", function () {
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;

  // Validate inputs
  if (
    description === "" ||
    amountInput.value.trim() === "" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    alert("Please enter a valid description and amount.");
    return;
  }

  // Create transaction object
  const transaction = {
    id: Date.now(),
    description: description,
    amount: amount,
    type: type,
    category: category,
    date: getTodayDate(),
  };

  // Add transaction
  transactions.push(transaction);

  // Save to Local Storage
  localStorage.setItem("transactions", JSON.stringify(transactions));

  // Clear form
  descriptionInput.value = "";
  amountInput.value = "";
  categoryInput.selectedIndex = 0;

  // Hide form
  transactionForm.classList.add("hidden");

  // Refresh all relevant sections
  updateDashboard();
  showAllTransactions();
  updateAnalytics();
  displayBudgets();
});

// ========================================
// 6. UPDATE DASHBOARD
// ========================================

function updateDashboard() {
  let totalIncome = 0;
  let totalExpenses = 0;

  transactions.forEach(function (transaction) {
    if (transaction.type === "income") {
      totalIncome += Number(transaction.amount);
    } else if (transaction.type === "expense") {
      totalExpenses += Number(transaction.amount);
    }
  });

  const totalBalance = totalIncome - totalExpenses;

  balance.textContent = formatCurrency(totalBalance);
  income.textContent = formatCurrency(totalIncome);
  expenses.textContent = formatCurrency(totalExpenses);

  // Display recent transactions
  transactionList.innerHTML = "";

  if (transactions.length === 0) {
    transactionList.innerHTML = `
            <p class="empty-message">
                No transactions yet. Start by adding one!
            </p>
        `;

    return;
  }

  transactions.forEach(function (transaction) {
    const item = document.createElement("div");
    item.classList.add("transaction-item");

    const sign = transaction.type === "income" ? "+" : "-";

    const description = document.createElement("span");
    description.textContent = `${transaction.description} (${transaction.category || "Other"})`;

    const amount = document.createElement("strong");
    amount.textContent = `${sign}${formatCurrency(transaction.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.classList.add("delete-btn");
    deleteButton.dataset.id = transaction.id;
    deleteButton.textContent = "Delete";

    item.appendChild(description);
    item.appendChild(amount);
    item.appendChild(deleteButton);

    transactionList.appendChild(item);
  });
}

// ========================================
// 7. ACCOUNT FUNCTIONALITY
// ========================================

// Open account modal
accountBtn.addEventListener("click", function () {
  accountModal.classList.remove("hidden");
});

// Close account modal
closeModal.addEventListener("click", function () {
  accountModal.classList.add("hidden");
});

// Switch to Signup
signupTab.addEventListener("click", function () {
  signupForm.classList.remove("hidden");
  loginForm.classList.add("hidden");

  signupTab.classList.add("selected-tab");
  loginTab.classList.remove("selected-tab");

  accountMessage.textContent = "";
});

// Switch to Login
loginTab.addEventListener("click", function () {
  loginForm.classList.remove("hidden");
  signupForm.classList.add("hidden");

  loginTab.classList.add("selected-tab");
  signupTab.classList.remove("selected-tab");

  accountMessage.textContent = "";
});

// Demo account password
let demoPassword = "";

// Create account
signupForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.querySelector("#user-name").value.trim();

  const email = document.querySelector("#user-email").value.trim();

  const password = document.querySelector("#user-password").value;

  if (name === "" || email === "" || password === "") {
    accountMessage.textContent = "Please fill in all fields.";

    return;
  }

  const user = {
    name: name,
    email: email,
  };

  localStorage.setItem("pennywiseUser", JSON.stringify(user));

  demoPassword = password;

  accountMessage.textContent = "Account created successfully!";

  accountBtn.textContent = name;

  signupForm.reset();
});

// Demo login
loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = document.querySelector("#login-email").value.trim();

  const password = document.querySelector("#login-password").value;

  const savedUser = JSON.parse(localStorage.getItem("pennywiseUser"));

  if (
    savedUser &&
    savedUser.email === email &&
    demoPassword !== "" &&
    demoPassword === password
  ) {
    accountMessage.textContent = "Welcome back, " + savedUser.name + "!";

    accountBtn.textContent = savedUser.name;
  } else {
    accountMessage.textContent =
      "Demo login failed. Create an account in this session first.";
  }
});

// Settings account button
settingsAccount.addEventListener("click", function () {
  accountModal.classList.remove("hidden");
});

// ========================================
// 8. SIDEBAR NAVIGATION
// ========================================

const navLinks = document.querySelectorAll(".sidebar nav a");
const pageSections = document.querySelectorAll(".page-section");

navLinks.forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault();

    // Remove active class
    navLinks.forEach(function (navLink) {
      navLink.classList.remove("active");
    });

    link.classList.add("active");

    // Hide all sections
    pageSections.forEach(function (section) {
      section.classList.add("hidden");
    });

    // Show selected section
    const sectionId = link.dataset.section;

    const selectedSection = document.querySelector("#" + sectionId);

    if (selectedSection) {
      selectedSection.classList.remove("hidden");
    }

    // Refresh selected section
    if (sectionId === "dashboard") {
      updateDashboard();
    }

    if (sectionId === "transactions") {
      showAllTransactions();
    }

    if (sectionId === "analytics") {
      updateAnalytics();
    }

    if (sectionId === "settings") {
      displayBudgets();
    }
  });
});

// ========================================
// 9. SHOW ALL TRANSACTIONS
// ========================================

function showAllTransactions() {
  const allTransactions = document.querySelector("#all-transactions");

  const searchText = searchTransaction.value.toLowerCase().trim();

  const selectedType = filterTransaction.value;

  const filteredTransactions = transactions.filter(function (transaction) {
    const matchesSearch = transaction.description
      .toLowerCase()
      .includes(searchText);

    const matchesType =
      selectedType === "all" || transaction.type === selectedType;

    return matchesSearch && matchesType;
  });

  allTransactions.innerHTML = "";

  if (filteredTransactions.length === 0) {
    allTransactions.innerHTML =
      "<p class='empty-message'>No matching transactions found.</p>";

    return;
  }

  filteredTransactions.forEach(function (transaction) {
    const item = document.createElement("div");
    item.classList.add("transaction-item");

    const sign = transaction.type === "income" ? "+" : "-";

    const description = document.createElement("span");

    description.textContent = `${transaction.description} (${transaction.category || "Other"})`;

    const amount = document.createElement("strong");

    amount.textContent = `${sign}${formatCurrency(transaction.amount)}`;

    const deleteButton = document.createElement("button");

    deleteButton.classList.add("delete-btn");
    deleteButton.dataset.id = transaction.id;
    deleteButton.textContent = "Delete";

    item.appendChild(description);
    item.appendChild(amount);
    item.appendChild(deleteButton);

    allTransactions.appendChild(item);
  });
}

// ========================================
// 10. UPDATE ANALYTICS
// ========================================

function updateAnalytics() {
  const totalTransactions = transactions.length;

  let totalIncome = 0;
  let totalExpenses = 0;

  transactions.forEach(function (transaction) {
    if (transaction.type === "income") {
      totalIncome += Number(transaction.amount);
    } else if (transaction.type === "expense") {
      totalExpenses += Number(transaction.amount);
    }
  });

  const expenseTransactions = transactions.filter(function (transaction) {
    return transaction.type === "expense";
  });

  const expenseAverage =
    expenseTransactions.length > 0
      ? totalExpenses / expenseTransactions.length
      : 0;

  // Update summary cards
  document.querySelector("#transaction-count").textContent = totalTransactions;

  document.querySelector("#average-expense").textContent =
    formatCurrency(expenseAverage);

  document.querySelector("#analytics-income").textContent =
    formatCurrency(totalIncome);

  document.querySelector("#analytics-expenses").textContent =
    formatCurrency(totalExpenses);

  // Income vs Expenses chart
  const chart = document.querySelector("#income-expense-chart");

  const total = totalIncome + totalExpenses;

  const incomeWidth = total > 0 ? (totalIncome / total) * 100 : 0;

  const expenseWidth = total > 0 ? (totalExpenses / total) * 100 : 0;

  chart.innerHTML = `
        <p>Income: ${formatCurrency(totalIncome)}</p>

        <div class="chart-bar income-bar"
             style="width: ${incomeWidth}%">
        </div>

        <p>Expenses: ${formatCurrency(totalExpenses)}</p>

        <div class="chart-bar expense-bar"
             style="width: ${expenseWidth}%">
        </div>
    `;

  // Expense category doughnut chart
  const breakdown = document.querySelector("#expense-breakdown");

  breakdown.innerHTML = "";

  if (totalExpenses === 0) {
    breakdown.innerHTML = "<p>No expenses recorded yet.</p>";

    return;
  }

  // Group expenses by category
  const categoryTotals = {};

  expenseTransactions.forEach(function (transaction) {
    const category = transaction.category || "Other";

    categoryTotals[category] =
      (categoryTotals[category] || 0) + Number(transaction.amount);
  });

  const categoryColors = {
    Food: "#10B981",
    Shopping: "#3B82F6",
    Travel: "#F59E0B",
    Education: "#A78BFA",
    Bills: "#EF4444",
    Other: "#94A3B8",
  };

  const categories = Object.keys(categoryTotals);

  let currentPercentage = 0;

  const gradientParts = [];

  categories.forEach(function (category) {
    const percentage = (categoryTotals[category] / totalExpenses) * 100;

    const nextPercentage = currentPercentage + percentage;

    const color = categoryColors[category] || "#94A3B8";

    gradientParts.push(`${color} ${currentPercentage}% ${nextPercentage}%`);

    currentPercentage = nextPercentage;
  });

  // Create doughnut chart
  const chartContainer = document.createElement("div");

  chartContainer.style.width = "180px";
  chartContainer.style.height = "180px";
  chartContainer.style.borderRadius = "50%";

  chartContainer.style.background = `conic-gradient(${gradientParts.join(", ")})`;

  chartContainer.style.display = "flex";
  chartContainer.style.alignItems = "center";
  chartContainer.style.justifyContent = "center";
  chartContainer.style.margin = "20px auto";

  // Chart center
  const chartCenter = document.createElement("div");

  chartCenter.style.width = "110px";
  chartCenter.style.height = "110px";
  chartCenter.style.borderRadius = "50%";
  chartCenter.style.background = "#1B241F";

  chartCenter.style.display = "flex";
  chartCenter.style.flexDirection = "column";
  chartCenter.style.alignItems = "center";
  chartCenter.style.justifyContent = "center";

  const centerLabel = document.createElement("span");
  centerLabel.textContent = "Total";

  const centerAmount = document.createElement("strong");

  centerAmount.textContent = `₹${totalExpenses.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

  chartCenter.appendChild(centerLabel);
  chartCenter.appendChild(centerAmount);

  chartContainer.appendChild(chartCenter);

  breakdown.appendChild(chartContainer);

  // Create category legend
  categories.forEach(function (category) {
    const amount = categoryTotals[category];

    const percentage = ((amount / totalExpenses) * 100).toFixed(1);

    const color = categoryColors[category] || "#94A3B8";

    const legendItem = document.createElement("div");

    legendItem.style.display = "flex";
    legendItem.style.alignItems = "center";
    legendItem.style.justifyContent = "space-between";
    legendItem.style.gap = "10px";
    legendItem.style.margin = "12px 0";

    const categoryName = document.createElement("span");

    categoryName.textContent = category;
    categoryName.style.flex = "1";

    const colorDot = document.createElement("span");

    colorDot.style.width = "10px";
    colorDot.style.height = "10px";
    colorDot.style.borderRadius = "50%";
    colorDot.style.backgroundColor = color;
    colorDot.style.display = "inline-block";

    const amountText = document.createElement("strong");

    amountText.textContent = `${formatCurrency(amount)} (${percentage}%)`;

    legendItem.appendChild(colorDot);
    legendItem.appendChild(categoryName);
    legendItem.appendChild(amountText);

    breakdown.appendChild(legendItem);
  });
}

// ========================================
// 11. SEARCH AND FILTER EVENTS
// ========================================

searchTransaction.addEventListener("input", showAllTransactions);

filterTransaction.addEventListener("change", showAllTransactions);

// ========================================
// 12. DELETE TRANSACTIONS
// ========================================

document.addEventListener("click", function (event) {
  if (event.target.classList.contains("delete-btn")) {
    const id = Number(event.target.dataset.id);

    transactions = transactions.filter(function (transaction) {
      return transaction.id !== id;
    });

    // Save updated transactions
    localStorage.setItem("transactions", JSON.stringify(transactions));

    // Refresh all sections
    updateDashboard();
    showAllTransactions();
    updateAnalytics();
    displayBudgets();
  }
});

// ========================================
// 13. SAVE MONTHLY BUDGET
// ========================================

saveBudgetBtn.addEventListener("click", function () {
  const category = budgetCategory.value;
  const amount = Number(budgetAmount.value);

  if (
    budgetAmount.value.trim() === "" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    alert("Please enter a valid budget amount.");

    return;
  }

  // Check if budget already exists
  const existingBudget = budgets.find(function (budget) {
    return budget.category === category;
  });

  if (existingBudget) {
    // Update existing budget
    existingBudget.amount = amount;
  } else {
    // Create new budget
    budgets.push({
      category: category,
      amount: amount,
    });
  }

  // Save budgets
  localStorage.setItem("budgets", JSON.stringify(budgets));

  budgetAmount.value = "";

  // Refresh budget display
  displayBudgets();
});

// ========================================
// 14. DISPLAY MONTHLY BUDGETS
// ========================================

function displayBudgets() {
  budgetList.innerHTML = "";

  if (budgets.length === 0) {
    budgetList.innerHTML = "<p>No budgets set yet.</p>";

    return;
  }

  // Get current month and year
  const today = new Date();

  const currentMonth = String(today.getMonth() + 1).padStart(2, "0");

  const currentYear = today.getFullYear();

  const currentMonthKey = `${currentYear}-${currentMonth}`;

  budgets.forEach(function (budget) {
    // Calculate current month's expenses
    const spent = transactions
      .filter(function (transaction) {
        if (!transaction.date) {
          return false;
        }

        const transactionMonth = transaction.date.substring(0, 7);

        return (
          transaction.type === "expense" &&
          transaction.category === budget.category &&
          transactionMonth === currentMonthKey
        );
      })
      .reduce(function (total, transaction) {
        return total + Number(transaction.amount);
      }, 0);

    // Calculate budget usage
    const percentage = (spent / budget.amount) * 100;

    const progress = Math.min(percentage, 100);

    const remaining = budget.amount - spent;

    // Create budget card
    const budgetItem = document.createElement("div");

    budgetItem.className = "budget-item";

    const heading = document.createElement("div");
    heading.className = "budget-heading";

    const categoryName = document.createElement("strong");
    categoryName.textContent = budget.category;

    const percentageText = document.createElement("span");
    percentageText.textContent = `${Math.round(percentage)}% used`;

    heading.appendChild(categoryName);
    heading.appendChild(percentageText);

    const amountText = document.createElement("p");

    amountText.textContent = `${formatCurrency(spent)} / ${formatCurrency(budget.amount)}`;

    const progressBar = document.createElement("div");
    progressBar.className = "budget-progress";

    const progressFill = document.createElement("div");
    progressFill.className = "budget-progress-fill";

    progressFill.style.width = `${progress}%`;

    // Change progress colour when budget is exceeded
    if (percentage >= 100) {
      progressFill.style.background = "#EF4444";
      percentageText.style.color = "#EF4444";
    } else if (percentage >= 80) {
      progressFill.style.background = "#F59E0B";
      percentageText.style.color = "#F59E0B";
    }

    progressBar.appendChild(progressFill);

    const remainingText = document.createElement("p");
    remainingText.className = "budget-remaining";

    if (remaining >= 0) {
      remainingText.textContent = `${formatCurrency(remaining)} remaining`;
    } else {
      remainingText.textContent = `${formatCurrency(Math.abs(remaining))} over budget!`;
    }

    budgetItem.appendChild(heading);
    budgetItem.appendChild(amountText);
    budgetItem.appendChild(progressBar);
    budgetItem.appendChild(remainingText);

    budgetList.appendChild(budgetItem);
  });
}

// ========================================
// 15. INITIAL PAGE LOAD
// ========================================

updateDashboard();
updateAnalytics();
displayBudgets();
showAllTransactions();
