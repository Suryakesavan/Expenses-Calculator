// Get DOM elements
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const filterInputs = document.querySelectorAll('input[name="filter"]');
const submitButton = document.getElementById("button");
const entriesContainer = document.getElementById("Entries");

// CHANGE START: Totals bar DOM refs (NEW)
const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const balanceEl = document.getElementById("balance");
// CHANGE END

// CHANGE START: Persistent entries
let entries = [];
const STORAGE_KEY = "entries";
function loadEntriesFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    entries = raw ? JSON.parse(raw) : [];
  } catch {
    entries = [];
  }
}
function saveEntriesToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}
// On page load, load existing entries
loadEntriesFromStorage();
// CHANGE END

// Get selected filter (for add)
function getSelectedFilter() {
  let selected = null;
  filterInputs.forEach(input => {
    if (input.checked) selected = input.value;
  });
  // Only allow income or expense for adding
  if (selected === "all") return null;
  return selected;
}

// CHANGE START: Format numbers (simple)
function formatAmount(n) {
  const num = Number(n) || 0;
  return num.toString();
}
// CHANGE END

// CHANGE START: Add entry with ID and type
function addEntry({ description, amount, filter }) {
  // Generate an ID based on time for uniqueness
  const entry = {
    id: Date.now().toString(),
    description,
    amount: Number(amount),
    filter, // 'income' or 'expense'
  };
  entries.push(entry);
  saveEntriesToStorage();
  renderEntries();
  renderTotals();
}
// CHANGE END

// CHANGE START: Update entry by ID (edit mode)
function updateEntry(id, patch) {
  const idx = entries.findIndex(e => e.id === id);
  if (idx === -1) return;
  entries[idx] = { ...entries[idx], ...patch, amount: Number(patch.amount ?? entries[idx].amount) };
  saveEntriesToStorage();
  renderEntries();
  renderTotals();
}
// CHANGE END

// CHANGE START: Delete entry by ID
function deleteEntry(id) {
  entries = entries.filter(e => e.id !== id);
  saveEntriesToStorage();
  renderEntries();
  renderTotals();
}
// CHANGE END

// CHANGE START: Totals render
function renderTotals() {
  const income = entries.filter(e => e.filter === "income").reduce((sum, e) => sum + e.amount, 0);
  const expense = entries.filter(e => e.filter === "expense").reduce((sum, e) => sum + e.amount, 0);
  const balance = income - expense;
  totalIncomeEl.textContent = formatAmount(income);
  totalExpenseEl.textContent = formatAmount(expense);
  balanceEl.textContent = formatAmount(balance);
}
// CHANGE END

