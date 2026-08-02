const LIVE_API_BASE = "https://jsonplaceholder.typicode.com";

// Local fallback dataset — used only if the live API call fails.
const MockDB = {
  customers: [
    {
      id: 1,
      name: "Umar Shareef",
      company: "Shareef Textiles",
      email: "umar@shareef.com",
      phone: "0300-1112233",
      status: "active",
      amount: 45000,
    },
    {
      id: 2,
      name: "Ayesha Malik",
      company: "Malik Traders",
      email: "ayesha@malik.pk",
      phone: "0321-4455667",
      status: "new",
      amount: 12000,
    },
    {
      id: 3,
      name: "Fahad Iqbal",
      company: "Iqbal Motors",
      email: "fahad@iqbalmotors.com",
      phone: "0333-9988776",
      status: "active",
      amount: 78000,
    },
    {
      id: 4,
      name: "Zara Khan",
      company: "Khan Bros",
      email: "zara@khanbros.pk",
      phone: "0345-1122334",
      status: "lost",
      amount: 9000,
    },
    {
      id: 5,
      name: "Hina Raza",
      company: "Raza Enterprises",
      email: "hina@raza.pk",
      phone: "0312-7788990",
      status: "active",
      amount: 15000,
    },
  ],
  transactions: [
    {
      name: "Umar Shareef",
      product: "CRM Pro — Annual Plan",
      date: "28 Jul 2026",
      amount: 45000,
    },
    {
      name: "Fahad Iqbal",
      product: "Fleet Tracking Add-on",
      date: "22 Jul 2026",
      amount: 78000,
    },
    {
      name: "Ayesha Malik",
      product: "Starter Plan",
      date: "15 Jul 2026",
      amount: 12000,
    },
    {
      name: "Hina Raza",
      product: "CRM Pro — Monthly",
      date: "09 Jul 2026",
      amount: 15000,
    },
  ],
  notifications: [
    {
      id: 1,
      title: "New lead came in — Sara Wali",
      time: "5 minutes ago",
      read: false,
    },
    {
      id: 2,
      title: "Deal closed — Rs 78,000",
      time: "1 hour ago",
      read: false,
    },
    {
      id: 3,
      title: "Follow-up reminder: Zara Khan",
      time: "3 hours ago",
      read: false,
    },
    {
      id: 4,
      title: "Monthly sales report is ready",
      time: "Yesterday",
      read: true,
    },
  ],
  teamPerformance: {
    labels: ["Sara Fatima", "Bilal Raza", "Hina Naz", "Aisha Qureshi"],
    data: [42, 31, 27, 19],
  },
  monthlySales: {
    labels8: ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
    labels4: ["Apr", "May", "Jun", "Jul"],
    labels12: [
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
    ],
    data8: [210, 240, 198, 265, 300, 285, 340, 412],
    data4: [300, 285, 340, 412],
    data12: [180, 190, 205, 195, 210, 240, 198, 265, 300, 285, 340, 412],
  },
  calendarEvents: {
    "2026-08-03": [{ title: "Call: Umar Shareef", time: "11:00 AM" }],
    "2026-08-05": [{ title: "Demo: Malik Traders", time: "2:00 PM" }],
    "2026-08-10": [
      { title: "Follow-up: Zara Khan", time: "10:30 AM" },
      { title: "Team Meeting", time: "4:00 PM" },
    ],
    "2026-08-18": [
      { title: "Contract Signing: Iqbal Motors", time: "1:00 PM" },
    ],
  },
};

const statusCycle = ["active", "active", "new", "lost", "active"];
function mapUserToCustomer(u, idx) {
  return {
    id: u.id,
    name: u.name,
    company: u.company && u.company.name ? u.company.name : "Independent",
    email: u.email,
    phone: u.phone,
    status: statusCycle[idx % statusCycle.length],
    amount: 8000 + ((u.id * 3700) % 70000),
  };
}

const PRODUCTS = [
  "CRM Pro — Annual Plan",
  "Fleet Tracking Add-on",
  "Starter Plan",
  "CRM Pro — Monthly",
  "Analytics Add-on",
  "Onboarding Package",
];
function mapPostToTransaction(post, customerName, idx) {
  const title = post.title.charAt(0).toUpperCase() + post.title.slice(1);
  return {
    name: customerName,
    product: title.length > 34 ? title.slice(0, 34) + "…" : title,
    date: [
      "28 Jul 2026",
      "22 Jul 2026",
      "15 Jul 2026",
      "09 Jul 2026",
      "03 Jul 2026",
    ][idx % 5],
    amount: 9000 + ((post.id * 2900) % 80000),
  };
}

const ApiService = (function () {
  const cache = new Map(); // key -> {data, time}
  const inflight = new Map(); // key -> Promise (request de-duplication)
  const CACHE_TTL = 60000; // 60s TTL
  const liveStatus = { customers: "pending", transactions: "pending" }; // 'live' | 'fallback'

  function delay(ms) {
    return new Promise((res) => setTimeout(res, ms));
  }

  async function fetchLiveCustomers() {
    const res = await fetch(`${LIVE_API_BASE}/users`);
    if (!res.ok) throw new Error("Live API responded with " + res.status);
    const users = await res.json();
    liveStatus.customers = "live";
    return users.map(mapUserToCustomer);
  }

  async function fetchLiveTransactions(customers) {
    const res = await fetch(`${LIVE_API_BASE}/posts`);
    if (!res.ok) throw new Error("Live API responded with " + res.status);
    const posts = await res.json();
    liveStatus.transactions = "live";
    const chosen = customers.slice(0, 5).map((c, idx) => {
      const post = posts.find((p) => p.userId === c.id) || posts[idx];
      return mapPostToTransaction(post, c.name, idx);
    });
    return chosen;
  }

  async function get(endpoint, { force = false } = {}) {
    const cached = cache.get(endpoint);
    if (!force && cached && Date.now() - cached.time < CACHE_TTL) {
      return cached.data; // cache hit — no network call
    }
    if (inflight.has(endpoint)) {
      return inflight.get(endpoint); // de-dupe concurrent calls for same data
    }

    const promise = (async () => {
      let data;
      try {
        if (endpoint === "customers") {
          data = await fetchLiveCustomers();
        } else if (endpoint === "transactions") {
          const customers = cache.get("customers")
            ? cache.get("customers").data
            : await fetchLiveCustomers();
          data = await fetchLiveTransactions(customers);
        } else {
          // notifications / teamPerformance / monthlySales / calendarEvents are
          // local demo data — no suitable public endpoint exists for these.
          await delay(200 + Math.random() * 300);
          data = JSON.parse(JSON.stringify(MockDB[endpoint]));
        }
      } catch (err) {
        console.warn(
          `[ApiService] Live fetch failed for "${endpoint}", using bundled fallback data.`,
          err,
        );
        if (endpoint === "customers") liveStatus.customers = "fallback";
        if (endpoint === "transactions") liveStatus.transactions = "fallback";
        data = JSON.parse(JSON.stringify(MockDB[endpoint]));
      }
      cache.set(endpoint, { data, time: Date.now() });
      inflight.delete(endpoint);
      return data;
    })();

    inflight.set(endpoint, promise);
    return promise;
  }

  function invalidate(endpoint) {
    cache.delete(endpoint);
  }
  function primeCache(endpoint, data) {
    cache.set(endpoint, { data, time: Date.now() });
  }
  function getLiveStatus() {
    return liveStatus;
  }

  return { get, invalidate, primeCache, getLiveStatus };
})();
