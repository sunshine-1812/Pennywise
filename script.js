// Selecting HTML elements

const balance = document.querySelector("#balance");
const income = document.querySelector("#income");
const expenses = document.querySelector("#expenses");

const transactionList = document.querySelector("#transaction-list");
const addButton = document.querySelector("#add-btn");

// Store transactions
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
// Select form elements

const transactionForm = document.querySelector("#transaction-form");

const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const typeInput = document.querySelector("#type");
const saveButton = document.querySelector("#save-btn");

// Show and hide transaction form

addButton.addEventListener("click", function () {
  transactionForm.classList.toggle("hidden");
});

// Save transaction

saveButton.addEventListener("click", function () {
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;

  if (description === "" || !Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a valid description and amount.");
    return;
  }

  const transaction = {
    id: Date.now(),
    description: description,
    amount: amount,
    type: type,
  };

  transactions.push(transaction);
  localStorage.setItem("transactions", JSON.stringify(transactions));

  descriptionInput.value = "";
  amountInput.value = "";

  transactionForm.classList.add("hidden");

  updateDashboard();
});

// Update dashboard

function updateDashboard() {
  let totalIncome = 0;
  let totalExpenses = 0;

  transactions.forEach(function (transaction) {
    if (transaction.type === "income") {
      totalIncome += transaction.amount;
    } else {
      totalExpenses += transaction.amount;
    }
  });

  const totalBalance = totalIncome - totalExpenses;

  balance.textContent = `₹${totalBalance.toFixed(2)}`;
  income.textContent = `₹${totalIncome.toFixed(2)}`;
  expenses.textContent = `₹${totalExpenses.toFixed(2)}`;

  // Display transactions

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

    item.innerHTML = `
            <span>${transaction.description}</span>
            <strong>${sign}₹${transaction.amount.toFixed(2)}</strong>
            <button class="delete-btn" data-id="${transaction.id}">
                Delete
            </button>
        `;

    transactionList.appendChild(item);
  });
}

// =========================
// ACCOUNT FUNCTIONALITY
// =========================

const accountBtn = document.querySelector("#account-btn");
const accountModal = document.querySelector("#account-modal");
const closeModal = document.querySelector("#close-modal");

const signupTab = document.querySelector("#signup-tab");
const loginTab = document.querySelector("#login-tab");

const signupForm = document.querySelector("#signup-form");
const loginForm = document.querySelector("#login-form");

const accountMessage = document.querySelector("#account-message");

// Open account modal

accountBtn.addEventListener("click", function () {
  accountModal.classList.remove("hidden");
});

// Close account modal

closeModal.addEventListener("click", function () {
  accountModal.classList.add("hidden");
});

// Switch to Sign Up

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

// Demo account data

let demoPassword = "";

// Create account

signupForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.querySelector("#user-name").value.trim();
  const email = document.querySelector("#user-email").value.trim();
  const password = document.querySelector("#user-password").value;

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

// =========================
// SIDEBAR NAVIGATION
// =========================

const navLinks = document.querySelectorAll(".sidebar nav a");

const pageSections = document.querySelectorAll(".page-section");

navLinks.forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault();

    // Remove active class from all links

    navLinks.forEach(function (navLink) {
      navLink.classList.remove("active");
    });

    // Activate clicked link

    link.classList.add("active");

    // Hide all sections

    pageSections.forEach(function (section) {
      section.classList.add("hidden");
    });

    // Show selected section

    const sectionId = link.dataset.section;

    document.querySelector("#" + sectionId).classList.remove("hidden");

    // Update section data

    updateDashboard();

    if (sectionId === "transactions") {
      function showAllTransactions() {
        const allTransactions = document.querySelector("#all-transactions");
        const searchInput = document.querySelector("#search-transaction");
        const filterInput = document.querySelector("#filter-transaction");

        const searchText = searchInput.value.toLowerCase();
        const selectedType = filterInput.value;

        const filteredTransactions = transactions.filter(
          function (transaction) {
            const matchesSearch = transaction.description
              .toLowerCase()
              .includes(searchText);

            const matchesType =
              selectedType === "all" || transaction.type === selectedType;

            return matchesSearch && matchesType;
          },
        );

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

          item.innerHTML = `
            <span>${transaction.description}</span>
            <strong>${sign}₹${transaction.amount.toFixed(2)}</strong>
            <button class="delete-btn" data-id="${transaction.id}">
                Delete
            </button>
        `;

          allTransactions.appendChild(item);
        });
      }
    }

    if (sectionId === "analytics") {
      updateAnalytics();
    }
  });
});

// =========================
// ALL TRANSACTIONS
// =========================

function showAllTransactions() {
  const allTransactions = document.querySelector("#all-transactions");

  allTransactions.innerHTML = "";

  if (transactions.length === 0) {
    allTransactions.innerHTML =
      "<p class='empty-message'>No transactions available.</p>";
    return;
  }

  transactions.forEach(function (transaction) {
    const item = document.createElement("div");

    item.classList.add("transaction-item");

    const sign = transaction.type === "income" ? "+" : "-";

    item.innerHTML = `
            <span>${transaction.description}</span>
            <strong>${sign}₹${transaction.amount.toFixed(2)}</strong>
            <button class="delete-btn" data-id="${transaction.id}">
                Delete
            </button>
        `;

    allTransactions.appendChild(item);
  });
}

// =========================
// ANALYTICS
// =========================

function updateAnalytics() {
  const count = document.querySelector("#transaction-count");
  const average = document.querySelector("#average-expense");
  const breakdown = document.querySelector("#expense-breakdown");

  const expenseTransactions = transactions.filter(function (item) {
    return item.type === "expense";
  });

  const total = expenseTransactions.reduce(function (sum, item) {
    return sum + item.amount;
  }, 0);

  count.textContent = transactions.length;

  average.textContent = expenseTransactions.length
    ? "₹" + (total / expenseTransactions.length).toFixed(2)
    : "₹0.00";

  breakdown.innerHTML = expenseTransactions.length
    ? `<p>Total spending: ₹${total.toFixed(2)}</p>`
    : "<p>No expense data available yet.</p>";
}

const settingsAccount = document.querySelector("#settings-account");

settingsAccount.addEventListener("click", function () {
  accountModal.classList.remove("hidden");
});

document.addEventListener("click", function (event) {
  if (event.target.classList.contains("delete-btn")) {
    const id = Number(event.target.dataset.id);

    transactions = transactions.filter(function (transaction) {
      localStorage.setItem("transactions", JSON.stringify(transactions));
      return transaction.id !== id;
    });

    updateDashboard();
    showAllTransactions();
    updateAnalytics();
  }
});

const searchTransaction = document.querySelector("#search-transaction");
const filterTransaction = document.querySelector("#filter-transaction");

searchTransaction.addEventListener("input", showAllTransactions);
filterTransaction.addEventListener("change", showAllTransactions);
