/* ===========================================================
   NOTIFICATION CENTER
   =========================================================== */
const NotificationModule = (function () {
  function render() {
    const list = document.getElementById("notifList");
    const items = Store.notifications;
    list.innerHTML =
      items
        .map(
          (n) => `
      <div class="notif-item ${n.read ? "read" : ""}" data-id="${n.id}">
        <div class="n-dot"></div>
        <div>${n.title}<div class="n-time">${n.time}</div></div>
      </div>
    `,
        )
        .join("") || '<div class="notif-item">No notifications</div>';
    updateBadge();
  }
  function updateBadge() {
    const unread = Store.notifications.filter((n) => !n.read).length;
    const badge = document.getElementById("notifBadge");
    badge.textContent = unread;
    badge.style.display = unread > 0 ? "flex" : "none";
  }
  async function load() {
    Store.notifications = await ApiService.get("notifications");
    render();
  }
  function markAllRead() {
    Store.notifications.forEach((n) => (n.read = true));
    render();
  }
  return { load, render, markAllRead };
})();

const notifBtn = document.getElementById("notifBtn");
const notifPanel = document.getElementById("notifPanel");
notifBtn.addEventListener("click", function (e) {
  e.stopPropagation();
  notifPanel.classList.toggle("active");
});
document
  .getElementById("markAllReadBtn")
  .addEventListener("click", function (e) {
    e.stopPropagation();
    NotificationModule.markAllRead();
  });
document.addEventListener("click", function (e) {
  if (!notifPanel.contains(e.target) && e.target !== notifBtn) {
    notifPanel.classList.remove("active");
  }
});
