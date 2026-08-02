/* ===========================================================
   CHART KIT — thin wrapper around Chart.js for all visualizations
   =========================================================== */
const ChartKit = (function () {
  let dashChart, salesChart, statusDonut, teamBar, revenueTrend;

  function themeColors() {
    const light =
      document.documentElement.getAttribute("data-theme") === "light";
    return light
      ? {
          grid: "#E1E0D2",
          text: "#6E8177",
          accent: "#B8860E",
          accentSoft: "rgba(184,134,14,0.12)",
          growth: "#1F8A5F",
          growthSoft: "rgba(31,138,95,0.10)",
          indigo: "#0E8F63",
          danger: "#C0463C",
        }
      : {
          grid: "#1E4234",
          text: "#8FAA9C",
          accent: "#D8AE44",
          accentSoft: "rgba(216,174,68,0.14)",
          growth: "#3FCB93",
          growthSoft: "rgba(63,203,147,0.12)",
          indigo: "#1FAE79",
          danger: "#E1594C",
        };
  }

  function dash() {
    const ctx = document.getElementById("dashSalesChart");
    const {
      grid: gridColor,
      text: textColor,
      accent,
      accentSoft,
    } = themeColors();
    if (dashChart) dashChart.destroy();
    dashChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: Store.monthlySales.labels8,
        datasets: [
          {
            label: "Sales (Rs '000)",
            data: Store.monthlySales.data8,
            borderColor: accent,
            backgroundColor: accentSoft,
            pointBackgroundColor: accent,
            pointRadius: 4,
            tension: 0.35,
            fill: true,
            borderWidth: 2.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { size: 11 } },
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { size: 11 } },
          },
        },
      },
    });
  }

  let lastRange = "8";
  function sales(range = "8") {
    lastRange = range;
    const ctx = document.getElementById("salesMainChart");
    const { grid: gridColor, text: textColor, indigo } = themeColors();
    const labels =
      range === "4"
        ? Store.monthlySales.labels4
        : range === "12"
          ? Store.monthlySales.labels12
          : Store.monthlySales.labels8;
    const data =
      range === "4"
        ? Store.monthlySales.data4
        : range === "12"
          ? Store.monthlySales.data12
          : Store.monthlySales.data8;
    if (salesChart) salesChart.destroy();
    salesChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Sales (Rs '000)",
            data,
            backgroundColor: indigo,
            borderRadius: 6,
            maxBarThickness: 42,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { size: 11 } },
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { size: 11 } },
          },
        },
      },
    });
  }

  function analytics() {
    const {
      grid: gridColor,
      text: textColor,
      accent,
      growth,
      growthSoft,
      indigo,
      danger,
    } = themeColors();
    const statusCounts = { new: 0, active: 0, lost: 0 };
    Store.customers.forEach(
      (c) => (statusCounts[c.status] = (statusCounts[c.status] || 0) + 1),
    );

    const ctx1 = document.getElementById("statusDonutChart");
    if (statusDonut) statusDonut.destroy();
    statusDonut = new Chart(ctx1, {
      type: "doughnut",
      data: {
        labels: ["New Lead", "Active", "Lost"],
        datasets: [
          {
            data: [statusCounts.new, statusCounts.active, statusCounts.lost],
            backgroundColor: [accent, indigo, danger],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "65%",
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: textColor, font: { size: 12 }, padding: 16 },
          },
        },
      },
    });

    const ctx2 = document.getElementById("teamBarChart");
    if (teamBar) teamBar.destroy();
    teamBar = new Chart(ctx2, {
      type: "bar",
      data: {
        labels: Store.teamPerformance.labels,
        datasets: [
          {
            label: "Deals Closed",
            data: Store.teamPerformance.data,
            backgroundColor: accent,
            borderRadius: 6,
            maxBarThickness: 36,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { size: 11 } },
          },
          y: {
            grid: { display: false },
            ticks: { color: textColor, font: { size: 11 } },
          },
        },
      },
    });

    const ctx3 = document.getElementById("revenueTrendChart");
    if (revenueTrend) revenueTrend.destroy();
    revenueTrend = new Chart(ctx3, {
      type: "line",
      data: {
        labels: Store.monthlySales.labels8,
        datasets: [
          {
            label: "Revenue",
            data: Store.monthlySales.data8,
            borderColor: growth,
            backgroundColor: growthSoft,
            pointRadius: 3,
            tension: 0.35,
            fill: true,
            borderWidth: 2.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { size: 11 } },
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { size: 11 } },
          },
        },
      },
    });
  }

  function refreshTheme() {
    if (dashChart) dash();
    if (salesChart) sales(lastRange);
    if (statusDonut) analytics();
  }

  return { dash, sales, analytics, refreshTheme };
})();
