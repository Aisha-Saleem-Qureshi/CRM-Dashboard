/* ===========================================================
   CUSTOMER MANAGEMENT + DASHBOARD DATA RENDERING
   =========================================================== */
function statusBadge(status) {
  const map = {
    new: ["New Lead", "new"],
    active: ["Active", "active"],
    lost: ["Lost", "lost"],
  };
  const [label, cls] = map[status] || map.new;
  return `<span class="badge ${cls}">${label}</span>`;
}
function initials(name) {
  return name
    .trim()
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
}

function showToast(msg) {
  const t = document.getElementById("toast");
  document.getElementById("toastMsg").textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}

function renderApiNote(elId, status) {
  const el = document.getElementById(elId);
  if (!el) return;
  if (status === "live") {
    el.className = "api-note live";
    el.innerHTML =
      '<div class="dot"></div><span>Live data — fetched from a real public REST API (JSONPlaceholder)</span>';
  } else {
    el.className = "api-note fallback";
    el.innerHTML =
      '<div class="dot"></div><span>Live API unavailable — showing bundled offline demo data instead</span>';
  }
}

const CustomerModule = (function () {
  function applySort(list) {
    const { key, dir } = Store.customerSort;
    if (!key) return list;
    return [...list].sort((a, b) => {
      if (typeof a[key] === "number") return (a[key] - b[key]) * dir;
      return String(a[key]).localeCompare(String(b[key])) * dir;
    });
  }

  function renderTable() {
    const tbody = document.getElementById("customersTbody");
    const q = (
      document.getElementById("customerSearch").value || ""
    ).toLowerCase();
    const statusF = document.getElementById("customerStatusFilter").value;
    let filtered = Store.customers.filter(
      (c) =>
        (c.name.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q)) &&
        (!statusF || c.status === statusF),
    );
    filtered = applySort(filtered);

    tbody.innerHTML =
      filtered
        .map(
          (c) => `
      <tr>
        <td><div class="name-cell">${c.name}<div class="row-avatar">${initials(c.name)}</div></div></td>
        <td>${c.company}</td>
        <td class="mono" style="direction:ltr; text-align:right;">${c.email}</td>
        <td class="mono" style="direction:ltr; text-align:right;">${c.phone}</td>
        <td>${statusBadge(c.status)}</td>
        <td class="mono">Rs ${c.amount.toLocaleString()}</td>
      </tr>
    `,
        )
        .join("") ||
      `<tr><td colspan="6" style="text-align:center; color:var(--muted); padding:26px;">No customers found</td></tr>`;
    document.getElementById("customerCount").textContent =
      Store.customers.length;

    renderApiNote("apiNoteCustomers", ApiService.getLiveStatus().customers);
  }

  function renderDashboard() {
    const grid = document.getElementById("dashStatGrid");
    const totalCustomers = Store.customers.length;
    const totalSales = Store.customers.reduce((s, c) => s + c.amount, 0);
    const pending = Store.customers.filter((c) => c.status === "new").length;
    const conv = Math.round(
      (Store.customers.filter((c) => c.status === "active").length /
        totalCustomers) *
        100,
    );
    grid.innerHTML = `
      <div class="stat-card"><div class="stat-label">Total Customers</div><div class="stat-value mono">${totalCustomers}</div><div class="stat-delta up">▲ new additions</div></div>
      <div class="stat-card growth"><div class="stat-label">Total Sales</div><div class="stat-value mono">Rs ${(totalSales / 100000).toFixed(2)}L</div><div class="stat-delta up">▲ 8.4% vs last month</div></div>
      <div class="stat-card"><div class="stat-label">Pending Leads</div><div class="stat-value mono">${pending}</div><div class="stat-delta down">▼ follow-up needed</div></div>
      <div class="stat-card growth"><div class="stat-label">Conversion Rate</div><div class="stat-value mono">${conv}%</div><div class="stat-delta up">▲ trending up</div></div>
    `;

    const recentTbody = document.getElementById("recentCustomersTbody");
    recentTbody.innerHTML = Store.customers
      .slice(-4)
      .reverse()
      .map(
        (c) => `
      <tr><td><div class="name-cell">${c.name}<div class="row-avatar">${initials(c.name)}</div></div></td>
      <td>${c.company}</td><td>${statusBadge(c.status)}</td><td class="mono">Rs ${c.amount.toLocaleString()}</td></tr>
    `,
      )
      .join("");

    const counts = { new: 0, active: 0, lost: 0 };
    Store.customers.forEach(
      (c) => (counts[c.status] = (counts[c.status] || 0) + 1),
    );
    document.getElementById("pipelineMini").innerHTML = `
      <div class="pl-row"><div class="thread-col"><div class="thread-dot"></div><div class="thread-line"></div></div><div class="pl-info"><b>New Leads</b><span>Not yet contacted</span></div><div class="pl-count">${counts.new}</div></div>
      <div class="pl-row"><div class="thread-col"><div class="thread-dot"></div><div class="thread-line"></div></div><div class="pl-info"><b>Active Customers</b><span>Ongoing relationship</span></div><div class="pl-count">${counts.active}</div></div>
      <div class="pl-row"><div class="thread-col"><div class="thread-dot"></div></div><div class="pl-info"><b>Lost</b><span>Re-engage soon</span></div><div class="pl-count">${counts.lost}</div></div>
    `;

    const dashNote = document.getElementById("dataSourceNoteDash");
    if (dashNote) {
      const live = ApiService.getLiveStatus().customers === "live";
      dashNote.textContent = live ? "(live API)" : "(offline demo data)";
      dashNote.style.color = live ? "var(--growth)" : "var(--danger)";
    }
  }

  function renderTransactions() {
    document.getElementById("transactionsTbody").innerHTML = Store.transactions
      .map(
        (t) => `
      <tr><td>${t.name}</td><td>${t.product}</td><td class="mono">${t.date}</td><td class="mono">Rs ${t.amount.toLocaleString()}</td></tr>
    `,
      )
      .join("");
    renderApiNote(
      "apiNoteTransactions",
      ApiService.getLiveStatus().transactions,
    );
  }

  function addCustomer(customer) {
    customer.id = Store.customers.length + 1;
    Store.customers.push(customer);
    ApiService.primeCache("customers", Store.customers); // keep local state authoritative + warm cache
    renderTable();
    renderDashboard();
  }

  return { renderTable, renderDashboard, renderTransactions, addCustomer };
})();

