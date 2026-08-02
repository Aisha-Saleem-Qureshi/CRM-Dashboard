/* ===========================================================
   APP BOOTSTRAP — login, navigation, view lifecycle
   =========================================================== */

/* ---- Theme toggle (dark/light) ---- */
(function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem("nexora-theme");
  } catch (e) {
    /* storage unavailable */
  }
  // Obsidian dark is the default look; light mode is the opt-in state.
  if (saved === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  }

  document
    .getElementById("themeToggleBtn")
    .addEventListener("click", function () {
      const isLight =
        document.documentElement.getAttribute("data-theme") === "light";
      if (isLight) {
        document.documentElement.removeAttribute("data-theme");
        try {
          localStorage.setItem("nexora-theme", "dark");
        } catch (e) {}
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        try {
          localStorage.setItem("nexora-theme", "light");
        } catch (e) {}
      }
      if (typeof ChartKit !== "undefined") ChartKit.refreshTheme();
    });
})();

/* ---- Mobile off-canvas sidebar (hamburger menu) ---- */
(function initMobileNav() {
  const sidebar = document.querySelector(".sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  const menuBtn = document.getElementById("mobileMenuBtn");
  if (!sidebar || !overlay || !menuBtn) return;

  function openMenu() {
    sidebar.classList.add("open");
    overlay.classList.add("active");
  }
  function closeMenu() {
    sidebar.classList.remove("open");
    overlay.classList.remove("active");
  }

  menuBtn.addEventListener("click", openMenu);
  overlay.addEventListener("click", closeMenu);
  // Close the drawer automatically once a section is chosen on mobile
  document
    .querySelectorAll(".nav-item")
    .forEach((item) => item.addEventListener("click", closeMenu));
})();

document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const pass = document.getElementById("loginPass").value.trim();
  const role = document.getElementById("loginRole").value;
  const err = document.getElementById("loginError");

  if (pass === "admin123" && email.length > 3) {
    err.style.display = "none";
    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("app").style.display = "block";
    boot(role);
  } else {
    err.style.display = "block";
  }
});

document.getElementById("logoutBtn").addEventListener("click", function () {
  document.getElementById("app").style.display = "none";
  document.getElementById("loginScreen").style.display = "flex";
  document.getElementById("loginForm").reset();
  document.getElementById("loginEmail").value = "admin@nexora.com";
  document.getElementById("loginPass").value = "admin123";
});

const loadedViews = new Set();

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", function () {
    if (this.classList.contains("hidden-role")) return;
    document
      .querySelectorAll(".nav-item")
      .forEach((i) => i.classList.remove("active"));
    this.classList.add("active");
    document
      .querySelectorAll(".view")
      .forEach((v) => v.classList.remove("active"));
    const viewName = this.dataset.view;
    document.getElementById("view-" + viewName).classList.add("active");
    ensureViewData(viewName);
  });
});

async function ensureViewData(viewName) {
  if (viewName === "analytics" && !loadedViews.has("analytics")) {
    Store.teamPerformance = await ApiService.get("teamPerformance");
    ChartKit.analytics();
    loadedViews.add("analytics");
  }
  if (viewName === "admin" && !loadedViews.has("admin")) {
    renderTeamRoles();
    loadedViews.add("admin");
  }
  if (viewName === "calendar" && !loadedViews.has("calendar")) {
    CalendarModule.init();
    loadedViews.add("calendar");
  }
}

/* ---- Boot sequence after login ---- */
async function boot(role) {
  RBAC.applyRole(role);
  SearchModule.bind();

  const [customers, transactions, monthlySales] = await Promise.all([
    ApiService.get("customers"),
    ApiService.get("transactions"),
    ApiService.get("monthlySales"),
  ]);
  Store.customers = customers;
  Store.transactions = transactions;
  Store.monthlySales = monthlySales;

  CustomerModule.renderDashboard();
  CustomerModule.renderTable();
  CustomerModule.renderTransactions();
  ChartKit.dash();
  ChartKit.sales("8");

  NotificationModule.load();
}
