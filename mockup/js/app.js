/* QuickErrand design-review prototype. All people, money and outcomes are fictional. */
(() => {
  "use strict";

  const D = window.QuickErrandData;
  const vendorProfileFixtures = Object.fromEntries(
    D.vendors.map((shop) => [
      shop.id,
      { name: shop.name, category: shop.category },
    ]),
  );
  const catalogFixtures = Object.fromEntries(
    D.vendors
      .filter((shop) => shop.products || shop.service === "gas")
      .map((shop) => [
        shop.id,
        shop.products
          ? structuredClone(shop.products)
          : [
              {
                id: "refill",
                name: "Cooking gas refill",
                desc: "Station-inspected refill, priced per kg",
                category: "Refills",
                price: shop.rate,
                image: "catalog-gas-cylinder.webp",
                required: [],
                addOns: [],
                cylinderSizes: ["3 kg", "6 kg", "12.5 kg"],
              },
            ],
      ]),
  );
  const KEY = "quickerrand-mockup-v1";
  const app = document.getElementById("app");
  const money = (amount) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format((amount || 0) / 100);
  const safe = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  const uid = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
  const today = () => new Date().toISOString().slice(0, 10);
  const homeFor = (role) =>
    ({
      buyer: "home",
      runner: "dashboard",
      vendor: "overview",
      admin: "overview",
    })[role];
  const starter = () => ({
    onboarded: false,
    role: "buyer",
    signedIn: false,
    name: "Guest",
    campus: "ABU · Samaru",
    view: "welcome",
    cart: [],
    orders: [],
    orderReviewSeeded: false,
    inquiries: [],
    chatThreads: [],
    messagesReviewSeeded: false,
    refunds: [],
    tips: [],
    payouts: [],
    notices: [],
    audit: [],
    catalogs: {},
    businessHours: {},
    businessSettings: {},
    gasPreview: false,
    offline: false,
    vendorStatuses: {},
    vendorWorkspace: "mamat",
    runnerIdentity: "amina",
    runnerOnline: true,
    gasEligible: false,
    gasInterest: false,
    runnerApproved: true,
    vendorApproved: true,
    demoCredits: false,
    pricing: {
      delivery: 130000,
      package: 160000,
      errand: 190000,
      platform: 30000,
      runnerMinimum: 95000,
      vendorTimeout: 8,
      runnerTimeout: 3,
    },
    authReturn: null,
    phone: "+234 803 123 4567",
    bio: "Reliable. Punctual. Ready to deliver.",
    runnerAvatar: "runner-portrait.webp",
    runnerKycStatus: "verified",
    runnerKycRejectionReason:
      "Student ID photo was unclear or expired. Please upload a clear photo of your current session student ID.",
    runnerStudentId: "ABU/SCI/2021/0492",
    runnerNin: "*********4821",
    runnerTransport: "Motorcycle",
    runnerVehiclePlate: "KBC 492 ZAR",
    runnerServices: ["food", "grocery", "package", "errand"],
    payoutBank: "Kuda Bank",
    payoutAccountNumber: "2049182371",
    payoutAccountName: "AMINA YUSUF",
    payoutStatus: "verified",
    payoutSchedule: "daily",
    availabilityHoursStart: "08:00",
    availabilityHoursEnd: "20:00",
    availabilityDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    serviceAreas: [
      "Samaru North Gate & Ribadu Area",
      "Main Campus & Faculties",
      "Hostels & Residential Halls (Suleiman, Danfodio, Amina)",
      "Kashim Ibrahim Library Complex",
    ],
  });
  let state;
  try {
    state = { ...starter(), ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    state = starter();
  }
  state.payouts ||= [];
  state.pricing ||= starter().pricing;
  state.vendorStatuses ||= {};
  state.catalogs ||= {};
  state.businessHours ||= {};
  state.businessSettings ||= {};
  state.chatThreads ||= [];
  state.phone ||= "+234 803 123 4567";
  state.bio ||= "Reliable. Punctual. Ready to deliver.";
  state.runnerAvatar ||= "runner-portrait.webp";
  state.runnerKycStatus ||= "verified";
  state.runnerKycRejectionReason ||=
    "Student ID photo was unclear or expired. Please upload a clear photo of your current session student ID.";
  state.runnerStudentId ||= "ABU/SCI/2021/0492";
  state.runnerNin ||= "*********4821";
  state.runnerTransport ||= "Motorcycle";
  state.runnerVehiclePlate ||= "KBC 492 ZAR";
  state.runnerServices ||= ["food", "grocery", "package", "errand"];
  state.payoutBank ||= "Kuda Bank";
  state.payoutAccountNumber ||= "2049182371";
  state.payoutAccountName ||= "AMINA YUSUF";
  state.payoutStatus ||= "verified";
  state.payoutSchedule ||= "daily";
  state.availabilityHoursStart ||= "08:00";
  state.availabilityHoursEnd ||= "20:00";
  state.availabilityDays ||= ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  state.serviceAreas ||= [
    "Samaru North Gate & Ribadu Area",
    "Main Campus & Faculties",
    "Hostels & Residential Halls (Suleiman, Danfodio, Amina)",
    "Kashim Ibrahim Library Complex",
  ];
  const hydrateVendorProfiles = () =>
    D.vendors.forEach((shop) =>
      Object.assign(
        shop,
        vendorProfileFixtures[shop.id],
        state.businessSettings[shop.id]?.profile
          ? {
              name: state.businessSettings[shop.id].profile.name,
              category: state.businessSettings[shop.id].profile.category,
            }
          : {},
      ),
    );
  hydrateVendorProfiles();
  function hydrateCatalogs() {
    for (const shop of D.vendors) {
      const seed = catalogFixtures[shop.id];
      if (!seed) continue;
      const saved = state.catalogs[shop.id];
      shop.products = (saved?.products || structuredClone(seed)).map(
        (item) => ({
          ...item,
          status: item.status || (item.out ? "Out of Stock" : "Available"),
          required: item.required || [],
          addOns: item.addOns || [],
          maxQty: item.maxQty || 10,
        }),
      );
      state.catalogs[shop.id] = {
        products: shop.products,
        categories:
          saved?.categories ||
          [...new Set(seed.map((item) => item.category))].map((name) => ({
            name,
            status: "Active",
          })),
      };
      if (shop.service === "gas")
        shop.rate =
          shop.products.find((item) => item.status !== "Archived")?.price ||
          seed[0].price;
    }
  }
  hydrateCatalogs();
  if (state.onboarded) state.view = homeFor(state.role);
  const ui = {
    modal: null,
    modalReturn: null,
    toast: "",
    selectedVendor: "mamat",
    pendingCheckout: null,
    search: "",
    filter: "All",
    menuCategory: "All",
    catalogSearch: "",
    catalogCategory: "All",
    catalogAvailability: "All",
    vendorOrderSearch: "",
    vendorOrderFilter: "All",
    vendorInquiryFilter: "All",
    orderTab: "All",
    orderService: "All",
    ordersEmpty: false,
    walletFilter: "All Activity",
    messageFilter: "All",
    messageSearch: "",
    messageActive: null,
    messageMobileOpen: false,
    messageReviewState: "normal",
    settingsSection: "profile",
    settingsEditing: false,
    settingsAccountMenu: false,
    foodFiltersOpen: false,
    foodSort: "recommended",
    foodMinRating: "any",
    review: false,
    revealFailure: false,
  };

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* private browsing still works */
    }
  };
  const update = (changes) => {
    Object.assign(state, changes);
    save();
    render();
  };
  const alert = (message) => {
    ui.toast = message;
    let node = app.querySelector(".toast");
    if (!node) {
      node = document.createElement("div");
      node.className = "toast";
      node.setAttribute("role", "status");
      app.appendChild(node);
    }
    node.textContent = message;
    window.setTimeout(() => {
      if (ui.toast === message) {
        ui.toast = "";
        app.querySelector(".toast")?.remove();
      }
    }, 4200);
  };
  const record = (event, detail) => {
    state.audit.unshift({
      id: uid("audit"),
      event,
      detail,
      at: new Date().toISOString(),
    });
    state.audit = state.audit.slice(0, 40);
  };
  const note = (text, tone = "info") => {
    state.notices.unshift({
      id: uid("note"),
      text,
      tone,
      at: new Date().toISOString(),
    });
    state.notices = state.notices.slice(0, 20);
  };
  const vendor = (id) => D.vendors.find((item) => item.id === id);
  const vendorArtwork = (shop) =>
    shop.id === "shawarma"
      ? "chicken-shawarma.webp"
      : shop.id === "frost"
        ? "frost-ice-cream.png"
        : shop.id === "mackd" || shop.id === "samaru-bakes"
          ? "catalog-bread.webp"
          : shop.service === "food"
            ? "jollof-chicken.webp"
            : shop.service === "grocery"
              ? "campus-grocery.webp"
              : shop.service === "gas"
                ? "catalog-gas-cylinder.webp"
                : "campus-corner.png";
  function businessSettings(shop) {
    if (!state.businessSettings[shop.id])
      state.businessSettings[shop.id] = {
        profile: {
          name: shop.name,
          category: shop.category,
          description:
            shop.service === "food"
              ? "Fresh campus meals, prepared with care."
              : shop.service === "grocery"
                ? "Everyday essentials for the campus community."
                : shop.service === "gas"
                  ? "Station-managed cooking gas refill enquiries."
                  : "Laundry service preview for a future release.",
          address: "ABU Samaru, Zaria",
          phone: "+234 800 000 0000",
          phoneVerified: true,
          email: `${shop.id.replace(/[^a-z0-9]/g, "")}@example.test`,
          logo: "initials",
          banner: vendorArtwork(shop),
        },
        documents: [
          {
            id: "business-record",
            type: "Business registration",
            name: "Demo registration record",
            status: "Under review",
            expiry: "2027-12-31",
          },
        ],
        settlement: {
          bank: "Not connected",
          accountName: shop.name,
          last4: "",
          cadence: "Weekly",
          status: "Not verified",
        },
        staff: [
          {
            id: "owner",
            name: "Business owner",
            email: "owner@example.test",
            role: "Owner",
            status: "Active",
          },
        ],
        notifications: {
          orders: true,
          inquiries: true,
          messages: true,
          cancellations: true,
          settlement: false,
        },
        service: {
          pickup: true,
          delivery: shop.service !== "laundry",
          prepMinutes: 20,
          inquiries: true,
          handlingNote: "",
        },
        security: { twoFactor: false, loginAlerts: true },
      };
    return state.businessSettings[shop.id];
  }
  const vendorMethods = (shop) => {
    const choices = businessSettings(shop).service;
    return [
      ["delivery", "Delivery to me"],
      ["pickup", "I'll pick it up"],
    ].filter(([method]) => choices[method]);
  };
  const catalog = (shop) => state.catalogs[shop.id];
  const catalogStatus = (item) =>
    item.status || (item.out ? "Out of Stock" : "Available");
  const buyerProducts = (shop) =>
    (shop.products || [])
      .filter(
        (item) =>
          !["Hidden", "Archived"].includes(catalogStatus(item)) &&
          catalog(shop)?.categories.find(
            (category) => category.name === item.category,
          )?.status === "Active",
      )
      .sort(
        (a, b) =>
          catalog(shop).categories.findIndex(
            (entry) => entry.name === a.category,
          ) -
          catalog(shop).categories.findIndex(
            (entry) => entry.name === b.category,
          ),
      );
  const catalogSave = (shop) => {
    state.catalogs[shop.id] = {
      products: shop.products,
      categories: catalog(shop).categories,
    };
    if (shop.service === "gas")
      shop.rate =
        shop.products.find((item) => item.status === "Available")?.price ||
        shop.rate;
    save();
    render();
  };
  const vendorStatus = (item) => state.vendorStatuses[item.id] || item.status;
  const weekDays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const vendorHours = (shop) =>
    state.businessHours[shop.id] ||
    weekDays.map((day, index) => ({
      day,
      open: index !== 6,
      from: "09:00",
      to: "20:00",
    }));
  const hoursToday = (shop) => {
    const day = new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      timeZone: "Africa/Lagos",
    }).format(new Date());
    const hours = vendorHours(shop).find((item) => item.day === day);
    return hours?.open ? `${hours.from}–${hours.to} today` : "Closed today";
  };
  const order = (id) => state.orders.find((item) => item.id === id);
  const service = (id) => D.services.find((item) => item.id === id);
  const ordersSorted = () => [...state.orders].reverse();
  const shortId = (id) => id?.split("-").at(-1).toUpperCase() || "";
  const dateLabel = (iso) =>
    iso
      ? new Date(iso).toLocaleString("en-NG", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "Africa/Lagos",
        })
      : "—";
  const pill = (label, tone = "neutral") =>
    `<span class="pill pill--${tone}">${safe(label)}</span>`;
  const button = (label, action, extra = "", attrs = "") =>
    `<button type="button" class="button ${extra}" data-action="${action}" ${attrs}>${label}</button>`;
  const sectionTitle = (title, sub = "", action = "") =>
    `<div class="section-heading"><div><h2>${title}</h2>${sub ? `<p class="muted">${sub}</p>` : ""}</div>${action}</div>`;
  const field = (label, name, type = "text", options = {}) =>
    `<label class="field"><span>${label}${options.required ? " *" : ""}</span><input class="input" name="${name}" type="${type}" ${options.required ? "required" : ""} ${options.min ? `${["number", "date"].includes(type) ? "min" : "minlength"}="${options.min}"` : ""} ${options.max ? `max="${options.max}"` : ""} ${options.step ? `step="${options.step}"` : ""} ${options.placeholder ? `placeholder="${safe(options.placeholder)}"` : ""} ${options.value ? `value="${safe(options.value)}"` : ""}></label>`;
  const select = (label, name, choices, selected, required = true) =>
    `<label class="field"><span>${label}${required ? " *" : ""}</span><select class="select" name="${name}" ${required ? "required" : ""}>${choices
      .map((item) => {
        const [value, text] = Array.isArray(item) ? item : [item, item];
        return `<option value="${safe(value)}" ${value === selected ? "selected" : ""}>${safe(text)}</option>`;
      })
      .join("")}</select></label>`;
  const textarea = (label, name, placeholder = "", required = true) =>
    `<label class="field"><span>${label}${required ? " *" : ""}</span><textarea class="textarea" name="${name}" ${required ? "required" : ""} placeholder="${safe(placeholder)}"></textarea></label>`;
  const empty = (title, detail, action = "") =>
    `<div class="empty"><div class="empty__icon">✧</div><h3>${title}</h3><p>${detail}</p>${action}</div>`;
  const statusTone = (status) =>
    ({
      completed: "success",
      delivered: "success",
      cancelled: "danger",
      rejected: "danger",
      refund_pending: "warning",
      payment_failed: "danger",
      awaiting_vendor: "warning",
      awaiting_payment: "warning",
      awaiting_runner: "warning",
      scheduled: "info",
      preparing: "info",
      ready: "info",
      en_route: "info",
      assigned: "info",
    })[status] || "neutral";
  const readable = (value) =>
    ({
      awaiting_vendor: "Vendor confirmation",
      awaiting_quote: "Provider quote pending",
      awaiting_payment: "Payment authorization",
      awaiting_runner: "Runner offer pending",
      assigned: "Runner assigned",
      preparing: "Preparing",
      ready: "Ready for pickup",
      picked_up: "Collected",
      en_route: "On the way",
      completed: "Completed",
      cancelled: "Cancelled",
      rejected: "Rejected",
      payment_failed: "Payment failed",
      scheduled: "Scheduled window",
      refund_pending: "Refund processing",
      inspection: "Station inspection",
      refilling: "Refilling",
      returning: "Returning cylinder",
    })[value] ||
    value?.replaceAll("_", " ") ||
    "Pending";

  function resetMessageNavigation() {
    ui.messageFilter = "All";
    ui.messageSearch = "";
    ui.messageActive = null;
    ui.messageMobileOpen = false;
  }

  function navigate(view, role = state.role) {
    if (role !== state.role) resetMessageNavigation();
    state.role = role;
    state.view = view;
    save();
    ui.modal = null;
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function requireAuth(nextView) {
    if (state.signedIn) return true;
    state.authReturn = nextView;
    update({ view: "login" });
    return false;
  }

  function lineIcon(name, size = 23) {
    const paths = {
      home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
      orders:
        '<rect x="5" y="3" width="14" height="19" rx="2"/><path d="M9 3.5h6M9 9h6M9 13h6M9 17h4"/>',
      wallet:
        '<rect x="3" y="6" width="18" height="15" rx="2"/><path d="M3 9V6a2 2 0 0 1 2-2h13m3 7h-6a2 2 0 0 0 0 4h6m-5-2h.01"/>',
      messages:
        '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3-.5L3 21l1.5-6.2A8.5 8.5 0 1 1 21 11.5Z"/>',
      profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Zm-8 12a2 2 0 0 0 4 0"/>',
      shield:
        '<path d="m12 2 8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4Z"/><path d="m9 12 2 2 4-4"/>',
      edit: '<path d="M4 20h4l11-11-4-4L4 16v4Zm9-13 4 4"/>',
      help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.6 2.6 0 0 1 5 .9c0 1.8-2.6 2-2.6 4M12 17h.01"/>',
      search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
      filter:
        '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="white"/><circle cx="15" cy="17" r="2" fill="white"/>',
      location:
        '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
      food: '<path d="M4 3v8m3-8v8m3-8v8M4 7h6m-3 4v10M17 3c-2 2-3 5-3 8h4V3Zm1 8v10"/>',
      grocery:
        '<circle cx="9" cy="20" r="1"/><circle cx="19" cy="20" r="1"/><path d="M2 4h3l2.5 12h12L22 8H6"/>',
      store:
        '<path d="M3 10h18v11H3zM2 10l2-6h16l2 6M8 21v-7h8v7M2 10c0 2 3 3 5 1 1 2 4 2 5 0 1 2 4 2 5 0 2 2 5 1 5-1"/>',
      package:
        '<path d="m12 2 9 5-9 5-9-5 9-5Zm-9 5v10l9 5 9-5V7M12 12v10m-4-18 9 5"/>',
      errand:
        '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4.5V2h6v2.5M9 10h6M9 14h6M9 18h3"/>',
      gas: '<path d="M5 4h10v17H5zM7 2h6v2m-8 9h10m0-6h3l2 2v8a2 2 0 0 1-4 0v-4"/>',
      laundry: '<path d="m8 3 4 2 4-2 5 5-3 3-2-1v11H8V10l-2 1-3-3 5-5Z"/>',
      bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="m5.5 17.5 4-9 5 9h-9Zm9 0 4-9m-8-2h3m-4 2h9"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
      chevron: '<path d="m9 5 7 7-7 7"/>',
      plus: '<path d="M12 4v16M4 12h16"/>',
      bag: '<path d="M5 8h14l-1 13H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2m-5 6h4m-2-2v4"/>',
      user: '<circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/>',
      lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
      calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
      bank: '<path d="m2 7 10-5 10 5v2H2V7Zm2 4v8m5-8v8m6-8v8m5-8v8M2 21h20"/>',
      alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>',
      check: '<path d="m5 12 5 5L20 7"/>',
    };
    return `<svg class="qe-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.chevron}</svg>`;
  }

  function navLinks() {
    return D.nav[state.role]
      .map(
        ([view, label]) =>
          `<button type="button" class="nav-link ${state.view === view ? "is-active" : ""}" data-nav="${view}" aria-current="${state.view === view ? "page" : "false"}"><span aria-hidden="true">${lineIcon(view === "dashboard" ? "home" : view === "jobs" ? "orders" : view)}</span><span>${label}</span></button>`,
      )
      .join("");
  }

  function shell(content) {
    const buyer = state.role === "buyer";
    const nav = navLinks();
    return `<div class="app-shell role-${state.role}" data-view="${safe(state.view)}">
      <div class="review-bar"><span><strong>DESIGN REVIEW</strong> · Fictional data · No real payments</span><div class="review-bar__actions">
        <button type="button" data-action="review-toggle" aria-expanded="${ui.review}">Review tools ${ui.review ? "▴" : "▾"}</button>
        ${ui.review ? `<label>View as <select data-role-switch aria-label="Review role"><option value="buyer" ${state.role === "buyer" ? "selected" : ""}>Buyer</option><option value="runner" ${state.role === "runner" ? "selected" : ""}>Runner</option><option value="vendor" ${state.role === "vendor" ? "selected" : ""}>Vendor</option><option value="admin" ${state.role === "admin" ? "selected" : ""}>Super Admin</option></select></label>${state.role === "runner" ? `<label>Runner persona <select name="runnerIdentity" aria-label="Review as runner">${D.sampleRunners.map((item) => `<option value="${item.id}" ${state.runnerIdentity === item.id ? "selected" : ""}>${safe(item.name)}${item.specialist ? " (Gas Specialist)" : ""}</option>`).join("")}</select></label>` : ""}<select data-scenario aria-label="Load demo scenario"><option value="">Load a scenario…</option><option value="restaurant">A · Restaurant order</option><option value="grocery">B · Grocery quote</option><option value="errand">C · Scheduled errand</option><option value="gas">D · Gas refill preview</option><option value="refund">E · Refund and Wallet</option><option value="empty-runner">F · Runner empty state</option></select><button type="button" data-action="toggle-offline">${state.offline ? "Go online" : "Simulate offline"}</button><button type="button" data-action="reset-demo">Reset demo data</button>` : ""}</div></div>
      <header class="topbar"><div class="topbar__inner"><button class="brand" data-nav="${homeFor(state.role)}" aria-label="QuickErrand home"><span class="brand__mark">${lineIcon("bag", 26)}</span><span>QuickErrand</span></button>
      ${buyer ? `<label class="topbar__search"><span class="sr-only">Search campus vendors</span>${lineIcon("search", 22)}<input class="input" data-search-header placeholder="What do you want to get done today?"></label><nav class="topbar__nav" aria-label="Buyer navigation">${nav}</nav><div class="topbar__tools"><button type="button" class="icon-button topbar__cart" data-nav="cart" aria-label="Cart, ${state.cart.length} items">${lineIcon("grocery", 22)}<span class="count">${state.cart.length}</span></button><button type="button" class="icon-button topbar__notifications" data-nav="notifications" aria-label="Notifications">🔔${state.notices.length ? `<span class="count">${state.notices.length}</span>` : ""}</button><button type="button" class="home-profile" data-nav="profile" aria-label="Profile"><img src="./assets/hero-student.webp" alt=""><span>${safe(state.signedIn ? state.name.split(" ")[0] : "John")}</span>${lineIcon("chevron", 16)}</button></div>` : state.role === "runner" ? `<nav class="topbar__nav" aria-label="Runner navigation">${nav}</nav><div class="topbar__tools"><button type="button" class="home-profile" data-nav="profile" aria-label="Runner profile"><span class="home-profile__initial" aria-hidden="true">${safe((state.name || "R")[0].toUpperCase())}</span><span>${safe(state.signedIn ? state.name.split(" ")[0] : "Profile")}</span>${lineIcon("chevron", 16)}</button></div>` : `<div class="topbar__context">${state.role === "admin" ? "Operations workspace" : "Vendor workspace"} · ABU Samaru</div>`}
      </div></header>
      ${buyer || state.role === "runner" ? "" : `<aside class="sidebar"><nav aria-label="${state.role} navigation">${nav}</nav><div class="sidebar__foot">QuickErrand review prototype<br><small>All actions simulated</small></div></aside>`}
      <main class="main" id="main-content">${state.offline ? `<div class="banner banner--warning" role="status"><strong>Offline preview</strong><p>You can inspect cached demo screens, but submitting a request, quote, payment or offer is paused. Reconnect to continue.</p></div>` : ""}${content}</main>
      ${buyer || state.role === "runner" ? `<nav class="bottom-nav" aria-label="${state.role} mobile navigation">${nav}</nav>` : ""}
      ${ui.toast ? `<div class="toast" role="status">${safe(ui.toast)}</div>` : ""}
      ${ui.modal ? modalView() : ""}
    </div>`;
  }

  function welcomeView() {
    return `<main class="welcome"><div class="welcome__inner"><div class="welcome__logo-wrap"><svg class="welcome__speed-lines" width="34" height="26" viewBox="0 0 34 26" fill="none" aria-hidden="true"><path d="M12 5h18M4 13h28M14 21h16" stroke="#89cf9b" stroke-width="3" stroke-linecap="round"/></svg><div class="welcome__mark" aria-hidden="true">QE</div></div><h1>Welcome to QuickErrand</h1><p class="welcome__subtitle">Everything you need around campus, delivered.</p><p class="welcome__lead">Order from campus stores, send packages, request errands and earn money as a verified runner.</p><div class="welcome__benefits"><div class="welcome__benefit"><span class="welcome__benefit-icon">${lineIcon("store", 28)}</span><h2>Campus Stores</h2><p>Food, groceries and more</p></div><div class="welcome__benefit"><span class="welcome__benefit-icon">${lineIcon("bike", 32)}</span><h2>Verified Runners</h2><p>Pickup and delivery</p></div></div><div class="welcome__actions"><button class="button welcome__primary" type="button" data-action="show-signup">Get Started <span aria-hidden="true">&rarr;</span></button><button class="button welcome__secondary" type="button" data-action="guest-start">Explore as Guest</button></div><div class="welcome__footer"><p>Already have an account? <button type="button" data-action="show-login">Log In</button></p></div>${ui.review ? `<p class="welcome__demo-note">Interactive design preview · All people and activity are fictional</p>` : ""}</div></main>`;
  }

  function authView(kind) {
    const signup = kind === "signup",
      forgot = kind === "forgot",
      reset = kind === "reset",
      verify = kind === "verify";
    return `<main class="auth-layout"><div class="auth-card"><button class="back-link" data-action="auth-back">← Back to browsing</button><div class="welcome__mark">QE</div><p class="eyebrow">QUICKERRAND ACCOUNT</p><h1>${signup ? "Create your account" : forgot ? "Reset your password" : reset ? "Choose a new password" : verify ? "Verify your email" : "Welcome back"}</h1><p class="muted">${verify ? "A demo verification link has been prepared. No email was sent." : "Continue to your campus experience."}</p>
      <form data-form="${kind}" class="stack">${signup ? field("Your name", "name", "text", { required: true, placeholder: "e.g. Amina Yusuf" }) : ""}${!reset && !verify ? field("Email address", "email", "email", { required: true, placeholder: "you@example.com" }) : ""}${!forgot && !verify ? field(signup ? "Password" : reset ? "New password" : "Password", "password", "password", { required: true, min: "8" }) : ""}<button class="button" type="submit">${signup ? "Create demo account" : forgot ? "Continue" : reset ? "Save new password" : verify ? "Complete verification" : "Log in"}</button></form>
      ${kind === "login" ? `<div class="auth-card__links">${button("Forgot password?", "show-forgot", "button--link")}${button("Create an account", "show-signup", "button--link")}</div>${button("Continue with Google (simulated)", "google-login", "button--secondary")}` : ""}
      ${signup ? button("Already have an account? Log in", "show-login", "button--link") : ""}</div></main>`;
  }

  function buyerHome() {
    const active = state.orders.find(
      (item) => !["completed", "cancelled", "rejected"].includes(item.status),
    );
    const firstName = state.signedIn ? state.name.split(" ")[0] : "John";
    const campusLabel =
      state.campus === "ABU · Samaru" ? "ABU Samaru, Zaria" : state.campus;
    const hour = Number(
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        hourCycle: "h23",
        timeZone: "Africa/Lagos",
      }).format(new Date()),
    );
    const greeting =
      hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
    const serviceIcons = {
      food: "food",
      grocery: "grocery",
      package: "package",
      errand: "errand",
      gas: "gas",
      laundry: "laundry",
    };
    const cards = D.services
      .map(
        (item) =>
          `<button type="button" class="home-service home-service--${item.id}" data-service="${item.id}"><span class="home-service__icon">${lineIcon(serviceIcons[item.id], 30)}</span><span class="home-service__text"><strong>${safe(item.name === "Laundry & Dry Cleaning" ? "Laundry" : item.name)}</strong><small>${safe({ food: "Meals, snacks, drinks", grocery: "Essentials and more", package: "Documents, gifts, items", errand: "Anything else you need", gas: "Cooking gas & more", laundry: "Wash & dry services" }[item.id])}</small></span>${item.id === "laundry" ? `<span class="home-service__badge">Coming Soon</span>` : ""}<span class="home-service__arrow">${lineIcon("chevron", 18)}</span></button>`,
      )
      .join("");
    const homeVendors = [
      {
        id: "mackd",
        name: "Samaru MackD & Grills",
        type: "Campus Fast Food · MackD",
        image: "catalog-bread.webp",
        min: "₦1,000+",
      },
      {
        id: "mamat",
        name: "MamaT Kitchen",
        type: "Nigerian Meals & Rice",
        image: "jollof-chicken.webp",
        min: "₦700+",
      },
      {
        id: "shawarma",
        name: "Campus Shawarma",
        type: "Shawarma & Wraps",
        image: "chicken-shawarma.webp",
        min: "₦800+",
      },
      {
        id: "frost",
        name: "Frost & Crumb",
        type: "Ice Cream & Parfaits",
        image: "frost-ice-cream.png",
        min: "₦1,300+",
      },
      {
        id: "samaru-bakes",
        name: "Samaru Bakes & Snacks",
        type: "Fresh Bread & Snacks",
        image: "catalog-bread.webp",
        min: "₦450+",
      },
      {
        id: "samaru-mart",
        name: "Samaru Provisions",
        type: "Groceries & Shops",
        image: "campus-grocery.webp",
        min: "₦1,000+",
      },
    ];
    const vendorCards = homeVendors
      .map((entry) => {
        const shop = vendor(entry.id),
          status = vendorStatus(shop),
          business = businessSettings(shop).profile;
        return `<button type="button" class="home-vendor" data-vendor="${entry.id}"><span class="home-vendor__image"><img src="./assets/${safe(business.banner)}" alt="" loading="lazy"><span class="home-vendor__rating">★ <b>${safe(shop.rating)}</b></span></span><span class="home-vendor__body"><strong>${safe(shop.name)}</strong><small>${entry.type}</small><span class="home-vendor__meta"><span class="${status === "Open" ? "is-open" : "is-busy"}"><i></i>${safe(status)}</span><span>${lineIcon("clock", 16)} ${safe(shop.eta)}</span><span class="is-open">${lineIcon("bike", 20)} Delivery</span><b>${entry.min}</b></span></span></button>`;
      })
      .join("");
    const runners = [
      ["Sulaiman A.", "4.8 (120)", "Samaru (0.8 km)"],
      ["Habib K.", "4.7 (98)", "Main Campus (1.2 km)"],
      ["Daniel O.", "4.6 (76)", "ABU Gate (1.5 km)"],
      ["Usman B.", "4.8 (143)", "Samaru (2.3 km)"],
    ];
    const runnerCards = runners
      .map(
        ([name, rating, area], index) =>
          `<div class="home-runner"><img class="home-runner__avatar home-runner__avatar--${index}" src="./assets/runner-portrait.webp" alt="Fictional runner portrait" loading="lazy"><div><strong>${name} <span class="home-runner__verified" aria-label="Demo verified">✿</span></strong><small><span class="star">★</span> ${rating}</small><small>${lineIcon("bike", 16)} Bike <span class="home-runner__place">${lineIcon("location", 15)} ${area}</span></small><span class="home-runner__available">Available</span></div></div>`,
      )
      .join("");
    const recent = state.orders.length
      ? ordersSorted()
          .slice(0, 3)
          .map(
            (item) =>
              `<button type="button" class="home-activity" data-order="${item.id}"><span class="home-activity__thumb"><img src="./assets/${item.service === "grocery" ? "campus-grocery.webp" : item.service === "food" ? "jollof-chicken.webp" : "runner-portrait.webp"}" alt=""></span><span class="home-activity__text"><strong>${safe(item.title)}</strong><small>${safe(vendor(item.vendorId)?.name || service(item.service)?.name || "QuickErrand")}</small></span><span class="home-activity__status">${pill(readable(item.status), statusTone(item.status))}<small>${dateLabel(item.createdAt)}</small></span>${lineIcon("chevron", 17)}</button>`,
          )
          .join("")
      : [
          [
            "Jollof Rice + Chicken",
            "MamaT Kitchen",
            "Delivered",
            "jollof-chicken.webp",
            "success",
            "Today, 10:24 AM",
          ],
          [
            "Assorted Groceries",
            "Samaru Provisions",
            "On the way",
            "campus-grocery.webp",
            "info",
            "Today, 9:15 AM",
          ],
          [
            "Chicken Shawarma",
            "Campus Shawarma",
            "Preparing",
            "chicken-shawarma.webp",
            "warning",
            "Today, 8:40 AM",
          ],
        ]
          .map(
            ([title, source, status, image, tone, time]) =>
              `<div class="home-activity"><span class="home-activity__thumb"><img src="./assets/${image}" alt=""></span><span class="home-activity__text"><strong>${title}</strong><small>${source}</small></span><span class="home-activity__status">${pill(status, tone)}<small>${time}</small></span>${lineIcon("chevron", 17)}</div>`,
          )
          .join("");
    return `<div class="page buyer-home"><section class="hero home-hero"><div class="home-hero__intro"><p class="eyebrow">WELCOME TO QUICKERRAND</p><h1>Good ${greeting}, ${safe(firstName)}!</h1><p>${lineIcon("location", 22)} <span>${safe(campusLabel)}</span> <span aria-hidden="true">⌄</span></p></div><div class="home-hero__visual"><img class="home-hero__person" src="./assets/hero-student.webp" alt="" aria-hidden="true"><p class="home-hero__slogan">Your campus<br>errands, made easy.</p></div></section>
      ${active ? `<section class="banner banner--active home-active"><span class="home-active__icon" aria-hidden="true">${lineIcon("orders", 22)}</span><div class="home-active__copy"><strong>Your request is moving</strong><p>${safe(active.title)} · ${readable(active.status)}</p></div>${button("View progress →", "view-order", "button--secondary", `data-id="${active.id}"`)}</section>` : ""}
      <section class="section home-section"><div class="home-section__head"><h2>Services</h2>${button(`See all services ${lineIcon("chevron", 18)}`, "see-services", "button--link")}</div><div class="home-service-grid">${cards}</div></section>
      <section class="section home-section"><div class="home-section__head"><h2>Nearby Vendors</h2>${button(`See all vendors ${lineIcon("chevron", 18)}`, "view-vendors", "button--link")}</div><div class="home-vendor-grid">${vendorCards}</div></section>
      <section class="home-errand-banner"><div><p class="eyebrow">NEED SOMETHING URGENT?</p><h2>Post a custom errand and get it done fast.</h2><p>Verified runners for safe tasks.</p></div>${button(`${lineIcon("plus", 23)} Post New Errand ${lineIcon("chevron", 20)}`, "open-service", "", `data-id="errand"`)}</section>
      <section class="section home-section"><div class="home-section__head"><h2>Active Nearby Runners</h2>${button(`See all runners ${lineIcon("chevron", 18)}`, "view-runners", "button--link")}</div><div class="home-runner-grid">${runnerCards}</div></section>
      <section class="section home-section"><div class="home-section__head"><h2>Recent Activities</h2>${button(`See all ${lineIcon("chevron", 18)}`, "go-orders", "button--link")}</div><div class="home-activity-grid">${recent}</div></section></div>`;
  }

  function vendorCard(item) {
    const status = vendorStatus(item);
    const prices = buyerProducts(item).map((product) => product.price);
    const lowestPrice = prices.length ? Math.min(...prices) : null;
    const photo =
      item.id === "campus-corner" ? "campus-corner.png" : "campus-grocery.webp";
    return `<button type="button" class="vendor-card card" data-vendor="${item.id}"><span class="vendor-card__art"><img src="./assets/${photo}" alt="" loading="lazy"><span class="vendor-card__rating"><span aria-hidden="true">★</span> ${safe(item.rating)}</span></span><span class="vendor-card__body"><span class="vendor-card__heading"><strong>${safe(item.name)}</strong>${pill(status, status === "Open" ? "success" : "warning")}</span><span class="vendor-card__category">${safe(item.category)}</span><span class="vendor-card__meta"><span>${lineIcon("clock", 17)} ${safe(item.eta)}</span>${["Open", "Busy"].includes(status) ? `<span>${lineIcon("bike", 19)} Delivery</span>` : ""}<strong>${lowestPrice === null ? "Menu unavailable" : `From ${money(lowestPrice)}`}</strong></span></span></button>`;
  }

  function foodVendorCard(item) {
    const status = vendorStatus(item);
    const photos = {
      mamat: "jollof-chicken.webp",
      shawarma: "chicken-shawarma.webp",
      frost: "frost-ice-cream.png",
      mackd: "catalog-bread.webp",
      "samaru-bakes": "catalog-bread.webp",
    };
    const photo = photos[item.id] || "catalog-bread.webp";
    const prices = buyerProducts(item).map((product) => product.price);
    const lowestPrice = prices.length ? Math.min(...prices) : null;
    return `<button type="button" class="food-vendor-card" data-vendor="${item.id}" aria-label="View ${safe(item.name)}">
      <span class="food-vendor-card__photo"><img src="./assets/${photo}" alt="" loading="lazy"><span class="food-vendor-card__photo-rating"><span aria-hidden="true">★</span> ${safe(item.rating)}</span></span>
      <span class="food-vendor-card__content"><span class="food-vendor-card__heading"><strong>${safe(item.name)}</strong><span class="food-vendor-card__status food-vendor-card__status--${status.toLowerCase()}">${safe(status)}</span></span><span class="food-vendor-card__category">${safe(item.category)}</span>
      <span class="food-vendor-card__meta"><span><span aria-hidden="true">★</span> ${safe(item.rating)}</span><span>${lineIcon("clock", 17)} ${safe(item.eta)}</span>${status !== "Closed" ? `<span class="food-vendor-card__delivery">${lineIcon("bike", 19)} Delivery</span>` : ""}<strong>${lowestPrice === null ? "Menu unavailable" : `From ${money(lowestPrice)}`}</strong></span></span>
    </button>`;
  }

  function foodListingView() {
    const query = ui.search.toLowerCase();
    const matches = D.vendors
      .filter(
        (item) =>
          item.service === "food" &&
          `${item.name} ${item.category} ${buyerProducts(item)
            .map((product) => product.name)
            .join(" ")}`
            .toLowerCase()
            .includes(query),
      )
      .filter((item) => ui.filter === "All" || vendorStatus(item) === ui.filter)
      .filter(
        (item) =>
          ui.foodMinRating === "any" ||
          Number(item.rating) >= Number(ui.foodMinRating),
      );
    if (ui.foodSort === "rating")
      matches.sort((a, b) => Number(b.rating) - Number(a.rating));
    if (ui.foodSort === "fastest")
      matches.sort((a, b) => parseInt(a.eta, 10) - parseInt(b.eta, 10));
    return `<div class="page food-page"><button class="food-page__back" type="button" data-nav="home">${lineIcon("chevron", 17)} Home</button>
      <div class="food-page__intro"><p class="eyebrow">EXPLORE CAMPUS</p><h1>Food &amp; Drinks</h1><p>From quick bites to proper meals, find what works for your day.</p></div>
      <div class="food-page__cuisine-tags" role="group" aria-label="Quick food categories">
        ${[
          ["", "All Food"],
          ["mackd", "🥖 MackD"],
          ["shawarma", "🌯 Shawarma"],
          ["snack", "🥐 Bakery & Snacks"],
          ["ice cream", "🍦 Ice Cream & Parfaits"],
          ["zobo", "🥤 Chilled Drinks"],
          ["rice", "🍛 Meals"],
        ]
          .map(
            ([q, label]) =>
              `<button type="button" class="food-tag ${(!q && !ui.search) || (q && ui.search.toLowerCase() === q) ? "is-active" : ""}" data-action="set-food-search" data-query="${q}">${label}</button>`,
          )
          .join("")}
      </div>
      <div class="food-page__toolbar"><label class="food-page__search">${lineIcon("search", 21)}<span class="sr-only">Search food vendors or products</span><input type="search" data-search-list placeholder="Search vendors or products" value="${safe(ui.search)}"></label>
      <div class="food-page__filters" role="group" aria-label="Vendor status">${["All", "Open", "Busy", "Closed"].map((filter) => `<button type="button" data-filter="${filter}" class="${ui.filter === filter ? "is-active" : ""}" aria-pressed="${ui.filter === filter}">${filter}</button>`).join("")}</div>
      <button type="button" class="food-page__more ${ui.foodFiltersOpen ? "is-active" : ""}" data-action="toggle-food-filters" aria-expanded="${ui.foodFiltersOpen}">${lineIcon("filter", 19)} Filters</button></div>
      ${ui.foodFiltersOpen ? `<div class="food-page__filter-panel"><label>Sort by<select data-food-sort><option value="recommended" ${ui.foodSort === "recommended" ? "selected" : ""}>Recommended</option><option value="rating" ${ui.foodSort === "rating" ? "selected" : ""}>Highest rated</option><option value="fastest" ${ui.foodSort === "fastest" ? "selected" : ""}>Fastest preparation</option></select></label><label>Minimum rating<select data-food-rating><option value="any" ${ui.foodMinRating === "any" ? "selected" : ""}>Any rating</option><option value="4.7" ${ui.foodMinRating === "4.7" ? "selected" : ""}>4.7 and above</option><option value="4.6" ${ui.foodMinRating === "4.6" ? "selected" : ""}>4.6 and above</option></select></label></div>` : ""}
      <div class="food-page__grid">${matches.map(foodVendorCard).join("") || empty("No matching food vendors", "Try another search or filter.", button("Clear filters", "clear-search", "button--secondary"))}</div></div>`;
  }

  function listingView(kind) {
    if (kind === "food") return foodListingView();
    const matches = D.vendors.filter(
      (item) =>
        item.service === kind &&
        `${item.name} ${item.category} ${buyerProducts(item)
          .map((product) => product.name)
          .join(" ")}`
          .toLowerCase()
          .includes(ui.search.toLowerCase()),
    );
    return `<div class="page"><button class="back-link" data-nav="home">← Home</button><div class="page-intro"><p class="eyebrow">EXPLORE CAMPUS</p><h1>${safe(service(kind).name)}</h1><p>${kind === "food" ? "From quick bites to proper meals, find what works for your day." : "Find your everyday essentials from campus shops."}</p></div><div class="toolbar"><label class="search-field"><span aria-hidden="true">⌕</span><span class="sr-only">Search vendors</span><input class="input" data-search-list placeholder="Search vendors or products" value="${safe(ui.search)}"></label><div class="tabs" aria-label="Vendor filter">${["All", "Open", "Busy"].map((filter) => `<button type="button" data-filter="${filter}" class="${ui.filter === filter ? "is-active" : ""}">${filter}</button>`).join("")}</div></div><div class="card-grid">${
      matches
        .filter(
          (item) => ui.filter === "All" || vendorStatus(item) === ui.filter,
        )
        .map(vendorCard)
        .join("") ||
      empty(
        "No matching stores",
        "Try another search or filter.",
        button("Clear filters", "clear-search", "button--secondary"),
      )
    }</div></div>`;
  }

  function productCard(product, shop) {
    const unavailable =
      catalogStatus(product) !== "Available" || vendorStatus(shop) !== "Open";
    return `<div class="product-card card"><div class="product-card__emoji" aria-hidden="true">${catalogImageSrc(product.image) ? `<img src="${safe(catalogImageSrc(product.image))}" alt="" loading="lazy">` : lineIcon("bag", 26)}</div><div class="product-card__info"><small class="eyebrow">${safe(product.category)}</small><h3>${safe(product.name)}</h3><p>${safe(product.desc)}</p><div class="row"><strong class="price">${money(product.price)}</strong>${unavailable ? pill(catalogStatus(product) !== "Available" ? catalogStatus(product) : vendorStatus(shop), "warning") : button("Add +", "add-product", "button--secondary", `data-vendor="${shop.id}" data-id="${product.id}"`)}</div></div></div>`;
  }

  function mamatProductCard(product, shop) {
    const canOrder =
      catalogStatus(product) === "Available" && vendorStatus(shop) === "Open";
    const actionLabel =
      product.required?.length || product.addOns?.length ? "Customize" : "Add";
    return `<article class="mamat-item"><span class="mamat-item__photo">${catalogImageSrc(product.image) ? `<img src="${safe(catalogImageSrc(product.image))}" alt="${safe(product.name)}" loading="lazy">` : lineIcon("bag", 32)}</span><div class="mamat-item__body"><h3>${safe(product.name)}</h3><p>${safe(product.desc)}</p><div class="mamat-item__bottom"><strong>${money(product.price)}</strong>${canOrder ? button("Add +", "add-product", "button--secondary", `data-vendor="${shop.id}" data-id="${product.id}" aria-label="${actionLabel} ${safe(product.name)}"`) : pill(catalogStatus(product) !== "Available" ? catalogStatus(product) : vendorStatus(shop), "warning")}</div></div></article>`;
  }

  function mamatCartSummary(shop) {
    const items = state.cart
      .map((item, index) => ({ ...item, index }))
      .filter((item) => item.vendorId === shop.id);
    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.qty,
      0,
    );
    const otherStore = state.cart.length && !items.length;
    return `<aside class="mamat-cart" aria-label="Your MamaT Kitchen cart"><div class="mamat-cart__heading"><div><p class="eyebrow">YOUR ORDER</p><h2>Your cart</h2></div><span>${items.reduce((sum, item) => sum + item.qty, 0)} items</span></div>
      <div class="mamat-cart__items">${items.length ? items.map((item) => `<div class="mamat-cart__item"><div><strong>${safe(item.name)}</strong><small>${[item.variant, ...(item.addOns || []).map((addOn) => addOn.name)].filter(Boolean).map(safe).join(" · ") || "Standard"}</small><span>${money(item.unitPrice * item.qty)}</span></div><div class="mamat-cart__stepper"><button type="button" data-action="cart-minus" data-index="${item.index}" aria-label="Remove one ${safe(item.name)}">−</button><span>${item.qty}</span><button type="button" data-action="cart-plus" data-index="${item.index}" aria-label="Add one ${safe(item.name)}">+</button></div></div>`).join("") : `<p class="mamat-cart__empty">${otherStore ? "Your cart contains items from another store. View it before starting a MamaT order." : "Your cart is empty. Pick something from the menu to get started."}</p>`}</div>
      <div class="mamat-cart__foot"><div><span>Subtotal</span><strong>${money(subtotal)}</strong></div><small>Delivery or pickup and any fees are chosen at checkout. MamaT confirms availability before payment.</small>${button("View cart", "view-cart", "button--secondary")}${items.length ? button("Continue to checkout", "cart-checkout") : ""}</div></aside>`;
  }

  function mamatStoreView(shop) {
    const business = businessSettings(shop).profile;
    const status = vendorStatus(shop);
    const products = buyerProducts(shop);
    const categories = [...new Set(products.map((item) => item.category))];
    const selected = categories.includes(ui.menuCategory)
      ? ui.menuCategory
      : "All";
    const visibleProducts =
      selected === "All"
        ? products
        : products.filter((item) => item.category === selected);
    const cartCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const cartSubtotal = state.cart.reduce(
      (sum, item) => sum + item.unitPrice * item.qty,
      0,
    );
    return `<div class="page mamat-store"><button class="back-link" data-nav="food">← Food &amp; Drinks</button>
      <header class="mamat-hero"><img class="mamat-hero__cover" src="./assets/${safe(business.banner)}" alt="${safe(shop.name)} storefront cover"><div class="mamat-hero__body"><span class="mamat-hero__brandmark" aria-label="${safe(shop.name)} logo">${business.logo === "photo" ? `<img src="./assets/${safe(business.banner)}" alt="">` : safe(shop.name.slice(0, 2).toUpperCase())}</span><p class="eyebrow">${safe(shop.category.toUpperCase())} · ABU SAMARU</p><h1>${safe(shop.name)}</h1><div class="mamat-hero__meta">${pill(status, status === "Open" ? "success" : "warning")}<span>★ ${safe(shop.rating)} rating</span><span>${lineIcon("clock", 16)} ${safe(shop.eta)} prep</span></div><p>${safe(business.description)} Planned hours: ${safe(hoursToday(shop))}. ${business.phoneVerified ? `Call ${safe(business.phone)}.` : ""}</p><div class="mamat-hero__service"><span>${lineIcon("bike", 18)} Delivery available</span><span>${lineIcon("bag", 17)} Pickup available</span></div></div><div class="mamat-hero__action">${button("Ask Store", "ask-store", "button--secondary", `data-id="${shop.id}"`)}<small>Ask about availability or an unlisted dish.</small></div></header>
      <nav class="mamat-categories" aria-label="Menu categories">${["All", ...categories].map((category) => `<button type="button" data-menu-category="${safe(category)}" aria-pressed="${selected === category}" class="${selected === category ? "is-active" : ""}">${safe(category)}</button>`).join("")}</nav>
      <div class="mamat-layout"><div class="mamat-menu"><div class="mamat-menu__intro"><div><p class="eyebrow">EXPLORE THE MENU</p><h2>${selected === "All" ? "Popular dishes & drinks" : selected}</h2></div><span>${visibleProducts.length} items</span></div><div class="mamat-menu__grid">${visibleProducts.map((item) => mamatProductCard(item, shop)).join("")}</div><p class="mamat-menu__note">Menu prices and availability are confirmed by the restaurant before payment. Any changes need your approval.</p></div>${mamatCartSummary(shop)}</div>
      ${cartCount ? `<div class="mamat-mobile-cart"><span><strong>${cartCount} item${cartCount === 1 ? "" : "s"}</strong><small>${money(cartSubtotal)} subtotal</small></span>${button("View cart →", "view-cart")}</div>` : ""}</div>`;
  }

  function storeView() {
    const shop = vendor(ui.selectedVendor) || vendor("mamat");
    const business = businessSettings(shop).profile;
    if (shop.id === "mamat") return mamatStoreView(shop);
    const products = buyerProducts(shop);
    const categories = [...new Set(products.map((item) => item.category))];
    return `<div class="page"><button class="back-link" data-nav="${shop.service}">← ${safe(service(shop.service).name)}</button><div class="store-hero store-hero--${shop.accent}"><div class="store-hero__emoji" aria-hidden="true">${business.logo === "photo" ? `<img src="./assets/${safe(business.banner)}" alt="">` : safe(shop.name.slice(0, 2).toUpperCase())}</div><div><p class="eyebrow">${safe(shop.category)}</p><h1>${safe(shop.name)}</h1><div class="row">${pill(vendorStatus(shop), vendorStatus(shop) === "Open" ? "success" : "warning")}<span>★ ${shop.rating}</span><span>${shop.eta}</span></div><p class="muted">${safe(business.description)} · ${safe(business.address)} · Planned hours: ${safe(hoursToday(shop))}${business.phoneVerified ? ` · ${safe(business.phone)}` : ""}</p></div></div><div class="split store-layout"><div>${categories
      .map(
        (category) =>
          `<section class="section">${sectionTitle(safe(category))}<div class="product-list">${products
            .filter((item) => item.category === category)
            .map((item) => productCard(item, shop))
            .join("")}</div></section>`,
      )
      .join(
        "",
      )}${shop.service === "grocery" ? `<section class="banner banner--soft"><h2>Can't find an item?</h2><p>Ask the shop. A price-bearing answer becomes an expiring quote you can approve.</p>${button("Ask Store", "ask-store", "", `data-id="${shop.id}"`)}</section>` : ""}</div><aside class="card store-aside"><h3>Good to know</h3><p>Prices and availability are confirmed by the vendor before payment. Any changes need your approval.</p><p>One store per cart in this public MVP preview.</p>${button(`View cart · ${state.cart.length}`, "view-cart", "button--secondary")}</aside></div></div>`;
  }

  function cartView() {
    const total = state.cart.reduce(
      (sum, item) => sum + item.unitPrice * item.qty,
      0,
    );
    return `<div class="page"><button class="back-link" data-nav="home">← Keep browsing</button><div class="page-intro"><p class="eyebrow">YOUR SELECTION</p><h1>Your cart</h1></div>${state.cart.length ? `<div class="split checkout-layout"><div class="stack">${state.cart.map((item, index) => `<div class="card cart-item"><div class="cart-item__icon">${catalogImageSrc(item.image) ? `<img src="${safe(catalogImageSrc(item.image))}" alt="" loading="lazy">` : item.emoji || "🛍️"}</div><div><h3>${safe(item.name)}</h3><p class="muted">${safe(item.variant || "")}${item.addOns?.length ? ` · ${item.addOns.map((part) => safe(part.name)).join(", ")}` : ""}</p><strong>${money(item.unitPrice * item.qty)}</strong></div><div class="stepper"><button type="button" data-action="cart-minus" data-index="${index}" aria-label="Remove one ${safe(item.name)}">−</button><span>${item.qty}</span><button type="button" data-action="cart-plus" data-index="${index}" aria-label="Add one ${safe(item.name)}">+</button></div></div>`).join("")}</div><aside class="card checkout-summary"><h2>Summary</h2><div class="row"><span>Items</span><strong>${money(total)}</strong></div><div class="row"><span>Delivery and other fees</span><span>Shown at checkout</span></div><div class="divider"></div>${button("Continue to checkout", "cart-checkout")}</aside></div>` : empty("Your cart is empty", "Pick something from a campus vendor to get started.", button("Explore food", "open-service", "", `data-id="food"`))}</div>`;
  }

  function serviceForm(kind) {
    if (kind === "gas" && !state.gasPreview)
      return `<div class="page"><button class="back-link" data-nav="home">← Home</button>${empty("Gas Refill is gated", "This service can only be activated after provider, safety, transport and operations approvals. No real station or student runner is authorized through this mockup.", button("Open design preview", "gas-preview", "button--secondary"))}</div>`;
    if (kind === "laundry" && !ui.review)
      return `<div class="page"><button class="back-link" data-nav="home">← Home</button>${empty("Laundry is coming later", "We are designing the collection, cleaning and return journey for a future release.", button("Preview future design", "laundry-preview", "button--secondary"))}</div>`;
    const common = `<div class="form-grid">${select(
      "When do you need it?",
      "timing",
      [
        ["asap", "As soon as possible"],
        ["scheduled", "Choose a service window"],
      ],
      "asap",
    )}${field("Preferred date (for scheduled requests)", "date", "date", { min: today() })}${select("Service window", "window", ["09:00–11:00", "11:00–13:00", "14:00–16:00", "16:00–18:00"], "11:00–13:00")}</div><p class="form-hint">A scheduled request promises a service window. Capacity and payment readiness are checked again near dispatch.</p>`;
    const matching = `<div class="form-grid">${select(
      "Runner assignment",
      "mode",
      [
        ["automatic", "Automatic matching"],
        ["preferred", "Choose my runner"],
        ["open", "Post to available runners"],
      ],
      "automatic",
    )}${select(
      "Preferred runner (if selected)",
      "preferred",
      D.sampleRunners
        .filter((item) => !item.gas)
        .map((item) => [item.id, `${item.name} · ${item.eta}`]),
      "amina",
    )}</div><p class="form-hint">Preferred runners must accept. If unavailable, we ask before switching modes. Open requests go only to eligible runners.</p>`;
    let inner = "";
    if (kind === "package")
      inner = `${field("Pickup location", "pickup", "text", { required: true, placeholder: "e.g. ABU Main Gate" })}${field("Delivery location", "dropoff", "text", { required: true, placeholder: "e.g. Samaru Hall" })}${field("Recipient name", "recipient", "text", { required: true })}${field("Recipient phone", "phone", "tel", { required: true, placeholder: "For handoff coordination" })}${select("Package size", "category", D.packageSizes, D.packageSizes[0])}${textarea("Describe the package", "description", "What is inside? Fragile or special handling?", true)}<label class="check"><input type="checkbox" name="safe" required> I confirm this package contains no prohibited or regulated items.</label>${matching}${common}`;
    if (kind === "errand")
      inner = `${select("Safe task category", "category", D.safeCategories, D.safeCategories[0])}${field("Task title", "title", "text", { required: true, placeholder: "e.g. Collect my forgotten notebook" })}${textarea("Task details", "description", "What should the runner do? Include clear, safe instructions.")}${field("Pickup or task location", "pickup", "text", { required: true })}${field("Handover location", "dropoff", "text", { required: true })}<label class="field"><span>Reference attachment (demo only)</span><input class="input" name="attachment" type="file" accept="image/*,.pdf"><small>Files are not uploaded or stored in this mockup.</small></label><div class="banner banner--soft"><strong>Safe tasks only</strong><p>Purchases need an approved vendor quote. Runners never pay with their own money. Ambiguous tasks may require review before dispatch.</p></div>${matching}${common}`;
    if (kind === "gas") {
      const station = vendor("safe-gas");
      const refill = buyerProducts(station).find(
        (item) => catalogStatus(item) === "Available",
      );
      if (!refill)
        return `<div class="page"><button class="back-link" data-nav="home">← Home</button>${empty("Refill preview unavailable", "The station has no available refill service in this demo catalog. Gas remains gated regardless of this setting.")}</div>`;
      const sizes = refill.cylinderSizes || ["3 kg", "6 kg", "12.5 kg"];
      inner = `<div class="banner banner--warning"><strong>Design preview · Gas service not activated</strong><p>Illustrative rate: ${money(refill.price)} per kg. Ordinary runner approval never permits cylinder transport.</p></div>
        ${select("Gas station", "vendorId", [["safe-gas", "Samaru Gas Centre · demo"]], "safe-gas")}
        ${field("Collection and return location", "pickup", "text", { required: true, placeholder: "e.g. hostel reception" })}
        ${select(
          "Fulfillment method",
          "gasMethod",
          [
            ["station", "Station-managed qualified delivery"],
            ["quickerrand", "QuickErrand approved gas partner"],
          ],
          "station",
        )}
        <fieldset class="option-group"><legend>Cylinder 1</legend>${field("Identification / description", "cylinder", "text", { required: true, placeholder: "e.g. blue cylinder, label AB-12" })}${select("Capacity", "category", sizes, sizes[0])}${field("Requested refill (kg)", "kg", "number", { required: true, min: "0.5", step: "0.5", value: "3" })}</fieldset>
        ${select(
          "Number of cylinders",
          "count",
          [
            ["1", "One cylinder"],
            ["2", "Two different cylinders"],
          ],
          "1",
        )}
        <fieldset class="option-group" id="second-cylinder" hidden><legend>Cylinder 2</legend>${field("Identification / description", "cylinder2", "text", { placeholder: "e.g. red cylinder, label CD-34" })}${select("Capacity", "category2", sizes, sizes[0], false)}${field("Requested refill (kg)", "kg2", "number", { min: "0.5", step: "0.5", value: "1" })}</fieldset>
        ${common}<p class="form-hint">The station inspects each cylinder and confirms an itemized quote. Actual fill quantity and receipts are recorded before return.</p>`;
    }
    if (kind === "laundry")
      inner = `<div class="banner banner--warning"><strong>Future service preview</strong><p>Laundry cannot be booked from the normal buyer experience.</p></div>${select("Provider", "vendorId", [["neat-laundry", "Neat Day Laundry · fictional"]], "neat-laundry")}${select("Laundry service", "category", ["Wash & fold", "Wash & iron", "Dry cleaning review"], "Wash & fold")}${field("Garment count", "count", "number", { required: true, min: "1", value: "4" })}${field("Collection location", "pickup", "text", { required: true })}${textarea("Garment notes", "description", "Fabric, condition or handling notes", false)}${common}`;
    const heading = {
      package: [
        "Send a package",
        "Set up a clear pickup and recipient handoff.",
      ],
      errand: [
        "Create a custom errand",
        "Start with a safe category. We'll show a standard fee.",
      ],
      gas: ["Gas Refill · design preview", "A specialist, round-trip service."],
      laundry: [
        "Laundry · future preview",
        "Collection, cleaning and return in one trackable journey.",
      ],
    }[kind];
    return `<div class="page"><button class="back-link" data-nav="home">← Home</button><div class="page-intro"><p class="eyebrow">${safe(service(kind).name.toUpperCase())}</p><h1>${heading[0]}</h1><p>${heading[1]}</p></div><form class="card service-form stack" data-form="service" data-service-kind="${kind}">${inner}<button class="button" type="submit">Review details and fee →</button></form></div>`;
  }

  function calculateDraft(draft) {
    const gasRate = vendor("safe-gas")?.rate || 110000;
    const items =
      draft.kind === "cart"
        ? state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0)
        : draft.kind === "gas"
          ? draft.cylinders?.length
            ? draft.cylinders.reduce(
                (sum, cylinder) => sum + Number(cylinder.kg) * gasRate,
                0,
              )
            : Math.max(1, Number(draft.kg || 1)) * gasRate
          : draft.kind === "laundry"
            ? Math.max(1, Number(draft.count || 1)) * 140000
            : 0;
    const delivery =
      draft.kind === "cart" && draft.fulfillment === "pickup"
        ? 0
        : draft.kind === "gas"
          ? 240000
          : draft.kind === "laundry"
            ? 180000
            : draft.kind === "package"
              ? state.pricing.package
              : draft.kind === "errand"
                ? state.pricing.errand
                : state.pricing.delivery;
    const platform = draft.kind === "laundry" ? 0 : state.pricing.platform;
    return {
      items,
      delivery,
      platform,
      total: items + delivery + platform + Number(draft.tip || 0),
    };
  }

  function checkoutView() {
    const draft = ui.pendingCheckout;
    if (!draft)
      return empty(
        "Nothing to check out yet",
        "Choose a service or add something to your cart.",
        button("Back to Home", "go-home"),
      );
    const price = calculateDraft(draft);
    const title =
      draft.kind === "cart"
        ? vendor(draft.vendorId)?.name
        : service(draft.kind)?.name;
    const items =
      draft.kind === "cart"
        ? state.cart
            .map(
              (item) =>
                `<div class="row"><span>${item.qty} × ${safe(item.name)}${item.variant ? ` · ${safe(item.variant)}` : ""}</span><strong>${money(item.unitPrice * item.qty)}</strong></div>`,
            )
            .join("")
        : draft.kind === "gas"
          ? draft.cylinders
              .map(
                (cylinder, index) =>
                  `<div class="row"><span>Cylinder ${index + 1} · ${safe(cylinder.id)} · ${safe(cylinder.capacity)} · ${safe(cylinder.kg)} kg</span><strong>${money(Number(cylinder.kg) * (vendor("safe-gas")?.rate || 110000))}</strong></div>`,
              )
              .join("")
          : `<p>${safe(draft.description || draft.category || title)}</p>`;
    return `<div class="page"><button class="back-link" data-action="checkout-back">← Edit request</button><div class="page-intro"><p class="eyebrow">CLEAR PRICE, CLEAR NEXT STEP</p><h1>Review your request</h1><p>Illustrative amounts for design review only.</p></div><div class="split checkout-layout"><div class="stack"><div class="card"><h2>${safe(title)}</h2>${items}<div class="divider"></div><p><strong>Timing:</strong> ${draft.timing === "scheduled" ? `${safe(draft.date)} · ${safe(draft.window)} Africa/Lagos` : "ASAP, subject to availability"}</p><p><strong>Assignment:</strong> ${safe(draft.mode || "automatic")}${draft.mode === "preferred" ? ` · ${safe(D.sampleRunners.find((item) => item.id === draft.preferred)?.name || "Selected runner")}` : ""}</p>${draft.pickup ? `<p><strong>From:</strong> ${safe(draft.pickup)}</p>` : ""}${draft.dropoff ? `<p><strong>To:</strong> ${safe(draft.dropoff)}</p>` : ""}</div><div class="card"><h2>Before you continue</h2><p>${draft.kind === "cart" ? "The vendor confirms availability and any price change. You approve a revised quote before payment." : draft.kind === "gas" ? "The gas station confirms safety, price, and an eligible transport partner before authorization." : draft.kind === "errand" ? "A task outside approved safe categories may be held for review." : "The runner must be eligible and accept before the request is confirmed."}</p><p class="muted">Payment is simulated. We show authorization, provisional acceptance, and capture separately.</p></div></div><aside class="card checkout-summary"><h2>Fee breakdown</h2><div class="row"><span>${draft.kind === "gas" ? "Illustrative refill" : draft.kind === "laundry" ? "Cleaning" : "Items / service"}</span><strong>${money(price.items)}</strong></div><div class="row"><span>${draft.kind === "gas" ? "Round-trip specialist delivery" : draft.kind === "errand" ? "Standard errand fee" : draft.kind === "package" ? "Delivery fee" : "Delivery"}</span><strong>${money(price.delivery)}</strong></div><div class="row"><span>Platform service fee</span><strong>${money(price.platform)}</strong></div><div class="row"><span>Optional tip</span><strong>${money(draft.tip || 0)}</strong></div><div class="divider"></div><div class="row checkout-summary__total"><strong>Estimated total</strong><strong>${money(price.total)}</strong></div><p class="muted">Quote valid in this demo until submitted. Final vendor changes require fresh approval.</p>${button(state.signedIn ? "Submit request" : "Sign in to continue", "submit-checkout")}</aside></div></div>`;
  }

  function cartOptionsView() {
    const shop = vendor(ui.pendingCheckout?.vendorId);
    if (!shop)
      return empty(
        "Cart details unavailable",
        "Return to your cart and try again.",
        button("View cart", "view-cart"),
      );
    return `<div class="page"><button class="back-link" data-nav="cart">← Cart</button><div class="page-intro"><p class="eyebrow">ORDER DETAILS</p><h1>How would you like it?</h1><p>${safe(shop.name)} confirms your items before final payment.</p></div><form class="card service-form stack" data-form="cart-options">${select(
      "Fulfillment",
      "fulfillment",
      [
        ["delivery", "Delivery to me"],
        ["pickup", "I'll pick it up"],
      ],
      "delivery",
    )}${field("Delivery location (if delivering)", "dropoff", "text", { placeholder: "e.g. Samaru Hall" })}${select(
      "When?",
      "timing",
      [
        ["asap", "As soon as possible"],
        ["scheduled", "Choose a service window"],
      ],
      "asap",
    )}${field("Preferred date (if scheduled)", "date", "date", { min: today() })}${select("Service window", "window", ["09:00–11:00", "11:00–13:00", "14:00–16:00", "16:00–18:00"], "11:00–13:00")}${select(
      "Runner assignment (delivery)",
      "mode",
      [
        ["automatic", "Automatic matching"],
        ["preferred", "Choose my runner"],
        ["open", "Post to available runners"],
      ],
      "automatic",
    )}${select(
      "Preferred runner",
      "preferred",
      D.sampleRunners
        .filter((item) => !item.gas)
        .map((item) => [item.id, `${item.name} · ${item.eta}`]),
      "amina",
    )}${select(
      "Optional checkout tip",
      "tip",
      [
        ["0", "No tip"],
        ["20000", "₦200"],
        ["50000", "₦500"],
      ],
      "0",
    )}<p class="form-hint">Pickup has no runner or delivery fee. For delivery, a preferred runner must accept before assignment.</p><button class="button" type="submit">Review all-in price →</button></form></div>`;
  }

  function askStoreView() {
    const shop = vendor(ui.selectedVendor);
    return `<div class="page"><button class="back-link" data-nav="store">← ${safe(shop?.name || "Store")}</button><div class="page-intro"><p class="eyebrow">ASK STORE</p><h1>Looking for something else?</h1><p>Ask about an unlisted product. A vendor can send a structured, expiring quote.</p></div><form class="card service-form stack" data-form="inquiry">${field("Item name", "item", "text", { required: true, placeholder: "e.g. laundry detergent" })}${textarea("What do you need?", "description", "Size, quantity, brand or alternatives")}<button class="button" type="submit">Send inquiry</button></form></div>`;
  }

  function orderCard(item) {
    return `<button type="button" class="card order-card" data-order="${item.id}"><div class="order-card__icon">${service(item.service)?.icon || "📋"}</div><div class="order-card__content"><div class="row"><strong>${safe(item.title)}</strong>${pill(readable(item.status), statusTone(item.status))}</div><p>${safe(service(item.service)?.name || "Request")} · #${shortId(item.id)}</p><small class="muted">${dateLabel(item.createdAt)}</small></div><strong>${money(item.total)}</strong><span aria-hidden="true">→</span></button>`;
  }

  function seedOrderReview() {
    if (state.ordersEmptyScenario) return;
    if (
      state.orders.length &&
      state.orderReviewSeeded &&
      state.orders.some((item) => item.runnerId === "amina")
    )
      return;
    const now = new Date();
    const future = new Date(now.getTime() + 86400000)
      .toISOString()
      .slice(0, 10);
    const createdAt = (days) =>
      new Date(now.getTime() - days * 86400000).toISOString();
    const sample = (
      id,
      serviceId,
      title,
      vendorId,
      status,
      total,
      days,
      extra = {},
    ) => ({
      id: `demo-${id}`,
      service: serviceId,
      title,
      vendorId,
      status,
      total,
      breakdown: {
        items: vendorId ? total - 160000 : 0,
        delivery: vendorId ? 130000 : total - 30000,
        platform: 30000,
      },
      payment: "captured",
      timing: "asap",
      mode: "automatic",
      stage: 3,
      message: "This is a fictional review order.",
      createdAt: createdAt(days),
      items: [],
      runnerId: null,
      ...extra,
    });
    state.orders = [
      sample(
        "package-active",
        "package",
        "Deliver course revision packs",
        null,
        "picked_up",
        190000,
        0,
        {
          stage: 5,
          runnerId: "amina",
          runnerEarning: 110000,
          runnerTip: 0,
          pickup: "Kashim Ibrahim Library (Main Desk)",
          dropoff: "Samaru Hall, Block D",
          distance: "1.1 km",
          message:
            "Package collected from library desk; heading to recipient at Samaru Hall.",
        },
      ),
      sample(
        "food-completed",
        "food",
        "MamaT Kitchen · Rice & Grilled Fish",
        "mamat",
        "completed",
        460000,
        0,
        {
          stage: 6,
          runnerId: "amina",
          runnerEarning: 140000,
          runnerTip: 35000,
          completedAt: createdAt(0),
          pickup: "MamaT Kitchen, Ribadu Commercial Area",
          dropoff: "Suleiman Hall",
          distance: "0.8 km",
          message:
            "Delivered to Suleiman Hall. Runner payout and tip credited to Wallet.",
          items: [
            {
              vendorId: "mamat",
              productId: "jollof",
              name: "Jollof rice combo",
              unitPrice: 300000,
              qty: 1,
              addOns: [],
            },
          ],
        },
      ),
      sample(
        "offer-food",
        "food",
        "MamaT Kitchen · Lunch order",
        "mamat",
        "awaiting_runner",
        380000,
        0,
        {
          stage: 3,
          payment: "authorized",
          runnerId: null,
          runnerEarning: 95000,
          pickup: "MamaT Kitchen (Ribadu Area)",
          dropoff: "Danfodio Hall Room 12",
          distance: "0.7 km",
          message:
            "Store confirmed order. Looking for a nearby runner to collect and deliver.",
          items: [
            {
              vendorId: "mamat",
              productId: "jollof",
              name: "Jollof rice",
              unitPrice: 220000,
              qty: 1,
              addOns: [],
            },
          ],
        },
      ),
      sample(
        "offer-grocery",
        "grocery",
        "Samaru Mart · Study snacks & water",
        "samaru-mart",
        "awaiting_runner",
        310000,
        0,
        {
          stage: 3,
          payment: "authorized",
          runnerId: null,
          runnerEarning: 115000,
          pickup: "Samaru Mart (Opposite South Gate)",
          dropoff: "Ribadu Hostel Block B",
          distance: "1.3 km",
          message: "Items packed and ready for runner collection.",
          items: [
            {
              vendorId: "samaru-mart",
              productId: "bread",
              name: "Provisions pack",
              unitPrice: 150000,
              qty: 1,
              addOns: [],
            },
          ],
        },
      ),
      sample(
        "food",
        "food",
        "MamaT Kitchen order",
        "mamat",
        "preparing",
        540000,
        0,
        {
          stage: 4,
          message:
            "MamaT Kitchen is preparing your meal. The runner will be directed to collect it when it is ready.",
          items: [
            {
              vendorId: "mamat",
              productId: "jollof",
              name: "Jollof rice",
              unitPrice: 380000,
              qty: 1,
              addOns: [],
            },
          ],
        },
      ),
      sample(
        "grocery",
        "grocery",
        "Samaru Provisions order",
        "samaru-mart",
        "completed",
        320000,
        4,
        {
          stage: 6,
          message: "Your groceries were handed over in this demo.",
          items: [
            {
              vendorId: "samaru-mart",
              productId: "bread",
              name: "Bread",
              unitPrice: 160000,
              qty: 1,
              addOns: [],
            },
          ],
        },
      ),
      sample(
        "errand",
        "errand",
        "Faculty department document dispatch",
        null,
        "scheduled",
        220000,
        0,
        {
          payment: "none",
          stage: 1,
          timing: "scheduled",
          date: future,
          window: "14:00–16:00",
          pickup: "Faculty of Science Dean's Office",
          dropoff: "Samaru Post Office",
          distance: "2.0 km",
          runnerEarning: 140000,
          message:
            "Your service window is booked. Runner assignment will confirm near dispatch.",
        },
      ),
      sample(
        "gas",
        "gas",
        "Gas refill request",
        "safe-gas",
        "cancelled",
        580000,
        5,
        {
          stage: 1,
          payment: "refunded",
          message:
            "This specialist-service preview was cancelled. The original-method refund is processing; gas remains launch-gated.",
        },
      ),
    ];
    state.refunds.unshift({
      id: "demo-gas-refund",
      orderId: "demo-gas",
      amount: 580000,
      destination: "Original payment method",
      status: "Processing",
      at: createdAt(4),
    });
    state.orderReviewSeeded = true;
    save();
  }

  const orderGroup = (item) =>
    ["completed"].includes(item.status)
      ? "Completed"
      : ["cancelled", "rejected"].includes(item.status)
        ? "Cancelled"
        : item.status === "scheduled" ||
            (item.timing === "scheduled" &&
              [
                "awaiting_vendor",
                "awaiting_quote",
                "awaiting_payment",
              ].includes(item.status))
          ? "Scheduled"
          : "Active";
  const orderNextStep = (item) =>
    ({
      awaiting_vendor: "Waiting for the store to confirm availability",
      awaiting_quote: "Waiting for a structured provider quote",
      awaiting_payment: "Review and authorize the final amount",
      awaiting_runner: "Finding an eligible runner",
      assigned: "Runner assignment confirmed",
      preparing: "Store preparing your items",
      ready: "Ready for pickup",
      picked_up: "Collected from pickup point",
      en_route: "Runner heading to the destination",
      scheduled: "Dispatch near your booked service window",
      inspection: "Station inspecting the cylinder",
      refilling: "Station completing the refill",
      returning: "Cylinder returning to you",
    })[item.status] ||
    (item.status === "completed"
      ? "Handover completed"
      : "See details for the latest update");
  function buyerOrderCard(item) {
    const group = orderGroup(item);
    const refund = state.refunds.find((entry) => entry.orderId === item.id);
    const canCancel =
      !["Completed", "Cancelled"].includes(group) &&
      ![
        "picked_up",
        "en_route",
        "inspection",
        "refilling",
        "returning",
      ].includes(item.status);
    const canReorder =
      ["food", "grocery"].includes(item.service) &&
      item.items?.length &&
      group === "Completed";
    return `<article class="buyer-order-card"><div class="buyer-order-card__icon">${lineIcon(item.service === "food" ? "food" : item.service === "grocery" ? "grocery" : item.service, 23)}</div><div class="buyer-order-card__main"><div class="buyer-order-card__top"><div><h2>${safe(item.title)}</h2><p>${safe(service(item.service)?.name || "Request")}${item.vendorId ? ` · ${safe(vendor(item.vendorId)?.name || "Vendor")}` : ""}</p></div>${pill(group === "Scheduled" ? "Scheduled" : readable(item.status), statusTone(item.status))}</div><div class="buyer-order-card__meta"><span>#${shortId(item.id)}</span><span>${dateLabel(item.createdAt)}</span><strong>${money(item.total)}</strong></div>${group === "Active" || group === "Scheduled" ? `<p class="buyer-order-card__progress">${lineIcon("clock", 16)} ${safe(orderNextStep(item))}${group === "Scheduled" ? ` · ${safe(item.date)} ${safe(item.window)} WAT` : ""}</p>` : ""}${refund ? `<p class="buyer-order-card__refund">Refund ${safe(refund.status.toLowerCase())} to original payment method · ${button("View in Wallet", "go-wallet", "button--link")}</p>` : ""}<div class="buyer-order-card__actions">${button("View details", "view-order", "button--secondary", `data-id="${safe(item.id)}"`)}${group === "Active" ? button("Track order", "track-order", "button--ghost", `data-id="${safe(item.id)}"`) : ""}${canReorder ? button("Reorder", "reorder-order", "button--ghost", `data-id="${safe(item.id)}"`) : ""}${canCancel ? button("Cancel", "cancel-order", "button--ghost", `data-id="${safe(item.id)}"`) : ""}${button("Report issue", "report-issue", "button--ghost", `data-id="${safe(item.id)}"`)}</div></div></article>`;
  }

  function ordersView() {
    seedOrderReview();
    const priority = { Active: 0, Scheduled: 1, Completed: 2, Cancelled: 3 };
    const all = ui.ordersEmpty
      ? []
      : ordersSorted().sort(
          (a, b) =>
            priority[orderGroup(a)] - priority[orderGroup(b)] ||
            new Date(b.createdAt) - new Date(a.createdAt),
        );
    const tabs = ["All", "Active", "Scheduled", "Completed", "Cancelled"];
    const filtered = all.filter(
      (item) =>
        (ui.orderTab === "All" || orderGroup(item) === ui.orderTab) &&
        (ui.orderService === "All" || item.service === ui.orderService),
    );
    return `<div class="page buyer-orders"><div class="buyer-orders__header"><div><p class="eyebrow">YOUR ACTIVITY</p><h1>Orders & requests</h1><p>Follow each service from request to handover, with help when plans change.</p></div><button type="button" class="button button--ghost" data-action="toggle-orders-empty">${ui.ordersEmpty ? "Show sample orders" : "Preview empty state"}</button></div><div class="buyer-orders__toolbar"><div class="buyer-orders__tabs" role="tablist" aria-label="Order status">${tabs.map((tab) => `<button type="button" role="tab" data-order-tab="${tab}" aria-selected="${ui.orderTab === tab}" class="${ui.orderTab === tab ? "is-active" : ""}">${tab}<span>${all.filter((item) => tab === "All" || orderGroup(item) === tab).length}</span></button>`).join("")}</div><label class="buyer-orders__service"><span class="sr-only">Filter by service</span><select data-order-service><option value="All">All services</option>${["food", "grocery", "package", "errand", "gas"].map((id) => `<option value="${id}" ${ui.orderService === id ? "selected" : ""}>${safe(service(id)?.name || id)}</option>`).join("")}</select></label></div><div class="buyer-orders__list">${filtered.map(buyerOrderCard).join("") || `<div class="buyer-orders__empty">${lineIcon("orders", 24)}<h2>${all.length ? "No orders match these filters" : "No orders yet"}</h2><p>${all.length ? "Try another status or service." : "Your campus orders and requests will appear here."}</p>${all.length ? button("Clear filters", "clear-order-filters", "button--secondary") : button("Explore services", "go-home", "button--secondary")}</div>`}</div><p class="buyer-orders__note">Sample activity is fictional and stored only in this browser. Gas refill remains a gated design preview.</p></div>`;
  }

  function paymentText(item) {
    return (
      {
        none: "No payment started",
        authorized: "Authorized · not captured",
        captured: "Captured · simulated",
        failed: "Failed · retry available",
        voided: "Authorization voided",
        refunded: "Refund sent · simulated",
      }[item.payment] || "Pending"
    );
  }

  function orderView(id) {
    const item = order(id);
    if (!item)
      return empty(
        "Request not found",
        "It may have been reset in this demo.",
        button("View orders", "go-orders"),
      );
    const milestones = {
      food: [
        "Order placed",
        "Restaurant confirmation",
        "Payment authorization",
        "Runner matching",
        "Meal preparation & pickup",
        "Delivered",
      ],
      grocery: [
        "Order placed",
        "Store confirmation",
        "Payment authorization",
        "Runner matching",
        "Shopping & pickup",
        "Delivered",
      ],
      package: [
        "Request placed",
        "Package details checked",
        "Payment authorization",
        "Runner matching",
        "Package collection",
        "Recipient handover",
      ],
      errand: [
        "Task requested",
        "Safety review",
        "Payment authorization",
        "Runner matching",
        "Task in progress",
        "Completed",
      ],
      gas: [
        "Station quote",
        "Qualified transport",
        "Cylinder collection",
        "Station inspection",
        "Refill and receipt",
        "Return handover",
      ],
      laundry: [
        "Provider confirmation",
        "Collection",
        "Provider intake",
        "Cleaning",
        "Return",
        "Delivery",
      ],
    }[item.service] || [
      "Request",
      "Confirmation",
      "Payment",
      "Assignment",
      "Fulfillment",
      "Completion",
    ];
    const timelineStage = item.status === "scheduled" ? 0 : item.stage;
    const actions = [];
    if (item.status === "revision_pending")
      actions.push(
        button(
          "Approve revised quote",
          "approve-revision",
          "",
          `data-id="${id}"`,
        ),
        button(
          "Decline change",
          "decline-revision",
          "button--secondary",
          `data-id="${id}"`,
        ),
      );
    if (item.status === "awaiting_payment")
      actions.push(
        button("Authorize payment (demo)", "authorize", "", `data-id="${id}"`),
      );
    if (item.status === "awaiting_payment")
      actions.push(
        button(
          "Simulate payment failure",
          "fail-payment",
          "button--ghost",
          `data-id="${id}"`,
        ),
      );
    if (item.status === "payment_failed")
      actions.push(
        button("Retry authorization", "authorize", "", `data-id="${id}"`),
      );
    if (item.status === "awaiting_runner")
      actions.push(
        button(
          "Simulate no runner available",
          "no-runner",
          "button--secondary",
          `data-id="${id}"`,
        ),
      );
    if (
      item.timing === "scheduled" &&
      ["awaiting_payment", "awaiting_runner"].includes(item.status)
    )
      actions.push(
        button(
          "Simulate window revalidation",
          "revalidate-schedule",
          "button--secondary",
          `data-id="${id}"`,
        ),
      );
    if (item.revalidationFailed)
      actions.push(
        button(
          "Choose another window",
          "reschedule-open",
          "button--secondary",
          `data-id="${id}"`,
        ),
      );
    if (
      item.status === "completed" &&
      item.runnerId &&
      !state.tips.some((tip) => tip.orderId === id)
    )
      actions.push(
        button("Tip your runner", "tip-open", "", `data-id="${id}"`),
      );
    if (!["completed", "cancelled", "rejected"].includes(item.status))
      actions.push(
        button(
          "Cancel request",
          "cancel-order",
          "button--ghost",
          `data-id="${id}"`,
        ),
      );
    return `<div class="page"><button class="back-link" data-nav="orders">← All orders</button><div class="page-intro"><p class="eyebrow">REQUEST #${shortId(id)}</p><h1>${safe(item.title)}</h1><div class="row">${pill(readable(item.status), statusTone(item.status))}<span>${safe(service(item.service)?.name)}</span></div></div><div class="split checkout-layout"><div class="stack"><div class="card"><h2>What's happening</h2>${item.status === "scheduled" ? `<p><strong>Booked window:</strong> ${safe(item.date)} · ${safe(item.window)} Africa/Lagos. No runner is reserved yet.</p>` : ""}<p>${safe(item.message || "Your request is being reviewed in this simulated flow.")}</p><ol class="timeline">${milestones.map((step, index) => `<li class="${index < timelineStage ? "is-complete" : index === timelineStage ? "is-current" : ""}"><span>${index < timelineStage ? "✓" : index + 1}</span><div><strong>${step}</strong><small>${index < timelineStage ? "Complete" : index === timelineStage ? "Current step" : "Upcoming"}</small></div></li>`).join("")}</ol></div><div class="card"><h2>Details and support</h2><p><strong>When:</strong> ${item.timing === "scheduled" ? `${safe(item.date)} · ${safe(item.window)} Africa/Lagos` : "ASAP"}</p>${item.pickup ? `<p><strong>Pickup:</strong> ${safe(item.pickup)}</p>` : ""}${item.dropoff ? `<p><strong>Destination:</strong> ${safe(item.dropoff)}</p>` : ""}${item.cylinders?.length ? `<div class="stack">${item.cylinders.map((cylinder, index) => `<p><strong>Cylinder ${index + 1}:</strong> ${safe(cylinder.id)} · ${safe(cylinder.capacity)} · ${safe(cylinder.kg)} kg requested</p>`).join("")}</div>` : ""}<p><strong>Assignment:</strong> ${safe(item.mode || "automatic")}${item.runnerId ? ` · ${safe(D.sampleRunners.find((runner) => runner.id === item.runnerId)?.name || "Station partner")}` : " · not yet confirmed"}</p><p><strong>Payment:</strong> ${paymentText(item)}</p><div class="row">${button("Report an issue", "report-issue", "button--secondary", `data-id="${id}"`)}${button("Messages", "open-messages", "button--ghost")}</div></div>${item.status === "completed" ? `<div class="banner banner--soft"><strong>Completed in this demo</strong><p>Handover proof and completion are simulated. Rate the experience or leave an optional tip.</p>${button("Rate this request", "rate-open", "button--secondary", `data-id="${id}"`)}</div>` : ""}</div><aside class="card checkout-summary"><h2>Payment summary</h2><div class="row"><span>Items / service</span><strong>${money(item.breakdown.items)}</strong></div><div class="row"><span>Delivery / errand</span><strong>${money(item.breakdown.delivery)}</strong></div><div class="row"><span>Platform fee</span><strong>${money(item.breakdown.platform)}</strong></div><div class="divider"></div><div class="row checkout-summary__total"><strong>Total</strong><strong>${money(item.total)}</strong></div><div class="stack">${actions.join("")}</div></aside></div></div>`;
  }

  function buyerWalletView() {
    const pending = state.refunds
      .filter((item) => item.status === "Processing")
      .reduce((sum, item) => sum + item.amount, 0);
    const completed = state.refunds
      .filter((item) => item.status === "Completed")
      .reduce((sum, item) => sum + item.amount, 0);
    const refunds = state.refunds.map((item) => ({
      type: "Refunds",
      id: item.id,
      orderId: item.orderId,
      title: `Refund · #${shortId(item.orderId)}`,
      amount: item.amount,
      date: item.at,
      status: item.status,
      detail: item.destination,
    }));
    const payments = ordersSorted()
      .filter((item) => item.payment !== "none")
      .map((item) => ({
        type: "Payments",
        id: item.id,
        orderId: item.id,
        title: item.title,
        amount: item.total,
        date: item.createdAt,
        status: paymentText(item),
        detail: `${service(item.service)?.name || "Order"} · ${["captured", "refunded"].includes(item.payment) ? "payment recorded" : "no capture recorded"}`,
        captured: ["captured", "refunded"].includes(item.payment),
      }));
    const activity = [...refunds, ...payments]
      .filter(
        (item) =>
          ui.walletFilter === "All Activity" || item.type === ui.walletFilter,
      )
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    return `<div class="page buyer-wallet"><header class="buyer-wallet__header"><div><p class="eyebrow">BUYER WALLET</p><h1>My Wallet</h1><p>Track refunds and payments. Pending refunds are not available to spend.</p></div></header><div class="buyer-wallet__metrics"><div class="buyer-wallet__metric"><span>Pending refunds</span><strong>${money(pending)}</strong><small>Awaiting provider settlement to your original payment method</small></div><div class="buyer-wallet__metric"><span>Completed refunds</span><strong>${money(completed)}</strong><small>Settled refund history · not a wallet balance</small></div><div class="buyer-wallet__credits"><span>QuickErrand credits</span><strong>Unavailable</strong><small>Disabled until the financial and provider model is approved. No top-ups, transfers or withdrawals.</small></div></div><div class="buyer-wallet__tabs" role="tablist" aria-label="Wallet activity">${["All Activity", "Refunds", "Payments"].map((filter) => `<button type="button" role="tab" data-wallet-filter="${filter}" aria-selected="${ui.walletFilter === filter}" class="${ui.walletFilter === filter ? "is-active" : ""}">${filter}</button>`).join("")}</div><div class="buyer-wallet__list">${activity.map((item) => `<article class="buyer-wallet__row"><span class="buyer-wallet__row-icon">${lineIcon(item.type === "Refunds" ? "wallet" : "orders", 20)}</span><div class="buyer-wallet__row-main"><strong>${safe(item.title)}</strong><small>${safe(item.detail)} · ${dateLabel(item.date)}</small><span class="buyer-wallet__row-reference">Order #${shortId(item.orderId)}</span></div><div class="buyer-wallet__row-end"><strong>${item.type === "Refunds" ? "+" : item.captured ? "−" : ""}${money(item.amount)}</strong>${pill(item.status, item.type === "Refunds" ? (item.status === "Completed" ? "success" : "warning") : "neutral")}<button type="button" class="button button--link" data-action="wallet-order-detail" data-id="${safe(item.orderId)}">Details</button></div></article>`).join("") || `<div class="buyer-wallet__empty"><h2>No ${ui.walletFilter === "All Activity" ? "activity" : ui.walletFilter.toLowerCase()} yet</h2><p>Relevant simulated transactions will appear here.</p></div>`}</div>${
      ui.review && state.refunds.some((item) => item.status === "Processing")
        ? `<div class="buyer-wallet__review"><span>Mockup Review Mode</span>${state.refunds
            .filter((item) => item.status === "Processing")
            .map((item) =>
              button(
                `Simulate refund settlement · #${shortId(item.orderId)}`,
                "complete-refund",
                "button--secondary",
                `data-id="${safe(item.id)}"`,
              ),
            )
            .join("")}</div>`
        : ""
    }</div>`;
  }

  function walletView() {
    if (!state.signedIn && state.role === "buyer")
      return empty(
        "Sign in to view your Wallet",
        "Your refunds and eligible credits are private to your account.",
        button("Log in", "show-login"),
      );
    if (state.role === "runner") {
      const completed = state.orders.filter(
        (item) =>
          item.status === "completed" && item.runnerId === state.runnerIdentity,
      );
      const tips = state.tips
        .filter((tip) => tip.runnerId === state.runnerIdentity)
        .reduce((sum, tip) => sum + tip.amount, 0);
      const pending = completed
        .filter((item) => !item.settled)
        .reduce((sum, item) => sum + (item.runnerEarning || 95000), 0);
      const available =
        completed
          .filter((item) => item.settled && !item.paidOut)
          .reduce((sum, item) => sum + (item.runnerEarning || 95000), 0) +
        state.tips
          .filter(
            (tip) => tip.runnerId === state.runnerIdentity && !tip.paidOut,
          )
          .reduce((sum, tip) => sum + tip.amount, 0);
      const payouts = state.payouts.filter(
        (item) => item.runnerId === state.runnerIdentity,
      );
      return `<div class="page wallet"><div class="page-intro"><p class="eyebrow">RUNNER WALLET</p><h1>Your earnings</h1><p>Earnings and bank payouts are separate from buyer refunds or credits.</p></div><div class="metric-grid"><div class="metric-card"><span>Pending earnings</span><strong>${money(pending)}</strong><small>Completed work awaiting release</small></div><div class="metric-card"><span>Available for payout</span><strong>${money(available)}</strong><small>Demo calculation only</small></div><div class="metric-card"><span>Tips received</span><strong>${money(tips)}</strong><small>Assigned completed jobs</small></div></div><section class="section">${sectionTitle("Bank payouts", "Approved bank payout process · simulated")}${button("Request payout", "request-payout", "", available ? "" : "disabled")}<div class="stack">${payouts.map((item) => `<div class="card transaction row"><span>Payout · ${money(item.amount)}</span>${pill(item.status, item.status === "Completed" ? "success" : item.status === "Failed" ? "danger" : "warning")}</div>`).join("") || empty("No payouts yet", "Available earnings can be requested for bank payout.")}</div></section><section class="section">${sectionTitle("Transaction history")}<div class="stack">${completed.map((item) => `<div class="card transaction row"><span>Delivery earning · #${shortId(item.id)}</span><strong>${money(item.runnerEarning || 95000)}</strong>${pill(item.paidOut ? "Payout requested" : item.settled ? "Available" : "Pending", item.settled ? "success" : "warning")}</div>`).join("")}${state.tips
        .filter((tip) => tip.runnerId === state.runnerIdentity)
        .map(
          (tip) =>
            `<div class="card transaction row"><span>Tip · #${shortId(tip.orderId)}</span><strong>${money(tip.amount)}</strong>${pill("Received", "success")}</div>`,
        )
        .join(
          "",
        )}${!completed.length && !tips ? empty("No earnings yet", "Completed jobs and tips will show here.") : ""}</div></section></div>`;
    }
    return buyerWalletView();
  }

  function seedMessageReview() {
    if (state.messagesReviewSeeded) return;
    const at = (minutes) =>
      new Date(Date.now() - minutes * 60000).toISOString();
    if (!state.inquiries.length)
      state.inquiries.push({
        id: "sample-bread-inquiry",
        vendorId: "samaru-mart",
        text: "Is fresh bread available today?",
        status: "quoted",
        quote: {
          item: "Fresh bread",
          price: 160000,
          qty: 1,
          expiry: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
          photo: "catalog-bread.webp",
        },
        messages: [
          {
            id: "sample-bread-question",
            from: "buyer",
            text: "Hi, is fresh bread available today?",
            at: at(54),
          },
          {
            id: "sample-bread-answer",
            from: "vendor",
            text: "Yes, I can reserve a medium loaf. The confirmed quote is below.",
            at: at(39),
          },
        ],
        unreadBuyer: true,
      });
    state.chatThreads.push({
      id: "sample-runner-chat",
      type: "Runner",
      runnerId: state.runnerIdentity,
      title: "Assigned runner · delivery",
      subtitle: "Pickup and delivery updates",
      orderId: state.orders.find((item) => item.runnerId)?.id || null,
      messages: [
        {
          id: "runner-1",
          from: "runner",
          text: "I have accepted your delivery. I will update you after collection.",
          at: at(28),
        },
        {
          id: "runner-2",
          from: "buyer",
          text: "Thank you. Please call when you reach the hostel gate.",
          at: at(21),
        },
      ],
      unreadBuyer: true,
    });
    state.chatThreads.push({
      id: "sample-support-chat",
      type: "Support",
      title: "QuickErrand Support",
      subtitle: "Help with an order or payment",
      orderId: null,
      messages: [
        {
          id: "support-1",
          from: "support",
          text: "Hello! If you need help, share the order reference here. Refunds go back to the original payment method unless you choose an approved alternative.",
          at: at(80),
        },
      ],
      unreadBuyer: false,
    });
    state.messagesReviewSeeded = true;
    save();
  }

  function messageThreads() {
    const inquiries =
      state.role === "runner"
        ? []
        : state.inquiries
            .filter(
              (item) =>
                state.role !== "vendor" ||
                item.vendorId === state.vendorWorkspace,
            )
            .map((item) => ({
              id: `inquiry:${item.id}`,
              type: "Vendor Inquiries",
              title:
                state.role === "vendor"
                  ? "Buyer inquiry"
                  : vendor(item.vendorId)?.name || "Campus store",
              subtitle: item.quote ? `Quote · ${item.quote.item}` : item.text,
              lastAt:
                item.messages?.at(-1)?.at ||
                item.at ||
                new Date().toISOString(),
              unread:
                state.role === "vendor" ? item.unreadVendor : item.unreadBuyer,
              inquiry: item,
            }));
    const others =
      state.role === "vendor"
        ? []
        : state.chatThreads
            .filter(
              (item) =>
                state.role === "buyer" ||
                (item.type === "Runner" &&
                  (item.runnerId ||
                    (item.id === "sample-runner-chat" ? "amina" : null)) ===
                    state.runnerIdentity),
            )
            .map((item) => ({
              ...item,
              title:
                state.role === "runner"
                  ? "Buyer · active delivery"
                  : item.title,
              lastAt: item.messages.at(-1)?.at,
              unread:
                state.role === "runner" ? item.unreadRunner : item.unreadBuyer,
            }));
    return [...inquiries, ...others].sort(
      (a, b) => new Date(b.lastAt) - new Date(a.lastAt),
    );
  }

  function messageTime(iso) {
    return iso
      ? new Date(iso).toLocaleTimeString("en-NG", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Africa/Lagos",
        })
      : "";
  }

  function messagesView() {
    if (!state.signedIn && state.role === "buyer" && !ui.review)
      return empty(
        "Sign in to open Messages",
        "Vendor inquiries and private support conversations need an account.",
        button("Log in", "show-login"),
      );
    seedMessageReview();
    const threads = messageThreads();
    const matches = threads.filter(
      (item) =>
        (ui.messageFilter === "All" || item.type === ui.messageFilter) &&
        `${item.title} ${item.subtitle}`
          .toLowerCase()
          .includes(ui.messageSearch.toLowerCase()),
    );
    const selected =
      matches.find((item) => item.id === ui.messageActive) || matches[0];
    const inquiry = selected?.inquiry;
    const messages = inquiry
      ? inquiry.messages?.length
        ? inquiry.messages
        : [
            {
              id: `${inquiry.id}-first`,
              from: "buyer",
              text: inquiry.text,
              at: inquiry.at || new Date().toISOString(),
            },
          ]
      : selected?.messages || [];
    const role = state.role;
    const filters =
      role === "vendor"
        ? ["All", "Vendor Inquiries"]
        : role === "runner"
          ? ["All", "Runner", "Support"]
          : ["All", "Vendor Inquiries", "Runner", "Support"];
    const title = role === "vendor" ? "Inquiries & quotes" : "Messages";
    const reviewBack = `<div class="messages-chat__head"><button type="button" class="messages-chat__back" data-action="messages-back">← Conversations</button></div>`;
    const chat =
      ui.messageReviewState === "loading" && ui.review
        ? `${reviewBack}<div class="messages-empty" role="status"><h2>Loading conversation…</h2><p>Checking the latest simulated messages.</p></div>`
        : ui.messageReviewState === "error" && ui.review
          ? `${reviewBack}<div class="messages-empty" role="alert"><h2>Messages could not load</h2><p>This is a review-state preview. Your drafts remain in this browser.</p>${button("Try again", "messages-reset-state", "button--secondary")}</div>`
          : selected
            ? `<div class="messages-chat__head"><button type="button" class="messages-chat__back" data-action="messages-back">← Conversations</button><div><h2>${safe(selected.title)}</h2><p>${safe(selected.subtitle)}</p></div>${selected.orderId ? button(`Order #${shortId(selected.orderId)}`, "message-order", "button--ghost", `data-id="${safe(selected.orderId)}"`) : ""}</div><div class="messages-chat__body">${messages.map((item) => `<div class="messages-bubble ${item.from === role || (role === "buyer" && item.from === "buyer") ? "is-own" : ""}"><p>${safe(item.text)}</p><time datetime="${safe(item.at)}">${messageTime(item.at)}</time></div>`).join("")}${inquiry?.quote ? `<article class="messages-quote"><div class="messages-quote__top">${inquiry.quote.photo && catalogImageSrc(inquiry.quote.photo) ? `<img src="${safe(catalogImageSrc(inquiry.quote.photo))}" alt="${safe(inquiry.quote.item)}">` : ""}<div><span>Structured vendor quote</span><strong>${safe(inquiry.quote.item)}</strong><small>Qty ${Number(inquiry.quote.qty)} · expires ${safe(inquiry.quote.expiry)}</small></div><strong>${money(inquiry.quote.price)}</strong></div>${role === "buyer" && inquiry.status === "quoted" ? button("Approve quote & add to cart", "accept-quote", "", `data-id="${safe(inquiry.id)}"`) : pill(inquiry.status === "accepted" ? "Buyer approved" : "Awaiting buyer approval", inquiry.status === "accepted" ? "success" : "warning")}</article>` : ""}</div><div class="messages-composer">${role === "vendor" && inquiry && !inquiry.quote ? button("Send structured quote", "quote-open", "button--secondary", `data-id="${safe(inquiry.id)}"`) : ""}<form data-form="chat-message" data-thread="${safe(selected.id)}"><label class="sr-only" for="chat-message-text">Write a message</label><input id="chat-message-text" name="text" maxlength="500" placeholder="Write a message…" required><button class="button" type="submit">Send</button></form><small>Messages cannot change prices or approve an order. Use a structured quote for price changes.</small></div>`
            : `<div class="messages-empty"><h2>Select a conversation</h2><p>Choose a message on the left to continue.</p></div>`;
    return `<div class="page messages-page ${ui.messageMobileOpen ? "is-chat-open" : ""}"><header class="messages-page__header"><div><p class="eyebrow">${role === "runner" ? "RUNNER CONVERSATIONS" : role === "vendor" ? "STORE CONVERSATIONS" : "CONVERSATIONS"}</p><h1>${title}</h1><p>Inquiries, delivery updates and support in one calm place.</p></div>${role === "buyer" ? button("Contact support", "messages-support", "button--secondary") : ""}</header>${ui.review ? `<div class="messages-review"><span>Mockup Review Mode</span>${["normal", "loading", "error"].map((mode) => button(mode === "normal" ? "Normal" : mode === "loading" ? "Loading state" : "Error state", "messages-review-state", "button--ghost", `data-state="${mode}"`)).join("")}</div>` : ""}<div class="messages-layout"><aside class="messages-sidebar"><div class="messages-toolbar"><label><span class="sr-only">Search conversations</span><input type="search" data-message-search value="${safe(ui.messageSearch)}" placeholder="Search conversations"></label><label><span class="sr-only">Filter conversations</span><select data-message-filter>${filters.map((filter) => `<option value="${filter}" ${ui.messageFilter === filter ? "selected" : ""}>${filter === "Runner" ? "Assigned runners" : filter === "Support" ? "QuickErrand Support" : filter}</option>`).join("")}</select></label></div><div class="messages-list">${matches.map((item) => `<button type="button" class="messages-thread ${selected?.id === item.id ? "is-active" : ""}" data-action="select-thread" data-id="${safe(item.id)}"><span class="messages-thread__avatar">${lineIcon(item.type === "Vendor Inquiries" ? "store" : item.type === "Runner" ? "bike" : "help", 20)}</span><span class="messages-thread__copy"><strong>${safe(item.title)}</strong><small>${safe(item.subtitle)}</small><em>${safe(item.type)}</em></span><span class="messages-thread__meta"><time>${messageTime(item.lastAt)}</time>${item.unread ? `<i aria-label="Unread messages"></i>` : ""}</span></button>`).join("") || `<div class="messages-empty"><h2>No conversations found</h2><p>Try another search or filter.</p></div>`}</div></aside><section class="messages-chat" aria-label="Active conversation">${chat}</section></div></div>`;
  }

  function profileRow(icon, title, detail, action, extra = "", iconTone = "") {
    return `<button type="button" class="profile-page__row" data-action="${action}"><span class="profile-page__row-icon ${iconTone ? `profile-page__row-icon--${iconTone}` : ""}">${lineIcon(icon, 20)}</span><span class="profile-page__row-copy"><strong>${title}</strong><small>${detail}</small></span>${extra ? `<span class="profile-page__row-extra ${extra.includes("Pending") || extra.includes("Action") ? "profile-page__row-extra--warning" : ""}">${extra}</span>` : ""}<span class="profile-page__row-chevron">${lineIcon("chevron", 17)}</span></button>`;
  }

  function profileView() {
    const completed = state.orders.filter(
      (item) => item.status === "completed",
    ).length;
    const active = state.orders.filter(
      (item) => !["completed", "cancelled", "rejected"].includes(item.status),
    ).length;
    return `<div class="page profile-page"><div class="profile-page__top"><div><p class="eyebrow">YOUR ACCOUNT</p><h1>Profile</h1></div>${state.signedIn ? `<button type="button" class="profile-page__edit" data-action="edit-profile">${lineIcon("edit", 17)} Edit profile</button>` : ""}</div>
      <section class="profile-page__identity" aria-label="Account summary"><div class="profile-page__avatar" aria-hidden="true">${safe((state.name || "G")[0].toUpperCase())}</div><div class="profile-page__identity-copy"><h2>${safe(state.name)}</h2><p>${state.signedIn ? safe(state.demoEmail || "Email not added") : "Browsing as a guest"}</p><p>${lineIcon("location", 16)} ${safe(state.campus)}</p><div class="profile-page__badges"><span>Buyer</span><span>${state.signedIn ? "Demo account" : "Guest access"}</span></div></div>${!state.signedIn ? button("Log in or sign up", "show-login", "button--secondary") : ""}</section>
      <section class="profile-page__runner" aria-label="Runner mode"><span class="profile-page__runner-icon">${lineIcon("bike", 25)}</span><div><h2>Runner mode</h2><p>Earn from eligible campus jobs in the runner workspace. Gas filling needs separate approval.</p></div>${button("Switch to Runner view", "switch-runner", "button--secondary")}</section>
      <section class="profile-page__stats" aria-label="Your demo activity"><div><span>${lineIcon("orders", 20)}</span><strong>${completed}</strong><small>Completed orders</small></div><div><span>${lineIcon("clock", 20)}</span><strong>${active}</strong><small>Active requests</small></div><div><span>${lineIcon("wallet", 20)}</span><strong>${state.refunds.length}</strong><small>Refund records</small></div></section>
      <div class="profile-page__sections"><section class="profile-page__group"><h2>Account</h2><div class="profile-page__row profile-page__row--field"><span class="profile-page__row-icon">${lineIcon("location", 20)}</span><label class="profile-page__row-copy"><strong>Campus location</strong><small>Select your current service area</small></label><select name="campusSelect" aria-label="Campus location"><option value="ABU · Samaru" ${state.campus === "ABU · Samaru" ? "selected" : ""}>ABU · Samaru</option><option value="Outside service zone" ${state.campus === "Outside service zone" ? "selected" : ""}>Outside service zone (preview)</option></select></div>${profileRow("bell", "Notifications", "Updates about requests and payments", "open-notifications")}</section>
      <section class="profile-page__group"><h2>Activity &amp; payments</h2>${profileRow("orders", "Orders", "Track current and past requests", "go-orders")}${profileRow("wallet", "Wallet", "Refund history and eligible credits", "go-wallet")}</section>
      <section class="profile-page__group"><h2>Help &amp; safety</h2>${profileRow("messages", "Messages", "Vendor inquiries and support", "open-messages")}${profileRow("help", "Help with an order", "Open an order to report an issue", "go-orders")}</section></div>
      <div class="profile-page__foot">${state.signedIn ? button("Sign out", "sign-out", "button--ghost") : button("Log in or sign up", "show-login", "button--secondary")}${button("Back to buyer home", "switch-buyer", "button--link")}</div></div>`;
  }

  function notificationsView() {
    return `<div class="page"><button class="back-link" data-nav="${homeFor(state.role)}">← Back</button><div class="page-intro"><h1>Notifications</h1><p>Events in this design preview only.</p></div><div class="stack">${state.notices.map((item) => `<div class="card notification"><span>🔔</span><div><p>${safe(item.text)}</p><small>${dateLabel(item.at)}</small></div></div>`).join("") || empty("All caught up", "New mock request updates will appear here.")}</div></div>`;
  }

  function runnerProfileView() {
    if (!state.signedIn) {
      state.signedIn = true;
      state.name = state.name === "Guest" ? "Amina Yusuf" : state.name;
      state.demoEmail = state.demoEmail || "amina.yusuf@abu.edu.ng";
      save();
    }

    const jobs = state.orders.filter(
      (item) => item.runnerId === state.runnerIdentity,
    );
    const completed = jobs.filter((item) => item.status === "completed").length || 9;
    const active = jobs.filter(
      (item) => !["completed", "cancelled", "rejected"].includes(item.status),
    ).length || 1;
    const available = ordersSorted().filter(
      (item) =>
        item.status === "awaiting_runner" &&
        item.payment === "authorized" &&
        !item.revalidationFailed,
    ).length || 12;
    const todayEarnings = money(845000);

    const kycBadge =
      state.runnerKycStatus === "verified"
        ? `<span class="profile-badge profile-badge--verified">✓ Verified Runner</span>`
        : state.runnerKycStatus === "rejected"
          ? `<span class="profile-badge profile-badge--rejected">⚠️ Verification Rejected</span>`
          : `<span class="profile-badge profile-badge--pending">⏳ Verification Pending</span>`;

    const kycExtra =
      state.runnerKycStatus === "verified"
        ? "Verified"
        : state.runnerKycStatus === "rejected"
          ? "Action Required"
          : "Pending Review";

    const gasExtra = state.gasEligible
      ? "Approved"
      : state.gasInterest
        ? "Pending Review"
        : "Not Qualified";

    const payoutExtra = state.payoutStatus === "verified" ? "Verified" : "Pending";

    const nameParts = (state.name || "Amina Yusuf").trim().split(" ");
    const shortName = nameParts.length > 1 ? `${nameParts[0]} ${nameParts[1][0]}.` : nameParts[0];
    const campusLabel = state.campus === "ABU · Samaru" ? "ABU Samaru, Zaria" : state.campus;

    return `<div class="page profile-page runner-profile-page">
      <div class="profile-page__top">
        <div>
          <p class="eyebrow">RUNNER ACCOUNT</p>
          <h1>Profile</h1>
          <p class="muted runner-profile__sub">Manage your account, verification, services and preferences.</p>
        </div>
      </div>

      <section class="profile-page__identity runner-profile__identity-card" aria-label="Runner identity summary">
        <div class="profile-page__avatar-wrap">
          <img src="./assets/${safe(state.runnerAvatar || "runner-portrait.webp")}" alt="${safe(state.name)}" class="profile-page__avatar-img">
          <button type="button" class="profile-page__camera-btn" data-action="runner-open-personal-info" aria-label="Update profile photo">📷</button>
        </div>
        <div class="profile-page__identity-copy">
          <div class="runner-profile__name-row">
            <h2>${safe(shortName)}</h2>
            ${kycBadge}
          </div>
          <p class="runner-profile__location">${lineIcon("location", 15)} ${safe(campusLabel)}</p>
          <p class="runner-profile__bio">${safe(state.bio || "Reliable. Punctual. Ready to deliver.")}</p>
        </div>
        <button type="button" class="profile-page__edit runner-profile__edit-btn" data-action="runner-open-personal-info">${lineIcon("edit", 16)} Edit Profile</button>
      </section>

      <section class="runner-profile__availability-card" aria-label="Runner availability">
        <div class="runner-profile__avail-icon-wrap" aria-hidden="true">
          ${lineIcon("bike", 26)}
        </div>
        <div class="runner-profile__avail-text">
          <h2 class="${state.runnerOnline ? "runner-profile__avail-status--online" : "runner-profile__avail-status--offline"}">
            ${state.runnerOnline ? "You're online for jobs" : "You're offline"}
          </h2>
          <p>${state.runnerOnline ? "Accepting nearby food, grocery & errand requests" : "Go online to receive nearby delivery offers"}</p>
        </div>
        <div class="runner-profile__avail-controls">
          <label class="switch-toggle" aria-label="Online status switch">
            <input type="checkbox" ${state.runnerOnline ? "checked" : ""} data-action="toggle-online">
            <span class="switch-toggle__knob"></span>
          </label>
          <button type="button" class="button button--secondary runner-profile__avail-btn" data-action="toggle-online">
            ${state.runnerOnline ? "Go Offline" : "Go Online"}
          </button>
        </div>
      </section>

      <section class="runner-stat-grid" aria-label="Today's runner metrics">
        <div class="runner-stat-card">
          <div class="runner-stat-card__icon runner-stat-card__icon--wallet" aria-hidden="true">${lineIcon("wallet", 20)}</div>
          <strong class="runner-stat-card__val">${todayEarnings}</strong>
          <small class="runner-stat-card__label">Today's earnings</small>
        </div>
        <div class="runner-stat-card">
          <div class="runner-stat-card__icon runner-stat-card__icon--package" aria-hidden="true">${lineIcon("package", 20)}</div>
          <strong class="runner-stat-card__val">${available}</strong>
          <small class="runner-stat-card__label">Available jobs</small>
        </div>
        <div class="runner-stat-card">
          <div class="runner-stat-card__icon runner-stat-card__icon--clock" aria-hidden="true">${lineIcon("clock", 20)}</div>
          <strong class="runner-stat-card__val">${active}</strong>
          <small class="runner-stat-card__label">Active job</small>
        </div>
        <div class="runner-stat-card">
          <div class="runner-stat-card__icon runner-stat-card__icon--check" aria-hidden="true">${lineIcon("check", 20)}</div>
          <strong class="runner-stat-card__val">${completed}</strong>
          <small class="runner-stat-card__label">Completed today</small>
        </div>
      </section>

      <div class="profile-page__sections runner-profile__sections">
        <section class="profile-page__group">
          <div class="profile-page__group-head">
            <h2>Account</h2>
            <p>Personal &amp; security settings</p>
          </div>
          ${profileRow("user", "Personal Information", "Name, email, phone & photo", "runner-open-personal-info")}
          ${profileRow("shield", "KYC Verification", "Student ID & identity status", "runner-open-kyc", kycExtra)}
          ${profileRow("location", "Service Area", `${safe(campusLabel)}`, "runner-open-availability-prefs")}
          ${profileRow("bell", "Notifications", "Job alerts, sound & SMS", "open-notifications")}
          ${profileRow("lock", "Privacy & Security", "Password & active sessions", "runner-open-security")}
        </section>

        <section class="profile-page__group">
          <div class="profile-page__group-head">
            <h2>Work &amp; eligibility</h2>
            <p>Transport, approved services & schedule</p>
          </div>
          ${profileRow("bike", "Transport & Services", `${safe(state.runnerTransport)} · ${state.runnerServices.length} services enabled`, "runner-open-transport", state.runnerTransport)}
          ${profileRow("gas", "Gas Refill Delivery Eligibility", "Separate safety qualification required", "runner-open-gas-eligibility", gasExtra, "gas")}
          ${profileRow("calendar", "Availability Preferences", "Working hours & campus zones", "runner-open-availability-prefs")}
        </section>

        <section class="profile-page__group">
          <div class="profile-page__group-head">
            <h2>Payments</h2>
            <p>Earnings &amp; payout destination</p>
          </div>
          ${profileRow("wallet", "Runner Wallet", "Balance, earnings history & tips", "go-wallet")}
          ${profileRow("bank", "Payout Account", `${safe(state.payoutBank)} · •••• ${safe(state.payoutAccountNumber.slice(-4))}`, "runner-open-payout-account", payoutExtra, "bank")}
        </section>

        <section class="profile-page__group">
          <div class="profile-page__group-head">
            <h2>Help &amp; support</h2>
            <p>Assistance, safety & incident reporting</p>
          </div>
          ${profileRow("messages", "Messages", "Buyer & vendor conversations", "open-messages")}
          ${profileRow("alert", "Report an Issue", "Safety, payment or delivery problem", "runner-open-issue", "", "alert")}
        </section>
      </div>

      <div class="profile-page__foot runner-profile__foot">
        ${button("Switch to Buyer view", "switch-buyer", "button--secondary")}
        ${button("Sign out", "sign-out", "button--ghost")}
      </div>
    </div>`;
  }

  function runnerView() {
    if (state.view === "wallet") return walletView();
    if (state.view === "messages") return messagesView();
    if (state.view === "notifications") return notificationsView();
    if (state.view === "profile") return runnerProfileView();
    seedOrderReview();

    const isGasQualified = Boolean(
      state.gasEligible || state.runnerIdentity === "specialist",
    );

    const offers = ordersSorted().filter(
      (item) =>
        item.status === "awaiting_runner" &&
        item.payment === "authorized" &&
        !item.revalidationFailed &&
        !(item.declinedBy && item.declinedBy.includes(state.runnerIdentity)) &&
        (item.service !== "gas" || isGasQualified) &&
        (item.service === "gas"
          ? state.runnerIdentity === "specialist"
          : state.runnerIdentity !== "specialist") &&
        (!item.preferred ||
          item.preferred === state.runnerIdentity ||
          item.mode !== "preferred"),
    );

    const active = ordersSorted().filter(
      (item) =>
        item.runnerId === state.runnerIdentity &&
        !["completed", "cancelled", "rejected"].includes(item.status),
    );

    const history = ordersSorted().filter(
      (item) =>
        item.runnerId === state.runnerIdentity &&
        ["completed", "cancelled"].includes(item.status),
    );

    const completedToday = history.filter((item) => {
      if (item.status !== "completed") return false;
      const d = (item.completedAt || item.createdAt || "").slice(0, 10);
      return d === today() || !d;
    });

    const todaysEarningsMinor = completedToday.reduce(
      (sum, item) => sum + (item.runnerEarning || 95000) + (item.runnerTip || 0),
      0,
    );

    const scheduled = ordersSorted().filter(
      (item) =>
        item.timing === "scheduled" &&
        (item.status === "scheduled" ||
          (item.runnerId === state.runnerIdentity &&
            !["completed", "cancelled", "rejected"].includes(item.status))) &&
        (item.service !== "gas" || isGasQualified),
    );

    const activeDeliveryCard = (item) => {
      const currentStep =
        item.status === "assigned"
          ? "Assigned · Ready for pickup"
          : item.status === "ready"
            ? "Ready at store · Proceed to collect"
            : item.status === "picked_up"
              ? "Package collected · En route to recipient"
              : item.status === "en_route"
                ? "On the way · Approaching delivery location"
                : item.status === "inspection"
                  ? "At cylinder station · Inspection in progress"
                  : item.status === "refilling"
                    ? "Refill in progress at station"
                    : readable(item.status);

      const pickupLocation =
        item.pickup ||
        vendor(item.vendorId)?.location ||
        vendor(item.vendorId)?.name ||
        "Campus Store";
      const dropoffLocation = item.dropoff || "Recipient Location";
      const earningMinor = item.runnerEarning || 95000;

      return `<article class="active-delivery-card card" aria-label="Active delivery: ${safe(item.title)}">
        <div class="active-delivery-card__header">
          <div class="active-delivery-card__title-wrap">
            <span class="service-pill service-pill--${safe(item.service)}">${safe(service(item.service)?.name || "Delivery")}</span>
            <h3 class="active-delivery-card__title">${safe(item.title)}</h3>
          </div>
          <span class="status-pill status-pill--active">${currentStep}</span>
        </div>
        <div class="active-delivery-card__route">
          <div class="route-point route-point--pickup">
            <span class="route-point__marker" aria-hidden="true"></span>
            <div class="route-point__details">
              <span class="route-point__label">PICKUP</span>
              <strong class="route-point__address">${safe(pickupLocation)}</strong>
            </div>
          </div>
          <div class="route-connector" aria-hidden="true">
            <span class="route-connector__line"></span>
            ${item.distance ? `<span class="route-connector__dist">${safe(item.distance)}</span>` : ""}
          </div>
          <div class="route-point route-point--dropoff">
            <span class="route-point__marker" aria-hidden="true"></span>
            <div class="route-point__details">
              <span class="route-point__label">DROP-OFF</span>
              <strong class="route-point__address">${safe(dropoffLocation)}</strong>
            </div>
          </div>
        </div>
        <div class="active-delivery-card__footer">
          <div class="active-delivery-card__earning">
            <span class="earning-label">Guaranteed earning</span>
            <strong class="earning-amount">${money(earningMinor)}</strong>
            ${item.runnerTip ? `<small class="earning-tip">+${money(item.runnerTip)} tip</small>` : ""}
          </div>
          <div class="active-delivery-card__actions">
            <button type="button" class="button button--primary" data-action="runner-job" data-id="${item.id}">
              Continue Delivery →
            </button>
          </div>
        </div>
      </article>`;
    };

    const availableJobCard = (item) => {
      const pickupArea =
        item.pickup ||
        vendor(item.vendorId)?.location ||
        vendor(item.vendorId)?.name ||
        "Campus Store / North Area";
      const dropoffArea = item.dropoff || "Hostel Area";
      const earningMinor = item.runnerEarning || 95000;
      const isDirect =
        item.mode === "preferred" && item.preferred === state.runnerIdentity;

      return `<article class="available-job-card card" aria-label="Job offer: ${safe(item.title)}">
        <div class="available-job-card__header">
          <div class="available-job-card__meta">
            <span class="service-pill service-pill--${safe(item.service)}">${safe(service(item.service)?.name || "Task")}</span>
            ${item.distance ? `<span class="distance-pill">${lineIcon("location", 14)} ${safe(item.distance)}</span>` : ""}
            ${isDirect ? `<span class="badge badge--preferred">Direct Request</span>` : ""}
          </div>
          <span class="available-job-card__time">${item.timing === "scheduled" ? `${safe(item.date)} · ${safe(item.window)}` : "ASAP Delivery"}</span>
        </div>
        <h3 class="available-job-card__title">${safe(item.title)}</h3>
        <div class="available-job-card__locations">
          <div class="location-row">
            <span class="location-dot location-dot--pickup" aria-hidden="true"></span>
            <span class="location-text">Pickup: <strong>${safe(pickupArea)}</strong></span>
          </div>
          <div class="location-row">
            <span class="location-dot location-dot--dropoff" aria-hidden="true"></span>
            <span class="location-text">Drop-off: <strong>${safe(dropoffArea)}</strong></span>
          </div>
        </div>
        <div class="available-job-card__footer">
          <div class="available-job-card__earning">
            <span class="earning-label">Fixed earning</span>
            <strong class="earning-amount">${money(earningMinor)}</strong>
          </div>
          <div class="available-job-card__actions">
            <button type="button" class="button button--ghost button--small" data-action="runner-decline" data-id="${item.id}">Decline</button>
            <button type="button" class="button button--secondary button--small" data-action="runner-job" data-id="${item.id}">View Details</button>
            <button type="button" class="button button--primary button--small" data-action="runner-accept" data-id="${item.id}">Accept Job</button>
          </div>
        </div>
      </article>`;
    };

    const scheduledJobCard = (item) => `
      <div class="scheduled-job-card card">
        <div class="scheduled-job-card__time">
          <span class="scheduled-job-card__calendar">${lineIcon("clock", 18)}</span>
          <div>
            <strong>${safe(item.date || "Scheduled")}</strong>
            <small>${safe(item.window || "Flexible window")}</small>
          </div>
        </div>
        <div class="scheduled-job-card__body">
          <h4>${safe(item.title)}</h4>
          <p>${safe(service(item.service)?.name || "Errand")} · ${safe(item.pickup || "Campus")} → ${safe(item.dropoff || "Campus")}</p>
        </div>
        <div class="scheduled-job-card__earning">
          <strong>${money(item.runnerEarning || 140000)}</strong>
          <button type="button" class="button button--ghost button--small" data-action="runner-job" data-id="${item.id}">View</button>
        </div>
      </div>
    `;

    const jobHistoryCard = (item) =>
      `<div class="card job-card"><div class="row"><strong>${safe(item.title)}</strong>${pill(readable(item.status), statusTone(item.status))}</div><p>${safe(service(item.service)?.name)} · ${item.timing === "scheduled" ? `${safe(item.date)} ${safe(item.window)}` : "ASAP"}</p><p>Pickup: ${safe(item.pickup || "Storefront")} → Destination: ${safe(item.dropoff || "Drop-off")}</p><div class="row"><strong>Earned ${money((item.runnerEarning || 95000) + (item.runnerTip || 0))}</strong>${button("View job", "runner-job", "button--secondary", `data-id="${item.id}"`)}</div></div>`;

    if (state.view === "jobs")
      return `<div class="page"><div class="page-intro"><p class="eyebrow">RUNNER WORK</p><h1>Jobs</h1><p>Available nearby offers, current deliveries and recent work history.</p></div><section class="section">${sectionTitle("Available Offers")}<div class="stack">${offers.map((item) => availableJobCard(item)).join("") || empty("No offers right now", "Stay available and online to see eligible work.")}</div></section><section class="section">${sectionTitle("Active Deliveries")}<div class="stack">${active.map((item) => activeDeliveryCard(item)).join("") || empty("No active job", "Accepted deliveries appear here.")}</div></section><section class="section">${sectionTitle("Completed History")}<div class="stack">${history.map((item) => jobHistoryCard(item)).join("") || empty("No completed jobs", "Your work history will appear here.")}</div></section></div>`;

    if (state.view === "runner-job") {
      const item = order(ui.currentOrder);
      if (!item)
        return empty(
          "Job not found",
          "Return to your runner dashboard to continue.",
          button("Back to Dashboard", "go-dashboard"),
        );
      const action =
        item.status === "assigned"
          ? ["Confirm pickup", "runner-pickup"]
          : item.status === "ready"
            ? ["Verify collection", "runner-pickup"]
            : item.status === "picked_up"
              ? ["Start delivery", "runner-enroute"]
              : item.status === "en_route" || item.status === "returning"
                ? ["Verify delivery PIN", "runner-complete"]
                : item.status === "inspection"
                  ? ["Mark refill in progress", "runner-refill"]
                  : item.status === "refilling"
                    ? ["Begin return", "runner-return"]
                    : null;
      return `<div class="page"><button class="back-link" data-nav="dashboard">← Dashboard</button><div class="page-intro"><p class="eyebrow">JOB #${shortId(item.id)}</p><h1>${safe(item.title)}</h1>${pill(readable(item.status), statusTone(item.status))}</div><div class="split"><div class="card stack"><h2>Job route and proof</h2><p><strong>Pickup:</strong> ${safe(item.pickup || vendor(item.vendorId)?.name || "Vendor")}</p><p><strong>Destination:</strong> ${safe(item.dropoff || "Buyer handoff")}</p><p><strong>Timing:</strong> ${item.timing === "scheduled" ? `${safe(item.date)} · ${safe(item.window)} Africa/Lagos` : "ASAP"}</p><p>Confirm each handoff. Gas jobs require cylinder identity, station inspection and a return leg.</p>${action ? button(action[0], action[1], "", `data-id="${item.id}"`) : ""}${button("Report incident", "report-issue", "button--secondary", `data-id="${item.id}"`)}</div><div class="card"><h2>Assignment</h2><p>Estimated runner earning: ${money(item.runnerEarning || 95000)}</p><p>Buyer tip, if any, is recorded separately after completion.</p></div></div></div>`;
    }

    const runnerName = safe(
      D.sampleRunners.find((item) => item.id === state.runnerIdentity)?.name ||
        state.name,
    );

    return `<div class="page runner-dashboard">
      <div class="page-intro">
        <p class="eyebrow">RUNNER WORKSPACE</p>
        <h1>Ready when you are, ${runnerName}</h1>
        <p>Verified campus deliveries and task fulfillment across ABU Samaru.</p>
      </div>

      ${
        !state.runnerApproved
          ? `<div class="runner-notice runner-notice--warning" role="alert">
              <span class="runner-notice__icon">${lineIcon("shield", 22)}</span>
              <div class="runner-notice__body">
                <strong>Verification in progress</strong>
                <p>Your student ID and campus credentials are currently being reviewed. You can explore the workspace, but accepting live jobs is paused until verification is approved.</p>
              </div>
              ${ui.review ? button("Approve runner (Demo)", "toggle-runner-approval", "button--secondary button--small") : ""}
            </div>`
          : ""
      }

      <section class="runner-availability ${state.runnerOnline ? "runner-availability--online" : "runner-availability--offline"}" aria-label="Runner availability status">
        <div class="runner-availability__status">
          <span class="status-indicator ${state.runnerOnline ? "status-indicator--online" : "status-indicator--offline"}" aria-hidden="true">
            <span class="status-indicator__dot"></span>
          </span>
          <div class="runner-availability__copy">
            <div class="runner-availability__headline">
              <strong>${state.runnerOnline ? "Available for campus jobs" : "Currently offline"}</strong>
              <span class="badge ${isGasQualified ? "badge--gas" : "badge--standard"}">
                ${isGasQualified ? "Standard + Gas Refill Approved" : "Standard Campus Services"}
              </span>
            </div>
            <p class="runner-availability__subtext">
              ${
                state.runnerOnline
                  ? "You are receiving nearby pickup and delivery offers around ABU Samaru."
                  : "Turn on your availability whenever you're ready to receive offers."
              }
            </p>
          </div>
        </div>
        <div class="runner-availability__action">
          <button type="button" class="button ${state.runnerOnline ? "button--secondary" : "button--primary"}" data-action="toggle-online">
            ${state.runnerOnline ? "Go offline" : "Go online"}
          </button>
        </div>
      </section>

      <div class="metric-grid metric-grid--4" aria-label="Today's runner metrics">
        <div class="metric-card">
          <span class="metric-card__label">Today's Earnings</span>
          <strong class="metric-card__value">${money(todaysEarningsMinor)}</strong>
          <small class="metric-card__hint">${completedToday.length ? "Includes base + tips" : "No earnings yet"}</small>
        </div>
        <div class="metric-card">
          <span class="metric-card__label">Available Jobs</span>
          <strong class="metric-card__value">${state.runnerOnline ? offers.length : 0}</strong>
          <small class="metric-card__hint">${state.runnerOnline ? (offers.length === 1 ? "1 nearby offer" : `${offers.length} nearby offers`) : "Availability paused"}</small>
        </div>
        <div class="metric-card">
          <span class="metric-card__label">Active Jobs</span>
          <strong class="metric-card__value">${active.length}</strong>
          <small class="metric-card__hint">${active.length ? (active.length === 1 ? "1 delivery in progress" : `${active.length} in progress`) : "None in progress"}</small>
        </div>
        <div class="metric-card">
          <span class="metric-card__label">Completed Today</span>
          <strong class="metric-card__value">${completedToday.length}</strong>
          <small class="metric-card__hint">${completedToday.length === 1 ? "1 completed task" : `${completedToday.length} completed tasks`}</small>
        </div>
      </div>

      ${
        active.length > 0
          ? `<section class="section runner-section" aria-label="Active Deliveries">
              <div class="section-heading">
                <div>
                  <h2>Active Delivery</h2>
                  <p>Current task in progress. Complete pickup and delivery handoffs step by step.</p>
                </div>
              </div>
              <div class="stack">
                ${active.map((item) => activeDeliveryCard(item)).join("")}
              </div>
            </section>`
          : ""
      }

      <section class="section runner-section" aria-label="Available Nearby Jobs">
        <div class="section-heading">
          <div>
            <h2>Nearby Available Jobs</h2>
            <p>Nearby student and store requests available for immediate acceptance.</p>
          </div>
          ${offers.length ? `<span class="pill pill--info">${offers.length} nearby</span>` : ""}
        </div>
        <div class="stack">
          ${
            !state.runnerOnline
              ? `<div class="runner-empty-state card">
                  <div class="runner-empty-state__icon">${lineIcon("clock", 30)}</div>
                  <h3>You are currently offline</h3>
                  <p>Go online above to see nearby pickup and delivery offers around campus.</p>
                  <button type="button" class="button button--primary" data-action="toggle-online">Go online now</button>
                </div>`
              : offers.length > 0
                ? offers.map((item) => availableJobCard(item)).join("")
                : `<div class="runner-empty-state card">
                    <div class="runner-empty-state__icon">${lineIcon("bike", 30)}</div>
                    <h3>No available jobs right now</h3>
                    <p>You're active and online. New requests from campus stores and students will appear here automatically.</p>
                  </div>`
          }
        </div>
      </section>

      ${
        scheduled.length > 0
          ? `<section class="section runner-section" aria-label="Upcoming Scheduled Jobs">
              <div class="section-heading">
                <div>
                  <h2>Upcoming Scheduled Jobs</h2>
                  <p>Pre-booked errands and pickup windows reserved for later.</p>
                </div>
              </div>
              <div class="stack">
                ${scheduled.map((item) => scheduledJobCard(item)).join("")}
              </div>
            </section>`
          : ""
      }
    </div>`;
  }

  function catalogImageSrc(image) {
    if (typeof image !== "string") return "";
    if (/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(image))
      return image;
    if (/^[a-z0-9-]+\.(webp|png|jpg)$/i.test(image)) return `./assets/${image}`;
    return "";
  }

  function catalogPhoto(item, extra = "") {
    const source = catalogImageSrc(item.image);
    return `<span class="catalog-photo ${extra}">${source ? `<img src="${safe(source)}" alt="" loading="lazy">` : lineIcon(item.category === "Refills" ? "gas" : "bag", 25)}</span>`;
  }

  function catalogProductRow(item, shop) {
    const status = catalogStatus(item);
    const details =
      shop.service === "gas"
        ? `${(item.cylinderSizes || []).join(", ") || "No sizes set"} · approved transport only`
        : shop.service === "grocery"
          ? `${item.brand || "No brand"} · ${item.size || "No size"} · ${item.stock ?? "—"} in stock`
          : `${item.required.length + (item.optionalVariants?.length || 0)} variants · ${item.addOns.length} add-ons`;
    const siblings = shop.products.filter(
      (entry) =>
        entry.category === item.category && catalogStatus(entry) !== "Archived",
    );
    const position = siblings.findIndex((entry) => entry.id === item.id);
    return `<article class="catalog-row" data-product-row="${safe(item.id)}"><div class="catalog-row__product">${catalogPhoto(item)}<div><strong>${safe(item.name)}</strong><small>${safe(item.desc || details)}</small></div></div><span class="catalog-row__category">${safe(item.category)}</span><strong class="catalog-row__price">${money(item.price)}${shop.service === "gas" ? " / kg" : ""}</strong><span class="catalog-row__details">${safe(details)}</span><label class="catalog-row__availability"><span class="sr-only">Availability for ${safe(item.name)}</span><select data-catalog-status="${safe(item.id)}" ${status === "Archived" ? "disabled" : ""}>${["Available", "Out of Stock", "Hidden"].map((option) => `<option ${status === option ? "selected" : ""}>${option}</option>`).join("")}${status === "Archived" ? `<option selected>Archived</option>` : ""}</select></label><div class="catalog-row__actions"><button type="button" data-action="catalog-product-up" data-id="${safe(item.id)}" aria-label="Move ${safe(item.name)} up" ${position <= 0 ? "disabled" : ""}>↑</button><button type="button" data-action="catalog-product-down" data-id="${safe(item.id)}" aria-label="Move ${safe(item.name)} down" ${position < 0 || position === siblings.length - 1 ? "disabled" : ""}>↓</button>${button("Edit", "catalog-edit", "button--secondary", `data-id="${safe(item.id)}"`)}${button(status === "Archived" ? "Restore" : "Archive", status === "Archived" ? "catalog-restore" : "catalog-archive", "button--ghost", `data-id="${safe(item.id)}"`)}</div></article>`;
  }

  function catalogView(shop) {
    if (shop.service === "laundry")
      return `<div class="page catalog-page"><div class="page-intro"><p class="eyebrow">STORE MANAGEMENT</p><h1>Catalog</h1><p>Laundry remains a future-service design preview.</p></div><div class="banner banner--warning"><strong>Not activated</strong><p>Service packages, intake and return handling will be designed when laundry enters scope.</p></div></div>`;
    const categories = catalog(shop).categories;
    const visible = shop.products.filter(
      (item) =>
        `${item.name} ${item.desc || ""} ${item.brand || ""}`
          .toLowerCase()
          .includes(ui.catalogSearch.toLowerCase()) &&
        (ui.catalogCategory === "All" ||
          item.category === ui.catalogCategory) &&
        (ui.catalogAvailability === "All" ||
          catalogStatus(item) === ui.catalogAvailability),
    );
    const reviewer = `<label class="catalog-reviewer"><span>Review workspace</span><select name="vendorWorkspace" aria-label="Review vendor workspace">${D.vendors
      .filter((item) =>
        ["mamat", "samaru-mart", "safe-gas", "neat-laundry"].includes(item.id),
      )
      .map(
        (item) =>
          `<option value="${item.id}" ${item.id === shop.id ? "selected" : ""}>${safe(item.name)}</option>`,
      )
      .join("")}</select></label>`;
    return `<div class="page catalog-page"><div class="catalog-page__top"><div><p class="eyebrow">STORE MANAGEMENT</p><h1>${shop.service === "gas" ? "Refill catalog" : "Product catalog"}</h1><p>Manage what buyers can browse. Changes are simulated in this browser only.</p></div><div class="catalog-page__actions">${button("Manage categories", "catalog-categories", "button--secondary")}${button("+ Add product", "catalog-add")}</div></div><div class="catalog-page__meta"><span><strong>${shop.products.filter((item) => catalogStatus(item) !== "Archived").length}</strong> products</span><span><strong>${buyerProducts(shop).filter((item) => catalogStatus(item) === "Available").length}</strong> available</span><span><strong>${categories.filter((item) => item.status === "Active").length}</strong> categories</span>${reviewer}</div>
      ${shop.service === "gas" ? `<div class="catalog-gate">${lineIcon("gas", 20)} <span><strong>Specialist preview only.</strong> Catalog settings do not approve a station, runner or gas transport. Buyer quotes remain illustrative.</span></div>` : ""}
      <div class="catalog-toolbar"><label class="catalog-toolbar__search">${lineIcon("search", 19)}<span class="sr-only">Search products</span><input type="search" data-catalog-search placeholder="Search products" value="${safe(ui.catalogSearch)}"></label><label><span class="sr-only">Filter category</span><select data-catalog-category><option>All</option>${categories.map((item) => `<option ${ui.catalogCategory === item.name ? "selected" : ""}>${safe(item.name)}</option>`).join("")}</select></label><label><span class="sr-only">Filter availability</span><select data-catalog-availability>${["All", "Available", "Out of Stock", "Hidden", "Archived"].map((option) => `<option ${ui.catalogAvailability === option ? "selected" : ""}>${option}</option>`).join("")}</select></label></div>
      <div class="catalog-table"><div class="catalog-table__head"><span>Product</span><span>Category</span><span>Price</span><span>Options / stock</span><span>Availability</span><span>Actions</span></div>${visible.map((item) => catalogProductRow(item, shop)).join("") || `<div class="catalog-table__empty">No products match these filters.</div>`}</div><p class="catalog-page__hint">Existing orders keep their saved item and price snapshots. Hiding a product removes it from new buyer browsing, not past orders.</p></div>`;
  }

  function vendorOrderActions(item) {
    const id = `data-id="${safe(item.id)}"`;
    if (["awaiting_vendor", "awaiting_quote"].includes(item.status))
      return `${button("Accept availability", "vendor-accept", "", id)}${button("Suggest change", "vendor-revise", "button--secondary", id)}${button("Reject", "vendor-reject", "button--ghost", id)}`;
    if (item.service === "gas" && item.gasMethod === "station") {
      if (item.status === "assigned")
        return button("Record cylinder collection", "station-collect", "", id);
      if (item.status === "inspection")
        return `${button("Record station refill", "station-refill", "", id)}${button("Reject unsafe cylinder", "station-reject", "button--secondary", id)}`;
      if (item.status === "refilling")
        return button("Begin cylinder return", "runner-return", "", id);
      if (item.status === "returning")
        return button("Verify return PIN", "runner-complete", "", id);
    }
    if (item.status === "preparing")
      return button("Mark ready", "vendor-ready", "", id);
    if (item.status === "assigned")
      return button("Start preparing", "start-prep", "", id);
    return "";
  }

  function vendorOrderCard(item) {
    const actions = vendorOrderActions(item);
    return `<article class="vendor-order-card"><div class="vendor-order-card__top"><h2>${safe(item.title)} <span class="muted">#${shortId(item.id)}</span></h2>${pill(readable(item.status), statusTone(item.status))}</div><div class="vendor-order-card__meta"><span>${safe(service(item.service)?.name || item.service)}</span><span>${item.timing === "scheduled" ? `${safe(item.date)} · ${safe(item.window)}` : "ASAP"}</span><span>${money(item.total)}</span><span>${safe(paymentText(item))}</span></div>${item.message ? `<p>${safe(item.message)}</p>` : ""}<div class="vendor-order-card__actions">${button("View details", "view-order", "button--ghost", `data-id="${safe(item.id)}"`)}${actions}</div></article>`;
  }

  function vendorManageView(shop, vendorOrders) {
    const inquiries = state.inquiries.filter(
      (item) => item.vendorId === shop.id,
    );
    const waiting = vendorOrders.filter((item) =>
      ["awaiting_vendor", "awaiting_quote"].includes(item.status),
    );
    const reviewer = `<label class="vendor-reviewer"><span>Review workspace</span><select name="vendorWorkspace" aria-label="Review vendor workspace">${D.vendors
      .filter((item) =>
        ["mamat", "samaru-mart", "safe-gas", "neat-laundry"].includes(item.id),
      )
      .map(
        (item) =>
          `<option value="${item.id}" ${item.id === shop.id ? "selected" : ""}>${safe(item.name)}</option>`,
      )
      .join("")}</select></label>`;
    const headings = {
      overview: [
        "VENDOR DASHBOARD",
        `Good day, ${shop.name}`,
        "Your store at a glance. Decisions and changes remain simulated in this browser.",
      ],
      orders: [
        "STORE WORKSPACE",
        "Orders",
        "Review each request and confirm the accepted terms before payment.",
      ],
      inquiries: [
        "CUSTOMER MESSAGES",
        "Inquiries & quotes",
        "Reply with a structured quote when price or availability needs confirmation.",
      ],
      availability: [
        "STORE OPERATIONS",
        "Availability",
        "Set your storefront status and plan opening hours for each day.",
      ],
    };
    const [eyebrow, title, subtitle] =
      headings[state.view] || headings.overview;
    const header = `<header class="vendor-manage__header"><div class="vendor-manage__intro"><p class="eyebrow">${eyebrow}</p><h1>${safe(title)}</h1><p>${safe(subtitle)}</p></div>${reviewer}</header>`;
    let content;
    if (state.view === "orders") {
      const q = ui.vendorOrderSearch.toLowerCase();
      const filtered = vendorOrders.filter(
        (item) =>
          `${item.title} ${shortId(item.id)} ${service(item.service)?.name || ""}`
            .toLowerCase()
            .includes(q) &&
          (ui.vendorOrderFilter === "All" ||
            (ui.vendorOrderFilter === "Needs action"
              ? [
                  "awaiting_vendor",
                  "awaiting_quote",
                  "assigned",
                  "preparing",
                  "inspection",
                  "refilling",
                  "returning",
                ].includes(item.status)
              : ["completed", "cancelled", "rejected"].includes(item.status))),
      );
      content = `<div class="vendor-metrics"><div class="vendor-metric"><span>Needs response</span><strong>${waiting.length}</strong></div><div class="vendor-metric"><span>In progress</span><strong>${vendorOrders.filter((item) => ["assigned", "preparing", "ready", "inspection", "refilling", "returning"].includes(item.status)).length}</strong></div><div class="vendor-metric"><span>Total requests</span><strong>${vendorOrders.length}</strong></div></div><div class="vendor-toolbar"><input type="search" data-vendor-order-search aria-label="Search orders" placeholder="Search orders or request ID" value="${safe(ui.vendorOrderSearch)}"><select data-vendor-order-filter aria-label="Filter orders">${["All", "Needs action", "Completed / closed"].map((option) => `<option ${ui.vendorOrderFilter === option ? "selected" : ""}>${option}</option>`).join("")}</select></div><div class="vendor-order-list">${filtered.map(vendorOrderCard).join("") || empty("No matching orders", "Try another search or filter, or use a buyer scenario to create a request.")}</div>`;
    } else if (state.view === "inquiries") {
      const filtered = inquiries.filter(
        (item) =>
          ui.vendorInquiryFilter === "All" ||
          (ui.vendorInquiryFilter === "Awaiting quote"
            ? !item.quote
            : Boolean(item.quote)),
      );
      content = `<div class="vendor-metrics"><div class="vendor-metric"><span>Awaiting quote</span><strong>${inquiries.filter((item) => !item.quote).length}</strong></div><div class="vendor-metric"><span>Quoted</span><strong>${inquiries.filter((item) => item.quote).length}</strong></div><div class="vendor-metric"><span>Total inquiries</span><strong>${inquiries.length}</strong></div></div><div class="vendor-toolbar"><select data-vendor-inquiry-filter aria-label="Filter inquiries">${["All", "Awaiting quote", "Quoted"].map((option) => `<option ${ui.vendorInquiryFilter === option ? "selected" : ""}>${option}</option>`).join("")}</select></div><div class="vendor-inquiry-list">${filtered.map((item) => `<article class="vendor-inquiry-card"><div class="vendor-order-card__top"><h2>Product inquiry <span class="muted">#${shortId(item.id)}</span></h2>${pill(item.status, item.quote ? "success" : "warning")}</div><p>${safe(item.text)}</p>${item.quote ? `<p><strong>${safe(item.quote.item)}</strong> · ${money(item.quote.price)} · expires ${safe(item.quote.expiry)}</p>` : `<div class="vendor-actions">${button("Send structured quote", "quote-open", "", `data-id="${safe(item.id)}"`)}</div>`}</article>`).join("") || empty("No matching inquiries", "Buyers can ask about an unlisted item from a storefront.")}</div><p class="form-hint">Chat does not change an order price. A buyer must approve a structured quote before checkout.</p>`;
    } else if (state.view === "availability") {
      const rows = vendorHours(shop)
        .map(
          (entry, index) =>
            `<div class="vendor-hours__row"><span>${entry.day}</span><div class="vendor-hours__controls"><label><input type="checkbox" name="day${index}Open" aria-label="${entry.day} open" ${entry.open ? "checked" : ""} data-hours-toggle="${index}"><span>Open</span></label><label><span class="sr-only">${entry.day} opens at</span><input type="time" name="day${index}From" value="${safe(entry.from)}" ${entry.open ? "" : "disabled"}></label><span aria-hidden="true">to</span><label><span class="sr-only">${entry.day} closes at</span><input type="time" name="day${index}To" value="${safe(entry.to)}" ${entry.open ? "" : "disabled"}></label></div></div>`,
        )
        .join("");
      content = `<section class="vendor-status-card"><div><h2>Storefront status</h2><p>Manual status controls whether new orders can be placed in this demo. Weekly hours show your planned schedule.</p></div><div class="vendor-actions">${pill(vendorStatus(shop), vendorStatus(shop) === "Open" ? "success" : "warning")}${select("Change status", "vendorStatus", ["Open", "Busy", "Paused", "Closed"], vendorStatus(shop))}</div></section><form class="vendor-hours" data-form="weekly-hours"><h2>Weekly business hours</h2><p>Choose open days and set opening and closing times. Times use the campus local timezone (Africa/Lagos).</p>${rows}<div class="vendor-hours__footer"><span class="form-hint">Changes are saved in this browser for review only. Scheduled orders still need near-time capacity checks.</span><button class="button" type="submit">Save weekly hours</button></div></form>`;
    } else {
      const actionable = [
        ...waiting,
        ...vendorOrders.filter((item) =>
          ["assigned", "preparing", "inspection"].includes(item.status),
        ),
      ].slice(0, 3);
      content = `<div class="vendor-metrics"><div class="vendor-metric"><span>Awaiting response</span><strong>${waiting.length}</strong></div><div class="vendor-metric"><span>In progress</span><strong>${vendorOrders.filter((item) => ["assigned", "preparing", "ready", "inspection", "refilling", "returning"].includes(item.status)).length}</strong></div><div class="vendor-metric"><span>Store status</span><strong>${safe(vendorStatus(shop))}</strong><small>${safe(hoursToday(shop))}</small></div></div><div class="vendor-columns"><section class="vendor-panel"><div class="vendor-panel__heading"><div><h2>Needs your attention</h2><p>Respond to requests before buyers are charged.</p></div>${button("All orders →", "go-vendor-orders", "button--link")}</div><div class="vendor-order-list">${actionable.map(vendorOrderCard).join("") || empty("All caught up", "New requests needing a decision will appear here.")}</div></section><aside class="vendor-panel"><div class="vendor-panel__heading"><div><h2>Store operations</h2><p>Keep customers informed about readiness and opening times.</p></div></div><p><strong>${inquiries.filter((item) => !item.quote).length}</strong> inquiries waiting for a structured quote.</p><p>Today: ${safe(hoursToday(shop))}</p><div class="vendor-actions">${button("Set availability", "vendor-availability", "button--secondary")}${button("Review inquiries", "vendor-inquiries", "button--ghost")}</div></aside></div>`;
    }
    return `<div class="page vendor-manage">${header}${content}</div>`;
  }

  function businessSettingsView(shop) {
    const settings = businessSettings(shop),
      profile = settings.profile;
    const sections = [
      ["profile", "Business profile"],
      ["verification", "Verification"],
      ["settlement", "Bank & settlement"],
      ["staff", "Staff & permissions"],
      ["notifications", "Notifications"],
      ["service", "Service & delivery"],
      ["security", "Account & security"],
    ];
    const section = sections.some(([id]) => id === ui.settingsSection)
      ? ui.settingsSection
      : "profile";
    const isEdit = ui.settingsEditing;
    const head = (title, description, editable = true) =>
      `<div class="vendor-settings__section-head"><div><h2>${title}</h2><p>${description}</p></div>${editable && !isEdit ? button("Edit details", "settings-edit", "button--secondary") : ""}</div>`;
    const actions = (label) =>
      `<div class="vendor-settings__actions">${button("Cancel", "settings-cancel", "button--ghost")}<button class="button" type="submit">${label}</button></div>`;
    const notice = (text, tone = "") =>
      `<div class="vendor-settings__notice" ${tone ? `data-tone="${tone}"` : ""}><p>${text}</p></div>`;
    const categoryChoices =
      shop.service === "food"
        ? [
            "Nigerian meals",
            "Shawarma & snacks",
            "Ice cream & treats",
            "Other food & drinks",
          ]
        : shop.service === "grocery"
          ? [
              "Groceries & provisions",
              "Stationery & essentials",
              "Other campus shop",
            ]
          : shop.service === "gas"
            ? [
                "Gas station · gated preview",
                "Cooking gas refill station",
                "Station refill enquiries",
              ]
            : ["Laundry & dry cleaning", "Future laundry provider"];
    const categoryOptions = [
      [profile.category, profile.category],
      ...categoryChoices
        .filter((item) => item !== profile.category)
        .map((item) => [item, item]),
    ];
    const imageOptions = [
      [vendorArtwork(shop), "Current business image"],
      ["jollof-chicken.webp", "Food photo"],
      ["campus-grocery.webp", "Campus shop photo"],
      ["catalog-gas-cylinder.webp", "Gas station photo"],
      ["campus-corner.png", "Simple store photo"],
    ].filter(
      (item, index, all) =>
        all.findIndex((other) => other[0] === item[0]) === index,
    );
    let panel = "";
    if (section === "profile")
      panel = `${head("Business profile", "What buyers see on your storefront, with private contact details kept separate.")}${
        isEdit
          ? `<form class="vendor-settings__form" data-form="business-profile"><div class="vendor-settings__field-grid">${field("Business name", "name", "text", { required: true, value: profile.name })}${select("Business category", "category", categoryOptions, profile.category)}<label class="field"><span>Description *</span><textarea class="textarea" name="description" maxlength="280" required>${safe(profile.description)}</textarea></label>${field("Campus address", "address", "text", { required: true, value: profile.address })}${field("Public phone", "phone", "tel", { required: true, value: profile.phone })}${field("Contact email", "email", "email", { required: true, value: profile.email })}${select(
              "Logo artwork (demo)",
              "logo",
              [
                ["initials", "Green business initials"],
                ["photo", "Business photo"],
              ],
              profile.logo,
            )}${select("Banner image (demo)", "banner", imageOptions, profile.banner)}</div>${notice("Changing the public phone makes it pending verification. Use fictional contact details only in this local prototype.", "warning")}${actions("Save profile")}</form>`
          : `<div class="vendor-settings__preview"><img src="./assets/${safe(profile.banner)}" alt=""><div><strong>${safe(profile.name)}</strong><small>${safe(profile.category)} · ${safe(profile.address)}</small></div></div><div class="vendor-settings__card"><h3>Storefront description</h3><p>${safe(profile.description)}</p></div><div class="vendor-settings__card"><h3>Contact details</h3><p>${profile.phoneVerified ? `Verified public phone · ${safe(profile.phone)}` : "Public phone pending verification"}<br>Business email · ${safe(profile.email)}</p></div>`
      }`;
    if (section === "verification")
      panel = `${head("Business verification", "Operations controls approval; document submissions here only create a review request.", false)}${notice(shop.service === "gas" ? "Gas permits, station approval and specialist transport eligibility remain separate, admin-controlled checks. This vendor cannot activate gas service here." : "Only operations can approve or renew a business. Uploading a document does not change approval status.", "warning")}<div class="vendor-settings__card"><h3>Approval status</h3><p>${state.vendorApproved ? "Approved in this fictional review workspace" : "Pending operations review"} · Decision owner: QuickErrand operations · Approval date: not recorded in this demo</p></div><div class="vendor-settings__list">${settings.documents.map((doc) => `<div class="vendor-settings__member"><div><strong>${safe(doc.type)}</strong><small>${safe(doc.name)} · Expires ${safe(doc.expiry || "not specified")}</small></div><span class="vendor-settings__status" data-tone="warning">${safe(doc.status)}</span></div>`).join("")}</div><form class="vendor-settings__form" data-form="business-document"><div class="vendor-settings__field-grid">${select("Document type", "type", shop.service === "gas" ? ["Business registration", "Station permit", "Safety certificate"] : ["Business registration", "Address evidence", "Other supporting document"], "Business registration")}${field("Document label (fictional)", "name", "text", { required: true, placeholder: "e.g. Updated registration" })}${field("Expiry date", "expiry", "date", { required: true, min: today() })}</div><div class="vendor-settings__actions"><button class="button" type="submit">Submit for review</button></div></form>`;
    if (section === "settlement")
      panel = `${head("Bank & settlement", "Payout routing preferences only. Verification and real transfers are not performed by this mockup.")}${isEdit ? `<form class="vendor-settings__form" data-form="business-settlement"><div class="vendor-settings__field-grid">${select("Bank", "bank", ["Not connected", "Demo Bank A", "Demo Bank B"], settings.settlement.bank)}${field("Account name", "accountName", "text", { required: true, value: settings.settlement.accountName })}<label class="field"><span>Demo account number *</span><input class="input" name="accountNumber" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10 fictional digits" required><small>Only the last four digits are saved locally. Do not enter a real bank account.</small></label>${select("Preferred settlement cycle", "cadence", ["Weekly", "Twice monthly"], settings.settlement.cadence)}</div>${actions("Save settlement request")}</form>` : `<div class="vendor-settings__card"><h3>${safe(settings.settlement.bank)}</h3><p>${safe(settings.settlement.accountName)} · ${settings.settlement.last4 ? `•••• ${safe(settings.settlement.last4)}` : "No account on file"}<br>Account verification: ${safe(settings.settlement.status)} · ${safe(settings.settlement.cadence)} preference</p></div>${notice("Sales and reconciliation remain in Earnings. Bank changes are pending an operations/provider check; saving here does not approve or move money.", "warning")}${button("View Earnings", "settings-go-earnings", "button--ghost")}`}`;
    if (section === "staff")
      panel = `${head("Staff & permissions", "Invite a teammate, change a limited role, or revoke access. All actions are simulated.", false)}<div class="vendor-settings__list">${settings.staff.map((member) => `<div class="vendor-settings__member"><div><strong>${safe(member.name)}</strong><small>${safe(member.email)} · ${safe(member.status)}</small></div><div class="row">${member.role === "Owner" || member.status === "Revoked" ? `<span class="vendor-settings__status" data-tone="${member.status === "Revoked" ? "neutral" : ""}">${member.status === "Revoked" ? "Revoked" : "Owner"}</span>` : `<label class="sr-only" for="staff-${safe(member.id)}">Role for ${safe(member.name)}</label><select id="staff-${safe(member.id)}" class="select" data-staff-role="${safe(member.id)}"><option ${member.role === "Manager" ? "selected" : ""}>Manager</option><option ${member.role === "Orders only" ? "selected" : ""}>Orders only</option><option ${member.role === "Catalog only" ? "selected" : ""}>Catalog only</option></select>${button("Revoke", "settings-staff-revoke", "button--ghost", `data-id="${safe(member.id)}"`)}`}</div></div>`).join("")}</div><form class="vendor-settings__form" data-form="business-staff"><div class="vendor-settings__field-grid">${field("Team member name", "name", "text", { required: true, placeholder: "Fictional teammate" })}${field("Email", "email", "email", { required: true, placeholder: "teammate@example.test" })}${select("Role", "role", ["Manager", "Orders only", "Catalog only"], "Orders only")}</div><div class="vendor-settings__actions"><button class="button" type="submit">Send demo invite</button></div></form>`;
    if (section === "notifications")
      panel = `${head("Notifications", "Choose which business updates appear in this simulated workspace.")}${
        isEdit
          ? `<form class="vendor-settings__form" data-form="business-notifications"><div class="vendor-settings__list">${[
              ["orders", "New orders"],
              ["inquiries", "Customer inquiries"],
              ["messages", "Messages"],
              ["cancellations", "Cancellations"],
              ["settlement", "Settlement updates"],
            ]
              .map(
                ([key, label]) =>
                  `<label class="vendor-settings__member"><span><strong>${label}</strong><small>Notify business staff when this event occurs</small></span><input type="checkbox" name="${key}" ${settings.notifications[key] ? "checked" : ""}></label>`,
              )
              .join("")}</div>${actions("Save notifications")}</form>`
          : `<div class="vendor-settings__list">${Object.entries(
              settings.notifications,
            )
              .map(
                ([key, value]) =>
                  `<div class="vendor-settings__member"><strong>${safe(key[0].toUpperCase() + key.slice(1))}</strong><span class="vendor-settings__status" data-tone="${value ? "" : "neutral"}">${value ? "On" : "Off"}</span></div>`,
              )
              .join("")}</div>`
      }`;
    if (section === "service")
      panel = `${head("Service & delivery preferences", "How this business fulfils eligible orders. Hours and product availability live in their own sections.")}${shop.service === "gas" ? notice("Gas collection, refill and return are station/specialist-only in this preview. Ordinary runners cannot be enabled from vendor Settings.", "warning") : shop.service === "laundry" ? notice("Laundry is a later-phase preview. These choices do not activate public ordering.", "warning") : ""}${isEdit ? `<form class="vendor-settings__form" data-form="business-service"><div class="vendor-settings__list"><label class="vendor-settings__member"><span><strong>Customer pickup</strong><small>Allow buyer collection where permitted</small></span><input type="checkbox" name="pickup" ${settings.service.pickup ? "checked" : ""} ${shop.service === "gas" ? "disabled" : ""}></label><label class="vendor-settings__member"><span><strong>${shop.service === "gas" ? "Approved specialist delivery" : "Runner delivery"}</strong><small>${shop.service === "gas" ? "Eligibility is controlled by operations" : "Offer delivery alongside pickup"}</small></span><input type="checkbox" name="delivery" ${settings.service.delivery ? "checked" : ""} ${shop.service === "gas" ? "disabled" : ""}></label><label class="vendor-settings__member"><span><strong>${shop.service === "grocery" ? "Unlisted-product inquiries" : "Customer inquiries"}</strong><small>Allow questions before a structured quote</small></span><input type="checkbox" name="inquiries" ${settings.service.inquiries ? "checked" : ""}></label></div><div class="vendor-settings__field-grid">${shop.service === "food" ? field("Typical preparation estimate (minutes)", "prepMinutes", "number", { required: true, min: "5", max: "180", value: String(settings.service.prepMinutes) }) : ""}<label class="field"><span>${shop.service === "gas" ? "Station handover note" : shop.service === "grocery" ? "Store handover note" : "Service note"}</span><textarea class="textarea" name="handlingNote" maxlength="240" placeholder="Optional operating note">${safe(settings.service.handlingNote)}</textarea></label></div>${actions("Save preferences")}</form>` : `<div class="vendor-settings__card"><h3>Current methods</h3><p>Pickup: ${settings.service.pickup ? "Enabled" : "Off"} · Delivery: ${settings.service.delivery ? "Enabled" : "Off"} · Inquiries: ${settings.service.inquiries ? "Enabled" : "Off"}${shop.service === "food" ? ` · Typical prep: ${settings.service.prepMinutes} min` : ""}</p></div><div class="vendor-settings__card"><h3>Operating details</h3><p>${safe(settings.service.handlingNote || "No additional handling note.")}</p></div><div class="vendor-settings__actions">${button("Weekly business hours", "settings-go-availability", "button--ghost")}${button("Manage products", "settings-go-catalog", "button--ghost")}</div>`}`;
    if (section === "security")
      panel = `${head("Account & security", "Protect staff access and keep account actions separate from business approval.")}${isEdit ? `<form class="vendor-settings__form" data-form="business-security"><div class="vendor-settings__list"><label class="vendor-settings__member"><span><strong>Two-step sign-in preference</strong><small>Simulated only; no authentication provider is connected</small></span><input type="checkbox" name="twoFactor" ${settings.security.twoFactor ? "checked" : ""}></label><label class="vendor-settings__member"><span><strong>New sign-in alerts</strong><small>Notify the owner of a new device or browser</small></span><input type="checkbox" name="loginAlerts" ${settings.security.loginAlerts ? "checked" : ""}></label></div>${actions("Save security preferences")}</form>` : `<div class="vendor-settings__card"><h3>Sign-in protection</h3><p>Two-step preference: ${settings.security.twoFactor ? "On" : "Off"} · New sign-in alerts: ${settings.security.loginAlerts ? "On" : "Off"}</p></div>${notice("This prototype never asks for or stores a real password. A production password change must use the identity provider.")}${button("Preview password-reset request", "settings-password-reset", "button--ghost")}`}`;
    return `<div class="page vendor-settings"><header class="vendor-settings__header"><div><p class="eyebrow">VENDOR WORKSPACE</p><h1>Business settings</h1><p>Manage your store profile, team and operating preferences.</p></div><div class="vendor-settings__menu"><button class="button button--secondary" type="button" data-action="settings-account-menu" aria-expanded="${ui.settingsAccountMenu}">Account ▾</button>${ui.settingsAccountMenu ? `<div class="vendor-settings__menu-list" role="menu">${state.signedIn ? button("Switch to Buyer view", "switch-buyer", "button--ghost", 'role="menuitem"') : ""}${state.signedIn ? button("Sign out", "sign-out", "button--ghost", 'role="menuitem"') : button("Log in", "show-login", "button--ghost", 'role="menuitem"')}</div>` : ""}</div></header><div class="vendor-settings__summary"><img src="./assets/${safe(profile.banner)}" alt=""><div><strong>${safe(profile.name)}</strong><p>${safe(profile.category)} · ${safe(profile.address)}</p></div><span class="vendor-settings__status" data-tone="${state.vendorApproved ? "" : "warning"}">${state.vendorApproved ? "Approved · demo" : "Pending review"}</span></div>${
      ui.review
        ? `<label class="vendor-settings__workspace">Review workspace <select name="vendorWorkspace">${D.vendors
            .filter((item) =>
              ["mamat", "samaru-mart", "safe-gas", "neat-laundry"].includes(
                item.id,
              ),
            )
            .map(
              (item) =>
                `<option value="${item.id}" ${item.id === shop.id ? "selected" : ""}>${safe(item.name)}</option>`,
            )
            .join("")}</select></label>`
        : ""
    }<div class="vendor-settings__layout"><nav class="vendor-settings__nav" aria-label="Business settings sections">${sections.map(([id, label]) => `<button type="button" data-action="settings-section" data-id="${id}" class="${section === id ? "is-active" : ""}" aria-current="${section === id ? "page" : "false"}">${label}</button>`).join("")}</nav><section class="vendor-settings__panel" aria-live="polite">${panel}</section></div></div>`;
  }

  function vendorView() {
    if (state.view === "order-detail")
      return orderView(ui.currentOrder || state.orders.at(-1)?.id);
    if (state.view === "inquiries") return messagesView();
    const shop = vendor(state.vendorWorkspace) || vendor("mamat");
    const vendorOrders = ordersSorted().filter(
      (item) => item.vendorId === shop.id,
    );
    if (
      ["overview", "orders", "inquiries", "availability"].includes(state.view)
    )
      return vendorManageView(shop, vendorOrders);
    const workspace = `<div class="card workspace-picker">${select(
      "Review vendor workspace",
      "vendorWorkspace",
      D.vendors
        .filter((item) =>
          ["mamat", "samaru-mart", "safe-gas", "neat-laundry"].includes(
            item.id,
          ),
        )
        .map((item) => [item.id, item.name]),
      shop.id,
    )}<p class="form-hint">Each business keeps its own orders, catalog and specialist steps.</p></div>`;
    const waiting = vendorOrders.filter((item) =>
      ["awaiting_vendor", "awaiting_quote"].includes(item.status),
    );
    if (state.view === "orders")
      return `<div class="page"><div class="page-intro"><p class="eyebrow">STORE WORKSPACE</p><h1>Incoming orders</h1><p>Confirm availability and the accepted terms before payment.</p></div>${workspace}<div class="stack">${vendorOrders.map((item) => `<div class="card job-card"><div class="row"><strong>${safe(item.title)} · #${shortId(item.id)}</strong>${pill(readable(item.status), statusTone(item.status))}</div><p>${safe(service(item.service)?.name)} · ${item.timing === "scheduled" ? `${safe(item.date)} ${safe(item.window)}` : "ASAP"} · ${money(item.total)}</p><div class="row">${item.status === "awaiting_vendor" || item.status === "awaiting_quote" ? `${button("Accept availability", "vendor-accept", "", `data-id="${item.id}"`)}${button("Suggest change", "vendor-revise", "button--secondary", `data-id="${item.id}"`)}${button("Reject", "vendor-reject", "button--ghost", `data-id="${item.id}"`)}` : item.service === "gas" && item.status === "assigned" && item.gasMethod === "station" ? button("Record cylinder collection", "station-collect", "", `data-id="${item.id}"`) : item.service === "gas" && item.status === "inspection" ? `${button("Record station refill", "station-refill", "", `data-id="${item.id}"`)}${button("Reject unsafe cylinder", "station-reject", "button--secondary", `data-id="${item.id}"`)}` : item.service === "gas" && item.status === "refilling" ? button("Begin cylinder return", "runner-return", "", `data-id="${item.id}"`) : item.service === "gas" && item.status === "returning" && item.gasMethod === "station" ? button("Verify return PIN", "runner-complete", "", `data-id="${item.id}"`) : item.status === "preparing" ? button("Mark ready", "vendor-ready", "", `data-id="${item.id}"`) : item.status === "assigned" ? button("Start preparing", "start-prep", "", `data-id="${item.id}"`) : ""}</div></div>`).join("") || empty("No orders yet", "Use a buyer scenario to send a fictional request to this store.")}</div></div>`;
    if (state.view === "catalog") return catalogView(shop);
    if (state.view === "inquiries")
      return `<div class="page"><div class="page-intro"><p class="eyebrow">CUSTOMER MESSAGES</p><h1>Inquiries & quotes</h1><p>Only a structured, accepted quote may change an order price.</p></div>${workspace}<div class="stack">${
        state.inquiries
          .filter((item) => item.vendorId === shop.id)
          .map(
            (item) =>
              `<div class="card message-card"><div class="row"><strong>${safe(vendor(item.vendorId)?.name)}</strong>${pill(item.status, item.status === "quoted" ? "success" : "warning")}</div><p>${safe(item.text)}</p>${item.quote ? `<p>Quoted ${safe(item.quote.item)} · ${money(item.quote.price)} · expires ${safe(item.quote.expiry)}</p>` : button("Send structured quote", "quote-open", "", `data-id="${item.id}"`)}</div>`,
          )
          .join("") ||
        empty(
          "No inquiries",
          "A buyer can ask this store for an unlisted item.",
        )
      }</div></div>`;
    if (state.view === "availability")
      return `<div class="page"><div class="page-intro"><h1>Availability</h1><p>Storefront status and weekly hours in this preview.</p></div><div class="split"><div class="card stack"><h2>Store status</h2>${pill(vendorStatus(shop), vendorStatus(shop) === "Open" ? "success" : "warning")}${select("Change status", "vendorStatus", ["Open", "Busy", "Paused", "Closed"], vendorStatus(shop))}</div><div class="card"><h2>Typical hours</h2><p>Monday–Saturday · 09:00–20:00</p><p class="muted">Scheduled slots still require near-time capacity revalidation.</p></div></div></div>`;
    if (state.view === "earnings")
      return `<div class="page"><div class="page-intro"><h1>Sales & settlement</h1><p>These are illustrative order records, not provider bank statements.</p></div><div class="metric-grid"><div class="metric-card"><span>Accepted orders</span><strong>${vendorOrders.filter((item) => item.status !== "awaiting_vendor" && item.status !== "rejected").length}</strong></div><div class="metric-card"><span>Simulated captured value</span><strong>${money(vendorOrders.filter((item) => item.payment === "captured").reduce((sum, item) => sum + item.total, 0))}</strong></div><div class="metric-card"><span>Disputes</span><strong>${state.notices.filter((item) => item.tone === "issue").length}</strong></div></div>${sectionTitle("Settlement history", "Provider settlement is a separate record after payment capture.")}<div class="stack">${
        vendorOrders
          .filter((item) => item.payment === "captured")
          .map(
            (item) =>
              `<div class="card transaction row"><span>#${shortId(item.id)} · ${safe(item.title)}</span>${pill("Pending reconciliation", "warning")}</div>`,
          )
          .join("") ||
        empty("No settlements", "Captured demo orders will appear here.")
      }</div></div>`;
    if (state.view === "settings") return businessSettingsView(shop);
    return `<div class="page"><div class="page-intro"><p class="eyebrow">VENDOR DASHBOARD</p><h1>Good day, ${safe(shop.name)}</h1><p>Manage incoming orders, readiness, and buyer inquiries.</p></div>${workspace}<div class="metric-grid"><div class="metric-card"><span>Awaiting response</span><strong>${waiting.length}</strong></div><div class="metric-card"><span>Preparing</span><strong>${vendorOrders.filter((item) => item.status === "preparing").length}</strong></div><div class="metric-card"><span>Store status</span><strong>${safe(vendorStatus(shop))}</strong></div></div><div class="split"><section>${sectionTitle("Needs your attention", "A clear decision keeps the buyer informed.", button("All orders →", "go-vendor-orders", "button--link"))}<div class="stack">${waiting.map(orderCard).join("") || empty("No decisions waiting", "New requests appear here.")}</div></section><aside class="card stack"><h2>Store operations</h2><p>Confirm stock, preparation time, and any price change before the buyer authorizes payment.</p>${button("Set availability", "vendor-availability", "button--secondary")}${button("Review inquiries", "vendor-inquiries", "button--ghost")}</aside></div></div>`;
  }

  function adminView() {
    if (state.view === "order-detail")
      return orderView(ui.currentOrder || state.orders.at(-1)?.id);
    const open = ordersSorted().filter(
      (item) => !["completed", "cancelled", "rejected"].includes(item.status),
    );
    const tab = state.view;
    if (tab === "orders")
      return `<div class="page"><div class="page-intro"><p class="eyebrow">OPERATIONS</p><h1>All requests</h1><p>Manual actions are audited and remain simulated.</p></div><div class="stack">${
        ordersSorted()
          .map(
            (item) =>
              `<div class="card job-card"><div class="row"><strong>#${shortId(item.id)} · ${safe(item.title)}</strong>${pill(readable(item.status), statusTone(item.status))}</div><p>${safe(service(item.service)?.name)} · ${money(item.total)} · ${paymentText(item)}</p>${button("View details", "view-order", "button--secondary", `data-id="${item.id}"`)}${!["completed", "cancelled"].includes(item.status) ? button("Manual reassignment", "admin-reassign", "button--ghost", `data-id="${item.id}"`) : ""}</div>`,
          )
          .join("") ||
        empty(
          "No orders",
          "Load a demo scenario to inspect its operational record.",
        )
      }</div></div>`;
    if (tab === "people")
      return `<div class="page"><div class="page-intro"><h1>People & providers</h1><p>Verification and service eligibility decisions are distinct.</p></div><div class="card-grid"><div class="card stack"><h2>Runner verification</h2>${pill(state.runnerApproved ? "Standard services approved" : "Pending", state.runnerApproved ? "success" : "warning")}${button(state.runnerApproved ? "Set pending" : "Approve standard work", "toggle-runner-approval", "button--secondary")}</div><div class="card stack"><h2>Gas qualification</h2>${pill(state.gasEligible ? "Gas service approved · demo" : "Not approved", state.gasEligible ? "success" : "warning")}<p>Interest alone is never qualification. This toggle exists only in review mode.</p>${button(state.gasEligible ? "Suspend gas access" : "Approve demo gas partner", "toggle-gas-eligibility", "button--secondary")}</div><div class="card stack"><h2>Vendor verification</h2>${pill(state.vendorApproved ? "Approved" : "Pending", state.vendorApproved ? "success" : "warning")}${button("Toggle demo approval", "toggle-vendor-approval", "button--secondary")}</div></div></div>`;
    if (tab === "services")
      return `<div class="page"><div class="page-intro"><h1>Services & zones</h1><p>Illustrative controls do not grant real launch authority.</p></div><div class="card-grid">${D.services.map((item) => `<div class="card stack"><div class="row"><strong>${item.icon} ${item.name}</strong>${pill(item.id === "laundry" ? "Later" : item.id === "gas" ? (state.gasPreview ? "Review preview" : "Gated") : "MVP preview", item.id === "gas" ? "warning" : "info")}</div><p>${item.id === "gas" ? "Provider, transport, safety, campus and operations evidence required before activation." : item.id === "laundry" ? "Future service design only." : "ABU Samaru demo zone."}</p>${item.id === "gas" ? button(state.gasPreview ? "Close gas review preview" : "Open gas review preview", "toggle-gas-preview", "button--secondary") : ""}</div>`).join("")}</div><section class="section"><div class="card"><h2>Campus service zone</h2><p>ABU · Samaru, Zaria · fictional boundaries in this mockup.</p><p class="muted">Published fees, cutoffs, and timeout values require approved policy before production use.</p></div></section></div>`;
    if (tab === "pricing")
      return `<div class="page"><div class="page-intro"><p class="eyebrow">DEMO CONFIGURATION</p><h1>Pricing & timeouts</h1><p>Values below only change new illustrative quotes in this browser. They are not approved tariffs.</p></div><form class="card service-form stack" data-form="pricing"><div class="form-grid">${field("Base vendor delivery fee (₦)", "delivery", "number", { required: true, min: "0", value: state.pricing.delivery / 100 })}${field("Package delivery fee (₦)", "package", "number", { required: true, min: "0", value: state.pricing.package / 100 })}${field("Standard errand fee (₦)", "errand", "number", { required: true, min: "0", value: state.pricing.errand / 100 })}${field("Platform fee (₦)", "platform", "number", { required: true, min: "0", value: state.pricing.platform / 100 })}${field("Runner minimum earning (₦)", "runnerMinimum", "number", { required: true, min: "0", value: state.pricing.runnerMinimum / 100 })}${field("Vendor response timeout (minutes)", "vendorTimeout", "number", { required: true, min: "1", value: state.pricing.vendorTimeout })}${field("Runner offer timeout (minutes)", "runnerTimeout", "number", { required: true, min: "1", value: state.pricing.runnerTimeout })}</div><div class="banner banner--warning"><strong>Review the effect before saving</strong><p>Existing order snapshots stay unchanged. New demo requests use the edited fee values; no live worker enforces the timeouts.</p></div><button class="button" type="submit">Save demo pricing</button></form></div>`;
    if (tab === "finance")
      return `<div class="page"><div class="page-intro"><h1>Finance operations</h1><p>Authorization, capture, refunds, runner liability and provider settlement are separate records.</p></div><div class="metric-grid"><div class="metric-card"><span>Captured demo payments</span><strong>${state.orders.filter((item) => item.payment === "captured").length}</strong></div><div class="metric-card"><span>Refunds processing</span><strong>${state.refunds.filter((item) => item.status === "Processing").length}</strong></div><div class="metric-card"><span>Runner payouts</span><strong>${state.payouts.length}</strong></div></div><section class="section">${sectionTitle("Runner earnings release", "A verified completion is pending until operations releases it.")}<div class="stack">${
        state.orders
          .filter(
            (item) =>
              item.status === "completed" &&
              item.runnerId &&
              item.runnerId !== "station-team",
          )
          .map(
            (item) =>
              `<div class="card transaction row"><span>#${shortId(item.id)} · ${safe(item.title)} · ${money(item.runnerEarning || 95000)}</span>${pill(item.settled ? "Available" : "Pending", item.settled ? "success" : "warning")}${!item.settled ? button("Release earning", "release-earning", "button--secondary", `data-id="${item.id}"`) : ""}</div>`,
          )
          .join("") ||
        empty("No completed runner jobs", "Verified deliveries appear here.")
      }</div></section><section class="section">${sectionTitle("Refunds & payouts")}<div class="stack">${state.refunds.map((item) => `<div class="card transaction row"><span>Refund #${shortId(item.orderId)} · ${money(item.amount)} · ${safe(item.destination)}</span>${pill(item.status, item.status === "Completed" ? "success" : "warning")}${item.status === "Processing" ? button("Mark provider settled", "complete-refund", "button--secondary", `data-id="${item.id}"`) : ""}</div>`).join("")}${state.payouts.map((item) => `<div class="card transaction row"><span>Bank payout · ${money(item.amount)} · ${safe(item.runnerId)}</span>${pill(item.status, item.status === "Completed" ? "success" : item.status === "Failed" ? "danger" : "warning")}${item.status === "Processing" ? `${button("Mark paid", "complete-payout", "button--secondary", `data-id="${item.id}"`)}${button("Mark failed", "fail-payout", "button--ghost", `data-id="${item.id}"`)}` : ""}</div>`).join("") || empty("No finance exceptions", "Refund and payout events appear after scenarios.")}</div></section><div class="banner banner--soft"><strong>Ledger and reconciliation boundary</strong><p>The production system will need authoritative double-entry records and provider reconciliation. This prototype only simulates visible outcomes.</p></div></div>`;
    if (tab === "support")
      return `<div class="page"><div class="page-intro"><h1>Support & disputes</h1><p>Issue reports should preserve custody and payment context.</p></div><div class="stack">${
        state.notices
          .filter((item) => item.tone === "issue")
          .map(
            (item) =>
              `<div class="card notification"><span>⚑</span><p>${safe(item.text)}</p></div>`,
          )
          .join("") ||
        empty(
          "No open issues",
          "Use Report an issue from an order to create a demo ticket.",
        )
      }</div></div>`;
    if (tab === "audit")
      return `<div class="page"><div class="page-intro"><h1>Audit trail</h1><p>Every simulated admin override and commercial transition is recorded locally.</p></div><div class="stack">${state.audit.map((item) => `<div class="card transaction row"><span><strong>${safe(item.event)}</strong><small>${safe(item.detail)}</small></span><small>${dateLabel(item.at)}</small></div>`).join("") || empty("No events yet", "Scenario actions create review events.")}</div></div>`;
    return `<div class="page"><div class="page-intro"><p class="eyebrow">SUPER ADMIN</p><h1>Operations overview</h1><p>ABU Samaru · fictional review dashboard</p></div><div class="metric-grid"><div class="metric-card"><span>Active requests</span><strong>${open.length}</strong></div><div class="metric-card"><span>Awaiting runner</span><strong>${open.filter((item) => item.status === "awaiting_runner").length}</strong></div><div class="metric-card"><span>Open support issues</span><strong>${state.notices.filter((item) => item.tone === "issue").length}</strong></div><div class="metric-card"><span>Refunds pending</span><strong>${state.refunds.filter((item) => item.status === "Processing").length}</strong></div></div><div class="split"><section>${sectionTitle("Live operations", "Requests requiring a decision", button("All orders →", "go-admin-orders", "button--link"))}<div class="stack">${open.slice(0, 4).map(orderCard).join("") || empty("Quiet right now", "Load a review scenario to see the operational queue.")}</div></section><aside class="card stack"><h2>Launch controls</h2><p>Gas remains gated unless safety and specialist approvals are established. This review control only exposes the prototype preview.</p>${button("Review service gates", "admin-services", "button--secondary")}${button("Review audit log", "admin-audit", "button--ghost")}</aside></div></div>`;
  }

  function catalogEditor(shop, product) {
    const editing = Boolean(product);
    const item = product || {
      name: "",
      desc: "",
      price: 0,
      category:
        catalog(shop).categories.find((entry) => entry.status === "Active")
          ?.name || "",
      image: "",
      required: [],
      optionalVariants: [],
      variantPrices: {},
      addOns: [],
      maxQty: 10,
      status: "Available",
      stock: 0,
      brand: "",
      size: "",
      cylinderSizes: [],
    };
    const choices =
      shop.service === "food"
        ? [
            ["mamat-jollof.webp", "Jollof rice"],
            ["mamat-fried-rice-plain.webp", "Fried rice"],
            ["mamat-pounded-yam.webp", "Pounded yam"],
            ["mamat-egusi-soup.webp", "Egusi soup"],
            ["mamat-grilled-chicken.webp", "Grilled chicken"],
            ["mamat-zobo.webp", "Zobo"],
            ["chicken-shawarma.webp", "Shawarma"],
            ["frost-ice-cream.png", "Ice cream"],
          ]
        : shop.service === "grocery"
          ? [
              ["catalog-bread.webp", "Bread"],
              ["catalog-milk.webp", "Powdered milk"],
              ["catalog-noodles.webp", "Instant noodles"],
              ["catalog-eggs.webp", "Eggs"],
            ]
          : [["catalog-gas-cylinder.webp", "Cooking gas cylinder"]];
    const currentImage = item.image?.startsWith("data:")
      ? "uploaded"
      : item.image || "";
    const variants = [...item.required, ...(item.optionalVariants || [])]
      .map(
        (name) =>
          `${name} | ${((item.variantPrices?.[name] || 0) / 100).toFixed(0)}`,
      )
      .join("\n");
    const addons = item.addOns
      .map((entry) => `${entry.name} | ${(entry.price / 100).toFixed(0)}`)
      .join("\n");
    return `<div class="catalog-editor__header"><p class="eyebrow">${safe(shop.name)} · ${shop.service === "gas" ? "REFILL SERVICE" : shop.service === "grocery" ? "GROCERY PRODUCT" : "MENU ITEM"}</p><h2 id="modal-title">${editing ? "Edit product" : "Add product"}</h2><p>Changes appear in this mock storefront for new browsing and orders.</p></div><form class="catalog-editor__form" data-form="catalog-product" data-id="${safe(item.id || "")}">
      <div class="catalog-editor__columns"><div class="catalog-editor__main"><div class="catalog-editor__section"><h3>Product details</h3>${field(shop.service === "gas" ? "Refill service name" : "Product name", "name", "text", { required: true, value: item.name, max: "80" })}<label class="field"><span>Description *</span><textarea class="textarea" name="desc" required maxlength="240" rows="3">${safe(item.desc)}</textarea></label><div class="catalog-editor__pair">${field(shop.service === "gas" ? "Refill price per kg (₦)" : "Base price (₦)", "price", "number", { required: true, min: "1", step: "0.01", value: item.price / 100 })}<label class="field"><span>Category *</span><select class="select" name="category" required>${catalog(
        shop,
      )
        .categories.filter((entry) => entry.status !== "Archived")
        .map(
          (entry) =>
            `<option value="${safe(entry.name)}" ${entry.name === item.category ? "selected" : ""}>${safe(entry.name)}</option>`,
        )
        .join("")}</select></label></div></div>
      ${shop.service === "food" ? `<div class="catalog-editor__section"><h3>Meal options</h3><label class="field"><span>Variants <small>One per line: name | extra ₦</small></span><textarea class="textarea" name="variants" rows="3" placeholder="Regular | 0&#10;Large | 800">${safe(variants)}</textarea></label><label class="check"><input type="checkbox" name="variantsRequired" ${item.required.length ? "checked" : ""}> Buyer must choose a variant</label><label class="field"><span>Optional add-ons <small>One per line: name | extra ₦</small></span><textarea class="textarea" name="addons" rows="3" placeholder="Chicken | 1200&#10;Egg | 400">${safe(addons)}</textarea></label></div>` : shop.service === "grocery" ? `<div class="catalog-editor__section"><h3>Grocery details</h3><div class="catalog-editor__pair">${field("Brand", "brand", "text", { value: item.brand || "" })}${field("Pack / size", "size", "text", { value: item.size || "" })}</div>${field("Stock quantity", "stock", "number", { required: true, min: "0", value: item.stock ?? 0 })}<p class="form-hint">Zero stock will mark the product Out of Stock for buyers.</p></div>` : `<div class="catalog-editor__section"><h3>Station service details</h3><label class="field"><span>Supported cylinder capacities <small>One per line</small></span><textarea class="textarea" name="cylinderSizes" rows="3" required placeholder="3 kg&#10;6 kg&#10;12.5 kg">${safe((item.cylinderSizes || []).join("\n"))}</textarea></label><div class="catalog-gate"><strong>Approval stays separate.</strong> Editing this rate does not authorize gas transport or turn on the service.</div></div>`}</div>
      <aside class="catalog-editor__side"><div class="catalog-editor__section"><h3>Image</h3><div class="catalog-editor__preview" data-catalog-preview>${catalogPhoto(item)}</div><label class="field"><span>Choose a demo photo</span><select class="select" name="image"><option value="">No photo / placeholder</option>${choices.map(([file, label]) => `<option value="${file}" ${currentImage === file ? "selected" : ""}>${label}</option>`).join("")}${currentImage === "uploaded" ? `<option value="uploaded" selected>Uploaded image</option>` : ""}</select></label><label class="field"><span>Or upload an image</span><input class="input" type="file" name="imageFile" accept="image/png,image/jpeg,image/webp"><small>Stored only in this browser for review. Large images are resized.</small></label></div><div class="catalog-editor__section"><h3>Availability</h3>${select("Visibility", "status", ["Available", "Out of Stock", "Hidden"], catalogStatus(item) === "Archived" ? "Hidden" : catalogStatus(item))}${field("Maximum per order", "maxQty", "number", { required: true, min: "1", max: "99", value: item.maxQty || 10 })}</div></aside></div><div class="catalog-editor__footer">${button("Cancel", "close-modal", "button--secondary")}<button class="button" type="submit">${editing ? "Save changes" : "Add product"}</button></div></form>`;
  }

  function catalogCategoriesModal(shop) {
    const categories = catalog(shop).categories;
    return `<div class="catalog-editor__header"><p class="eyebrow">${safe(shop.name)}</p><h2 id="modal-title">Manage categories</h2><p>Order, hide or archive categories. Hidden and archived categories disappear from buyer browsing.</p></div><div class="catalog-categories">${categories.map((entry, index) => `<div class="catalog-category"><div><strong>${safe(entry.name)}</strong><small>${shop.products.filter((item) => item.category === entry.name && catalogStatus(item) !== "Archived").length} products · ${safe(entry.status)}</small></div><div class="catalog-category__actions"><button type="button" data-action="catalog-category-up" data-id="${safe(entry.name)}" aria-label="Move ${safe(entry.name)} up" ${index === 0 ? "disabled" : ""}>↑</button><button type="button" data-action="catalog-category-down" data-id="${safe(entry.name)}" aria-label="Move ${safe(entry.name)} down" ${index === categories.length - 1 ? "disabled" : ""}>↓</button>${button("Rename", "catalog-category-rename", "button--ghost", `data-id="${safe(entry.name)}"`)}${entry.status === "Archived" ? "" : button(entry.status === "Active" ? "Hide" : "Show", "catalog-category-toggle", "button--ghost", `data-id="${safe(entry.name)}"`)}${button(entry.status === "Archived" ? "Restore" : "Archive", entry.status === "Archived" ? "catalog-category-restore" : "catalog-category-archive", "button--ghost", `data-id="${safe(entry.name)}"`)}</div></div>`).join("")}</div><form class="catalog-category__new" data-form="catalog-category"><label class="field"><span>New category</span><input class="input" name="name" required maxlength="40" placeholder="e.g. Snacks"></label><button class="button" type="submit">Add category</button></form>`;
  }

  function modalView() {
    const modal = ui.modal;
    if (!modal) return "";
    let content = "";
    if (modal.kind === "catalog-product") {
      const shop = vendor(modal.vendorId),
        product = shop?.products?.find((item) => item.id === modal.productId);
      content = shop ? catalogEditor(shop, product) : "";
    } else if (modal.kind === "catalog-categories") {
      const shop = vendor(modal.vendorId);
      content = shop ? catalogCategoriesModal(shop) : "";
    } else if (modal.kind === "catalog-category-rename") {
      content = `<h2 id="modal-title">Rename category</h2><p>Products in this category will move with it.</p><form class="stack" data-form="catalog-category-rename" data-old-name="${safe(modal.category)}">${field("Category name", "name", "text", { required: true, value: modal.category, max: "40" })}<button class="button" type="submit">Save category</button></form>`;
    } else if (modal.kind === "edit-profile") {
      content = `<h2 id="modal-title">Edit profile</h2><p>Update the name and email shown in this local mockup.</p><form class="stack" data-form="edit-profile">${field("Name", "name", "text", { required: true, value: state.name })}${field("Email address", "email", "email", { value: state.demoEmail || "" })}<button type="submit" class="button">Save changes</button></form>`;
    } else if (modal.kind === "product") {
      const shop = vendor(modal.vendorId),
        product = shop?.products.find((item) => item.id === modal.productId);
      if (!product) return "";
      const addonControls = product.addOns
        .map(
          (item, index) =>
            `<label class="option-row"><span><input type="checkbox" name="addon" value="${index}"> ${safe(item.name)}</span><strong>+${money(item.price)}</strong></label>`,
        )
        .join("");
      content = `<div class="modal__head">${catalogImageSrc(product.image) ? `<img class="mamat-customize__image" src="${safe(catalogImageSrc(product.image))}" alt="${safe(product.name)}">` : `<span class="product-card__emoji">${lineIcon("bag", 28)}</span>`}<div><p class="eyebrow">${safe(shop.name)}</p><h2 id="modal-title">${safe(product.name)}</h2><p>${safe(product.desc)}</p></div></div><form data-form="add-product" data-vendor="${shop.id}" data-product="${product.id}" class="stack">${product.required.length ? `<fieldset class="option-group"><legend>Choose Size / Option *</legend>${product.required.map((item, index) => `<label class="option-row"><span><input type="radio" name="variant" value="${safe(item)}" ${index === 0 ? "checked" : ""} required> ${safe(item)}</span><strong>${product.variantPrices?.[item] ? `+${money(product.variantPrices[item])}` : "Included"}</strong></label>`).join("")}</fieldset>` : ""}${product.optionalVariants?.length ? select("Spice & Preparation Preference", "spiceLevel", [["", "Standard Preparation"], ...product.optionalVariants.map((item) => [item, item])], "", false) : ""}${addonControls ? `<fieldset class="option-group"><legend>Add Extras</legend>${addonControls}</fieldset>` : ""}${field("Quantity", "qty", "number", { required: true, min: "1", max: String(product.maxQty || 10), value: "1" })}${field("Special instructions", "instructions", "text", { placeholder: "e.g. Warm well, no onions, extra yaji" })}<div class="row"><strong data-product-total aria-live="polite">${money(product.price)}</strong><button type="submit" class="button">Add to cart</button></div></form>`;
    } else if (modal.kind === "quote") {
      content = `<h2 id="modal-title">Create a structured quote</h2><p>Buyer approval is required before this becomes a cart item.</p><form class="stack" data-form="quote" data-id="${modal.id}">${field("Item name", "item", "text", { required: true })}${field("Price in naira", "price", "number", { required: true, min: "1" })}${field("Quantity", "qty", "number", { required: true, min: "1", value: "1" })}${field("Quote expires", "expiry", "date", { required: true, min: today() })}${select(
        "Product photo (optional)",
        "photo",
        [
          ["", "No photo"],
          ["catalog-bread.webp", "Fresh bread"],
          ["catalog-milk.webp", "Milk"],
          ["catalog-noodles.webp", "Noodles"],
          ["catalog-eggs.webp", "Eggs"],
        ],
        "",
        false,
      )}<button class="button" type="submit">Send quote</button></form>`;
    } else if (modal.kind === "revise") {
      content = `<h2 id="modal-title">Suggest an order change</h2><p>The buyer must approve a new itemized total.</p><form class="stack" data-form="revise" data-id="${modal.id}">${field("New total in naira", "total", "number", { required: true, min: "1", value: Math.round((order(modal.id)?.total || 0) / 100) })}${textarea("Reason for change", "reason", "e.g. item unavailable; proposed replacement")}<button class="button" type="submit">Send for approval</button></form>`;
    } else if (modal.kind === "tip") {
      content = `<h2 id="modal-title">Tip your runner</h2><p>Optional. Default is zero. This demo attributes the tip to the runner who fulfilled the job.</p><form class="stack" data-form="tip" data-id="${modal.id}">${select(
        "Tip amount",
        "amount",
        [
          ["0", "No tip"],
          ["20000", "₦200"],
          ["50000", "₦500"],
          ["100000", "₦1,000"],
        ],
        "0",
      )}<button type="submit" class="button">Confirm demo tip</button></form>`;
    } else if (modal.kind === "issue") {
      content = `<h2 id="modal-title">Report an issue</h2><p>Tell support what happened. A human should review any custody or refund concern.</p><form class="stack" data-form="issue" data-id="${modal.id}">${select("Issue type", "category", ["Late or missing", "Wrong item", "Handover problem", "Payment or refund", "Safety concern"], "Late or missing")}${textarea("What happened?", "description", "A short explanation helps the team respond.")}<button type="submit" class="button">Create demo ticket</button></form>`;
    } else if (modal.kind === "rating") {
      content = `<h2 id="modal-title">Rate the experience</h2><form class="stack" data-form="rating" data-id="${modal.id}">${select(
        "Rating",
        "rating",
        [
          ["5", "★★★★★ Excellent"],
          ["4", "★★★★ Good"],
          ["3", "★★★ Okay"],
          ["2", "★★ Could improve"],
          ["1", "★ Poor"],
        ],
        "5",
      )}${textarea("Feedback", "feedback", "Optional details", false)}<button type="submit" class="button">Save demo rating</button></form>`;
    } else if (modal.kind === "pin") {
      content = `<h2 id="modal-title">Verify recipient handoff</h2><p>For this demo, enter PIN <strong>1234</strong>. A failed code keeps the job active.</p><form class="stack" data-form="pin" data-id="${modal.id}">${field("Recipient PIN", "pin", "text", { required: true, placeholder: "4-digit code" })}<button type="submit" class="button">Complete handoff</button></form>`;
    } else if (modal.kind === "reschedule") {
      content = `<h2 id="modal-title">Choose another service window</h2><p>The provider and payment readiness must be reconfirmed near this new window.</p><form class="stack" data-form="reschedule" data-id="${modal.id}">${field("New date", "date", "date", { required: true, min: today() })}${select("New window", "window", ["09:00–11:00", "11:00–13:00", "14:00–16:00", "16:00–18:00"], "11:00–13:00")}<button type="submit" class="button">Request new window</button></form>`;
    } else if (modal.kind === "vendors") {
      content = `<h2 id="modal-title">Nearby vendors · demo</h2><p>Browse food and grocery vendors around the fictional ABU Samaru review zone.</p><div class="stack">${D.vendors
        .filter((item) => ["food", "grocery"].includes(item.service))
        .map(
          (item) =>
            `<button type="button" class="card row" data-action="open-vendor-from-modal" data-id="${item.id}"><strong>${safe(item.name)}</strong>${pill(vendorStatus(item), vendorStatus(item) === "Open" ? "success" : "warning")}${lineIcon("chevron", 18)}</button>`,
        )
        .join("")}</div>`;
    } else if (modal.kind === "runners") {
      content = `<h2 id="modal-title">Nearby runners · demo</h2><p>These are fictional profiles for visual review. Real availability, distance and eligibility would be checked when a request is dispatched.</p><div class="stack">${["Sulaiman A.", "Habib K.", "Daniel O.", "Usman B."].map((name, index) => `<div class="home-runner"><img class="home-runner__avatar" src="./assets/runner-portrait.webp" alt=""><div><strong>${name}</strong><small>Bike · ${["Samaru", "Main Campus", "ABU Gate", "Samaru"][index]}</small><span class="home-runner__available">Demo available</span></div></div>`).join("")}</div>${button("Plan a package delivery", "runners-to-package", "button--secondary")}`;
    } else if (modal.kind === "reassign") {
      content = `<h2 id="modal-title">Manual reassignment</h2><p>This closes the current offer or assignment before seeking another eligible runner. It cannot be used after pickup.</p><form class="stack" data-form="reassign" data-id="${modal.id}">${textarea("Reason for reassignment", "reason", "e.g. runner unavailable before collection")}<button type="submit" class="button">Confirm demo reassignment</button></form>`;
    } else if (modal.kind === "runner-personal") {
      content = `
        <div class="modal__head">
          <span class="modal__icon-badge">${lineIcon("user", 22)}</span>
          <div>
            <h2 id="modal-title">Personal Information</h2>
            <p>Update your contact details, campus base and profile photo.</p>
          </div>
        </div>
        <form class="stack" data-form="runner-personal">
          <div class="profile-photo-selector">
            <div class="profile-photo-preview">
              <img src="./assets/${safe(state.runnerAvatar || "runner-portrait.webp")}" alt="Profile preview">
            </div>
            <div class="profile-photo-info">
              <strong>Runner Photo</strong>
              <small>Choose an avatar for this campus mockup.</small>
              <div class="profile-photo-options">
                <label class="photo-option-label">
                  <input type="radio" name="runnerAvatar" value="runner-portrait.webp" ${state.runnerAvatar === "runner-portrait.webp" ? "checked" : ""}>
                  <span>Amina (Portrait)</span>
                </label>
                <label class="photo-option-label">
                  <input type="radio" name="runnerAvatar" value="hero-student.webp" ${state.runnerAvatar === "hero-student.webp" ? "checked" : ""}>
                  <span>Student (Casual)</span>
                </label>
              </div>
            </div>
          </div>
          ${field("Full Name", "name", "text", { required: true, value: state.name })}
          ${field("Email address", "email", "email", { required: true, value: state.demoEmail || "amina.yusuf@abu.edu.ng" })}
          ${field("Phone number", "phone", "tel", { required: true, value: state.phone || "+234 803 123 4567" })}
          ${field("Bio / Runner Note", "bio", "text", { required: false, value: state.bio || "Reliable. Punctual. Ready to deliver.", max: "120" })}
          ${select("Campus Service Zone", "campus", [["ABU · Samaru", "ABU · Samaru, Zaria"], ["Outside service zone", "Outside service zone (preview)"]], state.campus)}
          <div class="modal-form-actions">
            <button type="button" class="button button--secondary" data-action="close-modal">Cancel</button>
            <button type="submit" class="button">Save Changes</button>
          </div>
        </form>`;
    } else if (modal.kind === "runner-kyc") {
      const isVerified = state.runnerKycStatus === "verified";
      const isRejected = state.runnerKycStatus === "rejected";
      const isPending = state.runnerKycStatus === "pending";

      content = `
        <div class="modal__head">
          <span class="modal__icon-badge">${lineIcon("shield", 22)}</span>
          <div>
            <h2 id="modal-title">KYC & Student Verification</h2>
            <p>Identity verification ensures campus security and buyer trust.</p>
          </div>
        </div>
        <div class="stack">
          ${isVerified ? `
            <div class="callout callout--success">
              <span class="callout__icon">✓</span>
              <div>
                <strong>Identity &amp; Student ID Verified</strong>
                <p>Your student matriculation and identity documents have been approved by QuickErrand campus compliance. You can accept all standard campus deliveries.</p>
              </div>
            </div>
          ` : isRejected ? `
            <div class="callout callout--danger">
              <span class="callout__icon">⚠️</span>
              <div>
                <strong>Reverification Required</strong>
                <p>${safe(state.runnerKycRejectionReason || "Uploaded document was blurry or expired. Please upload a clear valid copy.")}</p>
              </div>
            </div>
          ` : `
            <div class="callout callout--warning">
              <span class="callout__icon">⏳</span>
              <div>
                <strong>Verification In Review</strong>
                <p>Your documents are currently queued with the campus compliance desk. Standard review takes 2–4 hours during operational days.</p>
              </div>
            </div>
          `}

          <div class="doc-list-card">
            <h3>Registered Student Credentials</h3>
            <div class="doc-item">
              <div>
                <strong>Institution</strong>
                <p>Ahmadu Bello University, Zaria (ABU)</p>
              </div>
              <span class="pill pill--success">Active</span>
            </div>
            <div class="doc-item">
              <div>
                <strong>Matric / Student ID Number</strong>
                <p>${safe(state.runnerStudentId || "ABU/SCI/2021/0492")}</p>
              </div>
              <span class="pill ${isVerified ? "pill--success" : "pill--warning"}">${isVerified ? "Verified" : "Under Review"}</span>
            </div>
            <div class="doc-item">
              <div>
                <strong>National Identity Number (NIN)</strong>
                <p>${safe(state.runnerNin || "*********4821")}</p>
              </div>
              <span class="pill pill--success">Verified</span>
            </div>
          </div>

          <div class="doc-list-card">
            <h3>Submitted Documents</h3>
            <div class="doc-file-row">
              <span class="doc-file-icon">📄</span>
              <div class="doc-file-info">
                <strong>ABU_Student_ID_2023_2024.jpg</strong>
                <small>Uploaded 12 Oct 2026 · 1.8 MB</small>
              </div>
              <span class="pill ${isVerified ? "pill--success" : isRejected ? "pill--danger" : "pill--warning"}">${isVerified ? "Approved" : isRejected ? "Rejected" : "In Review"}</span>
            </div>
            <div class="doc-file-row">
              <span class="doc-file-icon">📄</span>
              <div class="doc-file-info">
                <strong>NIN_Slip_Government_Identity.pdf</strong>
                <small>Uploaded 12 Oct 2026 · 740 KB</small>
              </div>
              <span class="pill pill--success">Approved</span>
            </div>
            <div class="doc-file-row">
              <span class="doc-file-icon">📄</span>
              <div class="doc-file-info">
                <strong>Hostel_Residence_Clearance.pdf</strong>
                <small>Uploaded 12 Oct 2026 · 1.1 MB</small>
              </div>
              <span class="pill pill--success">Approved</span>
            </div>
          </div>

          ${isRejected ? `
            <form class="stack doc-reverify-form" data-form="runner-reverify-kyc">
              <h4>Submit New Student ID Document</h4>
              ${field("Student ID / Matric Number", "studentId", "text", { required: true, value: state.runnerStudentId })}
              ${field("Document File Name", "fileName", "text", { required: true, value: "ABU_StudentID_2024_Updated.jpg" })}
              <button type="submit" class="button">Submit for Reverification</button>
            </form>
          ` : ""}

          ${ui.review ? `
            <div class="review-state-bar">
              <span class="review-state-bar__label">Mockup Review Tester: Switch KYC State:</span>
              <div class="review-state-bar__pills">
                <button type="button" class="pill ${isVerified ? "pill--success is-active" : "pill--neutral"}" data-action="set-kyc-status" data-status="verified">Verified</button>
                <button type="button" class="pill ${isPending ? "pill--warning is-active" : "pill--neutral"}" data-action="set-kyc-status" data-status="pending">Pending</button>
                <button type="button" class="pill ${isRejected ? "pill--danger is-active" : "pill--neutral"}" data-action="set-kyc-status" data-status="rejected">Rejected (Reverify)</button>
              </div>
            </div>
          ` : ""}

          <div class="modal-form-actions">
            <button type="button" class="button" data-action="close-modal">Done</button>
          </div>
        </div>`;
    } else if (modal.kind === "runner-security") {
      content = `
        <div class="modal__head">
          <span class="modal__icon-badge">${lineIcon("lock", 22)}</span>
          <div>
            <h2 id="modal-title">Privacy & Security</h2>
            <p>Manage your password, login sessions and account access.</p>
          </div>
        </div>
        <div class="stack">
          <form class="stack" data-form="runner-password">
            <h3>Change Password</h3>
            ${field("Current Password", "currentPassword", "password", { required: true, placeholder: "••••••••" })}
            ${field("New Password", "newPassword", "password", { required: true, min: "8", placeholder: "Minimum 8 characters" })}
            ${field("Confirm New Password", "confirmPassword", "password", { required: true, min: "8", placeholder: "Re-enter new password" })}
            <button type="submit" class="button button--secondary">Update Password</button>
          </form>

          <div class="doc-list-card">
            <h3>Active Login Sessions</h3>
            <div class="session-item">
              <span class="session-icon">💻</span>
              <div class="session-info">
                <strong>Chrome on Windows · Current Session</strong>
                <small>Zaria, Nigeria · Active right now</small>
              </div>
              <span class="pill pill--success">Active Now</span>
            </div>
            <div class="session-item">
              <span class="session-icon">📱</span>
              <div class="session-info">
                <strong>QuickErrand App on Android 14</strong>
                <small>ABU Samaru, Zaria · 2 hours ago</small>
              </div>
              <span class="pill pill--neutral">Idle</span>
            </div>
            <button type="button" class="button button--ghost" data-action="terminate-sessions">Sign Out Other Sessions</button>
          </div>

          <div class="doc-list-card">
            <h3>Privacy & Location Safeguards</h3>
            <p class="muted" style="margin: 0; font-size: .82rem; line-height: 1.5;">
              Runner live location is encrypted and broadcasted to buyers <strong>only during active custody of their delivery</strong>. When offline or not on a job, location tracking is strictly disabled.
            </p>
          </div>

          <div class="modal-form-actions">
            <button type="button" class="button button--secondary" data-action="close-modal">Close</button>
          </div>
        </div>`;
    } else if (modal.kind === "runner-transport") {
      const services = state.runnerServices || ["food", "grocery", "package", "errand"];
      content = `
        <div class="modal__head">
          <span class="modal__icon-badge">${lineIcon("bike", 22)}</span>
          <div>
            <h2 id="modal-title">Transport & Services</h2>
            <p>Configure your delivery method and active order capabilities.</p>
          </div>
        </div>
        <form class="stack" data-form="runner-transport">
          ${select("Primary Transport Method", "transport", [
            ["Motorcycle", "Motorcycle (Fastest, larger capacity)"],
            ["Bicycle", "Bicycle (Eco-friendly, campus paths)"],
            ["Electric Scooter", "Electric Scooter (Campus pedestrian friendly)"],
            ["On Foot", "On Foot / Walking (Faculties & nearby hostels)"]
          ], state.runnerTransport || "Motorcycle")}

          ${field("Vehicle License Plate / Registration", "vehiclePlate", "text", { value: state.runnerVehiclePlate || "KBC 492 ZAR", placeholder: "e.g. KBC 492 ZAR (optional if walking)" })}

          <fieldset class="option-group">
            <legend>Permitted Standard Services</legend>
            <label class="option-row">
              <span><input type="checkbox" name="service" value="food" ${services.includes("food") ? "checked" : ""}> 🍽️ Food &amp; Drinks</span>
              <small class="muted">Campus cafes, canteens & snacks</small>
            </label>
            <label class="option-row">
              <span><input type="checkbox" name="service" value="grocery" ${services.includes("grocery") ? "checked" : ""}> 🛒 Groceries &amp; Campus Stores</span>
              <small class="muted">Provision stores, stationery & marts</small>
            </label>
            <label class="option-row">
              <span><input type="checkbox" name="service" value="package" ${services.includes("package") ? "checked" : ""}> 📦 Send Package</span>
              <small class="muted">Documents, assignments, parcels</small>
            </label>
            <label class="option-row">
              <span><input type="checkbox" name="service" value="errand" ${services.includes("errand") ? "checked" : ""}> 🏃 Custom Errand</span>
              <small class="muted">Queuing, pick & drop, custom tasks</small>
            </label>
          </fieldset>

          <div class="callout callout--warning">
            <span class="callout__icon">🔥</span>
            <div>
              <strong>Cooking Gas Refill Invariant</strong>
              <p>Cooking Gas Refill is safety-gated and requires explicit administrative clearance. Transport selection does not automatically qualify you for gas orders.</p>
            </div>
          </div>

          <div class="modal-form-actions">
            <button type="button" class="button button--secondary" data-action="close-modal">Cancel</button>
            <button type="submit" class="button">Save Transport &amp; Services</button>
          </div>
        </form>`;
    } else if (modal.kind === "runner-gas-eligibility") {
      const isApproved = Boolean(state.gasEligible);
      const isInterest = Boolean(state.gasInterest);

      content = `
        <div class="modal__head">
          <span class="modal__icon-badge modal__icon-badge--gas">${lineIcon("gas", 22)}</span>
          <div>
            <h2 id="modal-title">Gas Refill Delivery Eligibility</h2>
            <p>Campus safety standards for liquefied petroleum gas (LPG) handling.</p>
          </div>
        </div>
        <div class="stack">
          ${isApproved ? `
            <div class="callout callout--success">
              <span class="callout__icon">✓</span>
              <div>
                <strong>Separately Approved Gas Refill Runner</strong>
                <p>You have passed hazardous transport safety vetting and are cleared to accept cylinder pickup, station refill and doorstep return requests.</p>
              </div>
            </div>
          ` : isInterest ? `
            <div class="callout callout--warning">
              <span class="callout__icon">⏳</span>
              <div>
                <strong>Interest Recorded · Admin Review Pending</strong>
                <p>Your interest in handling gas cylinder deliveries has been logged. Compliance operations will contact you when the next safety training cohort opens.</p>
              </div>
            </div>
          ` : `
            <div class="callout callout--neutral">
              <span class="callout__icon">ℹ️</span>
              <div>
                <strong>Strict Safety Qualification Gate</strong>
                <p>LPG cylinder handling requires verified secure strap transport, safety valve inspection knowledge, and separate clearance. Ordinary runner signup interest does not qualify you.</p>
              </div>
            </div>
          `}

          <div class="doc-list-card">
            <h3>Safety Compliance Checklist</h3>
            <div class="doc-item">
              <div>
                <strong>Dedicated Cylinder Carrier / Rack</strong>
                <p>Upright secure transport mechanism preventing cylinder roll</p>
              </div>
              <span class="pill ${isApproved ? "pill--success" : "pill--neutral"}">${isApproved ? "Verified" : "Pending Inspection"}</span>
            </div>
            <div class="doc-item">
              <div>
                <strong>Leakage & Valve Safety Training</strong>
                <p>Soap-bubble test procedure & emergency handling protocol</p>
              </div>
              <span class="pill ${isApproved ? "pill--success" : "pill--neutral"}">${isApproved ? "Certified" : "Uncertified"}</span>
            </div>
            <div class="doc-item">
              <div>
                <strong>Compliance Officer Sign-off</strong>
                <p>Manual administrative authorization by campus safety desk</p>
              </div>
              <span class="pill ${isApproved ? "pill--success" : "pill--neutral"}">${isApproved ? "Approved" : "Not Approved"}</span>
            </div>
          </div>

          ${!isApproved && !isInterest ? `
            <button type="button" class="button" data-action="gas-interest">Record Interest in Gas Refill Safety Training</button>
          ` : ""}

          ${ui.review ? `
            <div class="review-state-bar">
              <span class="review-state-bar__label">Mockup Review Control:</span>
              <button type="button" class="button button--secondary" data-action="toggle-gas-eligibility">
                ${isApproved ? "Revoke Gas Qualification (Simulate)" : "Grant Gas Qualification (Simulate)"}
              </button>
            </div>
          ` : ""}

          <div class="modal-form-actions">
            <button type="button" class="button button--secondary" data-action="close-modal">Done</button>
          </div>
        </div>`;
    } else if (modal.kind === "runner-payout-account") {
      const banks = [
        ["Kuda Bank", "Kuda Bank"],
        ["Guaranty Trust Bank", "Guaranty Trust Bank (GTBank)"],
        ["Zenith Bank", "Zenith Bank"],
        ["Access Bank", "Access Bank"],
        ["First Bank of Nigeria", "First Bank of Nigeria"],
        ["United Bank for Africa", "United Bank for Africa (UBA)"],
        ["OPay", "OPay Digital Services"],
        ["PalmPay", "PalmPay"],
        ["Stanbic IBTC", "Stanbic IBTC Bank"]
      ];

      content = `
        <div class="modal__head">
          <span class="modal__icon-badge modal__icon-badge--bank">${lineIcon("bank", 22)}</span>
          <div>
            <h2 id="modal-title">Payout Bank Account</h2>
            <p>Earnings and tips are disbursed directly to your verified bank account.</p>
          </div>
        </div>
        <form class="stack" data-form="runner-payout">
          <div class="callout callout--success">
            <span class="callout__icon">🔒</span>
            <div>
              <strong>Verified Identity Matching</strong>
              <p>For anti-fraud protection, bank account beneficiary must match your verified identity: <strong>${safe(state.name.toUpperCase())}</strong>.</p>
            </div>
          </div>

          ${select("Commercial Bank", "payoutBank", banks, state.payoutBank || "Kuda Bank")}
          ${field("NUBAN Account Number (10 Digits)", "payoutAccountNumber", "text", { required: true, value: state.payoutAccountNumber || "2049182371", min: "10", max: "10" })}
          ${field("Account Holder Name", "payoutAccountName", "text", { required: true, value: state.name.toUpperCase() })}

          <fieldset class="option-group">
            <legend>Automatic Payout Schedule</legend>
            <label class="option-row">
              <span><input type="radio" name="payoutSchedule" value="daily" ${state.payoutSchedule === "daily" ? "checked" : ""}> ⚡ Daily Automatic Payout</span>
              <small class="muted">Disbursed every evening at 10:00 PM</small>
            </label>
            <label class="option-row">
              <span><input type="radio" name="payoutSchedule" value="weekly" ${state.payoutSchedule === "weekly" ? "checked" : ""}> 📅 Weekly Payout (Mondays)</span>
              <small class="muted">Aggregated payout every Monday at 8:00 AM</small>
            </label>
            <label class="option-row">
              <span><input type="radio" name="payoutSchedule" value="manual" ${state.payoutSchedule === "manual" ? "checked" : ""}> 💼 Manual Withdrawal</span>
              <small class="muted">Transfer balance on-demand from Runner Wallet</small>
            </label>
          </fieldset>

          <div class="modal-form-actions">
            <button type="button" class="button button--secondary" data-action="close-modal">Cancel</button>
            <button type="submit" class="button">Save Payout Details</button>
          </div>
        </form>`;
    } else if (modal.kind === "runner-availability-prefs") {
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const activeDays = state.availabilityDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const allZones = [
        "Samaru North Gate & Ribadu Area",
        "Main Campus & Faculties",
        "Hostels & Residential Halls (Suleiman, Danfodio, Amina)",
        "Kashim Ibrahim Library Complex",
        "ABU Dam & Extension Area"
      ];
      const activeZones = state.serviceAreas || allZones.slice(0, 4);

      content = `
        <div class="modal__head">
          <span class="modal__icon-badge">${lineIcon("calendar", 22)}</span>
          <div>
            <h2 id="modal-title">Availability Preferences</h2>
            <p>Set your working hours, preferred days and campus delivery zones.</p>
          </div>
        </div>
        <form class="stack" data-form="runner-availability-prefs">
          <h3>Working Shift Hours</h3>
          <div class="row">
            ${field("Shift Start Time", "startTime", "time", { required: true, value: state.availabilityHoursStart || "08:00" })}
            ${field("Shift End Time", "endTime", "time", { required: true, value: state.availabilityHoursEnd || "20:00" })}
          </div>

          <fieldset class="option-group">
            <legend>Active Days of the Week</legend>
            <div class="day-pills">
              ${days.map((day) => `
                <label class="day-pill ${activeDays.includes(day) ? "is-selected" : ""}">
                  <input type="checkbox" name="days" value="${day}" ${activeDays.includes(day) ? "checked" : ""}>
                  <span>${day}</span>
                </label>
              `).join("")}
            </div>
          </fieldset>

          <fieldset class="option-group">
            <legend>Preferred Campus Coverage Zones</legend>
            ${allZones.map((zone) => `
              <label class="option-row">
                <span><input type="checkbox" name="zones" value="${safe(zone)}" ${activeZones.includes(zone) ? "checked" : ""}> 📍 ${safe(zone)}</span>
              </label>
            `).join("")}
          </fieldset>

          <div class="modal-form-actions">
            <button type="button" class="button button--secondary" data-action="close-modal">Cancel</button>
            <button type="submit" class="button">Save Preferences</button>
          </div>
        </form>`;
    } else if (modal.kind === "runner-issue") {
      content = `
        <div class="modal__head">
          <span class="modal__icon-badge modal__icon-badge--alert">${lineIcon("alert", 22)}</span>
          <div>
            <h2 id="modal-title">Report an Issue</h2>
            <p>Safety, custody, payment, or delivery problems are handled with priority.</p>
          </div>
        </div>
        <form class="stack" data-form="runner-issue">
          ${select("Issue Category", "category", [
            ["Safety or Harassment Incident", "🚨 Safety or Harassment Incident"],
            ["Buyer Unreachable at Drop-off", "📍 Buyer Unreachable at Drop-off"],
            ["Vendor Delay or Pickup Refusal", "⏱️ Vendor Delay or Pickup Refusal"],
            ["Payment or Earnings Discrepancy", "💳 Payment or Earnings Discrepancy"],
            ["Vehicle Breakdown / Road Emergency", "🛵 Vehicle Breakdown / Road Emergency"],
            ["Other Delivery Concern", "ℹ️ Other Delivery Concern"]
          ], "Buyer Unreachable at Drop-off")}
          ${field("Related Job ID (Optional)", "orderId", "text", { placeholder: "e.g. #QE-8921" })}
          ${textarea("Explain what happened", "description", "Describe the incident clearly so campus operations can intervene.")}
          <div class="modal-form-actions">
            <button type="button" class="button button--secondary" data-action="close-modal">Cancel</button>
            <button type="submit" class="button button--danger">Submit Report to Operations</button>
          </div>
        </form>`;
    }
    return `<div class="sheet-backdrop" data-action="close-modal"><div class="sheet modal ${modal.kind === "product" && modal.vendorId === "mamat" ? "mamat-customize" : ""} ${modal.kind.startsWith("catalog-") ? "catalog-dialog" : ""}" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1"><button type="button" class="modal__close" data-action="close-modal" aria-label="Close dialog">×</button>${content}</div></div>`;
  }

  function newOrder(draft) {
    const price = calculateDraft(draft);
    const isCart = draft.kind === "cart";
    const serviceId = isCart ? vendor(draft.vendorId)?.service : draft.kind;
    const title = isCart
      ? `${vendor(draft.vendorId)?.name || "Store"} order`
      : draft.kind === "gas"
        ? `Gas refill · ${draft.count || 1} cylinder(s)`
        : draft.title || `${service(draft.kind)?.name} request`;
    const item = {
      id: uid("qe"),
      service: serviceId,
      vendorId:
        isCart || draft.kind === "gas" || draft.kind === "laundry"
          ? draft.vendorId
          : null,
      title,
      detail: draft.description || "",
      category: draft.category || "",
      pickup: draft.pickup || "",
      dropoff: draft.dropoff || "",
      recipient: draft.recipient || "",
      timing: draft.timing || "asap",
      date: draft.date || "",
      window: draft.window || "",
      mode: draft.mode || "automatic",
      preferred: draft.mode === "preferred" ? draft.preferred : null,
      gasMethod: draft.gasMethod || "",
      cylinder: draft.cylinder || "",
      cylinders: draft.cylinders || [],
      kg: draft.kg || "",
      count: draft.count || 1,
      items: isCart ? JSON.parse(JSON.stringify(state.cart)) : [],
      breakdown: price,
      total: price.total,
      payment: "none",
      runnerEarning: state.pricing.runnerMinimum,
      status: isCart
        ? "awaiting_vendor"
        : draft.kind === "gas" || draft.kind === "laundry"
          ? "awaiting_quote"
          : "awaiting_payment",
      stage: 1,
      message: isCart
        ? "The vendor is checking availability and preparation time."
        : draft.kind === "gas"
          ? "The station must confirm cylinder details and an eligible delivery method."
          : draft.kind === "laundry"
            ? "Future service preview: provider confirmation is simulated."
            : "Review the simulated authorization to begin matching.",
      runnerId: null,
      createdAt: new Date().toISOString(),
      quoteVersion: 1,
      approvedRevision: false,
      settled: false,
      paidOut: false,
    };
    state.orders.push(item);
    if (isCart) state.cart = [];
    record("Request submitted", `${item.title} #${shortId(item.id)}`);
    note(`${item.title} was submitted for review.`);
    ui.pendingCheckout = null;
    ui.currentOrder = item.id;
    state.view = "order-detail";
    save();
    render();
  }

  function authorize(item) {
    if (!["awaiting_payment", "payment_failed"].includes(item.status)) return;
    if (item.revalidationFailed)
      return alert("Choose a new service window before continuing.");
    if (item.timing === "scheduled" && item.date && item.date < today())
      return alert("That scheduled window has passed. Choose a new time.");
    item.payment = "authorized";
    const selfPickup =
      item.vendorId &&
      ["food", "grocery"].includes(item.service) &&
      item.breakdown.delivery === 0;
    const stationDelivery =
      item.service === "gas" && item.gasMethod === "station";
    item.status = selfPickup
      ? "preparing"
      : stationDelivery
        ? "assigned"
        : "awaiting_runner";
    if (stationDelivery) item.runnerId = "station-team";
    item.stage = item.status === "awaiting_runner" ? 3 : 4;
    item.message =
      item.status === "awaiting_runner"
        ? "Payment is authorized, not captured. An eligible runner can accept a provisional offer."
        : "Pickup payment is confirmed in this demo. The vendor can prepare your order.";
    if (selfPickup || stationDelivery) item.payment = "captured";
    record("Payment authorized", `#${shortId(item.id)} · simulated`);
    note(`Payment step updated for ${item.title}.`);
    save();
    render();
  }

  function captureAfterAcceptance(item, runnerId) {
    if (item.status !== "awaiting_runner" || item.payment !== "authorized")
      return alert("This offer is no longer available.");
    if (item.revalidationFailed)
      return alert(
        "This scheduled window needs revalidation before an offer can be accepted.",
      );
    if (
      item.service === "gas" &&
      !state.gasEligible &&
      item.gasMethod !== "station"
    )
      return alert("No separately approved gas partner is available.");
    if (
      item.mode === "preferred" &&
      item.preferred &&
      runnerId !== item.preferred
    )
      return alert(
        "The preferred runner has not accepted. Ask the buyer before changing the mode.",
      );
    item.runnerId = runnerId;
    item.payment = "captured";
    item.status =
      item.vendorId && item.service !== "gas"
        ? "preparing"
        : item.service === "gas"
          ? "assigned"
          : "assigned";
    item.stage = 4;
    item.message =
      "An eligible partner accepted provisionally. Payment capture succeeded in this demo; assignment is now confirmed.";
    record(
      "Runner assigned and capture confirmed",
      `#${shortId(item.id)} · ${runnerId}`,
    );
    note(`A runner is assigned to ${item.title}.`);
    save();
    render();
  }

  function cancel(item) {
    if (!item || ["cancelled", "completed"].includes(item.status)) return;
    if (
      [
        "picked_up",
        "en_route",
        "inspection",
        "refilling",
        "returning",
      ].includes(item.status)
    )
      return alert(
        "Goods or a cylinder are in custody. Support must coordinate a safe return; automatic cancellation is unavailable.",
      );
    const wasCaptured = item.payment === "captured";
    const wasAuthorized = item.payment === "authorized";
    item.status = "cancelled";
    item.message = wasCaptured
      ? "Cancelled under the demo policy. Refund processing has started."
      : "Cancelled before capture. No money was taken.";
    if (wasAuthorized) item.payment = "voided";
    if (wasCaptured)
      state.refunds.unshift({
        id: uid("refund"),
        orderId: item.id,
        amount: item.total,
        destination: "Original payment method",
        status: "Processing",
        at: new Date().toISOString(),
      });
    record(
      "Request cancelled",
      `#${shortId(item.id)} · ${wasCaptured ? "refund requested" : wasAuthorized ? "authorization voided" : "no payment"}`,
    );
    note(
      wasCaptured
        ? `Refund processing for ${item.title}.`
        : `${item.title} was cancelled.`,
    );
    save();
    render();
  }

  function scenario(kind) {
    const base = starter();
    Object.assign(state, base, {
      onboarded: true,
      signedIn: true,
      name: "Amina Yusuf",
      role: "buyer",
      view: "home",
      gasPreview: kind === "gas",
      gasEligible: kind === "gas",
      vendorWorkspace:
        kind === "grocery"
          ? "samaru-mart"
          : kind === "gas"
            ? "safe-gas"
            : "mamat",
      runnerIdentity: kind === "gas" ? "specialist" : "amina",
      ordersEmptyScenario: kind === "empty-runner",
    });
    hydrateCatalogs();
    ui.review = true;
    ui.modal = null;
    ui.pendingCheckout = null;
    if (kind === "restaurant") {
      state.cart = [
        {
          vendorId: "mamat",
          productId: "jollof",
          name: "Jollof rice",
          emoji: "🍚",
          variant: "Large",
          addOns: [{ name: "Chicken", price: 120000 }],
          unitPrice: 380000,
          qty: 1,
        },
      ];
      state.view = "cart";
      note(
        "Restaurant scenario loaded. Continue to checkout, then switch to Vendor to accept.",
      );
    } else if (kind === "grocery") {
      state.inquiries.push({
        id: uid("inq"),
        vendorId: "samaru-mart",
        text: "Do you have laundry detergent in a small pack?",
        status: "pending",
        quote: null,
      });
      state.view = "messages";
      note(
        "Grocery inquiry loaded. Switch to Vendor → Inquiries to send a quote.",
      );
    } else if (kind === "errand") {
      ui.pendingCheckout = {
        kind: "errand",
        category: "Forgotten item pickup",
        title: "Collect my notebook",
        description:
          "Collect a notebook from the faculty office and deliver to Samaru Hall.",
        pickup: "Faculty office",
        dropoff: "Samaru Hall",
        timing: "scheduled",
        date: today(),
        window: "14:00–16:00",
        mode: "open",
      };
      state.view = "checkout";
      note(
        "Scheduled errand loaded. Submit and authorize, then accept as a runner.",
      );
    } else if (kind === "gas") {
      state.view = "gas";
      note(
        "Gas design preview loaded. Station and approved specialist actions are fictional.",
      );
    } else if (kind === "refund") {
      const draft = {
        kind: "package",
        title: "Deliver study notes",
        description: "Printed notes",
        pickup: "ABU Main Gate",
        dropoff: "Samaru Hall",
        timing: "asap",
        mode: "automatic",
      };
      const price = calculateDraft(draft);
      const item = {
        id: uid("qe"),
        service: "package",
        title: draft.title,
        detail: draft.description,
        pickup: draft.pickup,
        dropoff: draft.dropoff,
        timing: "asap",
        mode: "automatic",
        breakdown: price,
        total: price.total,
        payment: "captured",
        status: "assigned",
        stage: 4,
        runnerId: "amina",
        createdAt: new Date().toISOString(),
      };
      state.orders.push(item);
      state.view = "order-detail";
      ui.currentOrder = item.id;
      note(
        "Refund scenario loaded. Cancel the order, then inspect Buyer Wallet.",
      );
    } else if (kind === "empty-runner") {
      state.role = "runner";
      state.view = "dashboard";
      state.orders = [];
      state.ordersEmptyScenario = true;
      state.runnerOnline = true;
      note(
        "Runner empty state loaded. No active deliveries or available offers to inspect.",
      );
    }
    record("Review scenario loaded", kind);
    save();
    render();
  }

  function render() {
    const hadModal = Boolean(app.querySelector(".modal"));
    const activeBefore = document.activeElement;
    if (ui.modal && !hadModal && activeBefore?.dataset?.action)
      ui.modalReturn = {
        action: activeBefore.dataset.action,
        id: activeBefore.dataset.id,
      };
    if (state.view === "welcome") {
      app.innerHTML = welcomeView();
      return;
    }
    if (["login", "signup", "forgot", "reset", "verify"].includes(state.view)) {
      app.innerHTML = authView(state.view);
      return;
    }
    let content = "";
    if (state.role === "buyer") {
      if (state.view === "home") content = buyerHome();
      else if (["food", "grocery"].includes(state.view))
        content = listingView(state.view);
      else if (state.view === "store") content = storeView();
      else if (state.view === "cart") content = cartView();
      else if (state.view === "cart-options") content = cartOptionsView();
      else if (state.view === "ask-store") content = askStoreView();
      else if (["package", "errand", "gas", "laundry"].includes(state.view))
        content = serviceForm(state.view);
      else if (state.view === "checkout") content = checkoutView();
      else if (state.view === "orders") content = ordersView();
      else if (state.view === "order-detail")
        content = orderView(ui.currentOrder || state.orders.at(-1)?.id);
      else if (state.view === "wallet") content = walletView();
      else if (state.view === "messages") content = messagesView();
      else if (state.view === "profile") content = profileView();
      else if (state.view === "notifications") content = notificationsView();
      else content = buyerHome();
    } else if (state.role === "runner") content = runnerView();
    else if (state.role === "vendor") content = vendorView();
    else content = adminView();
    app.innerHTML = shell(content);
    if (ui.modal) {
      app
        .querySelectorAll(".review-bar, .topbar, .sidebar, .main, .bottom-nav")
        .forEach((region) => {
          region.inert = true;
        });
      app.querySelector(".modal")?.focus();
    } else if (hadModal && ui.modalReturn) {
      const selector = `[data-action="${ui.modalReturn.action}"]${ui.modalReturn.id ? `[data-id="${ui.modalReturn.id}"]` : ""}`;
      (
        app.querySelector(selector) || app.querySelector(".main button")
      )?.focus();
      ui.modalReturn = null;
    }
  }

  function handleAction(action, el) {
    const id = el.dataset.id;
    const item = id ? order(id) : null;
    if (
      state.offline &&
      [
        "submit-checkout",
        "authorize",
        "runner-accept",
        "vendor-accept",
        "accept-quote",
        "complete-refund",
        "request-payout",
        "complete-payout",
        "release-earning",
      ].includes(action)
    )
      return alert(
        "You're offline in this preview. Reconnect before confirming this action.",
      );
    switch (action) {
      case "review-toggle":
        ui.review = !ui.review;
        render();
        break;
      case "toggle-offline":
        state.offline = !state.offline;
        save();
        render();
        break;
      case "reset-demo":
        if (window.confirm("Reset all fictional demo data in this browser?")) {
          state = starter();
          hydrateVendorProfiles();
          hydrateCatalogs();
          ui.pendingCheckout = null;
          ui.review = false;
          ui.modal = null;
          localStorage.removeItem(KEY);
          render();
        }
        break;
      case "guest-start":
        update({ onboarded: true, role: "buyer", view: "home" });
        break;
      case "show-login":
        update({ view: "login" });
        break;
      case "show-signup":
        update({ view: "signup" });
        break;
      case "show-forgot":
        update({ view: "forgot" });
        break;
      case "google-login":
        update({
          signedIn: true,
          onboarded: true,
          name: "Amina Yusuf",
          role: "buyer",
          view: state.authReturn || "home",
          authReturn: null,
        });
        break;
      case "auth-back":
        update({ view: "home", onboarded: true });
        break;
      case "sign-out":
        update({ signedIn: false, name: "Guest", role: "buyer", view: "home" });
        break;
      case "edit-profile":
        if (state.signedIn) {
          ui.modal = { kind: "edit-profile" };
          render();
        }
        break;
      case "switch-runner":
        if (!state.signedIn) {
          state.signedIn = true;
          state.name = state.name === "Guest" ? "Amina Yusuf" : state.name;
          state.demoEmail = state.demoEmail || "amina.yusuf@abu.edu.ng";
        }
        if (state.runnerApproved) {
          resetMessageNavigation();
          update({ role: "runner", view: "dashboard" });
        } else alert("Runner verification is pending approval for this account.");
        break;
      case "switch-buyer":
        resetMessageNavigation();
        update({ role: "buyer", view: "home" });
        break;
      case "settings-section":
        ui.settingsSection = id;
        ui.settingsEditing = false;
        ui.settingsAccountMenu = false;
        render();
        break;
      case "settings-edit":
        ui.settingsEditing = true;
        render();
        break;
      case "settings-cancel":
        ui.settingsEditing = false;
        render();
        break;
      case "settings-account-menu":
        ui.settingsAccountMenu = !ui.settingsAccountMenu;
        render();
        break;
      case "settings-go-availability":
        navigate("availability", "vendor");
        break;
      case "settings-go-catalog":
        navigate("catalog", "vendor");
        break;
      case "settings-go-earnings":
        navigate("earnings", "vendor");
        break;
      case "settings-password-reset":
        alert(
          "Password-reset request previewed. No email was sent and no password was changed.",
        );
        break;
      case "settings-staff-revoke": {
        const member = businessSettings(
          vendor(state.vendorWorkspace),
        ).staff.find((entry) => entry.id === id);
        if (
          member &&
          member.role !== "Owner" &&
          member.status !== "Revoked" &&
          window.confirm(`Revoke ${member.name}'s demo access?`)
        ) {
          member.status = "Revoked";
          record(
            "Vendor staff access revoked",
            `${state.vendorWorkspace} · ${member.name}`,
          );
          save();
          render();
          alert("Demo staff access revoked.");
        }
        break;
      }
      case "go-home":
        navigate("home", "buyer");
        break;
      case "see-services":
        document
          .querySelector(".home-service-grid")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      case "view-runners":
        ui.modal = { kind: "runners" };
        render();
        break;
      case "view-vendors":
        ui.modal = { kind: "vendors" };
        render();
        break;
      case "open-vendor-from-modal":
        ui.modal = null;
        ui.selectedVendor = id;
        navigate("store", "buyer");
        break;
      case "runners-to-package":
        ui.modal = null;
        navigate("package", "buyer");
        break;
      case "go-orders":
        navigate("orders", "buyer");
        break;
      case "go-wallet":
        navigate("wallet", state.role === "runner" ? "runner" : "buyer");
        break;
      case "go-jobs":
        navigate("jobs", "runner");
        break;
      case "go-vendor-orders":
        navigate("orders", "vendor");
        break;
      case "go-admin-orders":
        navigate("orders", "admin");
        break;
      case "admin-services":
        navigate("services", "admin");
        break;
      case "admin-audit":
        navigate("audit", "admin");
        break;
      case "vendor-availability":
        navigate("availability", "vendor");
        break;
      case "vendor-inquiries":
        navigate("inquiries", "vendor");
        break;
      case "view-cart":
        navigate("cart", "buyer");
        break;
      case "open-messages":
        navigate(
          state.role === "vendor" ? "inquiries" : "messages",
          state.role,
        );
        break;
      case "wallet-order-detail":
        if (item) {
          ui.currentOrder = id;
          navigate("order-detail", "buyer");
        } else
          alert("This transaction has no linked order in the current demo.");
        break;
      case "select-thread": {
        if (!messageThreads().some((thread) => thread.id === id))
          return alert("This conversation is not available in this workspace.");
        ui.messageActive = id;
        ui.messageMobileOpen = true;
        if (id.startsWith("inquiry:")) {
          const inquiry = state.inquiries.find(
            (entry) => entry.id === id.slice(8),
          );
          if (inquiry) {
            if (state.role === "vendor") inquiry.unreadVendor = false;
            else inquiry.unreadBuyer = false;
          }
        } else {
          const thread = state.chatThreads.find((entry) => entry.id === id);
          if (thread) {
            if (state.role === "runner") thread.unreadRunner = false;
            else thread.unreadBuyer = false;
          }
        }
        save();
        render();
        break;
      }
      case "messages-back":
        ui.messageMobileOpen = false;
        render();
        break;
      case "messages-support":
        ui.messageFilter = "All";
        ui.messageSearch = "";
        ui.messageActive = "sample-support-chat";
        ui.messageMobileOpen = true;
        render();
        break;
      case "messages-review-state":
        ui.messageReviewState = el.dataset.state || "normal";
        render();
        break;
      case "messages-reset-state":
        ui.messageReviewState = "normal";
        render();
        break;
      case "message-order":
        if (item) {
          ui.currentOrder = id;
          navigate(
            "order-detail",
            state.role === "runner" ? "runner" : "buyer",
          );
        } else navigate("orders", "buyer");
        break;
      case "open-notifications":
        navigate("notifications");
        break;
      case "open-service":
        ui.search = "";
        ui.filter = "All";
        navigate(id, "buyer");
        break;
      case "gas-preview":
        ui.review = true;
        state.gasPreview = true;
        navigate("gas", "buyer");
        break;
      case "laundry-preview":
        ui.review = true;
        navigate("laundry", "buyer");
        break;
      case "toggle-gas-preview":
        state.gasPreview = !state.gasPreview;
        record("Gas review preview", state.gasPreview ? "opened" : "closed");
        save();
        render();
        break;
      case "clear-search":
        ui.search = "";
        ui.filter = "All";
        ui.foodMinRating = "any";
        ui.foodSort = "recommended";
        render();
        break;
      case "set-food-search":
        ui.search = el.dataset.query || "";
        ui.filter = "All";
        render();
        break;
      case "toggle-food-filters":
        ui.foodFiltersOpen = !ui.foodFiltersOpen;
        render();
        break;
      case "add-product": {
        const shop = vendor(el.dataset.vendor),
          product = shop?.products.find((entry) => entry.id === id);
        if (
          !product ||
          catalogStatus(product) !== "Available" ||
          !buyerProducts(shop).includes(product) ||
          vendorStatus(shop) !== "Open"
        )
          return alert("This item is currently unavailable.");
        if (
          product.required.length ||
          product.optionalVariants?.length ||
          product.addOns.length
        ) {
          ui.modal = {
            kind: "product",
            vendorId: shop.id,
            productId: product.id,
          };
          render();
        } else addProduct(shop, product, "", [], 1, "");
        break;
      }
      case "cart-minus": {
        const index = Number(el.dataset.index);
        if (!state.cart[index]) break;
        state.cart[index].qty -= 1;
        if (state.cart[index].qty <= 0) state.cart.splice(index, 1);
        save();
        render();
        break;
      }
      case "cart-plus": {
        const index = Number(el.dataset.index);
        if (!state.cart[index]) break;
        const line = state.cart[index],
          product = vendor(line.vendorId)?.products?.find(
            (entry) => entry.id === line.productId,
          );
        if (product?.maxQty && line.qty >= product.maxQty)
          return alert(`Maximum ${product.maxQty} per order.`);
        state.cart[index].qty += 1;
        save();
        render();
        break;
      }
      case "cart-checkout": {
        if (!state.cart.length) break;
        if (
          state.cart.some((line) => {
            const shop = vendor(line.vendorId),
              product = shop?.products?.find(
                (entry) => entry.id === line.productId,
              );
            return (
              !line.productId.startsWith("quoted") &&
              (!product ||
                catalogStatus(product) !== "Available" ||
                !buyerProducts(shop).includes(product))
            );
          })
        )
          return alert(
            "An item in your cart is no longer available. Please remove it before checkout.",
          );
        ui.pendingCheckout = {
          kind: "cart",
          vendorId: state.cart[0].vendorId,
          timing: "asap",
          mode: "automatic",
          fulfillment: "delivery",
        };
        navigate("cart-options", "buyer");
        break;
      }
      case "checkout-back":
        navigate(
          ui.pendingCheckout?.kind === "cart"
            ? "cart"
            : ui.pendingCheckout?.kind || "home",
          "buyer",
        );
        break;
      case "submit-checkout":
        if (requireAuth("checkout")) newOrder(ui.pendingCheckout);
        break;
      case "toggle-orders-empty":
        ui.ordersEmpty = !ui.ordersEmpty;
        ui.orderTab = "All";
        ui.orderService = "All";
        render();
        break;
      case "clear-order-filters":
        ui.orderTab = "All";
        ui.orderService = "All";
        render();
        break;
      case "track-order":
        ui.currentOrder = id;
        navigate("order-detail", "buyer");
        break;
      case "reorder-order": {
        if (
          !item ||
          !["food", "grocery"].includes(item.service) ||
          !item.items?.length
        )
          break;
        const shop = vendor(item.vendorId);
        const lines = item.items.map((line) => {
          const product = shop?.products?.find(
            (entry) => entry.id === line.productId,
          );
          return { line, product };
        });
        if (
          lines.some(
            ({ product }) =>
              !product ||
              catalogStatus(product) !== "Available" ||
              !buyerProducts(shop).includes(product),
          )
        )
          return alert(
            "Some items are no longer available. Browse the store to build a new cart.",
          );
        if (
          state.cart.length &&
          !window.confirm("Replace your current cart with these items?")
        )
          break;
        state.cart = lines.map(({ line, product }) => ({
          ...line,
          unitPrice:
            product.price +
            (product.variantPrices?.[line.variant] || 0) +
            (line.addOns || []).reduce((sum, addOn) => sum + addOn.price, 0),
          qty: Math.min(line.qty, product.maxQty || 10),
        }));
        save();
        navigate("cart", "buyer");
        alert(
          "Items added at current menu prices. Review the cart before checkout.",
        );
        break;
      }
      case "view-order":
      case "runner-job":
        ui.currentOrder = id;
        navigate(
          action === "runner-job" ? "runner-job" : "order-detail",
          action === "runner-job" ? "runner" : state.role,
        );
        break;
      case "authorize":
        if (item) authorize(item);
        break;
      case "fail-payment":
        if (item) {
          item.status = "payment_failed";
          item.payment = "failed";
          item.message =
            "Payment was not authorized. Retry safely; no runner is dispatched.";
          record("Payment failed", `#${shortId(item.id)}`);
          save();
          render();
        }
        break;
      case "no-runner":
        if (item) {
          item.message =
            "No eligible runner is available. Try again, choose a valid alternative, or cancel and void the authorization.";
          note(`No runner available for ${item.title}.`, "warning");
          save();
          render();
        }
        break;
      case "revalidate-schedule":
        if (item) {
          item.revalidationFailed = true;
          item.message =
            "Near-time capacity check failed in this demo. Choose a new window or cancel; no runner was reserved far ahead.";
          note(
            `Scheduled capacity needs reconfirmation for ${item.title}.`,
            "warning",
          );
          save();
          render();
        }
        break;
      case "reschedule-open":
        ui.modal = { kind: "reschedule", id };
        render();
        break;
      case "cancel-order":
        if (
          item &&
          window.confirm(
            "Cancel this demo request? Stage-based compensation may apply in the real service.",
          )
        )
          cancel(item);
        break;
      case "complete-refund": {
        const refund = state.refunds.find((entry) => entry.id === id);
        if (refund) {
          refund.status = "Completed";
          record("Refund settled", `#${shortId(refund.orderId)}`);
          save();
          render();
        }
        break;
      }
      case "tip-open":
        ui.modal = { kind: "tip", id };
        render();
        break;
      case "rate-open":
        ui.modal = { kind: "rating", id };
        render();
        break;
      case "report-issue":
        ui.modal = { kind: "issue", id };
        render();
        break;
      case "close-modal":
        ui.modal = null;
        render();
        break;
      case "ask-store":
        ui.selectedVendor = id;
        if (requireAuth("ask-store")) navigate("ask-store", "buyer");
        break;
      case "quote-open":
        ui.modal = { kind: "quote", id };
        render();
        break;
      case "accept-quote":
        acceptQuote(id);
        break;
      case "vendor-accept":
        vendorAccept(item);
        break;
      case "vendor-reject":
        if (item) {
          item.status = "rejected";
          item.message =
            "The vendor could not serve this request. No payment was taken.";
          record("Vendor rejected", `#${shortId(item.id)}`);
          save();
          render();
        }
        break;
      case "vendor-revise":
        ui.modal = { kind: "revise", id };
        render();
        break;
      case "approve-revision":
        if (item) {
          item.approvedRevision = true;
          item.status = "awaiting_payment";
          item.message =
            "You approved the revised quote. Authorization can now begin.";
          record(
            "Revision approved",
            `#${shortId(item.id)} v${item.quoteVersion}`,
          );
          save();
          render();
        }
        break;
      case "decline-revision":
        if (item) {
          item.status = "cancelled";
          item.message =
            "You declined the revised quote. No payment was taken.";
          save();
          render();
        }
        break;
      case "start-prep":
        if (item && item.payment === "captured") {
          item.status = "preparing";
          item.stage = 4;
          item.message = "The vendor has started preparation.";
          record("Preparation started", `#${shortId(item.id)}`);
          save();
          render();
        }
        break;
      case "vendor-ready":
        if (item) {
          item.status = "ready";
          item.stage = 5;
          item.message = "The vendor marked your order ready for pickup.";
          record("Ready for pickup", `#${shortId(item.id)}`);
          save();
          render();
        }
        break;
      case "runner-accept":
        if (item && state.runnerOnline && state.runnerApproved)
          captureAfterAcceptance(item, state.runnerIdentity);
        else alert("Runner must be online and approved.");
        break;
      case "runner-decline":
        if (item) {
          item.declinedBy = item.declinedBy || [];
          if (!item.declinedBy.includes(state.runnerIdentity)) {
            item.declinedBy.push(state.runnerIdentity);
          }
          item.message =
            "The offered runner declined. Matching can retry or the buyer can cancel.";
          record("Runner declined", `#${shortId(item.id)}`);
          note("Job offer declined.");
          save();
          render();
        }
        break;
      case "runner-pickup":
        if (item) {
          item.status = item.service === "gas" ? "inspection" : "picked_up";
          item.stage = 5;
          item.message =
            item.service === "gas"
              ? "Cylinder identity recorded; the station will inspect before filling."
              : "Pickup was verified in this demo.";
          record("Collection verified", `#${shortId(item.id)}`);
          save();
          render();
        }
        break;
      case "station-collect":
        if (item && item.service === "gas" && item.gasMethod === "station") {
          item.status = "inspection";
          item.stage = 5;
          item.message = `Station team collected cylinder ${item.cylinder || "with recorded identity"}. Inspection is next.`;
          record("Station-managed collection", `#${shortId(item.id)}`);
          save();
          render();
        }
        break;
      case "runner-ready":
        if (item) {
          item.status = "ready";
          item.message = "Vendor handover is ready.";
          save();
          render();
        }
        break;
      case "runner-enroute":
        if (item) {
          item.status = "en_route";
          item.message = "The runner is on the way to the handoff point.";
          save();
          render();
        }
        break;
      case "runner-refill":
        if (item) {
          item.status = "refilling";
          item.message =
            "The station accepted the cylinder. Actual quantity and receipt will be recorded.";
          save();
          render();
        }
        break;
      case "station-refill":
        if (item) {
          item.status = "refilling";
          item.message = `Station inspection passed. Illustrative ${item.kg} kg refill and receipt recorded.`;
          record("Station refill recorded", `#${shortId(item.id)}`);
          save();
          render();
        }
        break;
      case "station-reject":
        if (item) {
          item.status = "rejected";
          item.message =
            "The station rejected the cylinder after inspection. Support must resolve custody and applicable refund before closing.";
          record("Unsafe cylinder rejected", `#${shortId(item.id)}`);
          note(`Cylinder inspection needs support for ${item.title}.`, "issue");
          save();
          render();
        }
        break;
      case "runner-return":
        if (item) {
          item.status = "returning";
          item.message = `Refill receipt simulated for ${item.kg || "requested"} kg. Cylinder is returning.`;
          save();
          render();
        }
        break;
      case "runner-complete":
        if (item) {
          ui.modal = { kind: "pin", id };
          render();
        }
        break;
      case "toggle-online":
        state.runnerOnline = !state.runnerOnline;
        save();
        render();
        break;
      case "runner-open-personal-info":
        ui.modal = { kind: "runner-personal" };
        render();
        break;
      case "runner-open-kyc":
        ui.modal = { kind: "runner-kyc" };
        render();
        break;
      case "runner-open-security":
        ui.modal = { kind: "runner-security" };
        render();
        break;
      case "runner-open-transport":
        ui.modal = { kind: "runner-transport" };
        render();
        break;
      case "runner-open-gas-eligibility":
        ui.modal = { kind: "runner-gas-eligibility" };
        render();
        break;
      case "runner-open-payout-account":
        ui.modal = { kind: "runner-payout-account" };
        render();
        break;
      case "runner-open-availability-prefs":
        ui.modal = { kind: "runner-availability-prefs" };
        render();
        break;
      case "runner-open-issue":
        ui.modal = { kind: "runner-issue" };
        render();
        break;
      case "set-kyc-status":
        state.runnerKycStatus = el.dataset.status || "verified";
        state.runnerApproved = state.runnerKycStatus === "verified";
        save();
        render();
        break;
      case "terminate-sessions":
        alert("All other active sessions have been signed out.");
        save();
        render();
        break;
      case "toggle-runner-approval":
        state.runnerApproved = !state.runnerApproved;
        record("Runner standard approval", String(state.runnerApproved));
        save();
        render();
        break;
      case "gas-interest":
        state.gasInterest = true;
        save();
        render();
        break;
      case "toggle-gas-eligibility":
        state.gasEligible = !state.gasEligible;
        record("Gas specialist eligibility", String(state.gasEligible));
        save();
        render();
        break;
      case "toggle-vendor-approval":
        state.vendorApproved = !state.vendorApproved;
        record("Vendor approval", String(state.vendorApproved));
        save();
        render();
        break;
      case "admin-reassign":
        if (item) {
          if (
            [
              "picked_up",
              "en_route",
              "inspection",
              "refilling",
              "returning",
            ].includes(item.status)
          )
            return alert(
              "This job is in custody. Escalate to support for a documented handoff.",
            );
          ui.modal = { kind: "reassign", id };
          render();
        }
        break;
      case "release-earning":
        if (item && item.status === "completed") {
          item.settled = true;
          record("Runner earning released", `#${shortId(item.id)}`);
          save();
          render();
        }
        break;
      case "request-payout": {
        const eligible = state.orders.filter(
          (entry) =>
            entry.runnerId === state.runnerIdentity &&
            entry.status === "completed" &&
            entry.settled &&
            !entry.paidOut,
        );
        const eligibleTips = state.tips.filter(
          (tip) => tip.runnerId === state.runnerIdentity && !tip.paidOut,
        );
        const amount =
          eligible.reduce(
            (sum, entry) => sum + (entry.runnerEarning || 95000),
            0,
          ) + eligibleTips.reduce((sum, tip) => sum + tip.amount, 0);
        if (!amount)
          return alert(
            "There are no available earnings to request for payout.",
          );
        eligible.forEach((entry) => {
          entry.paidOut = true;
        });
        eligibleTips.forEach((tip) => {
          tip.paidOut = true;
        });
        state.payouts.unshift({
          id: uid("payout"),
          runnerId: state.runnerIdentity,
          orderIds: eligible.map((entry) => entry.id),
          tipIds: eligibleTips.map((tip) => tip.id),
          amount,
          status: "Processing",
          at: new Date().toISOString(),
        });
        record("Payout requested", `${money(amount)} · processing`);
        note("Bank payout processing; provider confirmation is simulated.");
        save();
        render();
        break;
      }
      case "complete-payout": {
        const payout = state.payouts.find((entry) => entry.id === id);
        if (payout && payout.status === "Processing") {
          payout.status = "Completed";
          record("Payout completed", payout.id);
          save();
          render();
        }
        break;
      }
      case "fail-payout": {
        const payout = state.payouts.find((entry) => entry.id === id);
        if (payout && payout.status === "Processing") {
          payout.status = "Failed";
          payout.orderIds.forEach((orderId) => {
            const entry = order(orderId);
            if (entry) entry.paidOut = false;
          });
          payout.tipIds.forEach((tipId) => {
            const tip = state.tips.find((entry) => entry.id === tipId);
            if (tip) tip.paidOut = false;
          });
          record("Payout failed", payout.id);
          save();
          render();
        }
        break;
      }
      case "catalog-add":
        ui.modal = { kind: "catalog-product", vendorId: state.vendorWorkspace };
        render();
        break;
      case "catalog-edit":
        ui.modal = {
          kind: "catalog-product",
          vendorId: state.vendorWorkspace,
          productId: id,
        };
        render();
        break;
      case "catalog-categories":
        ui.modal = {
          kind: "catalog-categories",
          vendorId: state.vendorWorkspace,
        };
        render();
        break;
      case "catalog-product-up":
      case "catalog-product-down": {
        const shop = vendor(state.vendorWorkspace),
          list = shop?.products || [],
          current = list.findIndex((entry) => entry.id === id);
        const siblings = list
          .map((entry, index) => ({ entry, index }))
          .filter(
            ({ entry }) =>
              entry.category === list[current]?.category &&
              catalogStatus(entry) !== "Archived",
          );
        const position = siblings.findIndex(({ entry }) => entry.id === id);
        const other =
          siblings[position + (action === "catalog-product-up" ? -1 : 1)]
            ?.index;
        if (current < 0 || other === undefined) break;
        [list[current], list[other]] = [list[other], list[current]];
        record(
          "Catalog product reordered",
          `${shop.name} · ${list[other].name}`,
        );
        catalogSave(shop);
        break;
      }
      case "catalog-archive":
      case "catalog-restore": {
        const shop = vendor(state.vendorWorkspace),
          product = shop?.products.find((entry) => entry.id === id);
        if (!product) break;
        if (
          action === "catalog-archive" &&
          !window.confirm(
            `Archive ${product.name}? It will disappear from new buyer browsing.`,
          )
        )
          break;
        product.status = action === "catalog-archive" ? "Archived" : "Hidden";
        record(
          "Catalog product changed",
          `${shop.name} · ${product.name} · ${product.status}`,
        );
        catalogSave(shop);
        break;
      }
      case "catalog-category-up":
      case "catalog-category-down":
      case "catalog-category-toggle":
      case "catalog-category-archive":
      case "catalog-category-restore":
      case "catalog-category-rename": {
        const shop = vendor(state.vendorWorkspace),
          list = catalog(shop).categories,
          index = list.findIndex((entry) => entry.name === id);
        if (index < 0) break;
        if (action === "catalog-category-rename") {
          ui.modal = {
            kind: "catalog-category-rename",
            vendorId: shop.id,
            category: id,
          };
          render();
          break;
        }
        if (action === "catalog-category-up" && index > 0)
          [list[index - 1], list[index]] = [list[index], list[index - 1]];
        if (action === "catalog-category-down" && index < list.length - 1)
          [list[index + 1], list[index]] = [list[index], list[index + 1]];
        if (action === "catalog-category-toggle")
          list[index].status =
            list[index].status === "Active" ? "Hidden" : "Active";
        if (action === "catalog-category-archive") {
          if (
            !window.confirm(
              `Archive ${id} and hide its products from buyer browsing?`,
            )
          )
            break;
          list[index].status = "Archived";
        }
        if (action === "catalog-category-restore")
          list[index].status = "Hidden";
        record(
          "Catalog category changed",
          `${shop.name} · ${id} · ${list[index].status}`,
        );
        catalogSave(shop);
        break;
      }
      default:
        alert("This preview action is not available yet.");
    }
  }

  function addProduct(shop, product, variant, addOns, qty, instructions) {
    if (product.maxQty && qty > product.maxQty)
      return alert(`Maximum ${product.maxQty} per order.`);
    if (state.cart.length && state.cart[0].vendorId !== shop.id) {
      if (
        !window.confirm(
          "The MVP cart holds one vendor at a time. Replace the current cart?",
        )
      )
        return;
      state.cart = [];
    }
    state.cart.push({
      vendorId: shop.id,
      productId: product.id,
      name: product.name,
      emoji: product.emoji,
      image: product.image || "",
      variant,
      addOns,
      qty,
      instructions,
      unitPrice:
        product.price +
        (product.variantPrices?.[variant] || 0) +
        addOns.reduce((sum, item) => sum + item.price, 0),
    });
    ui.modal = null;
    save();
    render();
    alert(`${product.name} added to your cart.`);
  }

  function refreshProductTotal(form) {
    const product = vendor(form.dataset.vendor)?.products.find(
      (item) => item.id === form.dataset.product,
    );
    const display = form.querySelector("[data-product-total]");
    if (!product || !display) return;
    const variant =
      form.querySelector('input[name="variant"]:checked')?.value || "";
    const addons = [
      ...form.querySelectorAll('input[name="addon"]:checked'),
    ].reduce(
      (sum, input) => sum + product.addOns[Number(input.value)].price,
      0,
    );
    const qty = Math.max(
      1,
      Number(form.querySelector('input[name="qty"]')?.value || 1),
    );
    display.textContent = money(
      (product.price + (product.variantPrices?.[variant] || 0) + addons) * qty,
    );
  }

  function vendorAccept(item) {
    if (!item || !["awaiting_vendor", "awaiting_quote"].includes(item.status))
      return;
    item.status = "awaiting_payment";
    item.stage = 2;
    item.message =
      item.service === "gas"
        ? "The station confirmed the illustrative refill quote and fulfillment method. Review the price before authorizing."
        : "The vendor confirmed availability at the quoted amount. Payment authorization is the next step.";
    record("Provider accepted", `#${shortId(item.id)}`);
    note(`${item.title} was confirmed by the provider.`);
    save();
    render();
  }

  function acceptQuote(id) {
    const inquiry = state.inquiries.find((item) => item.id === id);
    if (!inquiry?.quote || inquiry.status !== "quoted") return;
    if (inquiry.quote.expiry < today())
      return alert("This quote has expired. Ask the store for a new quote.");
    const shop = vendor(inquiry.vendorId);
    const product = {
      id: uid("quoted"),
      name: inquiry.quote.item,
      price: inquiry.quote.price,
      emoji: "🛒",
    };
    addProduct(
      shop,
      product,
      "Quoted item",
      [],
      Number(inquiry.quote.qty),
      "Approved vendor quote",
    );
    inquiry.status = "accepted";
    record("Quote approved", `${product.name} · ${money(product.price)}`);
    save();
    navigate("cart", "buyer");
  }

  function catalogPricedLines(raw) {
    return String(raw || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split("|").map((part) => part.trim());
        const amount = Number(parts[1] || 0);
        if (
          !parts[0] ||
          parts.length > 2 ||
          !Number.isFinite(amount) ||
          amount < 0
        )
          throw new Error(
            "Use one option per line: name | extra price in naira.",
          );
        return { name: parts[0], price: Math.round(amount * 100) };
      });
  }

  async function catalogUploadedImage(file) {
    if (!file) return "";
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      throw new Error("Choose a JPG, PNG or WebP image.");
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 560 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas
      .getContext("2d")
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL("image/jpeg", 0.73);
  }

  async function handleForm(form) {
    const values = Object.fromEntries(new FormData(form).entries());
    const formKind = form.dataset.form;
    if (formKind.startsWith("business-")) {
      if (state.role !== "vendor")
        return alert("Open a vendor workspace to manage business settings.");
      const shop = vendor(state.vendorWorkspace),
        settings = businessSettings(shop);
      if (formKind === "business-profile") {
        const name = values.name?.trim(),
          description = values.description?.trim(),
          address = values.address?.trim(),
          phone = values.phone?.trim(),
          email = values.email?.trim();
        if (
          !name ||
          name.length > 80 ||
          !description ||
          description.length > 280 ||
          !address ||
          address.length > 140 ||
          !/^[+0-9 ()-]{8,22}$/.test(phone || "") ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")
        )
          return alert(
            "Check the business name, description, address, phone and email.",
          );
        if (
          !["initials", "photo"].includes(values.logo) ||
          ![
            "jollof-chicken.webp",
            "campus-grocery.webp",
            "catalog-gas-cylinder.webp",
            "campus-corner.png",
          ].includes(values.banner)
        )
          return alert("Choose artwork from the demo library.");
        if (
          shop.service === "gas" &&
          ![
            "Gas station · gated preview",
            "Cooking gas refill station",
            "Station refill enquiries",
          ].includes(values.category)
        )
          return alert(
            "Choose a neutral gas-station category; approval is controlled by operations.",
          );
        settings.profile = {
          name,
          category: values.category,
          description,
          address,
          phone,
          phoneVerified:
            phone === settings.profile.phone && settings.profile.phoneVerified,
          email,
          logo: values.logo,
          banner: values.banner,
        };
        Object.assign(shop, { name, category: values.category });
        record("Vendor profile updated", shop.id);
      } else if (formKind === "business-document") {
        if (
          !values.name?.trim() ||
          values.name.trim().length > 100 ||
          !values.expiry ||
          values.expiry < today()
        )
          return alert("Enter a document label and a future expiry date.");
        settings.documents.push({
          id: uid("doc"),
          type: values.type,
          name: values.name.trim(),
          status: "Pending operations review",
          expiry: values.expiry,
        });
        record(
          "Vendor document submitted for review",
          `${shop.id} · ${values.type}`,
        );
      } else if (formKind === "business-settlement") {
        if (
          values.bank === "Not connected" ||
          !values.accountName?.trim() ||
          !/^\d{10}$/.test(values.accountNumber || "")
        )
          return alert(
            "Choose a demo bank, account name and ten fictional digits.",
          );
        if (
          !window.confirm(
            "Save a fictional bank-routing request? Only the final four digits will be retained in this browser.",
          )
        )
          return;
        settings.settlement = {
          bank: values.bank,
          accountName: values.accountName.trim(),
          last4: values.accountNumber.slice(-4),
          cadence: values.cadence,
          status: "Pending provider/operations verification",
        };
        record("Vendor bank details changed", shop.id);
      } else if (formKind === "business-staff") {
        const name = values.name?.trim(),
          email = values.email?.trim().toLowerCase();
        if (
          !name ||
          name.length > 80 ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")
        )
          return alert("Enter a valid team member name and email.");
        if (
          settings.staff.some(
            (member) =>
              member.email.toLowerCase() === email &&
              member.status !== "Revoked",
          )
        )
          return alert("This teammate already has an active invitation.");
        settings.staff.push({
          id: uid("staff"),
          name,
          email,
          role: values.role,
          status: "Invited · demo",
        });
        record("Vendor staff invited", `${shop.id} · ${name}`);
      } else if (formKind === "business-notifications") {
        for (const key of Object.keys(settings.notifications))
          settings.notifications[key] = values[key] === "on";
        record("Vendor notifications changed", shop.id);
      } else if (formKind === "business-service") {
        if (shop.service !== "gas") {
          settings.service.pickup = values.pickup === "on";
          settings.service.delivery = values.delivery === "on";
        }
        settings.service.inquiries = values.inquiries === "on";
        settings.service.handlingNote = (values.handlingNote || "")
          .trim()
          .slice(0, 240);
        if (shop.service === "food") {
          const minutes = Number(values.prepMinutes);
          if (!Number.isInteger(minutes) || minutes < 5 || minutes > 180)
            return alert("Preparation estimate must be 5–180 minutes.");
          settings.service.prepMinutes = minutes;
        }
        record("Vendor service preferences changed", shop.id);
      } else if (formKind === "business-security") {
        settings.security.twoFactor = values.twoFactor === "on";
        settings.security.loginAlerts = values.loginAlerts === "on";
        record("Vendor security preference changed", shop.id);
      }
      ui.settingsEditing = false;
      save();
      render();
      alert("Saved in this fictional review workspace.");
      return;
    }
    if (formKind === "weekly-hours") {
      const shop = vendor(state.vendorWorkspace);
      const hours = weekDays.map((day, index) => ({
        day,
        open: Boolean(values[`day${index}Open`]),
        from: values[`day${index}From`] || vendorHours(shop)[index].from,
        to: values[`day${index}To`] || vendorHours(shop)[index].to,
      }));
      if (
        hours.some(
          (item) =>
            item.open &&
            (!/^\d{2}:\d{2}$/.test(item.from) ||
              !/^\d{2}:\d{2}$/.test(item.to) ||
              item.to <= item.from),
        )
      )
        return alert(
          "Each open day needs a closing time later than its opening time.",
        );
      state.businessHours[shop.id] = hours;
      record("Weekly business hours changed", shop.name);
      save();
      render();
      alert("Weekly hours saved in this demo.");
      return;
    }
    if (formKind === "catalog-product") {
      try {
        const shop = vendor(state.vendorWorkspace);
        const existing = shop.products.find(
          (item) => item.id === form.dataset.id,
        );
        const price = Math.round(Number(values.price) * 100);
        if (!Number.isFinite(price) || price <= 0)
          return alert("Enter a valid price above zero.");
        if (
          !catalog(shop).categories.some(
            (entry) =>
              entry.name === values.category && entry.status === "Active",
          )
        )
          return alert("Choose an active category.");
        const variants =
          shop.service === "food" ? catalogPricedLines(values.variants) : [];
        const addOns =
          shop.service === "food" ? catalogPricedLines(values.addons) : [];
        if (
          new Set(variants.map((entry) => entry.name.toLowerCase())).size !==
          variants.length
        )
          return alert("Variant names must be unique.");
        let image =
          values.image === "uploaded"
            ? existing?.image || ""
            : values.image || "";
        const file = form.elements.imageFile.files[0];
        if (file) image = await catalogUploadedImage(file);
        const item = {
          ...(existing || {}),
          id: existing?.id || uid("product"),
          name: values.name.trim(),
          desc: values.desc.trim(),
          category: values.category,
          price,
          image,
          status: values.status,
          out: values.status === "Out of Stock",
          maxQty: Number(values.maxQty),
          required: values.variantsRequired
            ? variants.map((entry) => entry.name)
            : [],
          optionalVariants: values.variantsRequired
            ? []
            : variants.map((entry) => entry.name),
          variantPrices: Object.fromEntries(
            variants.map((entry) => [entry.name, entry.price]),
          ),
          addOns,
        };
        if (!item.name || !item.desc || item.maxQty < 1 || item.maxQty > 99)
          return alert("Check the name, description and maximum quantity.");
        if (shop.service === "grocery") {
          item.brand = values.brand.trim();
          item.size = values.size.trim();
          item.stock = Number(values.stock);
          if (!Number.isInteger(item.stock) || item.stock < 0)
            return alert("Enter a valid stock quantity.");
          if (item.stock === 0 && item.status === "Available") {
            item.status = "Out of Stock";
            item.out = true;
          }
        }
        if (shop.service === "gas") {
          item.cylinderSizes = String(values.cylinderSizes || "")
            .split("\n")
            .map((value) => value.trim())
            .filter(Boolean);
          if (
            !item.cylinderSizes.length ||
            item.cylinderSizes.some(
              (size) => !/^\d+(?:\.\d+)?\s*kg$/i.test(size),
            )
          )
            return alert(
              "Enter supported capacities like 3 kg or 12.5 kg, one per line.",
            );
        }
        if (existing) Object.assign(existing, item);
        else shop.products.push(item);
        record(
          existing ? "Catalog product edited" : "Catalog product added",
          `${shop.name} · ${item.name}`,
        );
        ui.modal = null;
        catalogSave(shop);
        alert(`${item.name} ${existing ? "updated" : "added"} in this demo.`);
        return;
      } catch (error) {
        alert(error.message || "The product could not be saved.");
        return;
      }
    }
    if (formKind === "catalog-category") {
      const shop = vendor(state.vendorWorkspace),
        name = values.name.trim();
      if (!name) return alert("Enter a category name.");
      if (
        catalog(shop).categories.some(
          (entry) => entry.name.toLowerCase() === name.toLowerCase(),
        )
      )
        return alert("This category already exists.");
      catalog(shop).categories.push({ name, status: "Active" });
      record("Catalog category added", `${shop.name} · ${name}`);
      catalogSave(shop);
      return;
    }
    if (formKind === "catalog-category-rename") {
      const shop = vendor(state.vendorWorkspace),
        name = values.name.trim(),
        oldName = form.dataset.oldName;
      if (
        !name ||
        catalog(shop).categories.some(
          (entry) =>
            entry.name.toLowerCase() === name.toLowerCase() &&
            entry.name !== oldName,
        )
      )
        return alert("Choose a unique category name.");
      const entry = catalog(shop).categories.find(
        (category) => category.name === oldName,
      );
      if (!entry) return;
      entry.name = name;
      shop.products
        .filter((item) => item.category === oldName)
        .forEach((item) => {
          item.category = name;
        });
      ui.modal = { kind: "catalog-categories", vendorId: shop.id };
      record("Catalog category renamed", `${shop.name} · ${oldName} → ${name}`);
      catalogSave(shop);
      return;
    }
    if (formKind === "edit-profile") {
      if (!state.signedIn) return;
      const name = values.name.trim();
      if (!name) return alert("Enter a name for your profile.");
      state.name = name;
      state.demoEmail = values.email.trim();
      ui.modal = null;
      save();
      render();
      return;
    }
    if (formKind === "runner-personal") {
      const name = values.name?.trim();
      const email = values.email?.trim();
      const phone = values.phone?.trim();
      if (!name) return alert("Please enter your name.");
      if (!email || !email.includes("@")) return alert("Please enter a valid email address.");
      if (!phone) return alert("Please enter your phone number.");
      state.name = name;
      state.demoEmail = email;
      state.phone = phone;
      state.bio = values.bio?.trim() || state.bio;
      state.campus = values.campus || state.campus;
      if (values.runnerAvatar) state.runnerAvatar = values.runnerAvatar;
      ui.modal = null;
      save();
      render();
      alert("Personal information updated");
      return;
    }
    if (formKind === "runner-reverify-kyc") {
      state.runnerKycStatus = "pending";
      state.runnerStudentId = values.studentId?.trim() || state.runnerStudentId;
      ui.modal = null;
      save();
      render();
      alert("Documents submitted for reverification");
      return;
    }
    if (formKind === "runner-password") {
      const newPass = values.newPassword;
      const confPass = values.confirmPassword;
      if (!newPass || newPass.length < 8) return alert("Password must be at least 8 characters.");
      if (newPass !== confPass) return alert("Passwords do not match.");
      ui.modal = null;
      save();
      render();
      alert("Password updated successfully");
      return;
    }
    if (formKind === "runner-transport") {
      state.runnerTransport = values.transport || "Motorcycle";
      state.runnerVehiclePlate = values.vehiclePlate?.trim() || state.runnerVehiclePlate;
      const services = Array.from(form.querySelectorAll('input[name="service"]:checked')).map((el) => el.value);
      state.runnerServices = services.length ? services : ["food", "grocery", "package", "errand"];
      ui.modal = null;
      save();
      render();
      alert("Transport and services updated");
      return;
    }
    if (formKind === "runner-payout") {
      const accNum = values.payoutAccountNumber?.trim();
      if (!accNum || accNum.length !== 10 || !/^\d{10}$/.test(accNum)) {
        return alert("Please enter a valid 10-digit NUBAN account number.");
      }
      state.payoutBank = values.payoutBank;
      state.payoutAccountNumber = accNum;
      state.payoutAccountName = values.payoutAccountName?.trim() || state.name.toUpperCase();
      state.payoutSchedule = values.payoutSchedule || state.payoutSchedule;
      state.payoutStatus = "verified";
      ui.modal = null;
      save();
      render();
      alert("Payout bank account updated");
      return;
    }
    if (formKind === "runner-availability-prefs") {
      state.availabilityHoursStart = values.startTime || "08:00";
      state.availabilityHoursEnd = values.endTime || "20:00";
      const days = Array.from(form.querySelectorAll('input[name="days"]:checked')).map((el) => el.value);
      if (days.length) state.availabilityDays = days;
      const zones = Array.from(form.querySelectorAll('input[name="zones"]:checked')).map((el) => el.value);
      if (zones.length) state.serviceAreas = zones;
      ui.modal = null;
      save();
      render();
      alert("Availability preferences saved");
      return;
    }
    if (formKind === "runner-issue") {
      const cat = values.category || "Issue";
      ui.modal = null;
      alert(`Incident report logged: ${cat}. Support notified.`);
      render();
      return;
    }
    if (
      state.offline &&
      [
        "service",
        "cart-options",
        "inquiry",
        "quote",
        "chat-message",
        "revise",
        "tip",
        "pin",
        "pricing",
      ].includes(formKind)
    )
      return alert(
        "You're offline in this preview. Your current form stays open; reconnect and try again.",
      );
    if (formKind === "login") {
      update({
        signedIn: true,
        onboarded: true,
        name: "Amina Yusuf",
        role: "buyer",
        view: state.authReturn || "home",
        authReturn: null,
      });
      return;
    }
    if (formKind === "signup") {
      state.name = values.name.trim();
      state.demoEmail = values.email.trim();
      update({ view: "verify" });
      return;
    }
    if (formKind === "forgot") {
      state.demoEmail = values.email.trim();
      update({ view: "reset" });
      return;
    }
    if (formKind === "reset") {
      update({ view: "login" });
      alert("Password reset simulated. Please log in.");
      return;
    }
    if (formKind === "verify") {
      update({
        signedIn: true,
        onboarded: true,
        role: "buyer",
        view: state.authReturn || "home",
        authReturn: null,
      });
      return;
    }
    if (formKind === "cart-options") {
      if (values.fulfillment === "delivery" && !values.dropoff.trim())
        return alert("Add a delivery location, or choose pickup.");
      if (values.timing === "scheduled" && !values.date)
        return alert("Choose a date for the service window.");
      ui.pendingCheckout = {
        ...ui.pendingCheckout,
        ...values,
        tip: Number(values.tip),
      };
      navigate("checkout", "buyer");
      return;
    }
    if (formKind === "service") {
      const kind = form.dataset.serviceKind;
      if (values.timing === "scheduled" && !values.date)
        return alert("Choose a date for the service window.");
      if (kind === "gas") {
        const cylinders = [
          {
            id: values.cylinder.trim(),
            capacity: values.category,
            kg: Number(values.kg),
          },
        ];
        if (Number(values.count) === 2) {
          if (!values.cylinder2?.trim() || !values.kg2)
            return alert(
              "Enter the identity and requested quantity for cylinder 2.",
            );
          cylinders.push({
            id: values.cylinder2.trim(),
            capacity: values.category2,
            kg: Number(values.kg2),
          });
        }
        if (
          cylinders.some(
            (cylinder) =>
              cylinder.kg <= 0 || cylinder.kg > parseFloat(cylinder.capacity),
          )
        )
          return alert(
            "Each requested refill must fit its own cylinder capacity.",
          );
        if (values.gasMethod === "quickerrand" && !state.gasEligible)
          return alert(
            "This preview currently has no approved QuickErrand gas partner. Choose station-managed delivery or load the Gas scenario.",
          );
        values.cylinders = cylinders;
      }
      if (
        kind === "errand" &&
        /medicine|drug|weapon|cash|gas cylinder|alcohol/i.test(
          values.description || "",
        )
      )
        return alert(
          "This task needs human review under the prohibited-task policy. It cannot be sent to ordinary runners.",
        );
      ui.pendingCheckout = {
        kind,
        ...values,
        count: Number(values.count || 1),
        kg: Number(values.kg || 0),
        tip: 0,
      };
      navigate("checkout", "buyer");
      return;
    }
    if (formKind === "add-product") {
      const shop = vendor(form.dataset.vendor),
        product = shop?.products.find(
          (item) => item.id === form.dataset.product,
        );
      if (!shop || !product) return;
      const addOns = [
        ...form.querySelectorAll('input[name="addon"]:checked'),
      ].map((input) => product.addOns[Number(input.value)]);
      const instructions = [
        values.spiceLevel ? `Spice: ${values.spiceLevel}` : "",
        values.instructions?.trim(),
      ]
        .filter(Boolean)
        .join(" · ");
      addProduct(
        shop,
        product,
        values.variant || "",
        addOns,
        Math.max(1, Number(values.qty)),
        instructions,
      );
      return;
    }
    if (formKind === "inquiry") {
      if (!requireAuth("ask-store")) return;
      state.inquiries.unshift({
        id: uid("inq"),
        vendorId: ui.selectedVendor,
        text: `${values.item.trim()}: ${values.description.trim()}`,
        status: "pending",
        quote: null,
      });
      record("Inquiry sent", values.item.trim());
      note("The vendor received your product inquiry in this demo.");
      save();
      navigate("messages", "buyer");
      return;
    }
    if (formKind === "chat-message") {
      if (!messageThreads().some((thread) => thread.id === form.dataset.thread))
        return alert("This conversation is not available in this workspace.");
      const text = String(values.text || "").trim();
      if (!text || text.length > 500)
        return alert("Write a message of 500 characters or fewer.");
      const message = {
        id: uid("msg"),
        from: state.role,
        text,
        at: new Date().toISOString(),
      };
      if (form.dataset.thread.startsWith("inquiry:")) {
        const inquiry = state.inquiries.find(
          (item) => item.id === form.dataset.thread.slice(8),
        );
        if (!inquiry) return alert("This inquiry is no longer available.");
        inquiry.messages ||= [
          {
            id: uid("msg"),
            from: "buyer",
            text: inquiry.text,
            at: inquiry.at || new Date().toISOString(),
          },
        ];
        inquiry.messages.push(message);
        if (state.role === "vendor") inquiry.unreadBuyer = true;
        else inquiry.unreadVendor = true;
      } else {
        const thread = state.chatThreads.find(
          (item) => item.id === form.dataset.thread,
        );
        if (!thread) return alert("This conversation is no longer available.");
        thread.messages.push(message);
        if (state.role === "runner") thread.unreadBuyer = true;
        else thread.unreadRunner = true;
      }
      save();
      render();
      return;
    }
    if (formKind === "quote") {
      const inquiry = state.inquiries.find(
        (item) => item.id === form.dataset.id,
      );
      if (!inquiry) return;
      inquiry.quote = {
        item: values.item.trim(),
        price: Math.round(Number(values.price) * 100),
        qty: Math.max(1, Number(values.qty)),
        expiry: values.expiry,
        photo: values.photo || "",
      };
      inquiry.status = "quoted";
      ui.modal = null;
      record("Structured quote issued", values.item.trim());
      note("A vendor quote is ready for buyer approval.");
      save();
      render();
      return;
    }
    if (formKind === "revise") {
      const item = order(form.dataset.id);
      if (!item) return;
      const proposed = Math.round(Number(values.total) * 100);
      item.breakdown.items += proposed - item.total;
      item.total = proposed;
      item.quoteVersion += 1;
      item.status = "revision_pending";
      item.message = `Vendor proposed a new total of ${money(proposed)} because: ${values.reason.trim()}. Buyer approval is required.`;
      ui.modal = null;
      record(
        "Quote revision proposed",
        `#${shortId(item.id)} v${item.quoteVersion}`,
      );
      save();
      render();
      return;
    }
    if (formKind === "tip") {
      const item = order(form.dataset.id),
        amount = Number(values.amount);
      if (!item || item.status !== "completed" || !item.runnerId) return;
      if (amount > 0)
        state.tips.unshift({
          id: uid("tip"),
          orderId: item.id,
          runnerId: item.runnerId,
          amount,
          at: new Date().toISOString(),
        });
      ui.modal = null;
      record("Tip decision", `#${shortId(item.id)} · ${money(amount)}`);
      save();
      render();
      return;
    }
    if (formKind === "issue") {
      note(
        `Support ticket for #${shortId(form.dataset.id)}: ${values.category} — ${values.description.trim()}`,
        "issue",
      );
      record("Support issue raised", `#${shortId(form.dataset.id)}`);
      ui.modal = null;
      save();
      render();
      return;
    }
    if (formKind === "rating") {
      const item = order(form.dataset.id);
      if (item) item.rating = Number(values.rating);
      ui.modal = null;
      record("Rating added", `${values.rating}/5`);
      save();
      render();
      return;
    }
    if (formKind === "pin") {
      if (values.pin !== "1234")
        return alert("The PIN did not match. The job remains active.");
      const item = order(form.dataset.id);
      if (!item) return;
      item.status = "completed";
      item.stage = 6;
      item.message =
        "Recipient handoff was verified in this demo. Runner earnings are pending settlement policy.";
      record("Handover verified", `#${shortId(item.id)}`);
      note(`${item.title} completed.`);
      ui.modal = null;
      save();
      render();
      return;
    }
    if (formKind === "reschedule") {
      const item = order(form.dataset.id);
      if (!item) return;
      item.date = values.date;
      item.window = values.window;
      item.revalidationFailed = false;
      item.message =
        "New window requested. Provider capacity and payment readiness will be checked again near dispatch.";
      ui.modal = null;
      record(
        "Window changed",
        `#${shortId(item.id)} · ${values.date} ${values.window}`,
      );
      save();
      render();
      return;
    }
    if (formKind === "reassign") {
      const item = order(form.dataset.id);
      if (
        !item ||
        [
          "picked_up",
          "en_route",
          "inspection",
          "refilling",
          "returning",
          "completed",
        ].includes(item.status)
      )
        return alert("Custody or completion prevents automatic reassignment.");
      item.runnerId = null;
      item.status =
        item.payment === "captured" || item.payment === "authorized"
          ? "awaiting_runner"
          : "awaiting_payment";
      item.message =
        "Operations closed the previous assignment. A new eligible partner is needed before travel.";
      ui.modal = null;
      record(
        "Manual reassignment",
        `#${shortId(item.id)} · ${values.reason.trim()}`,
      );
      save();
      render();
      return;
    }
    if (formKind === "pricing") {
      state.pricing = {
        delivery: Number(values.delivery) * 100,
        package: Number(values.package) * 100,
        errand: Number(values.errand) * 100,
        platform: Number(values.platform) * 100,
        runnerMinimum: Number(values.runnerMinimum) * 100,
        vendorTimeout: Number(values.vendorTimeout),
        runnerTimeout: Number(values.runnerTimeout),
      };
      record(
        "Demo pricing changed",
        "New quotes only; existing snapshots preserved",
      );
      save();
      alert("Demo pricing saved for new requests.");
      return;
    }
  }

  app.addEventListener("click", (event) => {
    const target = event.target.closest(
      "button[data-action], button[data-nav], button[data-service], button[data-vendor], button[data-order], button[data-filter], button[data-order-tab], button[data-wallet-filter], button[data-menu-category], .sheet-backdrop[data-action]",
    );
    if (!target) return;
    if (target.classList.contains("sheet-backdrop") && event.target !== target)
      return;
    if (target.dataset.action) {
      handleAction(target.dataset.action, target);
      return;
    }
    if (target.dataset.nav) {
      navigate(target.dataset.nav);
      return;
    }
    if (target.dataset.service) {
      ui.search = "";
      ui.filter = "All";
      navigate(target.dataset.service, "buyer");
      return;
    }
    if (target.dataset.vendor) {
      ui.selectedVendor = target.dataset.vendor;
      navigate("store", "buyer");
      return;
    }
    if (target.dataset.order) {
      ui.currentOrder = target.dataset.order;
      navigate("order-detail", state.role);
      return;
    }
    if (target.dataset.orderTab) {
      ui.orderTab = target.dataset.orderTab;
      render();
      return;
    }
    if (target.dataset.walletFilter) {
      ui.walletFilter = target.dataset.walletFilter;
      render();
      return;
    }
    if (target.dataset.menuCategory) {
      ui.menuCategory = target.dataset.menuCategory;
      render();
      app.querySelector(`[data-menu-category="${ui.menuCategory}"]`)?.focus();
      return;
    }
    if (target.dataset.filter) {
      ui.filter = target.dataset.filter;
      render();
    }
  });

  app.addEventListener("submit", (event) => {
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    event.preventDefault();
    if (form.reportValidity()) handleForm(form);
  });
  app.addEventListener("change", (event) => {
    const target = event.target;
    if (target.closest('form[data-form="add-product"]')) {
      refreshProductTotal(target.closest("form"));
      return;
    }
    if (target.matches("[data-role-switch]")) {
      ui.messageFilter = "All";
      ui.messageSearch = "";
      ui.messageActive = null;
      ui.messageMobileOpen = false;
      navigate(homeFor(target.value), target.value);
      return;
    }
    if (target.matches("[data-scenario]")) {
      if (target.value) scenario(target.value);
      return;
    }
    if (target.matches("[data-food-sort]")) {
      ui.foodSort = target.value;
      render();
      return;
    }
    if (target.matches("[data-food-rating]")) {
      ui.foodMinRating = target.value;
      render();
      return;
    }
    if (target.matches("[data-catalog-category]")) {
      ui.catalogCategory = target.value;
      render();
      return;
    }
    if (target.matches("[data-catalog-availability]")) {
      ui.catalogAvailability = target.value;
      render();
      return;
    }
    if (target.matches("[data-vendor-order-filter]")) {
      ui.vendorOrderFilter = target.value;
      render();
      return;
    }
    if (target.matches("[data-vendor-inquiry-filter]")) {
      ui.vendorInquiryFilter = target.value;
      render();
      return;
    }
    if (target.matches("[data-order-service]")) {
      ui.orderService = target.value;
      render();
      return;
    }
    if (target.matches("[data-message-filter]")) {
      ui.messageFilter = target.value;
      ui.messageMobileOpen = false;
      render();
      return;
    }
    if (target.matches("[data-hours-toggle]")) {
      target
        .closest(".vendor-hours__controls")
        .querySelectorAll('input[type="time"]')
        .forEach((input) => {
          input.disabled = !target.checked;
        });
      return;
    }
    if (target.matches("[data-catalog-status]")) {
      const shop = vendor(state.vendorWorkspace),
        product = shop?.products.find(
          (item) => item.id === target.dataset.catalogStatus,
        );
      if (!product) return;
      if (
        shop.service === "grocery" &&
        product.stock === 0 &&
        target.value === "Available"
      ) {
        target.value = catalogStatus(product);
        return alert(
          "Add stock in Edit Product before marking this item Available.",
        );
      }
      product.status = target.value;
      product.out = target.value === "Out of Stock";
      record(
        "Catalog availability changed",
        `${shop.name} · ${product.name} · ${product.status}`,
      );
      catalogSave(shop);
      return;
    }
    if (
      target.matches('form[data-form="catalog-product"] select[name="image"]')
    ) {
      const shop = vendor(state.vendorWorkspace),
        item = shop.products.find(
          (entry) => entry.id === target.form.dataset.id,
        );
      const image = target.value === "uploaded" ? item?.image : target.value;
      target.form.querySelector("[data-catalog-preview]").innerHTML =
        catalogPhoto({ image, category: item?.category || "" });
      return;
    }
    if (target.name === "campusSelect") {
      state.campus = target.value;
      save();
      render();
      return;
    }
    if (target.name === "vendorStatus") {
      state.vendorStatuses[state.vendorWorkspace] = target.value;
      record(
        "Vendor availability",
        `${state.vendorWorkspace} · ${target.value}`,
      );
      save();
      render();
      return;
    }
    if (target.name === "vendorWorkspace") {
      state.vendorWorkspace = target.value;
      ui.catalogSearch = "";
      ui.catalogCategory = "All";
      ui.catalogAvailability = "All";
      save();
      render();
      return;
    }
    if (target.dataset.staffRole) {
      const member = businessSettings(vendor(state.vendorWorkspace)).staff.find(
        (entry) => entry.id === target.dataset.staffRole,
      );
      if (
        member &&
        member.role !== "Owner" &&
        member.status !== "Revoked" &&
        window.confirm(`Change ${member.name}'s demo role to ${target.value}?`)
      ) {
        member.role = target.value;
        record(
          "Vendor staff role changed",
          `${state.vendorWorkspace} · ${member.name} · ${target.value}`,
        );
        save();
        render();
        alert("Demo staff role updated.");
      } else render();
      return;
    }
    if (target.name === "runnerIdentity") {
      state.runnerIdentity = target.value;
      resetMessageNavigation();
      save();
      render();
      return;
    }
    if (
      target.name === "count" &&
      target.closest('form[data-service-kind="gas"]')
    ) {
      const second = app.querySelector("#second-cylinder");
      if (second) {
        second.hidden = target.value !== "2";
        second
          .querySelectorAll('input[name="cylinder2"], input[name="kg2"]')
          .forEach((input) => {
            input.required = !second.hidden;
          });
      }
      return;
    }
    if (target.matches("[data-search-list]")) {
      ui.search = target.value.trim();
      render();
    }
  });
  app.addEventListener("input", (event) => {
    if (event.target.closest('form[data-form="add-product"]')) {
      refreshProductTotal(event.target.closest("form"));
      return;
    }
    if (event.target.matches("[data-vendor-order-search]")) {
      const position = event.target.selectionStart;
      ui.vendorOrderSearch = event.target.value;
      render();
      const field = app.querySelector("[data-vendor-order-search]");
      field?.focus();
      field?.setSelectionRange(position, position);
      return;
    }
    if (event.target.matches("[data-message-search]")) {
      const position = event.target.selectionStart;
      ui.messageSearch = event.target.value;
      ui.messageMobileOpen = false;
      render();
      const field = app.querySelector("[data-message-search]");
      field?.focus();
      field?.setSelectionRange(position, position);
      return;
    }
    if (event.target.matches("[data-catalog-search]")) {
      const position = event.target.selectionStart;
      ui.catalogSearch = event.target.value;
      render();
      const field = app.querySelector("[data-catalog-search]");
      field?.focus();
      field?.setSelectionRange(position, position);
    }
  });
  app.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.matches("[data-search-header]")) {
      event.preventDefault();
      ui.search = event.target.value.trim();
      navigate("food", "buyer");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (!ui.modal) return;
    if (event.key === "Escape") {
      ui.modal = null;
      render();
      return;
    }
    if (event.key !== "Tab") return;
    const dialog = app.querySelector(".modal");
    const focusable = [
      ...dialog.querySelectorAll(
        "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]",
      ),
    ].filter((element) => element.getClientRects().length);
    if (!focusable.length) {
      event.preventDefault();
      dialog.focus();
      return;
    }
    const first = focusable[0],
      last = focusable.at(-1);
    if (
      event.shiftKey &&
      (document.activeElement === first || document.activeElement === dialog)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  render();
})();
