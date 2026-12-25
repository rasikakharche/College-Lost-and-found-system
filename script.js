const API = "/api/items";
const form = document.getElementById("itemForm");
const msg = document.getElementById("message");
const fields = ["item_name", "category", "status", "location", "date", "reporter_name", "contact", "description"];
let allItems = [];

// no future dates in the date picker
document.getElementById("date").max = new Date().toISOString().split("T")[0];

// ---------- VALIDATION ----------
function validate(d) {
  if (d.item_name.trim().length < 2) return "Item name must be at least 2 characters";
  if (!d.category) return "Please select a category";
  if (d.location.trim().length < 2) return "Location is required";
  if (!d.date) return "Please select a date";
  if (new Date(d.date) > new Date()) return "Date cannot be in the future";
  if (!/^[A-Za-z .]{2,50}$/.test(d.reporter_name)) return "Reporter name must contain only letters";
  if (!/^[6-9][0-9]{9}$/.test(d.contact)) return "Contact must be a valid 10-digit mobile number";
  return null;
}

function showMessage(text, type) {
  msg.textContent = text;
  msg.className = type;
}

// ---------- READ ----------
async function loadItems() {
  const q = document.getElementById("search").value;
  const res = await fetch(API + "?q=" + encodeURIComponent(q));
  allItems = await res.json();

  const body = document.getElementById("tableBody");
  body.innerHTML = "";
  allItems.forEach((it, i) => {
    body.innerHTML += `
      <tr>
        <td>${esc(it.item_name)}</td><td>${esc(it.category)}</td>
        <td class="${it.status}">${it.status}</td><td>${esc(it.location)}</td>
        <td>${it.date}</td><td>${esc(it.reporter_name)}</td><td>${it.contact}</td>
        <td>
          <button class="edit" onclick="editItem(${i})">Edit</button>
          <button class="del" onclick="deleteItem('${it._id}')">Delete</button>
        </td>
      </tr>`;
  });
}

// prevents HTML injection
function esc(s) {
  const div = document.createElement("div");
  div.textContent = s;
  return div.innerHTML;
}

// ---------- CREATE / UPDATE ----------
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = {};
  fields.forEach(f => data[f] = document.getElementById(f).value);

  const error = validate(data);
  if (error) return showMessage(error, "error");

  const id = document.getElementById("itemId").value;
  const res = await fetch(id ? `${API}/${id}` : API, {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  const result = await res.json();

  if (!res.ok) return showMessage(result.error, "error");
  showMessage(result.message, "success");
  clearForm(false);
  loadItems();
});

// ---------- fill form for editing ----------
function editItem(index) {
  const it = allItems[index];
  fields.forEach(f => document.getElementById(f).value = it[f] || "");
  document.getElementById("itemId").value = it._id;
  document.getElementById("formTitle").textContent = "Edit Item";
  document.getElementById("saveBtn").textContent = "Update";
  window.scrollTo(0, 0);
}

// ---------- DELETE ----------
async function deleteItem(id) {
  if (!confirm("Delete this record?")) return;
  await fetch(`${API}/${id}`, { method: "DELETE" });
  loadItems();
}

// ---------- clear ----------
function clearForm(clearMsg = true) {
  form.reset();
  document.getElementById("itemId").value = "";
  document.getElementById("formTitle").textContent = "Add Item";
  document.getElementById("saveBtn").textContent = "Add";
  if (clearMsg) showMessage("", "");
}

document.getElementById("clearBtn").addEventListener("click", () => clearForm());
document.getElementById("search").addEventListener("input", loadItems);

loadItems();