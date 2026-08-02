/* ===========================================================
   ROLE-BASED ACCESS CONTROL (RBAC)
   =========================================================== */
const RBAC = (function () {
  const roleLabels = {
    admin: "Administrator",
    manager: "Sales Manager",
    agent: "Sales Agent",
  };
  const roleInitials = { admin: "AQ", manager: "SF", agent: "BR" };
  const roleNames = {
    admin: "Aisha Qureshi",
    manager: "Sara Fatima",
    agent: "Bilal Raza",
  };

  function applyRole(role) {
    Store.currentRole = role;
    Store.currentUser.name = roleNames[role];
    document.getElementById("userAvatar").textContent = roleInitials[role];
    document.getElementById("userName").textContent = roleNames[role];
    document.getElementById("userRoleLabel").textContent = roleLabels[role];
    document.getElementById("dashUserName").textContent =
      roleNames[role].split(" ")[0];
    document.getElementById("roleSwitch").value = role;

    let activeIsHidden = false;
    document.querySelectorAll(".nav-item").forEach((item) => {
      const allowed = (item.dataset.roles || "").split(",");
      const ok = allowed.includes(role);
      item.classList.toggle("hidden-role", !ok);
      if (!ok && item.classList.contains("active")) activeIsHidden = true;
    });
    if (activeIsHidden) {
      document
        .querySelectorAll(".nav-item")
        .forEach((i) => i.classList.remove("active"));
      document
        .querySelectorAll(".view")
        .forEach((v) => v.classList.remove("active"));
      const dash = document.querySelector('.nav-item[data-view="dashboard"]');
      dash.classList.add("active");
      document.getElementById("view-dashboard").classList.add("active");
    }
  }

  return { applyRole, roleLabels };
})();

document.getElementById("roleSwitch").addEventListener("change", function () {
  RBAC.applyRole(this.value);
  showToast("Role switched to: " + RBAC.roleLabels[this.value]);
});