// CHANGE START: Entry row with edit & delete buttons
function createEntryElement(entry) {
  const entryDiv = document.createElement("div");
  entryDiv.className = "flex justify-between items-center border border-gray-300 rounded p-2 bg-white shadow-sm";
  entryDiv.dataset.id = entry.id; // For targeting edit/delete

  // Description
  const descSpan = document.createElement("span");
  descSpan.className = "font-semibold text-gray-800";
  descSpan.textContent = entry.description;

  // Amount
  const amountSpan = document.createElement("span");
  amountSpan.className = "text-blue-700 font-mono";
  amountSpan.textContent = formatAmount(entry.amount);

  // Filter/type badge
  const filterSpan = document.createElement("span");
  filterSpan.className =
    "px-2 py-1 rounded text-xs font-medium " +
    (entry.filter === "income" ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800");
  filterSpan.textContent = entry.filter;

  // Edit button
  const editBtn = document.createElement("button");
  editBtn.className = "text-sm px-2 py-1 rounded border hover:bg-gray-800 hover:text-white";
  editBtn.textContent = "Edit";
  editBtn.dataset.action = "edit";

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.className = "text-sm px-2 py-1 rounded border border-red-400 text-red-700 hover:bg-red-600 hover:text-white ml-2";
  deleteBtn.textContent = "Delete";
  deleteBtn.dataset.action = "delete";

  // Actions container
  const actionWrap = document.createElement("span");
  actionWrap.className = "flex items-center gap-2 ml-4";
  actionWrap.appendChild(editBtn);
  actionWrap.appendChild(deleteBtn);

  entryDiv.appendChild(descSpan);
  entryDiv.appendChild(amountSpan);
  entryDiv.appendChild(filterSpan);
  entryDiv.appendChild(actionWrap);

  return entryDiv;
}
// CHANGE END

// CHANGE START: Inline edit row for updating entry
function createEditElement(entry) {
  const wrap = document.createElement("div");
  wrap.className = "flex justify-between items-center border border-blue-300 rounded p-2 bg-blue-50";
  wrap.dataset.id = entry.id;

  const descInput = document.createElement("input");
  descInput.type = "text";
  descInput.className = "border rounded px-2 py-1 w-40";
  descInput.value = entry.description;

  const amountInput = document.createElement("input");
  amountInput.type = "number";
  amountInput.className = "border rounded px-2 py-1 w-28";
  amountInput.value = entry.amount;

  const filterSelect = document.createElement("select");
  filterSelect.className = "border rounded px-2 py-1 ml-2";
  filterSelect.innerHTML = `
    <option value="income" ${entry.filter === "income" ? "selected" : ""}>Income</option>
    <option value="expense" ${entry.filter === "expense" ? "selected" : ""}>Expense</option>
  `;

  // Save button
  const saveBtn = document.createElement("button");
  saveBtn.className = "text-sm px-2 py-1 rounded border border-green-400 text-green-700 hover:bg-green-600 hover:text-white ml-2";
  saveBtn.textContent = "Save";
  saveBtn.dataset.action = "save";

  // Cancel button
  const cancelBtn = document.createElement("button");
  cancelBtn.className = "text-sm px-2 py-1 rounded border hover:bg-gray-800 hover:text-white ml-2";
  cancelBtn.textContent = "Cancel";
  cancelBtn.dataset.action = "cancel";

  // Actions container
  const actions = document.createElement("span");
  actions.className = "flex items-center gap-2";
  actions.appendChild(saveBtn);
  actions.appendChild(cancelBtn);

  wrap.appendChild(descInput);
  wrap.appendChild(amountInput);
  wrap.appendChild(filterSelect);
  wrap.appendChild(actions);

  return wrap;
}
// CHANGE END

// CHANGE: Render all entries using createEntryElement
function renderEntries() {
  entriesContainer.innerHTML = ""; // Clear previous
  entries.forEach(entry => {
    const element = createEntryElement(entry);
    entriesContainer.appendChild(element);
  });
}

// CHANGE: Full render now includes totals
function renderAll() {
  renderEntries();
  renderTotals();
}

// CHANGE START: Add entry handler updated
submitButton.addEventListener("click", () => {
  const description = descriptionInput.value.trim();
  const amount = amountInput.value.trim();
  const filter = getSelectedFilter();

  if (!description || !amount || !filter) {
    alert("Please fill all fields and select type.");
    return;
  }

  addEntry({ description, amount, filter });

  // Clear inputs and reset filter selection
  descriptionInput.value = "";
  amountInput.value = "";
  filterInputs.forEach(input => input.checked = false);
  filterInputs[0].checked = true; // 'all' filter default
});
// CHANGE END

// CHANGE START: Event delegation for Edit/Delete/Save/Cancel
entriesContainer.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const row = e.target.closest("[data-id]");
  if (!row) return;
  const id = row.dataset.id;
  const action = btn.dataset.action;

  if (action === "delete") {
    deleteEntry(id);
    return;
  }

  if (action === "edit") {
    const entry = entries.find(en => en.id === id);
    if (!entry) return;
    const editEl = createEditElement(entry);
    entriesContainer.replaceChild(editEl, row);
    return;
  }

  if (action === "cancel") {
    renderEntries();
    return;
  }

  if (action === "save") {
    const editRow = e.target.closest("[data-id]");
    const [descInputEl, amountInputEl, filterSelectEl] = editRow.querySelectorAll("input, select");
    const newDesc = descInputEl.value.trim();
    const newAmount = amountInputEl.value.trim();
    const newFilter = filterSelectEl.value;

    if (!newDesc || !newAmount || !newFilter) {
      alert("Please fill all fields to save.");
      return;
    }

    updateEntry(id, { description: newDesc, amount: Number(newAmount), filter: newFilter });
    return;
  }
});
// CHANGE END

// CHANGE: On page load, render everything
renderAll();
