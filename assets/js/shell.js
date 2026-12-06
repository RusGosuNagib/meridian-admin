/* ============================================================
   Meridian Admin — shared sidebar + topbar
   Every page only contains its content; the shell is injected
   once here, so navigation stays consistent across the template.
   ============================================================ */
(function () {
  "use strict";

  var icons = window.MeridianIcons;
  var data = window.MeridianData || {};

  var NAV = [
    {
      label: "Overview",
      items: [
        { id: "dashboard", label: "Dashboard", icon: "grid", href: "index.html" },
      ],
    },
    {
      label: "Workspace",
      items: [
        { id: "tables", label: "Tables", icon: "table", href: "tables.html" },
        { id: "charts", label: "Charts", icon: "bar-chart", href: "charts.html" },
        { id: "forms", label: "Forms", icon: "file-text", href: "forms.html" },
        { id: "components", label: "Components", icon: "layers", href: "components.html" },
      ],
    },
    {
      label: "Management",
      items: [
        { id: "users", label: "Users", icon: "users", href: "users.html" },
        { id: "invoices", label: "Invoices", icon: "credit-card", href: "invoices.html" },
        { id: "calendar", label: "Calendar", icon: "calendar", href: "calendar.html" },
        { id: "mail", label: "Mail", icon: "mail", href: "mail.html" },
        { id: "board", label: "Task board", icon: "columns", href: "board.html" },
        { id: "files", label: "Files", icon: "folder", href: "files.html" },
      ],
    },
    {
      label: "System",
      items: [
        { id: "activity", label: "Activity", icon: "activity", href: "activity.html" },
        {
          id: "notifications",
          label: "Notifications",
          icon: "bell",
          href: "notifications.html",
          badge: true,
        },
        { id: "settings", label: "Settings", icon: "settings", href: "settings.html" },
        { id: "pages", label: "All pages", icon: "list", href: "pages.html" },
      ],
    },
  ];

  var PAGE_META = {
    dashboard: "Dashboard",
    tables: "Tables",
    charts: "Charts",
    forms: "Forms",
    components: "Components",
    profile: "Profile",
    users: "Users",
    user: "User details",
    invoices: "Invoices",
    invoice: "Invoice",
    calendar: "Calendar",
    mail: "Mail",
    board: "Task board",
    files: "Files",
    settings: "Settings",
    activity: "Activity",
    notifications: "Notifications",
    pages: "All pages",
    blank: "Blank page",
  };

  var ALIASES = {
    user: "users",
    invoice: "invoices",
  };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function currentPage() {
    return document.body.getAttribute("data-page") || "dashboard";
  }

  function unreadCount() {
    var list = data.notifications || [];
    return list.filter(function (item) {
      return item.unread;
    }).length;
  }

  function buildSidebar() {
    var page = currentPage();
    var active = ALIASES[page] || page;
    var unread = unreadCount();

    var html = "";
    html +=
      '<a class="sidebar__brand" href="index.html" aria-label="Meridian Admin home">' +
      '<span class="brand-mark">' +
      icons.get("logo", 18) +
      "</span>" +
      '<span class="brand-text"><strong>Meridian</strong><small>Admin</small></span>' +
      "</a>";

    html += '<nav class="sidebar__nav" aria-label="Main navigation">';

    NAV.forEach(function (section) {
      html += '<div class="nav-section">';
      html += '<div class="nav-section__label">' + esc(section.label) + "</div>";
      html += '<ul class="nav-list">';
      section.items.forEach(function (item) {
        var isActive = item.id === active;
        var badge = "";
        if (item.badge && unread > 0) {
          badge =
            '<span class="nav-item__badge" aria-label="' +
            unread +
            ' unread">' +
            unread +
            "</span>";
        }
        html +=
          "<li>" +
          '<a class="nav-item' +
          (isActive ? " is-active" : "") +
          '" href="' +
          item.href +
          '"' +
          (isActive ? ' aria-current="page"' : "") +
          ' title="' +
          esc(item.label) +
          '">' +
          icons.get(item.icon, 18) +
          "<span>" +
          esc(item.label) +
          "</span>" +
          badge +
          "</a>" +
          "</li>";
      });
      html += "</ul></div>";
    });

    html += "</nav>";

    var user = data.user || { name: "Alex Morgan", role: "Administrator" };
    html +=
      '<div class="sidebar__footer">' +
      '<a class="sidebar__user" href="profile.html">' +
      '<span class="avatar avatar--sm">' +
      esc(data.initials ? data.initials(user.name) : "AM") +
      "</span>" +
      '<span class="sidebar__user-meta"><strong>' +
      esc(user.name) +
      "</strong><span>" +
      esc(user.role) +
      "</span></span>" +
      "</a></div>";

    return html;
  }

  function buildTopbar() {
    var page = currentPage();
    var label = PAGE_META[page] || "Dashboard";
    var unread = unreadCount();
    var notifications = (data.notifications || []).slice(0, 4);
    var user = data.user || { name: "Alex Morgan", role: "Administrator", email: "" };
    var initials = data.initials ? data.initials(user.name) : "AM";

    var html = "";
    html +=
      '<button class="icon-button" type="button" data-sidebar-toggle ' +
      'aria-label="Toggle sidebar" title="Toggle sidebar">' +
      icons.get("menu", 18) +
      "</button>";

    html +=
      '<ol class="breadcrumb">' +
      '<li><a href="index.html">Meridian</a></li>' +
      '<li aria-current="page">' +
      esc(label) +
      "</li>" +
      "</ol>";

    html +=
      '<div class="topbar__search">' +
      icons.get("search", 15) +
      '<input type="search" id="global-search" placeholder="Search pages…" ' +
      'aria-label="Search pages" autocomplete="off">' +
      "</div>";

    html += '<div class="topbar__right">';

    html +=
      '<button class="icon-button" type="button" data-theme-toggle ' +
      'aria-label="Toggle color theme" title="Toggle theme">' +
      icons.get("sun", 18) +
      "</button>";

    html += '<div class="dropdown">';
    html +=
      '<button class="icon-button" type="button" data-dropdown-toggle ' +
      'aria-haspopup="true" aria-expanded="false" aria-label="Notifications">' +
      icons.get("bell", 18) +
      (unread ? '<span class="icon-button__dot"></span>' : "") +
      "</button>";
    html += '<div class="dropdown__menu dropdown__menu--wide" role="menu">';
    html +=
      '<div class="dropdown__header">Notifications' +
      (unread
        ? ' <span class="badge badge--primary">' + unread + " new</span>"
        : "") +
      "</div>";
    notifications.forEach(function (item) {
      html +=
        '<a class="notif' +
        (item.unread ? " is-unread" : "") +
        '" href="notifications.html" role="menuitem">' +
        '<span class="notif__dot"></span>' +
        '<span class="notif__body"><p>' +
        esc(item.title) +
        "</p><time>" +
        esc(item.time) +
        "</time></span>" +
        "</a>";
    });
    html += '<div class="dropdown__divider"></div>';
    html +=
      '<a class="dropdown__item" href="notifications.html">' +
      icons.get("bell", 16) +
      "View all notifications" +
      "</a>";
    html += "</div></div>";

    html += '<div class="dropdown">';
    html +=
      '<button class="topbar__user" type="button" data-dropdown-toggle ' +
      'aria-haspopup="true" aria-expanded="false">' +
      '<span class="avatar avatar--sm">' +
      esc(initials) +
      "</span>" +
      '<span class="topbar__user-meta"><strong>' +
      esc(user.name) +
      "</strong><span>" +
      esc(user.role) +
      "</span></span>" +
      icons.get("chevron-down", 14) +
      "</button>";
    html += '<div class="dropdown__menu" role="menu">';
    html +=
      '<div class="dropdown__header">Signed in as ' +
      esc(user.email || user.name) +
      "</div>";
    html +=
      '<a class="dropdown__item" href="profile.html" role="menuitem">' +
      icons.get("user", 16) +
      "My profile</a>";
    html +=
      '<a class="dropdown__item" href="settings.html" role="menuitem">' +
      icons.get("settings", 16) +
      "Account settings</a>";
    html +=
      '<a class="dropdown__item" href="pages.html" role="menuitem">' +
      icons.get("list", 16) +
      "All pages</a>";
    html += '<div class="dropdown__divider"></div>';
    html +=
      '<a class="dropdown__item" href="login.html" role="menuitem">' +
      icons.get("log-out", 16) +
      "Sign out</a>";
    html += "</div></div>";

    html += "</div>";

    return html;
  }

  function mountBackdrop() {
    if (document.querySelector(".sidebar-backdrop")) {
      return;
    }
    var backdrop = document.createElement("div");
    backdrop.className = "sidebar-backdrop";
    backdrop.setAttribute("data-sidebar-close", "");
    document.body.appendChild(backdrop);
  }

  function render() {
    var sidebar = document.getElementById("sidebar");
    var topbar = document.getElementById("topbar");

    if (sidebar) {
      sidebar.innerHTML = buildSidebar();
    }
    if (topbar) {
      topbar.innerHTML = buildTopbar();
    }

    mountBackdrop();

    if (icons) {
      icons.render(sidebar || document);
      icons.render(topbar || document);
    }
  }

  window.MeridianShell = { render: render, nav: NAV, pageMeta: PAGE_META };

  render();
})();
