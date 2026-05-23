// CRM system improved with customer history support

const customerIdInput = document.getElementById("customerId");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const purchaseItemInput = document.getElementById("purchaseItem");
const purchaseAmountInput = document.getElementById("purchaseAmount");
const loyaltyPointsInput = document.getElementById("loyaltyPoints");

const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");
const searchInput = document.getElementById("searchInput");

const customerList = document.getElementById("customerList");
const totalCustomers = document.getElementById("totalCustomers");
const totalPurchases = document.getElementById("totalPurchases");
const totalLoyalty = document.getElementById("totalLoyalty");

let customers = JSON.parse(localStorage.getItem("crmCustomers")) || [];

function saveToStorage() {
  localStorage.setItem("crmCustomers", JSON.stringify(customers));
}

function createId() {
  return Date.now().toString();
}

function clearForm() {
  customerIdInput.value = "";
  nameInput.value = "";
  emailInput.value = "";
  phoneInput.value = "";
  purchaseItemInput.value = "";
  purchaseAmountInput.value = "";
  loyaltyPointsInput.value = "";
  saveBtn.textContent = "Save Customer";
}

function validateForm() {
  if (!nameInput.value.trim()) {
    alert("Please enter customer name.");
    return false;
  }

  if (!emailInput.value.trim()) {
    alert("Please enter customer email.");
    return false;
  }

  if (!phoneInput.value.trim()) {
    alert("Please enter customer phone number.");
    return false;
  }

  return true;
}

function saveCustomer() {
  if (!validateForm()) return;

  const id = customerIdInput.value;

  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const phone = phoneInput.value.trim();

  const purchase = {
    item: purchaseItemInput.value.trim() || "No purchase recorded",
    amount: Number(purchaseAmountInput.value) || 0,
    loyaltyPoints: Number(loyaltyPointsInput.value) || 0,
    date: new Date().toLocaleString()
  };

  // FIND EXISTING CUSTOMER USING UNIQUE IDENTIFIERS
  let existingCustomer = customers.find(customer =>
    customer.email === email || customer.phone === phone
  );

  // EDIT EXISTING CUSTOMER
  if (id) {
    const customerIndex = customers.findIndex(customer => customer.id === id);

    if (customerIndex >= 0) {
      customers[customerIndex].name = name;
      customers[customerIndex].email = email;
      customers[customerIndex].phone = phone;

      // Add purchase separately
      if (purchase.amount > 0 || purchase.item !== "No purchase recorded") {
        customers[customerIndex].purchases.push(purchase);
      }
    }
  }

  // CUSTOMER EXISTS → ADD NEW PURCHASE
  else if (existingCustomer) {
    existingCustomer.name = name;

    if (purchase.amount > 0 || purchase.item !== "No purchase recorded") {
      existingCustomer.purchases.push(purchase);
    }
  }

  // CREATE NEW CUSTOMER
  else {
    const newCustomer = {
      id: createId(),
      name,
      email,
      phone,
      purchases: []
    };

    if (purchase.amount > 0 || purchase.item !== "No purchase recorded") {
      newCustomer.purchases.push(purchase);
    }

    customers.push(newCustomer);
  }

  saveToStorage();
  clearForm();
  renderCustomers();
}

function editCustomer(id) {
  const customer = customers.find(customer => customer.id === id);

  if (!customer) return;

  customerIdInput.value = customer.id;
  nameInput.value = customer.name;
  emailInput.value = customer.email;
  phoneInput.value = customer.phone;

  purchaseItemInput.value = "";
  purchaseAmountInput.value = "";
  loyaltyPointsInput.value = "";

  saveBtn.textContent = "Update Customer";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function deleteCustomer(id) {
  const confirmDelete = confirm("Are you sure you want to delete this customer?");

  if (!confirmDelete) return;

  customers = customers.filter(customer => customer.id !== id);

  saveToStorage();
  renderCustomers();
}

function updateDashboard() {
  totalCustomers.textContent = customers.length;

  let purchaseTotal = 0;
  let loyaltyTotal = 0;

  customers.forEach(customer => {
    customer.purchases.forEach(purchase => {
      purchaseTotal += purchase.amount;
      loyaltyTotal += purchase.loyaltyPoints;
    });
  });

  totalPurchases.textContent = `€${purchaseTotal}`;
  totalLoyalty.textContent = loyaltyTotal;
}

function createPurchaseHistory(purchases) {
  if (purchases.length === 0) {
    return "<p>No purchases yet.</p>";
  }

  return purchases.map((purchase, index) => {
    return `
      <div style="margin-bottom:10px; padding:10px; background:#fff; border-radius:10px;">
        <p><strong>Purchase ${index + 1}</strong></p>
        <p>Item: ${purchase.item}</p>
        <p>Amount: €${purchase.amount}</p>
        <p>Loyalty Points: ${purchase.loyaltyPoints}</p>
        <p>Date: ${purchase.date}</p>
      </div>
    `;
  }).join("");
}

function createCustomerCard(customer) {
  const card = document.createElement("div");

  card.classList.add("customer-card");

  const totalSpent = customer.purchases.reduce((sum, purchase) => {
    return sum + purchase.amount;
  }, 0);

  const totalPoints = customer.purchases.reduce((sum, purchase) => {
    return sum + purchase.loyaltyPoints;
  }, 0);

  card.innerHTML = `
    <h3>${customer.name}</h3>

    <div class="customer-info">
      <p><strong>Email:</strong> ${customer.email}</p>
      <p><strong>Phone:</strong> ${customer.phone}</p>
      <p><strong>Total Purchases:</strong> €${totalSpent}</p>
    </div>

    <span class="badge">
      Loyalty Points: ${totalPoints}
    </span>

    <h4 style="margin-top:15px;">Purchase History</h4>

    ${createPurchaseHistory(customer.purchases)}

    <div class="actions">
      <button class="edit-btn" onclick="editCustomer('${customer.id}')">
        Edit
      </button>

      <button class="delete-btn" onclick="deleteCustomer('${customer.id}')">
        Delete
      </button>
    </div>
  `;

  return card;
}

function renderCustomers() {
  customerList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase();

  const filteredCustomers = customers.filter(customer => {
    return (
      customer.name.toLowerCase().includes(searchText) ||
      customer.email.toLowerCase().includes(searchText) ||
      customer.phone.toLowerCase().includes(searchText)
    );
  });

  if (filteredCustomers.length === 0) {
    customerList.innerHTML = `
      <div class="empty-message">
        No customer records found.
      </div>
    `;
  } else {
    filteredCustomers.forEach(customer => {
      customerList.appendChild(createCustomerCard(customer));
    });
  }

  updateDashboard();
}

saveBtn.addEventListener("click", saveCustomer);
clearBtn.addEventListener("click", clearForm);
searchInput.addEventListener("input", renderCustomers);

renderCustomers();