/* ---- bind customer view controls ---- */
document
  .getElementById("customerSearch")
  .addEventListener("input", () => CustomerModule.renderTable());
document
  .getElementById("customerStatusFilter")
  .addEventListener("change", () => CustomerModule.renderTable());
document.querySelectorAll("th.sortable").forEach((th) => {
  th.addEventListener("click", function () {
    const key = this.dataset.key;
    if (Store.customerSort.key === key) {
      Store.customerSort.dir *= -1;
    } else {
      Store.customerSort.key = key;
      Store.customerSort.dir = 1;
    }
    document.querySelectorAll("th.sortable .arrow").forEach((a) => a.remove());
    const arrow = document.createElement("span");
    arrow.className = "arrow";
    arrow.textContent = Store.customerSort.dir === 1 ? "▲" : "▼";
    this.appendChild(arrow);
    CustomerModule.renderTable();
  });
});

/* ---- Add customer modal ---- */
const addModal = document.getElementById("addCustomerModal");
function openAddModal() {
  addModal.classList.add("active");
}
function closeAddModal() {
  addModal.classList.remove("active");
  document.getElementById("addCustomerForm").reset();
}
document
  .getElementById("openAddCustomerBtn1")
  .addEventListener("click", openAddModal);
document
  .getElementById("openAddCustomerBtn2")
  .addEventListener("click", openAddModal);
document
  .getElementById("cancelAddCustomer")
  .addEventListener("click", closeAddModal);
addModal.addEventListener("click", (e) => {
  if (e.target === addModal) closeAddModal();
});

document
  .getElementById("addCustomerForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();
    const newCustomer = {
      name: document.getElementById("ncName").value.trim(),
      company: document.getElementById("ncCompany").value.trim(),
      email: document.getElementById("ncEmail").value.trim(),
      phone: document.getElementById("ncPhone").value.trim(),
      status: document.getElementById("ncStatus").value,
      amount: parseFloat(document.getElementById("ncAmount").value) || 0,
    };
    CustomerModule.addCustomer(newCustomer);
    closeAddModal();
    showToast(`${newCustomer.name} added successfully ✓`);
  });

/* ---- Sales range pills ---- */
document.querySelectorAll(".pill").forEach((p) => {
  p.addEventListener("click", function () {
    document
      .querySelectorAll(".pill")
      .forEach((x) => x.classList.remove("active"));
    this.classList.add("active");
    ChartKit.sales(this.dataset.range);
  });
});

/* ---- Contact form + settings ---- */
document.getElementById("contactForm").addEventListener("submit", function (e) {
  e.preventDefault();
  this.reset();
  showToast("Your message has been sent — we'll respond soon ✓");
});
document
  .getElementById("saveSettingsBtn")
  .addEventListener("click", () => showToast("Settings saved ✓"));

/* ---- Admin: team role list (visible to admin role) ---- */
function renderTeamRoles() {
  document.getElementById("teamRoleList").innerHTML = `
    <div class="role-row"><div class="who"><div class="avatar" style="width:30px;height:30px;font-size:11px;">AQ</div>Aisha Qureshi</div><div class="role-tag">Admin</div></div>
    <div class="role-row"><div class="who"><div class="avatar" style="width:30px;height:30px;font-size:11px; background:var(--growth); color:#fff;">SF</div>Sara Fatima</div><div class="role-tag">Sales Manager</div></div>
    <div class="role-row"><div class="who"><div class="avatar" style="width:30px;height:30px;font-size:11px; background:var(--ink-2); color:#fff;">BR</div>Bilal Raza</div><div class="role-tag">Support Agent</div></div>
    <div class="role-row"><div class="who"><div class="avatar" style="width:30px;height:30px;font-size:11px; background:var(--danger); color:#fff;">HN</div>Hina Naz</div><div class="role-tag">Sales Agent</div></div>
  `;
}
