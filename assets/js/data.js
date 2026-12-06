/* ============================================================
   Meridian Admin — demo data & formatting helpers
   All data is local. Swap adapters for real API calls later.
   ============================================================ */
(function () {
  "use strict";

  var moneyFmt = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  var moneyFmt2 = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  var numberFmt = new Intl.NumberFormat("en-US");

  var dateFmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  var shortDateFmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });

  var longDateFmt = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  var monthFmt = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  });

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function addDays(base, days) {
    var d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    d.setDate(d.getDate() + days);
    return d;
  }

  function toISO(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function parseISO(value) {
    if (value instanceof Date) {
      return value;
    }
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      var parts = value.split("-");
      return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    }
    return new Date(value);
  }

  function money(value, decimals) {
    return (decimals ? moneyFmt2 : moneyFmt).format(Number(value) || 0);
  }

  function number(value) {
    return numberFmt.format(Number(value) || 0);
  }

  function formatDate(value) {
    return dateFmt.format(parseISO(value));
  }

  function formatShortDate(value) {
    return shortDateFmt.format(parseISO(value));
  }

  function formatLongDate(value) {
    return longDateFmt.format(parseISO(value));
  }

  function formatMonth(value) {
    return monthFmt.format(parseISO(value));
  }

  function initials(name) {
    return String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (part) {
        return part.charAt(0).toUpperCase();
      })
      .join("");
  }

  function statusTone(status) {
    var value = String(status || "").toLowerCase();
    if (
      ["paid", "active", "completed", "done", "approved", "success", "online"].indexOf(
        value
      ) !== -1
    ) {
      return "success";
    }
    if (
      ["pending", "in progress", "review", "invited", "sending", "warning"].indexOf(
        value
      ) !== -1
    ) {
      return "warning";
    }
    if (
      ["overdue", "failed", "suspended", "blocked", "rejected", "offline", "danger"].indexOf(
        value
      ) !== -1
    ) {
      return "danger";
    }
    if (["new", "sent", "info", "scheduled"].indexOf(value) !== -1) {
      return "info";
    }
    return "neutral";
  }

  var today = new Date();

  var months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  var revenueSeries = {
    labels: months,
    revenue: [28600, 31200, 29800, 34500, 36100, 33800, 39200, 41500, 39800, 44200, 46700, 48290],
    expenses: [18400, 19200, 18100, 20500, 21700, 20900, 22800, 23600, 22400, 24900, 25800, 26300],
  };

  var trafficSeries = [
    { label: "Direct", value: 38 },
    { label: "Organic search", value: 29 },
    { label: "Referral", value: 16 },
    { label: "Social", value: 11 },
    { label: "Email", value: 6 },
  ];

  var weeklyOrders = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    values: [128, 164, 152, 198, 241, 176, 134],
  };

  var kpis = [
    {
      label: "Revenue",
      value: 48290,
      format: "money",
      delta: 12.5,
      trend: "up",
      icon: "credit-card",
      tone: "primary",
      note: "vs last month",
    },
    {
      label: "Orders",
      value: 1284,
      format: "number",
      delta: 6.2,
      trend: "up",
      icon: "package",
      tone: "success",
      note: "vs last month",
    },
    {
      label: "Customers",
      value: 3842,
      format: "number",
      delta: 8.1,
      trend: "up",
      icon: "users",
      tone: "info",
      note: "vs last month",
    },
    {
      label: "Refund rate",
      value: 1.8,
      format: "percent",
      delta: 0.4,
      trend: "down",
      icon: "refresh",
      tone: "warning",
      note: "vs last month",
    },
  ];

  var goals = [
    { label: "Revenue", value: 72, tone: "primary" },
    { label: "New customers", value: 58, tone: "primary" },
    { label: "Support SLA", value: 91, tone: "success" },
    { label: "Churn target", value: 44, tone: "warning" },
  ];

  var orders = [
    {
      id: "ORD-10482",
      customer: "Olivia Bennett",
      email: "olivia@northwind.co",
      product: "Business plan",
      amount: 249,
      status: "Paid",
      date: toISO(addDays(today, -0)),
    },
    {
      id: "ORD-10481",
      customer: "Marcus Chen",
      email: "marcus@lumen.dev",
      product: "Team plan",
      amount: 499,
      status: "Paid",
      date: toISO(addDays(today, -0)),
    },
    {
      id: "ORD-10480",
      customer: "Sara Hoffmann",
      email: "sara@kite.studio",
      product: "Starter plan",
      amount: 99,
      status: "Pending",
      date: toISO(addDays(today, -1)),
    },
    {
      id: "ORD-10479",
      customer: "Diego Alvarez",
      email: "diego@atlas.io",
      product: "Business plan",
      amount: 249,
      status: "Paid",
      date: toISO(addDays(today, -1)),
    },
    {
      id: "ORD-10478",
      customer: "Priya Nair",
      email: "priya@vertex.app",
      product: "Enterprise",
      amount: 1290,
      status: "Refunded",
      date: toISO(addDays(today, -2)),
    },
    {
      id: "ORD-10477",
      customer: "Tom Becker",
      email: "tom@harbor.de",
      product: "Team plan",
      amount: 499,
      status: "Paid",
      date: toISO(addDays(today, -2)),
    },
    {
      id: "ORD-10476",
      customer: "Amina Yusuf",
      email: "amina@meridian.africa",
      product: "Starter plan",
      amount: 99,
      status: "Failed",
      date: toISO(addDays(today, -3)),
    },
  ];

  var users = [
    { id: "u1", name: "Alex Morgan", email: "alex.morgan@meridian.app", role: "Administrator", team: "Management", status: "Active", joined: toISO(addDays(today, -420)), lastActive: "Just now", color: "primary" },
    { id: "u2", name: "Olivia Bennett", email: "olivia@northwind.co", role: "Manager", team: "Sales", status: "Active", joined: toISO(addDays(today, -310)), lastActive: "12 min ago", color: "green" },
    { id: "u3", name: "Marcus Chen", email: "marcus@lumen.dev", role: "Analyst", team: "Finance", status: "Active", joined: toISO(addDays(today, -280)), lastActive: "34 min ago", color: "orange" },
    { id: "u4", name: "Sara Hoffmann", email: "sara@kite.studio", role: "Editor", team: "Design", status: "Active", joined: toISO(addDays(today, -230)), lastActive: "1 hour ago", color: "red" },
    { id: "u5", name: "Diego Alvarez", email: "diego@atlas.io", role: "Manager", team: "Support", status: "Active", joined: toISO(addDays(today, -198)), lastActive: "2 hours ago", color: "slate" },
    { id: "u6", name: "Priya Nair", email: "priya@vertex.app", role: "Viewer", team: "Engineering", status: "Invited", joined: toISO(addDays(today, -12)), lastActive: "Never", color: "primary" },
    { id: "u7", name: "Tom Becker", email: "tom@harbor.de", role: "Analyst", team: "Engineering", status: "Active", joined: toISO(addDays(today, -165)), lastActive: "Yesterday", color: "green" },
    { id: "u8", name: "Amina Yusuf", email: "amina@meridian.africa", role: "Editor", team: "Design", status: "Suspended", joined: toISO(addDays(today, -140)), lastActive: "8 days ago", color: "orange" },
    { id: "u9", name: "Lucas Moreau", email: "lucas@cobalt.fr", role: "Viewer", team: "Finance", status: "Active", joined: toISO(addDays(today, -88)), lastActive: "3 hours ago", color: "red" },
    { id: "u10", name: "Hana Sato", email: "hana@kumo.jp", role: "Manager", team: "Support", status: "Active", joined: toISO(addDays(today, -64)), lastActive: "5 hours ago", color: "slate" },
    { id: "u11", name: "Noah Williams", email: "noah@pillar.us", role: "Editor", team: "Design", status: "Invited", joined: toISO(addDays(today, -4)), lastActive: "Never", color: "primary" },
    { id: "u12", name: "Elif Demir", email: "elif@summit.tr", role: "Analyst", team: "Sales", status: "Active", joined: toISO(addDays(today, -22)), lastActive: "40 min ago", color: "green" },
  ];

  var invoices = [
    { id: "INV-2026-0142", client: "Northwind Co.", email: "billing@northwind.co", issued: toISO(addDays(today, -4)), due: toISO(addDays(today, 10)), amount: 2490, status: "Paid" },
    { id: "INV-2026-0141", client: "Lumen Labs", email: "ap@lumen.dev", issued: toISO(addDays(today, -6)), due: toISO(addDays(today, 8)), amount: 4990, status: "Pending" },
    { id: "INV-2026-0140", client: "Kite Studio", email: "finance@kite.studio", issued: toISO(addDays(today, -10)), due: toISO(addDays(today, 4)), amount: 990, status: "Pending" },
    { id: "INV-2026-0139", client: "Atlas Group", email: "billing@atlas.io", issued: toISO(addDays(today, -18)), due: toISO(addDays(today, -4)), amount: 2490, status: "Overdue" },
    { id: "INV-2026-0138", client: "Vertex Apps", email: "ap@vertex.app", issued: toISO(addDays(today, -22)), due: toISO(addDays(today, -8)), amount: 12900, status: "Overdue" },
    { id: "INV-2026-0137", client: "Harbor GmbH", email: "billing@harbor.de", issued: toISO(addDays(today, -30)), due: toISO(addDays(today, -16)), amount: 4990, status: "Paid" },
    { id: "INV-2026-0136", client: "Meridian Africa", email: "finance@meridian.africa", issued: toISO(addDays(today, -34)), due: toISO(addDays(today, -20)), amount: 990, status: "Paid" },
    { id: "INV-2026-0135", client: "Summit Trade", email: "ap@summit.tr", issued: toISO(addDays(today, -38)), due: toISO(addDays(today, -24)), amount: 2490, status: "Draft" },
    { id: "INV-2026-0134", client: "Cobalt Systems", email: "billing@cobalt.fr", issued: toISO(addDays(today, -44)), due: toISO(addDays(today, -30)), amount: 7490, status: "Paid" },
    { id: "INV-2026-0133", client: "Kumo K.K.", email: "ap@kumo.jp", issued: toISO(addDays(today, -52)), due: toISO(addDays(today, -38)), amount: 3490, status: "Paid" },
  ];

  var activities = [
    { user: "Olivia Bennett", action: "approved", target: "invoice INV-2026-0142", time: "8 minutes ago", type: "success", icon: "check-circle" },
    { user: "Marcus Chen", action: "exported", target: "Q4 revenue report", time: "26 minutes ago", type: "info", icon: "download" },
    { user: "Sara Hoffmann", action: "updated", target: "brand guidelines document", time: "1 hour ago", type: "primary", icon: "edit" },
    { user: "Diego Alvarez", action: "resolved", target: "ticket #4821", time: "2 hours ago", type: "success", icon: "check" },
    { user: "Tom Becker", action: "deployed", target: "api-gateway v2.4", time: "3 hours ago", type: "info", icon: "upload" },
    { user: "Amina Yusuf", action: "was suspended", target: "by an administrator", time: "5 hours ago", type: "danger", icon: "alert-circle" },
    { user: "Hana Sato", action: "created", target: "new support macro", time: "Yesterday", type: "primary", icon: "plus" },
    { user: "Lucas Moreau", action: "paid", target: "invoice INV-2026-0134", time: "Yesterday", type: "success", icon: "credit-card" },
    { user: "Priya Nair", action: "joined", target: "the Engineering team", time: "2 days ago", type: "info", icon: "user-plus" },
    { user: "Noah Williams", action: "uploaded", target: "6 files to Design", time: "2 days ago", type: "primary", icon: "upload" },
    { user: "Elif Demir", action: "changed", target: "role of Marcus Chen", time: "3 days ago", type: "warning", icon: "shield" },
    { user: "Alex Morgan", action: "rotated", target: "production API key", time: "3 days ago", type: "warning", icon: "key" },
  ];

  var notifications = [
    { title: "Payment received", text: "Northwind Co. paid invoice INV-2026-0142 ($2,490).", time: "8 minutes ago", type: "success", icon: "check-circle", unread: true },
    { title: "Invoice overdue", text: "INV-2026-0138 from Vertex Apps is 8 days overdue.", time: "1 hour ago", type: "danger", icon: "alert-triangle", unread: true },
    { title: "New team member", text: "Priya Nair accepted the invitation to Engineering.", time: "3 hours ago", type: "info", icon: "user-plus", unread: true },
    { title: "Storage threshold", text: "File storage is at 78% of the current plan.", time: "5 hours ago", type: "warning", icon: "cloud", unread: true },
    { title: "Report ready", text: "Your Q4 revenue export is ready to download.", time: "Yesterday", type: "info", icon: "file-text", unread: false },
    { title: "API key rotated", text: "Production key was replaced by Alex Morgan.", time: "2 days ago", type: "warning", icon: "key", unread: false },
    { title: "Maintenance complete", text: "Scheduled maintenance finished with no incidents.", time: "3 days ago", type: "success", icon: "check-circle", unread: false },
  ];

  var emails = [
    {
      id: "e1",
      folder: "inbox",
      from: "Olivia Bennett",
      email: "olivia@northwind.co",
      subject: "Q1 renewal and seat count",
      preview: "Hi Alex, we would like to add 12 seats before the renewal date...",
      time: "9:42 AM",
      unread: true,
      starred: true,
      body: [
        "Hi Alex,",
        "We would like to add 12 seats before the renewal date and keep the current annual discount. Could you confirm the updated total and whether the change can start on the first of next month?",
        "I have attached our current seat list for reference. If everything looks right, we can sign the addendum this week.",
      ],
    },
    {
      id: "e2",
      folder: "inbox",
      from: "Marcus Chen",
      email: "marcus@lumen.dev",
      subject: "November revenue reconciliation",
      preview: "The numbers match after the refund adjustment. I flagged two...",
      time: "8:15 AM",
      unread: true,
      starred: false,
      body: [
        "Hi team,",
        "The numbers match after the refund adjustment. I flagged two transactions that need a second pair of eyes before we close the month.",
        "Full breakdown is in the shared finance sheet, tab November.",
      ],
    },
    {
      id: "e3",
      folder: "inbox",
      from: "Sara Hoffmann",
      email: "sara@kite.studio",
      subject: "Final brand assets",
      preview: "The updated logo pack is ready, including dark and light variants...",
      time: "Yesterday",
      unread: false,
      starred: true,
      body: [
        "Hello,",
        "The updated logo pack is ready, including dark and light variants, favicons and export presets for social.",
        "Let me know if you need a different folder structure for the handoff.",
      ],
    },
    {
      id: "e4",
      folder: "inbox",
      from: "Hana Sato",
      email: "hana@kumo.jp",
      subject: "Support SLA for December",
      preview: "We are on track for 94% within the first response target...",
      time: "Yesterday",
      unread: false,
      starred: false,
      body: [
        "Hi Alex,",
        "We are on track for 94% within the first response target. The two outliers were related to the weekend migration window.",
        "I will include the weekly chart in Monday's summary.",
      ],
    },
    {
      id: "e5",
      folder: "sent",
      from: "Alex Morgan",
      email: "alex.morgan@meridian.app",
      subject: "Re: Enterprise onboarding",
      preview: "Thanks for the call today. I have shared the onboarding checklist...",
      time: "Yesterday",
      unread: false,
      starred: false,
      body: [
        "Hi Priya,",
        "Thanks for the call today. I have shared the onboarding checklist with your team and booked the kickoff for Thursday.",
        "The sandbox will be ready by Wednesday evening.",
      ],
    },
    {
      id: "e6",
      folder: "sent",
      from: "Alex Morgan",
      email: "alex.morgan@meridian.app",
      subject: "December product update",
      preview: "This month we shipped saved views, faster exports and...",
      time: "2 days ago",
      unread: false,
      starred: false,
      body: [
        "Hello everyone,",
        "This month we shipped saved views, faster exports and a new audit log. The full changelog is available in the help center.",
        "Thanks for the continued feedback.",
      ],
    },
    {
      id: "e7",
      folder: "drafts",
      from: "Alex Morgan",
      email: "alex.morgan@meridian.app",
      subject: "Renewal terms",
      preview: "Draft: updated terms for the annual contract...",
      time: "2 days ago",
      unread: false,
      starred: false,
      body: ["Draft — updated terms for the annual contract."],
    },
    {
      id: "e8",
      folder: "archive",
      from: "Diego Alvarez",
      email: "diego@atlas.io",
      subject: "Incident postmortem",
      preview: "The gateway incident is fully resolved. Summary and actions...",
      time: "4 days ago",
      unread: false,
      starred: false,
      body: [
        "Hi all,",
        "The gateway incident is fully resolved. The postmortem includes the timeline, root cause and the follow-up actions with owners.",
        "No customer data was affected.",
      ],
    },
  ];

  var taskColumns = [
    {
      id: "backlog",
      title: "Backlog",
      tone: "muted",
      tasks: [
        { id: "t1", title: "Review pricing page copy", tag: "Marketing", priority: "Low", due: "Dec 12", comments: 2, assignee: "Sara Hoffmann" },
        { id: "t2", title: "Add CSV export to audit log", tag: "Engineering", priority: "Medium", due: "Dec 14", comments: 4, assignee: "Tom Becker" },
        { id: "t3", title: "Collect Q1 customer interviews", tag: "Research", priority: "Low", due: "Dec 18", comments: 1, assignee: "Olivia Bennett" },
      ],
    },
    {
      id: "progress",
      title: "In progress",
      tone: "warning",
      tasks: [
        { id: "t4", title: "Migrate billing webhooks", tag: "Engineering", priority: "High", due: "Dec 8", comments: 7, assignee: "Tom Becker" },
        { id: "t5", title: "Design onboarding checklist", tag: "Design", priority: "Medium", due: "Dec 9", comments: 3, assignee: "Sara Hoffmann" },
        { id: "t6", title: "Write December release notes", tag: "Docs", priority: "Medium", due: "Dec 10", comments: 2, assignee: "Priya Nair" },
      ],
    },
    {
      id: "review",
      title: "In review",
      tone: "info",
      tasks: [
        { id: "t7", title: "Security review of API keys", tag: "Security", priority: "High", due: "Dec 7", comments: 5, assignee: "Alex Morgan" },
        { id: "t8", title: "SLA dashboard prototype", tag: "Analytics", priority: "Medium", due: "Dec 11", comments: 2, assignee: "Marcus Chen" },
      ],
    },
    {
      id: "done",
      title: "Done",
      tone: "success",
      tasks: [
        { id: "t9", title: "Ship saved table views", tag: "Engineering", priority: "Medium", due: "Dec 3", comments: 6, assignee: "Tom Becker" },
        { id: "t10", title: "Update customer health score", tag: "Analytics", priority: "Low", due: "Dec 2", comments: 1, assignee: "Marcus Chen" },
        { id: "t11", title: "Refresh brand guidelines", tag: "Design", priority: "Low", due: "Nov 29", comments: 4, assignee: "Sara Hoffmann" },
      ],
    },
  ];

  var files = [
    { id: "f1", name: "Q4-revenue-report.pdf", type: "pdf", size: "2.4 MB", modified: "Today, 10:12", owner: "Marcus Chen", folder: "Finance" },
    { id: "f2", name: "brand-guidelines.pdf", type: "pdf", size: "8.1 MB", modified: "Yesterday", owner: "Sara Hoffmann", folder: "Design" },
    { id: "f3", name: "pricing-grid-2027.xlsx", type: "sheet", size: "184 KB", modified: "Yesterday", owner: "Olivia Bennett", folder: "Sales" },
    { id: "f4", name: "onboarding-checklist.docx", type: "doc", size: "96 KB", modified: "2 days ago", owner: "Priya Nair", folder: "Docs" },
    { id: "f5", name: "dashboard-hero.png", type: "img", size: "1.3 MB", modified: "2 days ago", owner: "Sara Hoffmann", folder: "Design" },
    { id: "f6", name: "api-migration-notes.md", type: "doc", size: "32 KB", modified: "3 days ago", owner: "Tom Becker", folder: "Engineering" },
    { id: "f7", name: "support-macros.zip", type: "zip", size: "4.7 MB", modified: "4 days ago", owner: "Hana Sato", folder: "Support" },
    { id: "f8", name: "contract-northwind.pdf", type: "pdf", size: "640 KB", modified: "5 days ago", owner: "Olivia Bennett", folder: "Finance" },
    { id: "f9", name: "release-notes-2.4.docx", type: "doc", size: "58 KB", modified: "6 days ago", owner: "Priya Nair", folder: "Docs" },
    { id: "f10", name: "team-offsite.jpg", type: "img", size: "3.2 MB", modified: "1 week ago", owner: "Alex Morgan", folder: "Design" },
  ];

  var folders = [
    { name: "Finance", files: 24, size: "128 MB" },
    { name: "Design", files: 86, size: "2.4 GB" },
    { name: "Engineering", files: 142, size: "4.1 GB" },
    { name: "Sales", files: 38, size: "312 MB" },
  ];

  var events = [
    { date: toISO(addDays(today, 0)), title: "Team standup", time: "09:30", tone: "primary" },
    { date: toISO(addDays(today, 0)), title: "Billing review", time: "14:00", tone: "success" },
    { date: toISO(addDays(today, 1)), title: "Northwind renewal call", time: "11:00", tone: "warning" },
    { date: toISO(addDays(today, 2)), title: "Design critique", time: "15:30", tone: "primary" },
    { date: toISO(addDays(today, 3)), title: "Release 2.4", time: "All day", tone: "danger" },
    { date: toISO(addDays(today, 6)), title: "Board meeting", time: "10:00", tone: "danger" },
    { date: toISO(addDays(today, 8)), title: "Security review", time: "13:00", tone: "warning" },
    { date: toISO(addDays(today, 11)), title: "Customer webinar", time: "16:00", tone: "success" },
    { date: toISO(addDays(today, 15)), title: "Quarterly planning", time: "09:00", tone: "primary" },
    { date: toISO(addDays(today, 19)), title: "Finance close", time: "17:00", tone: "warning" },
  ];

  var sessions = [
    { device: "MacBook Pro", meta: "Chrome · San Francisco, US", current: true, lastActive: "Active now", icon: "laptop" },
    { device: "iPhone 15", meta: "Safari · San Francisco, US", current: false, lastActive: "2 hours ago", icon: "smartphone" },
    { device: "Windows workstation", meta: "Edge · Austin, US", current: false, lastActive: "Yesterday", icon: "monitor" },
  ];

  var apiKeys = [
    { name: "Production", token: "mrd_live_8f3a...c91d", created: "Sep 14, 2026", lastUsed: "5 minutes ago" },
    { name: "Staging", token: "mrd_test_1b7e...44aa", created: "Oct 2, 2026", lastUsed: "Yesterday" },
    { name: "CI pipeline", token: "mrd_ci_93cd...0e21", created: "Nov 18, 2026", lastUsed: "3 days ago" },
  ];

  var auditLog = [
    { user: "Alex Morgan", action: "Rotated API key", target: "Production", ip: "192.168.1.24", time: "Today, 10:44", type: "warning", icon: "key" },
    { user: "Olivia Bennett", action: "Approved invoice", target: "INV-2026-0142", ip: "192.168.1.51", time: "Today, 10:12", type: "success", icon: "check-circle" },
    { user: "Marcus Chen", action: "Exported report", target: "Q4 revenue", ip: "192.168.1.18", time: "Today, 09:40", type: "info", icon: "download" },
    { user: "Sara Hoffmann", action: "Updated document", target: "brand-guidelines.pdf", ip: "192.168.1.33", time: "Today, 09:05", type: "primary", icon: "edit" },
    { user: "Tom Becker", action: "Deployed release", target: "api-gateway v2.4", ip: "10.0.4.12", time: "Yesterday, 18:22", type: "info", icon: "upload" },
    { user: "Amina Yusuf", action: "Failed sign-in", target: "3 attempts", ip: "203.0.113.9", time: "Yesterday, 16:10", type: "danger", icon: "alert-circle" },
    { user: "Hana Sato", action: "Created macro", target: "refund-flow", ip: "192.168.1.72", time: "Yesterday, 14:48", type: "primary", icon: "plus" },
    { user: "Lucas Moreau", action: "Paid invoice", target: "INV-2026-0134", ip: "198.51.100.7", time: "Yesterday, 11:31", type: "success", icon: "credit-card" },
    { user: "Priya Nair", action: "Accepted invite", target: "Engineering", ip: "192.168.1.90", time: "2 days ago", type: "info", icon: "user-plus" },
    { user: "Elif Demir", action: "Changed role", target: "Marcus Chen", ip: "192.168.1.44", time: "3 days ago", type: "warning", icon: "shield" },
    { user: "Alex Morgan", action: "Updated settings", target: "Security policy", ip: "192.168.1.24", time: "3 days ago", type: "primary", icon: "settings" },
    { user: "Noah Williams", action: "Uploaded files", target: "Design (6 files)", ip: "192.168.1.66", time: "4 days ago", type: "primary", icon: "upload" },
  ];

  window.MeridianData = {
    today: today,
    addDays: addDays,
    toISO: toISO,
    money: money,
    number: number,
    formatDate: formatDate,
    formatShortDate: formatShortDate,
    formatLongDate: formatLongDate,
    formatMonth: formatMonth,
    initials: initials,
    statusTone: statusTone,
    kpis: kpis,
    goals: goals,
    revenueSeries: revenueSeries,
    trafficSeries: trafficSeries,
    weeklyOrders: weeklyOrders,
    orders: orders,
    users: users,
    invoices: invoices,
    activities: activities,
    notifications: notifications,
    emails: emails,
    taskColumns: taskColumns,
    files: files,
    folders: folders,
    events: events,
    sessions: sessions,
    apiKeys: apiKeys,
    auditLog: auditLog,
    user: {
      name: "Alex Morgan",
      role: "Administrator",
      email: "alex.morgan@meridian.app",
      phone: "+1 (415) 555-0132",
      location: "San Francisco, US",
      joined: toISO(addDays(today, -420)),
      bio: "Operations lead focused on billing, access control and internal reporting. I keep the admin side of Meridian calm and predictable.",
      skills: [
        { name: "Billing operations", value: 92 },
        { name: "Access control", value: 84 },
        { name: "Data analysis", value: 76 },
        { name: "Team management", value: 88 },
      ],
    },
  };
})();
