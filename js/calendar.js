/* ===========================================================
   CALENDAR MODULE
   Simple month-grid calendar backed by MockDB.calendarEvents
   =========================================================== */
const CalendarModule = (function () {
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const dowNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  let viewYear = 2026,
    viewMonth = 7; 
  let selectedDate = null;

  function key(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  function render() {
    document.getElementById("calMonthLabel").textContent =
      `${monthNames[viewMonth]} ${viewYear}`;
    const grid = document.getElementById("calGrid");
    grid.innerHTML = "";
    dowNames.forEach((d) => {
      const el = document.createElement("div");
      el.className = "cal-dow";
      el.textContent = d;
      grid.appendChild(el);
    });
    const firstDow = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const today = new Date(2026, 7, 1); // fixed "today" reference for the demo (Aug 1, 2026)

    for (let i = 0; i < firstDow; i++) {
      const empty = document.createElement("div");
      empty.className = "cal-cell empty";
      grid.appendChild(empty);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const cell = document.createElement("div");
      const dateKey = key(viewYear, viewMonth, d);
      cell.className = "cal-cell";
      if (
        viewYear === today.getFullYear() &&
        viewMonth === today.getMonth() &&
        d === today.getDate()
      )
        cell.classList.add("today");
      if (selectedDate === dateKey) cell.classList.add("selected");
      cell.textContent = d;
      if (MockDB.calendarEvents[dateKey]) {
        const dot = document.createElement("div");
        dot.className = "cal-dot";
        cell.appendChild(dot);
      }
      cell.addEventListener("click", () => {
        selectedDate = dateKey;
        render();
        renderEvents(dateKey);
      });
      grid.appendChild(cell);
    }
  }

  function renderEvents(dateKey) {
    const list = document.getElementById("calEventsList");
    const label = document.getElementById("calSelectedDateLabel");
    const events = MockDB.calendarEvents[dateKey];
    label.textContent = dateKey ? `Selected date: ${dateKey}` : "Select a day";
    if (!events || events.length === 0) {
      list.innerHTML =
        '<div class="cal-empty-note">No meetings or events scheduled for this day.</div>';
      return;
    }
    list.innerHTML = events
      .map(
        (e) =>
          `<div class="cal-event"><b>${e.title}</b><span>${e.time}</span></div>`,
      )
      .join("");
  }

  function bindNav() {
    document.getElementById("calPrev").addEventListener("click", () => {
      viewMonth--;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
      }
      render();
    });
    document.getElementById("calNext").addEventListener("click", () => {
      viewMonth++;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
      }
      render();
    });
  }

  function init() {
    bindNav();
    render();
    renderEvents(null);
  }

  return { init };
})();
