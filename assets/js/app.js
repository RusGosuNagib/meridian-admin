/* ============================================================
   Meridian Admin — shared behavior
   Theme, shell interactions, tables, charts and page renderers.
   ============================================================ */
(function () {
  "use strict";

  var D = window.MeridianData || {};
  var I = window.MeridianIcons;
  var THEME = window.MeridianTheme;

  var COLLAPSE_KEY = "meridian.sidebar";

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setText(selector, value) {
    var node = $(selector);
    if (node) {
      node.textContent = value;
    }
  }

  function setAll(selector, value) {
    $$(selector).forEach(function (node) {
      node.textContent = value;
    });
  }

  function badge(label, tone) {
    var cls = "badge";
    if (tone && tone !== "neutral") {
      cls += " badge--" + tone;
    }
    return '<span class="' + cls + '">' + esc(label) + "</span>";
  }

  function statusBadge(status) {
    return badge(status, D.statusTone ? D.statusTone(status) : "neutral");
  }

  function avatar(name, tone, size) {
    return (
      '<span class="avatar' +
      (tone ? " avatar--" + tone : "") +
      (size ? " avatar--" + size : "") +
      '">' +
      esc(D.initials ? D.initials(name) : name) +
      "</span>"
    );
  }

  // ----------------------------------------------------------
  // Theme
  // ----------------------------------------------------------

  function updateThemeButtons() {
    var theme = THEME ? THEME.getTheme() : "light";
    var mode = THEME ? THEME.getMode() : "light";

    $$("[data-theme-toggle]").forEach(function (button) {
      button.innerHTML = I
        ? I.get(theme === "dark" ? "sun" : "moon", 18)
        : "";
      button.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
      button.setAttribute(
        "title",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    });

    $$("[data-theme-option]").forEach(function (option) {
      option.classList.toggle(
        "is-active",
        option.getAttribute("data-theme-option") === mode
      );
    });
  }

  function initTheme() {
    if (!THEME) {
      return;
    }
    document.addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-theme-toggle]");
      if (toggle) {
        THEME.toggle();
        return;
      }
      var option = event.target.closest("[data-theme-option]");
      if (option) {
        THEME.set(option.getAttribute("data-theme-option"));
      }
    });

    document.addEventListener("meridian:themechange", function () {
      updateThemeButtons();
      renderCharts();
    });

    updateThemeButtons();
  }

  // ----------------------------------------------------------
  // Sidebar
  // ----------------------------------------------------------

  function isMobile() {
    return window.matchMedia("(max-width: 960px)").matches;
  }

  function initSidebar() {
    var preference = $("[data-collapse-preference]");

    function syncPreference() {
      if (preference) {
        preference.checked = document.body.classList.contains("is-collapsed");
      }
    }

    function saveCollapsed(collapsed) {
      try {
        localStorage.setItem(
          COLLAPSE_KEY,
          collapsed ? "collapsed" : "expanded"
        );
      } catch (error) {
        /* ignore */
      }
    }

    try {
      if (localStorage.getItem(COLLAPSE_KEY) === "collapsed" && !isMobile()) {
        document.body.classList.add("is-collapsed");
      }
    } catch (error) {
      /* ignore */
    }
    syncPreference();

    if (preference) {
      preference.addEventListener("change", function () {
        document.body.classList.toggle("is-collapsed", preference.checked);
        saveCollapsed(preference.checked);
      });
    }

    document.addEventListener("click", function (event) {
      if (event.target.closest("[data-sidebar-toggle]")) {
        if (isMobile()) {
          document.body.classList.toggle("is-sidebar-open");
        } else {
          var collapsed = document.body.classList.toggle("is-collapsed");
          saveCollapsed(collapsed);
          syncPreference();
        }
        return;
      }

      if (event.target.closest("[data-sidebar-close]")) {
        document.body.classList.remove("is-sidebar-open");
        return;
      }

      if (event.target.closest(".sidebar__nav a") && isMobile()) {
        document.body.classList.remove("is-sidebar-open");
      }
    });

    window.addEventListener("resize", function () {
      if (!isMobile()) {
        document.body.classList.remove("is-sidebar-open");
      }
    });
  }

  // ----------------------------------------------------------
  // Dropdowns
  // ----------------------------------------------------------

  function closeDropdowns(except) {
    $$(".dropdown.is-open").forEach(function (dropdown) {
      if (dropdown !== except) {
        dropdown.classList.remove("is-open");
        var button = $("[data-dropdown-toggle]", dropdown);
        if (button) {
          button.setAttribute("aria-expanded", "false");
        }
      }
    });
  }

  function initDropdowns() {
    document.addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-dropdown-toggle]");
      if (toggle) {
        event.preventDefault();
        var dropdown = toggle.closest(".dropdown");
        var wasOpen = dropdown.classList.contains("is-open");
        closeDropdowns(dropdown);
        dropdown.classList.toggle("is-open", !wasOpen);
        toggle.setAttribute("aria-expanded", wasOpen ? "false" : "true");
        return;
      }

      if (!event.target.closest(".dropdown__menu")) {
        closeDropdowns();
      }
    });
  }

  // ----------------------------------------------------------
  // Modals
  // ----------------------------------------------------------

  var lastFocused = null;

  function openModal(id) {
    var modal =
      typeof id === "string" ? document.getElementById(id) : id;
    if (!modal) {
      return;
    }
    lastFocused = document.activeElement;
    modal.classList.add("is-open");
    modal.removeAttribute("aria-hidden");
    document.body.style.overflow = "hidden";

    var focusable = modal.querySelector(
      "input, select, textarea, button, a[href]"
    );
    if (focusable) {
      focusable.focus();
    }
  }

  function closeModal(modal) {
    if (!modal) {
      return;
    }
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");

    var open = $$(".modal.is-open");
    if (!open.length) {
      document.body.style.overflow = "";
    }
    if (lastFocused && lastFocused.focus) {
      lastFocused.focus();
    }
  }

  function initModals() {
    document.addEventListener("click", function (event) {
      var opener = event.target.closest("[data-modal-open]");
      if (opener) {
        event.preventDefault();
        openModal(opener.getAttribute("data-modal-open"));
        return;
      }

      var closer = event.target.closest("[data-modal-close]");
      if (closer) {
        closeModal(closer.closest(".modal"));
        return;
      }

      if (event.target.classList.contains("modal")) {
        closeModal(event.target);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        var openModals = $$(".modal.is-open");
        if (openModals.length) {
          closeModal(openModals[openModals.length - 1]);
        }
        closeDropdowns();
      }

      if (event.key === "Tab") {
        var modal = $(".modal.is-open");
        if (!modal) {
          return;
        }
        var focusable = $$(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          modal
        ).filter(function (node) {
          return node.offsetParent !== null;
        });
        if (!focusable.length) {
          return;
        }
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  // ----------------------------------------------------------
  // Toasts
  // ----------------------------------------------------------

  var TOAST_ICONS = {
    success: "check-circle",
    danger: "alert-circle",
    warning: "alert-triangle",
    info: "info",
  };

  function toast(title, message, type, timeout) {
    var stack = $(".toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }

    var kind = type || "info";
    var el = document.createElement("div");
    el.className = "toast toast--" + kind;
    el.setAttribute("role", "status");
    el.innerHTML =
      (I ? I.get(TOAST_ICONS[kind] || "info", 17) : "") +
      '<div class="toast__body"><strong>' +
      esc(title) +
      "</strong>" +
      (message ? esc(message) : "") +
      "</div>" +
      '<button class="toast__close" type="button" aria-label="Dismiss">' +
      (I ? I.get("x", 14) : "×") +
      "</button>";

    stack.appendChild(el);

    var remove = function () {
      if (!el.parentNode) {
        return;
      }
      el.style.opacity = "0";
      el.style.transform = "translateY(6px)";
      el.style.transition = "opacity .16s ease, transform .16s ease";
      window.setTimeout(function () {
        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }
      }, 170);
    };

    $(".toast__close", el).addEventListener("click", remove);
    window.setTimeout(remove, timeout || 4200);
  }

  // ----------------------------------------------------------
  // Tabs
  // ----------------------------------------------------------

  function initTabs() {
    $$("[data-tabs]").forEach(function (root) {
      var buttons = $$("[data-tab]", root);
      if (!buttons.length) {
        return;
      }

      function activate(id) {
        buttons.forEach(function (button) {
          var active = button.getAttribute("data-tab") === id;
          button.classList.toggle("is-active", active);
          button.setAttribute("aria-selected", active ? "true" : "false");
        });
        $$("[data-panel]", root).forEach(function (panel) {
          var active = panel.getAttribute("data-panel") === id;
          panel.classList.toggle("is-active", active);
          panel.hidden = !active;
        });
      }

      buttons.forEach(function (button) {
        button.addEventListener("click", function () {
          activate(button.getAttribute("data-tab"));
        });
      });

      var initial =
        buttons.filter(function (button) {
          return button.classList.contains("is-active");
        })[0] || buttons[0];
      activate(initial.getAttribute("data-tab"));
    });
  }

  // ----------------------------------------------------------
  // Forms
  // ----------------------------------------------------------

  function initPasswordToggles() {
    document.addEventListener("click", function (event) {
      var button = event.target.closest("[data-password-toggle]");
      if (!button) {
        return;
      }
      var input = button
        .closest(".input-icon")
        .querySelector('input[type="password"], input[type="text"]');
      if (!input) {
        return;
      }
      var show = input.type === "password";
      input.type = show ? "text" : "password";
      button.innerHTML = I ? I.get(show ? "eye-off" : "eye", 16) : "";
      button.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
  }

  function validateForm(form) {
    var valid = true;
    var firstInvalid = null;

    $$("input, select, textarea", form).forEach(function (control) {
      var field = control.closest(".field");
      var isRequired = control.hasAttribute("required");
      var value = (control.value || "").trim();
      var failed = false;
      var message = "";

      if (isRequired && (control.type === "checkbox" ? !control.checked : !value)) {
        failed = true;
        message = control.getAttribute("data-required-message") || "This field is required.";
      } else if (value && control.getAttribute("data-validate-email") !== null) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          failed = true;
          message = "Enter a valid email address.";
        }
      } else if (value && control.getAttribute("data-min")) {
        var min = Number(control.getAttribute("data-min"));
        if (value.length < min) {
          failed = true;
          message = "Use at least " + min + " characters.";
        }
      }

      if (failed) {
        valid = false;
        control.classList.add("is-invalid");
        if (field) {
          field.classList.add("has-error");
          var error = $(".field__error", field);
          if (error) {
            error.textContent = control.getAttribute("data-error") || message;
          }
        }
        if (!firstInvalid) {
          firstInvalid = control;
        }
      } else {
        control.classList.remove("is-invalid");
        if (field) {
          field.classList.remove("has-error");
        }
      }
    });

    if (!valid && firstInvalid) {
      firstInvalid.focus();
    }
    return valid;
  }

  function initForms() {
    $$("form[data-validate]").forEach(function (form) {
      form.noValidate = true;
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!validateForm(form)) {
          return;
        }

        var message = form.getAttribute("data-success") || "Changes saved.";
        var type = form.getAttribute("data-success-type") || "success";
        toast("Done", message, type);

        if (form.hasAttribute("data-reset")) {
          form.reset();
        }

        if (form.hasAttribute("data-close-modal")) {
          closeModal(form.closest(".modal"));
        }

        var redirect = form.getAttribute("data-redirect");
        if (redirect) {
          window.setTimeout(function () {
            window.location.href = redirect;
          }, 650);
        }
      });

      form.addEventListener("input", function (event) {
        var control = event.target;
        if (!control.classList) {
          return;
        }
        if (control.classList.contains("is-invalid")) {
          control.classList.remove("is-invalid");
          var field = control.closest(".field");
          if (field) {
            field.classList.remove("has-error");
          }
        }
      });
    });
  }

  function initCopy() {
    document.addEventListener("click", function (event) {
      var button = event.target.closest("[data-copy]");
      if (!button) {
        return;
      }
      var value = button.getAttribute("data-copy");
      if (!value) {
        var target = button.getAttribute("data-copy-target");
        var node = target ? $(target) : null;
        value = node ? node.textContent : "";
      }
      if (navigator.clipboard && value) {
        navigator.clipboard.writeText(value).then(
          function () {
            toast("Copied", "Value copied to the clipboard.", "success", 2200);
          },
          function () {
            toast("Copy failed", "Clipboard access is not available.", "danger");
          }
        );
      }
    });
  }

  // ----------------------------------------------------------
  // Generic actions
  // ----------------------------------------------------------

  function initActions() {
    document.addEventListener("click", function (event) {
      var control = event.target.closest("[data-action]");
      if (!control) {
        return;
      }
      var action = control.getAttribute("data-action");

      if (action === "toast") {
        event.preventDefault();
        toast(
          control.getAttribute("data-toast-title") || "Demo action",
          control.getAttribute("data-toast") || "This control is wired as a demo.",
          control.getAttribute("data-toast-type") || "info"
        );
      } else if (action === "print") {
        event.preventDefault();
        window.print();
      } else if (action === "logout") {
        event.preventDefault();
        window.location.href = "login.html";
      } else if (action === "mark-all-read") {
        event.preventDefault();
        (D.notifications || []).forEach(function (item) {
          item.unread = false;
        });
        renderNotifications();
        refreshShell();
        toast("All caught up", "Every notification is marked as read.", "success");
      } else if (action === "focus-search") {
        event.preventDefault();
        var search = $("#global-search");
        if (search) {
          search.focus();
        }
      }

      closeDropdowns();
    });
  }

  // ----------------------------------------------------------
  // Global search (page finder)
  // ----------------------------------------------------------

  function initSearch() {
    var input = $("#global-search");
    if (!input || !window.MeridianShell) {
      return;
    }
    if (input.getAttribute("data-search-ready") === "1") {
      return;
    }
    input.setAttribute("data-search-ready", "1");

    var wrap = input.closest(".topbar__search");
    var pop = document.createElement("div");
    pop.className = "search-pop";
    pop.hidden = true;
    wrap.appendChild(pop);

    var items = [];
    (window.MeridianShell.nav || []).forEach(function (section) {
      section.items.forEach(function (item) {
        items.push(item);
      });
    });

    var results = [];
    var active = 0;

    function close() {
      pop.hidden = true;
      input.setAttribute("aria-expanded", "false");
    }

    function paintActive() {
      $$(".search-pop__item", pop).forEach(function (el, index) {
        el.classList.toggle("is-active", index === active);
      });
    }

    function draw() {
      var query = input.value.trim().toLowerCase();
      if (!query) {
        close();
        return;
      }
      results = items
        .filter(function (item) {
          return item.label.toLowerCase().indexOf(query) !== -1;
        })
        .slice(0, 8);
      active = Math.min(active, Math.max(results.length - 1, 0));

      if (!results.length) {
        pop.innerHTML = '<div class="search-pop__empty">No pages found</div>';
        pop.hidden = false;
        input.setAttribute("aria-expanded", "true");
        return;
      }

      pop.innerHTML = results
        .map(function (item, index) {
          return (
            '<a class="search-pop__item' +
            (index === active ? " is-active" : "") +
            '" href="' +
            item.href +
            '">' +
            I.get(item.icon, 15) +
            "<span>" +
            esc(item.label) +
            "</span></a>"
          );
        })
        .join("");
      pop.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }

    input.addEventListener("input", function () {
      active = 0;
      draw();
    });
    input.addEventListener("focus", draw);

    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        input.value = "";
        close();
        input.blur();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        active = Math.min(active + 1, results.length - 1);
        paintActive();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        active = Math.max(active - 1, 0);
        paintActive();
      } else if (event.key === "Enter") {
        if (results[active]) {
          event.preventDefault();
          window.location.href = results[active].href;
        }
      }
    });

    document.addEventListener("click", function (event) {
      if (!event.target.closest(".topbar__search")) {
        close();
      }
    });
  }

  // ----------------------------------------------------------
  // Generic client-side data table
  // ----------------------------------------------------------

  function initTable(root) {
    var table = $("[data-table]", root);
    if (!table || table.getAttribute("data-ready") === "1") {
      return;
    }
    table.setAttribute("data-ready", "1");

    var tbody = table.tBodies[0];
    var rows = Array.prototype.slice.call(tbody.rows);
    var search = $("[data-table-search]", root);
    var filters = $$("[data-table-filter]", root);
    var sizeSelect = $("[data-page-size]", root);
    var pagination = $("[data-pagination]", root);
    var info = $("[data-table-info]", root);
    var selectAll = $("[data-table-select-all]", root);

    var state = {
      page: 1,
      size: sizeSelect ? Number(sizeSelect.value) || 10 : 10,
      query: "",
      sortIndex: -1,
      sortType: "text",
      sortDir: 1,
    };

    if (sizeSelect && sizeSelect.value === "all") {
      state.size = Infinity;
    }

    function cellValue(row, index) {
      var cell = row.cells[index];
      if (!cell) {
        return "";
      }
      var explicit = cell.getAttribute("data-value");
      return explicit !== null ? explicit : cell.textContent.trim();
    }

    function visibleRows() {
      var query = state.query.toLowerCase();
      var list = rows.filter(function (row) {
        if (query && row.textContent.toLowerCase().indexOf(query) === -1) {
          return false;
        }
        return filters.every(function (select) {
          var value = select.value;
          if (!value || value === "all") {
            return true;
          }
          var key = select.getAttribute("data-filter-key") || "status";
          return String(row.getAttribute("data-" + key) || "")
            .toLowerCase()
            .indexOf(value.toLowerCase()) !== -1;
        });
      });

      if (state.sortIndex >= 0) {
        list.sort(function (a, b) {
          var av = cellValue(a, state.sortIndex);
          var bv = cellValue(b, state.sortIndex);
          var result;
          if (state.sortType === "number") {
            result =
              Number(String(av).replace(/[^0-9.-]/g, "")) -
              Number(String(bv).replace(/[^0-9.-]/g, ""));
          } else if (state.sortType === "date") {
            result = new Date(av) - new Date(bv);
          } else {
            result = String(av).localeCompare(String(bv));
          }
          return result * state.sortDir;
        });
      }
      return list;
    }

    function pageButton(label, page, opts) {
      var options = opts || {};
      var classes =
        "page-btn" + (options.active ? " is-active" : "");
      return (
        '<button type="button" class="' +
        classes +
        '" data-page="' +
        page +
        '"' +
        (options.disabled ? " disabled" : "") +
        (options.label ? ' aria-label="' + options.label + '"' : "") +
        ">" +
        label +
        "</button>"
      );
    }

    function renderPagination(pages) {
      if (!pagination) {
        return;
      }
      if (pages <= 1) {
        pagination.innerHTML = "";
        return;
      }

      var html = pageButton(
        I.get("chevron-left", 15),
        state.page - 1,
        { disabled: state.page === 1, label: "Previous page" }
      );

      var start = Math.max(1, state.page - 2);
      var end = Math.min(pages, start + 4);
      start = Math.max(1, end - 4);

      if (start > 1) {
        html += pageButton("1", 1);
        if (start > 2) {
          html += '<span class="page-btn" aria-hidden="true">…</span>';
        }
      }
      for (var page = start; page <= end; page += 1) {
        html += pageButton(String(page), page, { active: page === state.page });
      }
      if (end < pages) {
        if (end < pages - 1) {
          html += '<span class="page-btn" aria-hidden="true">…</span>';
        }
        html += pageButton(String(pages), pages);
      }

      html += pageButton(
        I.get("chevron-right", 15),
        state.page + 1,
        { disabled: state.page === pages, label: "Next page" }
      );

      pagination.innerHTML = html;
    }

    function apply() {
      var list = visibleRows();
      var pages = Math.max(1, Math.ceil(list.length / state.size));
      state.page = Math.min(state.page, pages);
      var start = (state.page - 1) * state.size;
      var pageRows = list.slice(start, start + state.size);

      rows.forEach(function (row) {
        row.hidden = true;
      });
      pageRows.forEach(function (row) {
        row.hidden = false;
      });

      if (info) {
        if (!list.length) {
          info.textContent = "No matching entries";
        } else {
          info.textContent =
            "Showing " +
            (start + 1) +
            "–" +
            Math.min(start + state.size, list.length) +
            " of " +
            list.length;
        }
      }

      renderPagination(pages);

      if (selectAll) {
        var boxes = pageRows
          .map(function (row) {
            return $('input[type="checkbox"]', row);
          })
          .filter(Boolean);
        var checked = boxes.filter(function (box) {
          return box.checked;
        }).length;
        selectAll.checked = boxes.length > 0 && checked === boxes.length;
        selectAll.indeterminate = checked > 0 && checked < boxes.length;
      }
    }

    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value;
        state.page = 1;
        apply();
      });
    }

    filters.forEach(function (select) {
      select.addEventListener("change", function () {
        state.page = 1;
        apply();
      });
    });

    if (sizeSelect) {
      sizeSelect.addEventListener("change", function () {
        state.size =
          sizeSelect.value === "all" ? Infinity : Number(sizeSelect.value) || 10;
        state.page = 1;
        apply();
      });
    }

    if (pagination) {
      pagination.addEventListener("click", function (event) {
        var button = event.target.closest("[data-page]");
        if (!button || button.disabled) {
          return;
        }
        state.page = Number(button.getAttribute("data-page"));
        apply();
      });
    }

    if (selectAll) {
      selectAll.addEventListener("change", function () {
        $$("tbody input[type='checkbox']", table).forEach(function (box) {
          if (!box.closest("tr").hidden) {
            box.checked = selectAll.checked;
          }
        });
        selectAll.indeterminate = false;
      });
    }

    var headers = Array.prototype.slice.call(table.tHead.rows[0].cells);
    headers.forEach(function (header, index) {
      if (!header.hasAttribute("data-sort-key")) {
        return;
      }
      header.classList.add("is-sortable");
      header.setAttribute("tabindex", "0");
      header.setAttribute("role", "button");

      var indicator = document.createElement("span");
      indicator.className = "sort-ind";
      indicator.setAttribute("aria-hidden", "true");
      header.appendChild(indicator);

      function sort() {
        if (state.sortIndex === index) {
          state.sortDir *= -1;
        } else {
          state.sortIndex = index;
          state.sortDir = 1;
        }
        state.sortType = header.getAttribute("data-sort-type") || "text";
        headers.forEach(function (other) {
          var otherIndicator = $(".sort-ind", other);
          if (otherIndicator) {
            otherIndicator.textContent = "";
          }
        });
        indicator.textContent = state.sortDir > 0 ? "▲" : "▼";
        apply();
      }

      header.addEventListener("click", sort);
      header.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          sort();
        }
      });
    });

    apply();
  }

  function initTables() {
    $$("[data-table-root]").forEach(initTable);
  }

  function initProgress() {
    window.setTimeout(function () {
      $$(".progress__bar[data-value]").forEach(function (bar) {
        var value = Number(bar.getAttribute("data-value")) || 0;
        bar.style.width = Math.max(0, Math.min(100, value)) + "%";
      });
    }, 60);
  }

  // ----------------------------------------------------------
  // Charts (dependency-free SVG)
  // ----------------------------------------------------------

  var chartId = 0;

  function colors() {
    var style = getComputedStyle(document.documentElement);
    return {
      primary: style.getPropertyValue("--primary").trim() || "#2563eb",
      success: style.getPropertyValue("--success").trim() || "#15803d",
      warning: style.getPropertyValue("--warning").trim() || "#b45309",
      danger: style.getPropertyValue("--danger").trim() || "#b91c1c",
      info: style.getPropertyValue("--info").trim() || "#0369a1",
      text: style.getPropertyValue("--text-2").trim() || "#4b5563",
      muted: style.getPropertyValue("--muted").trim() || "#687385",
      border: style.getPropertyValue("--border").trim() || "#dfe4ea",
      surface: style.getPropertyValue("--surface").trim() || "#ffffff",
    };
  }

  function compact(value) {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    }
    if (value >= 1000) {
      return (value / 1000).toFixed(0) + "k";
    }
    return String(Math.round(value));
  }

  function lineChart(config, palette, height) {
    var labels = config.labels || [];
    var series = config.series || [];
    var width = 640;
    var chartHeight = height || 250;
    var pad = { left: 46, right: 14, top: 14, bottom: 28 };
    var plotWidth = width - pad.left - pad.right;
    var plotHeight = chartHeight - pad.top - pad.bottom;

    var maxValue = 0;
    series.forEach(function (item) {
      item.values.forEach(function (value) {
        maxValue = Math.max(maxValue, value);
      });
    });
    var step = Math.pow(10, Math.floor(Math.log(maxValue || 1) / Math.LN10));
    var niceMax = Math.ceil(maxValue / step / 2) * step * 2;
    if (niceMax < maxValue) {
      niceMax = maxValue;
    }

    function x(index) {
      if (labels.length <= 1) {
        return pad.left + plotWidth / 2;
      }
      return pad.left + (index * plotWidth) / (labels.length - 1);
    }

    function y(value) {
      return pad.top + plotHeight * (1 - value / niceMax);
    }

    var colorList = [
      palette.primary,
      palette.warning,
      palette.success,
      palette.info,
    ];

    var svg =
      '<svg viewBox="0 0 ' +
      width +
      " " +
      chartHeight +
      '" role="img" aria-label="' +
      esc(config.title || "Line chart") +
      '">';

    for (var tick = 0; tick <= 4; tick += 1) {
      var tickValue = (niceMax / 4) * tick;
      var tickY = y(tickValue);
      svg +=
        '<line x1="' +
        pad.left +
        '" x2="' +
        (width - pad.right) +
        '" y1="' +
        tickY +
        '" y2="' +
        tickY +
        '" stroke="' +
        palette.border +
        '" stroke-width="1" stroke-dasharray="' +
        (tick === 0 ? "0" : "3 4") +
        '"/>';
      svg +=
        '<text x="' +
        (pad.left - 8) +
        '" y="' +
        (tickY + 3) +
        '" text-anchor="end" font-size="10" fill="' +
        palette.muted +
        '">' +
        compact(tickValue) +
        "</text>";
    }

    labels.forEach(function (label, index) {
      if (labels.length > 8 && index % 2 !== 0 && index !== labels.length - 1) {
        return;
      }
      svg +=
        '<text x="' +
        x(index) +
        '" y="' +
        (chartHeight - 8) +
        '" text-anchor="middle" font-size="10" fill="' +
        palette.muted +
        '">' +
        esc(label) +
        "</text>";
    });

    series.forEach(function (item, seriesIndex) {
      var stroke = item.color || colorList[seriesIndex % colorList.length];
      var path = "";
      var area =
        "M " + x(0) + " " + (pad.top + plotHeight) + " L ";
      item.values.forEach(function (value, index) {
        path += (index === 0 ? "M " : "L ") + x(index) + " " + y(value) + " ";
      });
      area += path.replace(/^M /, "") + " L " + x(item.values.length - 1) + " " + (pad.top + plotHeight) + " Z";

      if (item.fill !== false) {
        svg +=
          '<path d="' +
          area +
          '" fill="' +
          stroke +
          '" opacity="0.08"/>';
      }
      svg +=
        '<path d="' +
        path +
        '" fill="none" stroke="' +
        stroke +
        '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';

      item.values.forEach(function (value, index) {
        svg +=
          '<circle cx="' +
          x(index) +
          '" cy="' +
          y(value) +
          '" r="3" fill="' +
          palette.surface +
          '" stroke="' +
          stroke +
          '" stroke-width="2">' +
          "<title>" +
          esc(labels[index] || "") +
          ": " +
          esc(config.format ? config.format(value) : compact(value)) +
          "</title></circle>";
      });
    });

    svg += "</svg>";
    return svg;
  }

  function barChart(config, palette, height) {
    var labels = config.labels || [];
    var values = config.values || [];
    var width = 640;
    var chartHeight = height || 250;
    var pad = { left: 40, right: 14, top: 14, bottom: 28 };
    var plotWidth = width - pad.left - pad.right;
    var plotHeight = chartHeight - pad.top - pad.bottom;
    var maxValue = Math.max.apply(null, values.concat([1]));
    var step = Math.pow(10, Math.floor(Math.log(maxValue) / Math.LN10));
    var niceMax = Math.ceil(maxValue / step / 2) * step * 2;
    var slot = plotWidth / values.length;
    var barWidth = Math.min(34, slot * 0.55);

    var svg =
      '<svg viewBox="0 0 ' +
      width +
      " " +
      chartHeight +
      '" role="img" aria-label="' +
      esc(config.title || "Bar chart") +
      '">';

    for (var tick = 0; tick <= 4; tick += 1) {
      var tickValue = (niceMax / 4) * tick;
      var tickY = pad.top + plotHeight * (1 - tickValue / niceMax);
      svg +=
        '<line x1="' +
        pad.left +
        '" x2="' +
        (width - pad.right) +
        '" y1="' +
        tickY +
        '" y2="' +
        tickY +
        '" stroke="' +
        palette.border +
        '" stroke-dasharray="' +
        (tick === 0 ? "0" : "3 4") +
        '"/>';
      svg +=
        '<text x="' +
        (pad.left - 8) +
        '" y="' +
        (tickY + 3) +
        '" text-anchor="end" font-size="10" fill="' +
        palette.muted +
        '">' +
        compact(tickValue) +
        "</text>";
    }

    values.forEach(function (value, index) {
      var barHeight = plotHeight * (value / niceMax);
      var xPos = pad.left + slot * index + (slot - barWidth) / 2;
      var yPos = pad.top + plotHeight - barHeight;
      svg +=
        '<rect x="' +
        xPos +
        '" y="' +
        yPos +
        '" width="' +
        barWidth +
        '" height="' +
        barHeight +
        '" rx="3" fill="' +
        palette.primary +
        '">' +
        "<title>" +
        esc(labels[index] || "") +
        ": " +
        esc(config.format ? config.format(value) : compact(value)) +
        "</title></rect>";
      svg +=
        '<text x="' +
        (xPos + barWidth / 2) +
        '" y="' +
        (chartHeight - 8) +
        '" text-anchor="middle" font-size="10" fill="' +
        palette.muted +
        '">' +
        esc(labels[index] || "") +
        "</text>";
    });

    svg += "</svg>";
    return svg;
  }

  function donutChart(config, palette, height) {
    var size = height || 230;
    var width = 640;
    var cx = 110;
    var cy = size / 2;
    var radius = Math.min(74, size / 2 - 18);
    var stroke = 26;
    var circumference = 2 * Math.PI * radius;
    var total = 0;
    var colorList = [
      palette.primary,
      palette.success,
      palette.warning,
      palette.info,
      palette.danger,
    ];

    (config.items || []).forEach(function (item) {
      total += item.value;
    });
    total = total || 1;

    var svg =
      '<svg viewBox="0 0 ' +
      width +
      " " +
      size +
      '" role="img" aria-label="' +
      esc(config.title || "Donut chart") +
      '">';
    svg +=
      '<circle cx="' +
      cx +
      '" cy="' +
      cy +
      '" r="' +
      radius +
      '" fill="none" stroke="' +
      palette.border +
      '" stroke-width="' +
      stroke +
      '"/>';

    var offset = 0;
    var legend = "";
    (config.items || []).forEach(function (item, index) {
      var fraction = item.value / total;
      var length = Math.max(fraction * circumference - 4, 2);
      var color = colorList[index % colorList.length];
      svg +=
        '<circle cx="' +
        cx +
        '" cy="' +
        cy +
        '" r="' +
        radius +
        '" fill="none" stroke="' +
        color +
        '" stroke-width="' +
        stroke +
        '" stroke-dasharray="' +
        length +
        " " +
        (circumference - length) +
        '" stroke-dashoffset="' +
        -offset +
        '" transform="rotate(-90 ' +
        cx +
        " " +
        cy +
        ')">' +
        "<title>" +
        esc(item.label) +
        ": " +
        item.value +
        "%</title></circle>";
      offset += fraction * circumference;
      legend +=
        '<span class="chart-legend__item"><span class="chart-legend__swatch" style="background:' +
        color +
        '"></span>' +
        esc(item.label) +
        " · " +
        item.value +
        "%</span>";
    });

    svg +=
      '<text x="' +
      cx +
      '" y="' +
      (cy - 2) +
      '" text-anchor="middle" font-size="22" font-weight="700" fill="' +
      palette.text +
      '">100%</text>';
    svg +=
      '<text x="' +
      cx +
      '" y="' +
      (cy + 17) +
      '" text-anchor="middle" font-size="10" fill="' +
      palette.muted +
      '">traffic mix</text>';
    svg += "</svg>";
    svg += '<div class="chart-legend">' + legend + "</div>";
    return svg;
  }

  function sparkChart(values, palette) {
    var width = 140;
    var height = 42;
    var max = Math.max.apply(null, values.concat([1]));
    var min = Math.min.apply(null, values);
    var range = max - min || 1;
    var points = values.map(function (value, index) {
      var x = (index * width) / Math.max(values.length - 1, 1);
      var y = height - ((value - min) / range) * (height - 6) - 3;
      return [x, y];
    });
    var path = points
      .map(function (point, index) {
        return (index === 0 ? "M " : "L ") + point[0] + " " + point[1];
      })
      .join(" ");
    var area =
      path +
      " L " +
      width +
      " " +
      height +
      " L 0 " +
      height +
      " Z";

    return (
      '<svg viewBox="0 0 ' +
      width +
      " " +
      height +
      '" role="img" aria-label="Trend sparkline">' +
      '<path d="' +
      area +
      '" fill="' +
      palette.primary +
      '" opacity="0.1"/>' +
      '<path d="' +
      path +
      '" fill="none" stroke="' +
      palette.primary +
      '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  function chartConfig(el) {
    var key = el.getAttribute("data-chart");
    if (key === "spark") {
      var values = (el.getAttribute("data-values") || "")
        .split(",")
        .map(function (value) {
          return Number(value) || 0;
        });
      return { type: "spark", values: values };
    }

    var sets = {
      revenue: {
        type: "line",
        title: "Revenue versus expenses",
        labels: D.revenueSeries ? D.revenueSeries.labels : [],
        series: [
          {
            name: "Revenue",
            color: null,
            values: D.revenueSeries ? D.revenueSeries.revenue : [],
            format: function (value) {
              return D.money ? D.money(value) : value;
            },
          },
          {
            name: "Expenses",
            values: D.revenueSeries ? D.revenueSeries.expenses : [],
            fill: false,
            format: function (value) {
              return D.money ? D.money(value) : value;
            },
          },
        ],
      },
      traffic: {
        type: "donut",
        title: "Traffic sources",
        items: D.trafficSeries || [],
      },
      weekly: {
        type: "bar",
        title: "Orders this week",
        labels: D.weeklyOrders ? D.weeklyOrders.labels : [],
        values: D.weeklyOrders ? D.weeklyOrders.values : [],
      },
      signups: {
        type: "bar",
        title: "New signups",
        labels: ["W1", "W2", "W3", "W4", "W5", "W6"],
        values: [124, 168, 142, 199, 231, 208],
      },
      retention: {
        type: "line",
        title: "Retention",
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        series: [{ name: "Retention", values: [72, 74, 73, 78, 81, 84] }],
      },
    };

    var config = sets[key];
    if (!config) {
      return null;
    }
    var copy = {};
    Object.keys(config).forEach(function (name) {
      copy[name] = config[name];
    });
    copy.type = el.getAttribute("data-chart-type") || config.type;
    return copy;
  }

  function renderChart(el) {
    var config = chartConfig(el);
    if (!config) {
      return;
    }
    var palette = colors();
    var height = Number(el.getAttribute("data-chart-height")) || 250;
    chartId += 1;

    if (config.type === "donut") {
      el.innerHTML = donutChart(config, palette, height);
    } else if (config.type === "bar") {
      el.innerHTML = barChart(config, palette, height);
    } else if (config.type === "spark") {
      el.innerHTML = sparkChart(config.values, palette);
    } else {
      el.innerHTML = lineChart(config, palette, height);
    }

    el.setAttribute("data-chart-id", String(chartId));
  }

  function renderCharts() {
    $$("[data-chart]").forEach(renderChart);
  }

  // ----------------------------------------------------------
  // Dashboard
  // ----------------------------------------------------------

  function kpiValue(kpi) {
    if (kpi.format === "money") {
      return D.money(kpi.value);
    }
    if (kpi.format === "percent") {
      return Number(kpi.value).toFixed(1) + "%";
    }
    return D.number(kpi.value);
  }

  function statCard(kpi) {
    var down = kpi.trend === "down";
    var tone =
      kpi.tone === "success" || kpi.tone === "warning" || kpi.tone === "danger"
        ? " stat__icon--" + kpi.tone
        : "";
    return (
      '<article class="stat">' +
      '<div class="stat__top"><span class="stat__label">' +
      esc(kpi.label) +
      '</span><span class="stat__icon' +
      tone +
      '">' +
      I.get(kpi.icon, 18) +
      "</span></div>" +
      '<span class="stat__value">' +
      esc(kpiValue(kpi)) +
      "</span>" +
      '<span class="stat__meta"><span class="stat__delta' +
      (down ? " is-down" : "") +
      '">' +
      I.get(down ? "trending-down" : "trending-up", 13) +
      (down ? "−" : "+") +
      Math.abs(kpi.delta).toFixed(1) +
      "%</span><span>" +
      esc(kpi.note) +
      "</span></span>" +
      "</article>"
    );
  }

  function orderRow(order) {
    return (
      "<tr>" +
      '<td class="cell-strong cell-nowrap">' +
      esc(order.id) +
      "</td>" +
      "<td><div class=\"user-cell\">" +
      avatar(order.customer, "slate", "sm") +
      '<span class="user-cell__meta"><strong>' +
      esc(order.customer) +
      "</strong><span>" +
      esc(order.email) +
      "</span></span></div></td>" +
      "<td>" +
      esc(order.product) +
      "</td>" +
      '<td class="cell-strong cell-nowrap text-right">' +
      D.money(order.amount) +
      "</td>" +
      "<td>" +
      statusBadge(order.status) +
      "</td>" +
      '<td class="cell-nowrap text-muted">' +
      D.formatShortDate(order.date) +
      "</td>" +
      "</tr>"
    );
  }

  function activityItem(activity) {
    var tone =
      activity.type && activity.type !== "primary"
        ? " activity-item__icon--" + activity.type
        : "";
    return (
      '<li class="activity-item">' +
      '<span class="activity-item__icon' +
      tone +
      '">' +
      I.get(activity.icon || "activity", 15) +
      "</span>" +
      '<div class="activity-item__body"><p><strong>' +
      esc(activity.user) +
      "</strong> " +
      esc(activity.action) +
      " <strong>" +
      esc(activity.target) +
      "</strong></p><time>" +
      esc(activity.time) +
      "</time></div></li>"
    );
  }

  function goalRow(goal) {
    return (
      '<div class="goal-row"><span class="goal-row__label">' +
      esc(goal.label) +
      '</span><div class="progress"><div class="progress__bar progress__bar--' +
      (goal.tone || "primary") +
      '" data-value="' +
      goal.value +
      '"></div></div><span class="goal-row__value">' +
      goal.value +
      "%</span></div>"
    );
  }

  function renderDashboard() {
    var kpis = $("#kpi-grid");
    if (kpis && D.kpis) {
      kpis.innerHTML = D.kpis.map(statCard).join("");
    }

    var orders = $("#orders-body");
    if (orders && D.orders) {
      orders.innerHTML = D.orders.map(orderRow).join("");
    }

    var activity = $("#activity-list");
    if (activity && D.activities) {
      activity.innerHTML = D.activities.slice(0, 6).map(activityItem).join("");
    }

    var goals = $("#goals-list");
    if (goals && D.goals) {
      goals.innerHTML = D.goals.map(goalRow).join("");
    }

    var firstName = $("[data-user-first-name]");
    if (firstName && D.user) {
      firstName.textContent = D.user.name.split(" ")[0];
    }
  }

  // ----------------------------------------------------------
  // Tables page
  // ----------------------------------------------------------

  function renderTablesPage() {
    var body = $("#demo-table-body");
    if (!body || !D.users) {
      return;
    }

    body.innerHTML = D.users
      .map(function (user) {
        return (
          '<tr data-status="' +
          esc(user.status.toLowerCase()) +
          '" data-role="' +
          esc(user.role.toLowerCase()) +
          '">' +
          '<td class="table-check"><input type="checkbox" aria-label="Select ' +
          esc(user.name) +
          '"></td>' +
          "<td>" +
          '<a class="user-cell" href="user.html?id=' +
          user.id +
          '">' +
          avatar(user.name, user.color, "sm") +
          '<span class="user-cell__meta"><strong>' +
          esc(user.name) +
          "</strong><span>" +
          esc(user.email) +
          "</span></span></a></td>" +
          "<td>" +
          esc(user.role) +
          "</td>" +
          "<td>" +
          esc(user.team) +
          "</td>" +
          "<td>" +
          statusBadge(user.status) +
          "</td>" +
          '<td class="cell-nowrap text-muted">' +
          D.formatShortDate(user.joined) +
          "</td>" +
          '<td class="cell-nowrap text-muted">' +
          esc(user.lastActive) +
          "</td>" +
          '<td class="cell-actions"><div class="table-actions">' +
          '<a class="btn btn--ghost btn--icon btn--sm" href="user.html?id=' +
          user.id +
          '" aria-label="View ' +
          esc(user.name) +
          '" title="View profile">' +
          I.get("eye", 14) +
          "</a>" +
          '<button class="btn btn--ghost btn--icon btn--sm" type="button" data-action="toast" data-toast-title="Demo action" data-toast="User editing is not connected in this template." aria-label="Edit ' +
          esc(user.name) +
          '" title="Edit user">' +
          I.get("edit", 14) +
          "</button>" +
          '<button class="btn btn--ghost btn--icon btn--sm" type="button" data-action="toast" data-toast-title="Demo action" data-toast-type="warning" data-toast="Suspension flow is a demo." aria-label="Remove ' +
          esc(user.name) +
          '" title="Remove user">' +
          I.get("trash", 14) +
          "</button></div></td>" +
          "</tr>"
        );
      })
      .join("");
  }

  // ----------------------------------------------------------
  // Users
  // ----------------------------------------------------------

  function renderUsers() {
    if (!D.users) {
      return;
    }

    var stats = $("#user-stats");
    if (stats) {
      var active = D.users.filter(function (user) {
        return user.status === "Active";
      }).length;
      var invited = D.users.filter(function (user) {
        return user.status === "Invited";
      }).length;
      var suspended = D.users.filter(function (user) {
        return user.status === "Suspended";
      }).length;
      var items = [
        { label: "Total users", value: D.users.length, icon: "users", tone: "" },
        { label: "Active", value: active, icon: "check-circle", tone: "success" },
        { label: "Invited", value: invited, icon: "user-plus", tone: "warning" },
        { label: "Suspended", value: suspended, icon: "alert-circle", tone: "danger" },
      ];
      stats.innerHTML = items
        .map(function (item) {
          return (
            '<article class="stat">' +
            '<div class="stat__top"><span class="stat__label">' +
            esc(item.label) +
            '</span><span class="stat__icon' +
            (item.tone ? " stat__icon--" + item.tone : "") +
            '">' +
            I.get(item.icon, 18) +
            "</span></div>" +
            '<span class="stat__value">' +
            item.value +
            "</span>" +
            '<span class="stat__meta"><span class="text-muted">in this workspace</span></span>' +
            "</article>"
          );
        })
        .join("");
    }

    var body = $("#users-body");
    if (!body) {
      return;
    }

    body.innerHTML = D.users
      .map(function (user) {
        return (
          '<tr data-status="' +
          esc(user.status.toLowerCase()) +
          '" data-role="' +
          esc(user.role.toLowerCase()) +
          '">' +
          "<td>" +
          '<a class="user-cell" href="user.html?id=' +
          user.id +
          '">' +
          avatar(user.name, user.color) +
          '<span class="user-cell__meta"><strong>' +
          esc(user.name) +
          "</strong><span>" +
          esc(user.email) +
          "</span></span></a></td>" +
          "<td>" +
          esc(user.role) +
          "</td>" +
          "<td>" +
          esc(user.team) +
          "</td>" +
          "<td>" +
          statusBadge(user.status) +
          "</td>" +
          '<td class="cell-nowrap text-muted">' +
          D.formatShortDate(user.joined) +
          "</td>" +
          '<td class="cell-nowrap text-muted">' +
          esc(user.lastActive) +
          "</td>" +
          '<td class="cell-actions"><div class="table-actions">' +
          '<a class="btn btn--ghost btn--icon btn--sm" href="user.html?id=' +
          user.id +
          '" aria-label="View ' +
          esc(user.name) +
          '" title="View profile">' +
          I.get("eye", 14) +
          "</a>" +
          '<button class="btn btn--ghost btn--icon btn--sm" type="button" data-action="toast" data-toast-title="Demo action" data-toast="Editing users is a demo action." aria-label="Edit ' +
          esc(user.name) +
          '" title="Edit user">' +
          I.get("edit", 14) +
          "</button>" +
          '<button class="btn btn--ghost btn--icon btn--sm" type="button" data-action="toast" data-toast-title="Demo action" data-toast-type="warning" data-toast="Suspension flow is a demo action." aria-label="Suspend ' +
          esc(user.name) +
          '" title="Suspend user">' +
          I.get("trash", 14) +
          "</button></div></td>" +
          "</tr>"
        );
      })
      .join("");
  }

  // ----------------------------------------------------------
  // User detail
  // ----------------------------------------------------------

  function renderUserDetail() {
    if (!D.users) {
      return;
    }
    var id = new URLSearchParams(window.location.search).get("id");
    var user =
      D.users.filter(function (item) {
        return item.id === id;
      })[0] || D.users[0];

    var nameNodes = $$("[data-detail-name]");
    nameNodes.forEach(function (node) {
      node.textContent = user.name;
    });
    setAll("[data-detail-email]", user.email);
    setAll("[data-detail-role]", user.role);
    setAll("[data-detail-team]", user.team);
    setAll("[data-detail-joined]", D.formatDate(user.joined));
    setAll("[data-detail-last]", user.lastActive);
    setText("[data-detail-id]", user.id.toUpperCase());

    var avatarNode = $("[data-detail-avatar]");
    if (avatarNode) {
      avatarNode.className =
        "avatar avatar--xl avatar--" + (user.color || "slate");
      avatarNode.textContent = D.initials(user.name);
    }

    var statusNode = $("[data-detail-status]");
    if (statusNode) {
      $$("[data-detail-status]").forEach(function (node) {
        node.innerHTML = statusBadge(user.status);
      });
    }

    var skillNames = ["Billing operations", "Access control", "Data analysis", "Team management"];
    var skillValues = [88, 92, 74, 81];

    var skills = $("#user-skills");
    if (skills) {
      skills.innerHTML = skillNames
        .map(function (name, index) {
          return (
            '<div class="skill-row"><div class="skill-row__top"><span>' +
            esc(name) +
            "</span><strong>" +
            skillValues[index] +
            '%</strong></div><div class="progress progress--sm"><div class="progress__bar" data-value="' +
            skillValues[index] +
            '"></div></div></div>'
          );
        })
        .join("");
    }

    var activity = $("#user-activity");
    if (activity) {
      var own = D.activities.filter(function (item) {
        return item.user === user.name;
      });
      var list = own.length ? own : D.activities.slice(0, 4);
      activity.innerHTML = list.map(activityItem).join("");
    }

    var sessions = $("#user-sessions");
    if (sessions && D.sessions) {
      sessions.innerHTML = D.sessions
        .map(function (session) {
          return (
            '<div class="session-row">' +
            '<span class="session-row__icon">' +
            I.get(session.icon, 16) +
            "</span>" +
            '<div class="session-row__body"><strong>' +
            esc(session.device) +
            (session.current
              ? ' <span class="badge badge--success">Current</span>'
              : "") +
            "</strong><span>" +
            esc(session.meta) +
            " · " +
            esc(session.lastActive) +
            "</span></div></div>"
          );
        })
        .join("");
    }
  }

  // ----------------------------------------------------------
  // Invoices
  // ----------------------------------------------------------

  function invoiceRow(invoice) {
    return (
      "<tr data-status=\"" +
      esc(invoice.status.toLowerCase()) +
      "\" data-client=\"" +
      esc(invoice.client.toLowerCase()) +
      "\">" +
      '<td class="cell-strong cell-nowrap"><a href="invoice.html?id=' +
      encodeURIComponent(invoice.id) +
      '">' +
      esc(invoice.id) +
      "</a></td>" +
      "<td><strong class=\"text-2\">" +
      esc(invoice.client) +
      "</strong><div class=\"text-xs text-muted\">" +
      esc(invoice.email) +
      "</div></td>" +
      '<td class="cell-nowrap text-muted">' +
      D.formatShortDate(invoice.issued) +
      "</td>" +
      '<td class="cell-nowrap text-muted">' +
      D.formatShortDate(invoice.due) +
      "</td>" +
      '<td class="cell-strong cell-nowrap text-right">' +
      D.money(invoice.amount) +
      "</td>" +
      "<td>" +
      statusBadge(invoice.status) +
      "</td>" +
      '<td class="cell-actions"><div class="table-actions">' +
      '<a class="btn btn--ghost btn--icon btn--sm" href="invoice.html?id=' +
      encodeURIComponent(invoice.id) +
      '" aria-label="View ' +
      esc(invoice.id) +
      '" title="View invoice">' +
      I.get("eye", 14) +
      "</a>" +
      '<button class="btn btn--ghost btn--icon btn--sm" type="button" data-action="toast" data-toast-title="Demo action" data-toast="Sending invoices is not connected." aria-label="Send ' +
      esc(invoice.id) +
      '" title="Send by email">' +
      I.get("send", 14) +
      "</button>" +
      '<button class="btn btn--ghost btn--icon btn--sm" type="button" data-action="toast" data-toast-title="Demo action" data-toast="PDF export is a demo action." aria-label="Download ' +
      esc(invoice.id) +
      '" title="Download PDF">' +
      I.get("download", 14) +
      "</button></div></td>" +
      "</tr>"
    );
  }

  function renderInvoices() {
    if (!D.invoices) {
      return;
    }

    var summary = $("#invoice-summary");
    if (summary) {
      var sum = function (list) {
        return list.reduce(function (total, invoice) {
          return total + invoice.amount;
        }, 0);
      };
      var paid = sum(
        D.invoices.filter(function (invoice) {
          return invoice.status === "Paid";
        })
      );
      var open = sum(
        D.invoices.filter(function (invoice) {
          return invoice.status === "Pending";
        })
      );
      var overdue = sum(
        D.invoices.filter(function (invoice) {
          return invoice.status === "Overdue";
        })
      );
      var billed = sum(
        D.invoices.filter(function (invoice) {
          return invoice.status !== "Draft";
        })
      );
      var cards = [
        { label: "Total billed", value: D.money(billed), icon: "credit-card", tone: "" },
        { label: "Paid", value: D.money(paid), icon: "check-circle", tone: "success" },
        { label: "Open", value: D.money(open), icon: "clock", tone: "warning" },
        { label: "Overdue", value: D.money(overdue), icon: "alert-triangle", tone: "danger" },
      ];
      summary.innerHTML = cards
        .map(function (card) {
          return (
            '<article class="stat">' +
            '<div class="stat__top"><span class="stat__label">' +
            esc(card.label) +
            '</span><span class="stat__icon' +
            (card.tone ? " stat__icon--" + card.tone : "") +
            '">' +
            I.get(card.icon, 18) +
            "</span></div>" +
            '<span class="stat__value">' +
            esc(card.value) +
            "</span>" +
            '<span class="stat__meta"><span class="text-muted">current period</span></span>' +
            "</article>"
          );
        })
        .join("");
    }

    var body = $("#invoices-body");
    if (body) {
      body.innerHTML = D.invoices.map(invoiceRow).join("");
    }
  }

  function renderInvoiceDetail() {
    if (!D.invoices) {
      return;
    }
    var id = new URLSearchParams(window.location.search).get("id");
    var invoice =
      D.invoices.filter(function (item) {
        return item.id === id;
      })[0] || D.invoices[0];

    setText("[data-invoice-number]", invoice.id);
    setText("[data-invoice-client]", invoice.client);
    setText("[data-invoice-email]", invoice.email);
    setText("[data-invoice-issued]", D.formatDate(invoice.issued));
    setText("[data-invoice-due]", D.formatDate(invoice.due));

    var statusNode = $("[data-invoice-status]");
    if (statusNode) {
      statusNode.innerHTML = statusBadge(invoice.status);
    }

    var amount = invoice.amount;
    var subtotal = Math.round((amount / 1.08) * 100) / 100;
    var tax = Math.round((amount - subtotal) * 100) / 100;
    var first = Math.round(subtotal * 0.6 * 100) / 100;
    var second = Math.round(subtotal * 0.25 * 100) / 100;
    var third = Math.round((subtotal - first - second) * 100) / 100;
    var items = [
      { name: "Platform subscription", detail: "Annual workspace licences", qty: 1, price: first },
      { name: "Onboarding & migration", detail: "Guided setup and data import", qty: 1, price: second },
      { name: "Priority support", detail: "Business hours response SLA", qty: 1, price: third },
    ];

    var itemsBody = $("#invoice-items");
    if (itemsBody) {
      itemsBody.innerHTML = items
        .map(function (item) {
          return (
            "<tr><td><strong class=\"text-2\">" +
            esc(item.name) +
            '</strong><div class="text-xs text-muted">' +
            esc(item.detail) +
            "</div></td>" +
            '<td class="text-center">' +
            item.qty +
            "</td>" +
            '<td class="text-right cell-nowrap">' +
            D.money(item.price, true) +
            "</td>" +
            '<td class="text-right cell-strong cell-nowrap">' +
            D.money(item.price * item.qty, true) +
            "</td></tr>"
          );
        })
        .join("");
    }

    setText("[data-invoice-subtotal]", D.money(subtotal, true));
    setText("[data-invoice-tax]", D.money(tax, true));
    setText("[data-invoice-total]", D.money(amount, true));
  }

  // ----------------------------------------------------------
  // Profile
  // ----------------------------------------------------------

  function renderProfile() {
    if (!D.user) {
      return;
    }
    setText("[data-profile-name]", D.user.name);
    setText("[data-profile-role]", D.user.role);
    setText("[data-profile-email]", D.user.email);
    setText("[data-profile-phone]", D.user.phone);
    setText("[data-profile-location]", D.user.location);
    setText("[data-profile-joined]", D.formatDate(D.user.joined));
    setText("[data-profile-bio]", D.user.bio);

    var avatarNode = $("[data-profile-avatar]");
    if (avatarNode) {
      avatarNode.textContent = D.initials(D.user.name);
    }

    var skills = $("#profile-skills");
    if (skills) {
      skills.innerHTML = D.user.skills
        .map(function (skill) {
          return (
            '<div class="skill-row"><div class="skill-row__top"><span>' +
            esc(skill.name) +
            "</span><strong>" +
            skill.value +
            '%</strong></div><div class="progress progress--sm"><div class="progress__bar" data-value="' +
            skill.value +
            '"></div></div></div>'
          );
        })
        .join("");
    }

    var sessions = $("#profile-sessions");
    if (sessions && D.sessions) {
      sessions.innerHTML = D.sessions
        .map(function (session) {
          return (
            '<div class="session-row">' +
            '<span class="session-row__icon">' +
            I.get(session.icon, 16) +
            "</span>" +
            '<div class="session-row__body"><strong>' +
            esc(session.device) +
            (session.current
              ? ' <span class="badge badge--success">Current</span>'
              : "") +
            "</strong><span>" +
            esc(session.meta) +
            " · " +
            esc(session.lastActive) +
            "</span></div>" +
            (session.current
              ? ""
              : '<button class="btn btn--sm btn--secondary" type="button" data-action="toast" data-toast-title="Demo action" data-toast="Session revocation is a demo action.">Revoke</button>') +
            "</div>"
          );
        })
        .join("");
    }

    var activity = $("#profile-activity");
    if (activity && D.activities) {
      activity.innerHTML = D.activities.slice(0, 5).map(activityItem).join("");
    }
  }

  // ----------------------------------------------------------
  // Calendar
  // ----------------------------------------------------------

  var calendarState = null;

  function calendarDate(year, month, day) {
    return new Date(year, month, day);
  }

  function renderCalendarGrid() {
    var grid = $("#calendar-grid");
    if (!grid || !calendarState) {
      return;
    }

    var year = calendarState.year;
    var month = calendarState.month;
    var today = D.today;
    var first = calendarDate(year, month, 1);
    var startOffset = first.getDay();
    var start = calendarDate(year, month, 1 - startOffset);
    var dows = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    var html = dows
      .map(function (day) {
        return '<div class="calendar-dow">' + day + "</div>";
      })
      .join("");

    for (var index = 0; index < 42; index += 1) {
      var date = D.addDays(start, index);
      var iso = D.toISO(date);
      var outside = date.getMonth() !== month;
      var isToday = iso === D.toISO(today);
      var dayEvents = (D.events || []).filter(function (event) {
        return event.date === iso;
      });

      html +=
        '<div class="calendar-day' +
        (outside ? " is-outside" : "") +
        (isToday ? " is-today" : "") +
        '" data-date="' +
        iso +
        '">' +
        '<span class="calendar-day__num">' +
        date.getDate() +
        "</span>";
      dayEvents.forEach(function (event) {
        html +=
          '<button type="button" class="calendar-event calendar-event--' +
          (event.tone || "primary") +
          '" data-event="' +
          esc(event.title) +
          '" data-event-time="' +
          esc(event.time) +
          '" data-event-date="' +
          iso +
          '">' +
          esc(event.title) +
          "</button>";
      });
      html += "</div>";
    }

    grid.innerHTML = html;
    setText("#calendar-label", D.formatMonth(first));

    var upcoming = $("#upcoming-list");
    if (upcoming) {
      var todayIso = D.toISO(today);
      var next = (D.events || [])
        .filter(function (event) {
          return event.date >= todayIso;
        })
        .sort(function (a, b) {
          return a.date.localeCompare(b.date);
        })
        .slice(0, 6);

      upcoming.innerHTML = next
        .map(function (event) {
          var date = new Date(event.date + "T00:00:00");
          return (
            '<div class="upcoming-item">' +
            '<div class="upcoming-item__date"><strong>' +
            date.getDate() +
            "</strong><span>" +
            date.toLocaleString("en-US", { month: "short" }) +
            "</span></div>" +
            '<div class="upcoming-item__body"><strong>' +
            esc(event.title) +
            "</strong><span>" +
            esc(event.time) +
            " · " +
            D.formatLongDate(event.date) +
            "</span></div></div>"
          );
        })
        .join("");
    }
  }

  function renderCalendarPage() {
    var grid = $("#calendar-grid");
    if (!grid) {
      return;
    }

    calendarState = {
      year: D.today.getFullYear(),
      month: D.today.getMonth(),
    };
    renderCalendarGrid();

    document.addEventListener("click", function (event) {
      var prev = event.target.closest("[data-calendar-prev]");
      var next = event.target.closest("[data-calendar-next]");
      var todayButton = event.target.closest("[data-calendar-today]");
      var eventButton = event.target.closest(".calendar-event");

      if (prev) {
        calendarState.month -= 1;
        if (calendarState.month < 0) {
          calendarState.month = 11;
          calendarState.year -= 1;
        }
        renderCalendarGrid();
      } else if (next) {
        calendarState.month += 1;
        if (calendarState.month > 11) {
          calendarState.month = 0;
          calendarState.year += 1;
        }
        renderCalendarGrid();
      } else if (todayButton) {
        calendarState.year = D.today.getFullYear();
        calendarState.month = D.today.getMonth();
        renderCalendarGrid();
      } else if (eventButton) {
        setText("#event-title", eventButton.getAttribute("data-event"));
        setText(
          "#event-meta",
          D.formatLongDate(eventButton.getAttribute("data-event-date")) +
            " · " +
            eventButton.getAttribute("data-event-time")
        );
        openModal("event-modal");
      }
    });
  }

  // ----------------------------------------------------------
  // Mail
  // ----------------------------------------------------------

  var mailState = { folder: "inbox", id: null, query: "" };

  function mailFolderCounts() {
    var counts = { inbox: 0, starred: 0, sent: 0, drafts: 0, archive: 0 };
    (D.emails || []).forEach(function (email) {
      if (email.unread && email.folder === "inbox") {
        counts.inbox += 1;
      }
      if (email.starred) {
        counts.starred += 1;
      }
      if (email.folder === "sent") {
        counts.sent += 1;
      }
      if (email.folder === "drafts") {
        counts.drafts += 1;
      }
      if (email.folder === "archive") {
        counts.archive += 1;
      }
    });
    return counts;
  }

  function mailsForFolder(folder) {
    var query = mailState.query;
    return (D.emails || []).filter(function (email) {
      var inFolder =
        folder === "starred" ? email.starred : email.folder === folder;
      if (!inFolder) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        (email.from + " " + email.subject + " " + email.preview)
          .toLowerCase()
          .indexOf(query) !== -1
      );
    });
  }

  function renderMail() {
    var list = $("#mail-list");
    if (!list || !D.emails) {
      return;
    }

    var counts = mailFolderCounts();
    var folders = [
      { id: "inbox", label: "Inbox", icon: "inbox", count: counts.inbox },
      { id: "starred", label: "Starred", icon: "star", count: counts.starred },
      { id: "sent", label: "Sent", icon: "send", count: counts.sent },
      { id: "drafts", label: "Drafts", icon: "file-text", count: counts.drafts },
      { id: "archive", label: "Archive", icon: "archive", count: counts.archive },
    ];

    var folderNav = $("#mail-folders");
    if (folderNav) {
      folderNav.innerHTML = folders
        .map(function (folder) {
          return (
            '<button type="button" class="mail-folder' +
            (mailState.folder === folder.id ? " is-active" : "") +
            '" data-mail-folder="' +
            folder.id +
            '">' +
            I.get(folder.icon, 15) +
            "<span>" +
            esc(folder.label) +
            "</span>" +
            (folder.count
              ? '<span class="mail-folder__count">' + folder.count + "</span>"
              : "") +
            "</button>"
          );
        })
        .join("");
    }

    var emails = mailsForFolder(mailState.folder);
    if (!mailState.id || !emails.some(function (email) { return email.id === mailState.id; })) {
      mailState.id = emails.length ? emails[0].id : null;
    }

    list.innerHTML = emails.length
      ? emails
          .map(function (email) {
            return (
              '<button type="button" class="mail-item' +
              (email.id === mailState.id ? " is-active" : "") +
              (email.unread ? " is-unread" : "") +
              '" data-mail-id="' +
              email.id +
              '">' +
              '<span class="mail-item__top"><span class="mail-item__from">' +
              esc(email.from) +
              '</span><span class="mail-item__time">' +
              esc(email.time) +
              "</span></span>" +
              '<span class="mail-item__subject">' +
              esc(email.subject) +
              '</span><span class="mail-item__preview">' +
              esc(email.preview) +
              "</span></button>"
            );
          })
          .join("")
      : '<div class="empty"><div class="empty__icon">' +
        I.get("inbox", 22) +
        "</div><h3>Nothing here</h3><p>This folder is empty.</p></div>";

    var reader = $("#mail-reader");
    if (reader) {
      var email = emails.filter(function (item) {
        return item.id === mailState.id;
      })[0];

      if (!email) {
        reader.innerHTML =
          '<div class="empty"><div class="empty__icon">' +
          I.get("mail", 22) +
          "</div><h3>Select a message</h3><p>Choose a conversation from the list.</p></div>";
      } else {
        email.unread = false;
        reader.innerHTML =
          '<div class="mail-reader__head">' +
          avatar(email.from, "slate") +
          '<div><h2>' +
          esc(email.subject) +
          '</h2><div class="mail-reader__meta">From <strong>' +
          esc(email.from) +
          "</strong> · " +
          esc(email.email) +
          " · " +
          esc(email.time) +
          '</div></div><div class="mail-reader__actions">' +
          '<button class="icon-button" type="button" data-action="toast" data-toast-title="Demo action" data-toast="Reply is a demo action." aria-label="Reply">' +
          I.get("reply", 17) +
          "</button>" +
          '<button class="icon-button" type="button" data-action="toast" data-toast-title="Demo action" data-toast="Archiving is a demo action." aria-label="Archive">' +
          I.get("archive", 17) +
          "</button>" +
          '<button class="icon-button" type="button" data-action="toast" data-toast-title="Demo action" data-toast-type="warning" data-toast="Deleting messages is a demo action." aria-label="Delete">' +
          I.get("trash", 17) +
          "</button></div></div>" +
          '<div class="mail-reader__body">' +
          email.body
            .map(function (paragraph) {
              return "<p>" + esc(paragraph) + "</p>";
            })
            .join("") +
          "</div>" +
          '<div class="mail-reader__reply">' +
          '<input class="input" type="text" placeholder="Quick reply…" aria-label="Quick reply">' +
          '<button class="btn btn--primary" type="button" data-action="toast" data-toast-title="Demo action" data-toast="Outgoing mail is not connected.">' +
          I.get("send", 15) +
          "Send</button></div>";
      }
    }

    var unread = (D.emails || []).filter(function (item) {
      return item.unread;
    }).length;
    setText("[data-mail-unread]", String(unread));
    var unreadLabel = $("[data-mail-unread-label]");
    if (unreadLabel) {
      unreadLabel.textContent = unread === 1 ? "unread message" : "unread messages";
    }
  }

  function renderMailPage() {
    if (!$("#mail-list")) {
      return;
    }
    renderMail();

    var search = $("#mail-search");
    if (search) {
      search.addEventListener("input", function () {
        mailState.query = search.value.trim().toLowerCase();
        mailState.id = null;
        renderMail();
      });
    }

    document.addEventListener("click", function (event) {
      var folder = event.target.closest("[data-mail-folder]");
      if (folder) {
        mailState.folder = folder.getAttribute("data-mail-folder");
        mailState.id = null;
        renderMail();
        return;
      }
      var item = event.target.closest("[data-mail-id]");
      if (item) {
        mailState.id = item.getAttribute("data-mail-id");
        renderMail();
      }
    });
  }

  // ----------------------------------------------------------
  // Task board
  // ----------------------------------------------------------

  var draggedTask = null;

  function priorityTone(priority) {
    if (priority === "High") {
      return "danger";
    }
    if (priority === "Medium") {
      return "warning";
    }
    return "neutral";
  }

  function renderBoard() {
    var board = $("#board");
    if (!board || !D.taskColumns) {
      return;
    }

    board.innerHTML = D.taskColumns
      .map(function (column) {
        var cards = column.tasks
          .map(function (task) {
            return (
              '<article class="task-card" draggable="true" data-task-id="' +
              task.id +
              '">' +
              '<div class="task-card__top"><span class="badge">' +
              esc(task.tag) +
              "</span>" +
              badge(task.priority, priorityTone(task.priority)) +
              "</div>" +
              '<div class="task-card__title">' +
              esc(task.title) +
              "</div>" +
              '<div class="task-card__meta">' +
              "<span>" +
              I.get("clock", 12) +
              esc(task.due) +
              "</span><span>" +
              I.get("message-square", 12) +
              task.comments +
              "</span>" +
              '<span class="ml-auto">' +
              avatar(task.assignee, "slate", "sm") +
              "</span></div></article>"
            );
          })
          .join("");

        return (
          '<section class="board-col" data-column="' +
          column.id +
          '">' +
          '<div class="board-col__head"><span class="dot dot--' +
          (column.tone === "muted" ? "muted" : column.tone) +
          '"></span><h3>' +
          esc(column.title) +
          '</h3><span class="board-col__count">' +
          column.tasks.length +
          '</span><button class="board-col__add" type="button" data-add-task="' +
          column.id +
          '" aria-label="Add task to ' +
          esc(column.title) +
          '">' +
          I.get("plus", 16) +
          "</button></div>" +
          (cards ||
            '<div class="board-col__empty">Drop tasks here</div>') +
          "</section>"
        );
      })
      .join("");
  }

  function moveTask(taskId, columnId) {
    var task = null;
    var from = null;
    D.taskColumns.forEach(function (column) {
      var index = column.tasks.findIndex(function (item) {
        return item.id === taskId;
      });
      if (index !== -1) {
        task = column.tasks[index];
        from = column;
      }
    });
    if (!task) {
      return;
    }
    var target = D.taskColumns.filter(function (column) {
      return column.id === columnId;
    })[0];
    if (!target || target === from) {
      return;
    }
    from.tasks = from.tasks.filter(function (item) {
      return item.id !== taskId;
    });
    target.tasks.unshift(task);
    renderBoard();
  }

  function renderBoardPage() {
    if (!$("#board")) {
      return;
    }
    renderBoard();

    document.addEventListener("dragstart", function (event) {
      var card = event.target.closest(".task-card");
      if (!card) {
        return;
      }
      draggedTask = card.getAttribute("data-task-id");
      card.classList.add("is-dragging");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", draggedTask);
      }
    });

    document.addEventListener("dragend", function (event) {
      var card = event.target.closest(".task-card");
      if (card) {
        card.classList.remove("is-dragging");
      }
      $$(".board-col.is-drag-over").forEach(function (column) {
        column.classList.remove("is-drag-over");
      });
      draggedTask = null;
    });

    document.addEventListener("dragover", function (event) {
      var column = event.target.closest(".board-col");
      if (!column) {
        return;
      }
      event.preventDefault();
      column.classList.add("is-drag-over");
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "move";
      }
    });

    document.addEventListener("dragleave", function (event) {
      var column = event.target.closest(".board-col");
      if (column && !column.contains(event.relatedTarget)) {
        column.classList.remove("is-drag-over");
      }
    });

    document.addEventListener("drop", function (event) {
      var column = event.target.closest(".board-col");
      if (!column) {
        return;
      }
      event.preventDefault();
      column.classList.remove("is-drag-over");
      var taskId =
        draggedTask ||
        (event.dataTransfer && event.dataTransfer.getData("text/plain"));
      if (taskId) {
        moveTask(taskId, column.getAttribute("data-column"));
      }
    });

    document.addEventListener("click", function (event) {
      var add = event.target.closest("[data-add-task]");
      if (!add) {
        return;
      }
      var field = $("#task-column");
      if (field) {
        field.value = add.getAttribute("data-add-task");
      }
      openModal("task-modal");
    });

    var taskForm = $("#task-form");
    if (taskForm) {
      taskForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!validateForm(taskForm)) {
          return;
        }
        var columnId = $("#task-column").value;
        var column = D.taskColumns.filter(function (item) {
          return item.id === columnId;
        })[0];
        if (!column) {
          return;
        }
        column.tasks.unshift({
          id: "t" + Date.now(),
          title: $("#task-title").value.trim(),
          tag: $("#task-tag").value.trim() || "General",
          priority: $("#task-priority").value,
          due: "Dec 20",
          comments: 0,
          assignee: D.user.name,
        });
        taskForm.reset();
        closeModal(taskForm.closest(".modal"));
        renderBoard();
        toast("Task created", "The task was added to the board.", "success");
      });
    }
  }

  // ----------------------------------------------------------
  // Files
  // ----------------------------------------------------------

  var fileQuery = "";

  function fileIcon(type) {
    var map = {
      pdf: { icon: "file-text", tone: "pdf" },
      img: { icon: "image", tone: "img" },
      doc: { icon: "file-text", tone: "doc" },
      sheet: { icon: "table", tone: "sheet" },
      zip: { icon: "archive", tone: "zip" },
    };
    return map[type] || { icon: "file", tone: "" };
  }

  function renderFiles() {
    var grid = $("#file-grid");
    if (!grid || !D.files) {
      return;
    }

    var files = D.files.filter(function (file) {
      return !fileQuery || file.name.toLowerCase().indexOf(fileQuery) !== -1;
    });

    grid.innerHTML = files.length
      ? files
          .map(function (file) {
            var icon = fileIcon(file.type);
            return (
              '<article class="file-card" data-file-id="' +
              file.id +
              '">' +
              '<span class="file-card__icon file-card__icon--' +
              icon.tone +
              '">' +
              I.get(icon.icon, 19) +
              "</span>" +
              '<div class="file-card__name" title="' +
              esc(file.name) +
              '">' +
              esc(file.name) +
              "</div>" +
              '<div class="file-card__meta"><span>' +
              esc(file.size) +
              " · " +
              esc(file.modified) +
              '</span><div class="dropdown"><button class="icon-button" type="button" data-dropdown-toggle aria-label="File actions">' +
              I.get("more-vertical", 16) +
              "</button>" +
              '<div class="dropdown__menu"><button class="dropdown__item" type="button" data-file-download="' +
              file.id +
              '">' +
              I.get("download", 16) +
              "Download</button>" +
              '<button class="dropdown__item is-danger" type="button" data-file-delete="' +
              file.id +
              '">' +
              I.get("trash", 16) +
              "Delete</button></div></div></div></article>"
            );
          })
          .join("")
      : '<div class="empty" style="grid-column:1/-1"><div class="empty__icon">' +
        I.get("folder", 22) +
        "</div><h3>No files found</h3><p>Try a different search term.</p></div>";

    var folders = $("#folder-grid");
    if (folders && D.folders) {
      folders.innerHTML = D.folders
        .map(function (folder) {
          return (
            '<button type="button" class="folder-card" data-action="toast" data-toast-title="Demo action" data-toast="Folder navigation is a demo action.">' +
            I.get("folder", 18) +
            '<span><strong>' +
            esc(folder.name) +
            "</strong><span>" +
            folder.files +
            " files · " +
            esc(folder.size) +
            "</span></span></button>"
          );
        })
        .join("");
    }

    setText("[data-file-count]", String(D.files.length));
  }

  function initFileUpload() {
    var dropzone = $("#dropzone");
    var input = $("#file-input");
    if (!dropzone || !input) {
      return;
    }

    dropzone.addEventListener("click", function () {
      input.click();
    });

    dropzone.addEventListener("dragover", function (event) {
      event.preventDefault();
      dropzone.classList.add("is-dragover");
    });

    dropzone.addEventListener("dragleave", function () {
      dropzone.classList.remove("is-dragover");
    });

    dropzone.addEventListener("drop", function (event) {
      event.preventDefault();
      dropzone.classList.remove("is-dragover");
      var files = event.dataTransfer ? event.dataTransfer.files : [];
      if (files && files.length) {
        filesToData(files);
      }
    });

    input.addEventListener("change", function () {
      if (input.files && input.files.length) {
        filesToData(input.files);
        input.value = "";
      }
    });
  }

  function filesToData(fileList) {
    Array.prototype.forEach.call(fileList, function (file) {
      var ext = (file.name.split(".").pop() || "").toLowerCase();
      var type = "doc";
      if (ext === "pdf") {
        type = "pdf";
      } else if (["png", "jpg", "jpeg", "gif", "webp", "svg"].indexOf(ext) !== -1) {
        type = "img";
      } else if (["xls", "xlsx", "csv"].indexOf(ext) !== -1) {
        type = "sheet";
      } else if (["zip", "rar", "7z"].indexOf(ext) !== -1) {
        type = "zip";
      }
      D.files.unshift({
        id: "f" + Date.now() + Math.floor(Math.random() * 1000),
        name: file.name,
        type: type,
        size: (file.size / 1024 / 1024).toFixed(1) + " MB",
        modified: "Just now",
        owner: D.user.name,
        folder: "Uploads",
      });
    });
    renderFiles();
    toast("Upload complete", "New files were added to the list.", "success");
  }

  function renderFilesPage() {
    if (!$("#file-grid")) {
      return;
    }
    renderFiles();
    initFileUpload();

    var search = $("#file-search");
    if (search) {
      search.addEventListener("input", function () {
        fileQuery = search.value.trim().toLowerCase();
        renderFiles();
      });
    }

    document.addEventListener("click", function (event) {
      var download = event.target.closest("[data-file-download]");
      if (download) {
        closeDropdowns();
        toast("Demo action", "Downloads are not connected in this template.", "info");
        return;
      }
      var remove = event.target.closest("[data-file-delete]");
      if (remove) {
        D.files = D.files.filter(function (file) {
          return file.id !== remove.getAttribute("data-file-delete");
        });
        renderFiles();
        toast("File removed", "The file was removed from the demo list.", "warning");
      }
    });
  }

  // ----------------------------------------------------------
  // Activity
  // ----------------------------------------------------------

  var activitySearch = "";
  var activityType = "all";

  function renderActivityPage() {
    var feed = $("#activity-feed");
    if (!feed || !D.auditLog) {
      return;
    }

    function draw() {
      var rows = D.auditLog.filter(function (entry) {
        var matchesText =
          !activitySearch ||
          (entry.user + " " + entry.action + " " + entry.target)
            .toLowerCase()
            .indexOf(activitySearch) !== -1;
        var matchesType =
          activityType === "all" || entry.type === activityType;
        return matchesText && matchesType;
      });

      feed.innerHTML = rows.length
        ? rows
            .map(function (entry) {
              var tone =
                entry.type && entry.type !== "primary"
                  ? " activity-item__icon--" + entry.type
                  : "";
              return (
                '<div class="activity-item">' +
                '<span class="activity-item__icon' +
                tone +
                '">' +
                I.get(entry.icon, 15) +
                "</span>" +
                '<div class="activity-item__body"><p><strong>' +
                esc(entry.user) +
                "</strong> " +
                esc(entry.action) +
                " <strong>" +
                esc(entry.target) +
                "</strong></p><time>" +
                esc(entry.time) +
                " · IP " +
                esc(entry.ip) +
                "</time></div></div>"
              );
            })
            .join("")
        : '<div class="empty"><div class="empty__icon">' +
          I.get("activity", 22) +
          "</div><h3>No activity found</h3><p>Try another filter.</p></div>";

      setText("[data-activity-count]", String(rows.length));
    }

    var search = $("#activity-search");
    if (search) {
      search.addEventListener("input", function () {
        activitySearch = search.value.trim().toLowerCase();
        draw();
      });
    }

    var type = $("#activity-type");
    if (type) {
      type.addEventListener("change", function () {
        activityType = type.value;
        draw();
      });
    }

    draw();
  }

  // ----------------------------------------------------------
  // Notifications
  // ----------------------------------------------------------

  var notificationFilter = "all";

  function renderNotifications() {
    var list = $("#notification-list");
    if (!list || !D.notifications) {
      return;
    }

    var items = D.notifications.filter(function (item) {
      if (notificationFilter === "unread") {
        return item.unread;
      }
      if (notificationFilter === "read") {
        return !item.unread;
      }
      return true;
    });

    list.innerHTML = items.length
      ? items
          .map(function (item, index) {
            var tone =
              item.type && item.type !== "primary"
                ? " notification-item__icon--" + item.type
                : "";
            return (
              '<div class="notification-item' +
              (item.unread ? " is-unread" : "") +
              '" data-notification="' +
              index +
              '">' +
              '<span class="notification-item__dot"></span>' +
              '<span class="notification-item__icon' +
              tone +
              '">' +
              I.get(item.icon, 17) +
              "</span>" +
              '<div class="notification-item__body"><strong>' +
              esc(item.title) +
              "</strong><p>" +
              esc(item.text) +
              "</p><time>" +
              esc(item.time) +
              "</time></div>" +
              '<div class="notification-item__actions">' +
              (item.unread
                ? '<button class="icon-button" type="button" data-notif-read="' +
                  index +
                  '" aria-label="Mark as read" title="Mark as read">' +
                  I.get("check", 16) +
                  "</button>"
                : "") +
              '<button class="icon-button" type="button" data-notif-delete="' +
              index +
              '" aria-label="Delete notification" title="Delete">' +
              I.get("trash", 16) +
              "</button></div></div>"
            );
          })
          .join("")
      : '<div class="empty"><div class="empty__icon">' +
        I.get("bell", 22) +
        "</div><h3>Nothing to show</h3><p>No notifications match this filter.</p></div>";

    var unread = D.notifications.filter(function (item) {
      return item.unread;
    }).length;
    setText("[data-notification-unread]", String(unread));

    $$("[data-notif-filter]").forEach(function (button) {
      button.classList.toggle(
        "is-active",
        button.getAttribute("data-notif-filter") === notificationFilter
      );
    });
  }

  function renderNotificationsPage() {
    if (!$("#notification-list")) {
      return;
    }
    renderNotifications();

    document.addEventListener("click", function (event) {
      var filter = event.target.closest("[data-notif-filter]");
      if (filter) {
        notificationFilter = filter.getAttribute("data-notif-filter");
        renderNotifications();
        return;
      }

      var read = event.target.closest("[data-notif-read]");
      if (read) {
        var readIndex = Number(read.getAttribute("data-notif-read"));
        var readItems = D.notifications.filter(function (item) {
          if (notificationFilter === "unread") {
            return item.unread;
          }
          if (notificationFilter === "read") {
            return !item.unread;
          }
          return true;
        });
        var readItem = readItems[readIndex];
        if (readItem) {
          readItem.unread = false;
          renderNotifications();
          refreshShell();
        }
        return;
      }

      var remove = event.target.closest("[data-notif-delete]");
      if (remove) {
        var deleteIndex = Number(remove.getAttribute("data-notif-delete"));
        var deleteItems = D.notifications.filter(function (item) {
          if (notificationFilter === "unread") {
            return item.unread;
          }
          if (notificationFilter === "read") {
            return !item.unread;
          }
          return true;
        });
        var deleteItem = deleteItems[deleteIndex];
        if (deleteItem) {
          D.notifications = D.notifications.filter(function (item) {
            return item !== deleteItem;
          });
          renderNotifications();
          refreshShell();
          toast("Notification removed", "The notification was deleted.", "info");
        }
      }
    });
  }

  // ----------------------------------------------------------
  // Settings
  // ----------------------------------------------------------

  function renderSettings() {
    var list = $("#api-keys");
    if (!list || !D.apiKeys) {
      return;
    }

    list.innerHTML = D.apiKeys
      .map(function (key, index) {
        return (
          '<div class="token-row" data-key-index="' +
          index +
          '"><div class="grow"><div class="fw-600 text-2">' +
          esc(key.name) +
          '</div><div class="text-xs text-muted">Created ' +
          esc(key.created) +
          " · Last used " +
          esc(key.lastUsed) +
          "</div></div>" +
          "<code>" +
          esc(key.token) +
          "</code>" +
          '<button class="icon-button" type="button" data-copy="' +
          esc(key.token) +
          '" aria-label="Copy token" title="Copy token">' +
          I.get("copy", 16) +
          "</button>" +
          '<button class="icon-button" type="button" data-revoke-key="' +
          index +
          '" aria-label="Revoke token" title="Revoke">' +
          I.get("trash", 16) +
          "</button></div>"
        );
      })
      .join("");
  }

  function renderSettingsPage() {
    if (!$(".settings-layout")) {
      return;
    }
    renderSettings();

    document.addEventListener("click", function (event) {
      var revoke = event.target.closest("[data-revoke-key]");
      if (revoke) {
        var index = Number(revoke.getAttribute("data-revoke-key"));
        D.apiKeys.splice(index, 1);
        renderSettings();
        toast("Key revoked", "The API key was removed from this demo.", "warning");
      }
    });

    var generate = $("#generate-key");
    if (generate) {
      generate.addEventListener("click", function () {
        D.apiKeys.push({
          name: "New key",
          token: "mrd_live_" + Math.random().toString(36).slice(2, 8) + "...",
          created: "Just now",
          lastUsed: "Never",
        });
        renderSettings();
        toast("Key created", "A new API key was generated.", "success");
      });
    }
  }

  // ----------------------------------------------------------
  // Auth pages
  // ----------------------------------------------------------

  function renderAuthPage() {
    var form = $("form[data-auth]");
    if (!form) {
      return;
    }

    if (form.getAttribute("data-auth") === "lock") {
      setText("[data-lock-name]", D.user ? D.user.name : "Alex Morgan");
      setText(
        "[data-lock-email]",
        D.user ? D.user.email : "alex.morgan@meridian.app"
      );
    }
  }

  // ----------------------------------------------------------
  // Shell refresh
  // ----------------------------------------------------------

  function refreshShell() {
    if (!window.MeridianShell || !$("#sidebar")) {
      return;
    }
    window.MeridianShell.render();
    updateThemeButtons();
    if (I) {
      I.render(document);
    }
    initSearch();
  }

  // ----------------------------------------------------------
  // Boot
  // ----------------------------------------------------------

  function renderPage() {
    var page = document.body.getAttribute("data-page");

    if (page === "dashboard") {
      renderDashboard();
    } else if (page === "tables") {
      renderTablesPage();
    } else if (page === "users") {
      renderUsers();
    } else if (page === "user") {
      renderUserDetail();
    } else if (page === "invoices") {
      renderInvoices();
    } else if (page === "invoice") {
      renderInvoiceDetail();
    } else if (page === "profile") {
      renderProfile();
    } else if (page === "calendar") {
      renderCalendarPage();
    } else if (page === "mail") {
      renderMailPage();
    } else if (page === "board") {
      renderBoardPage();
    } else if (page === "files") {
      renderFilesPage();
    } else if (page === "activity") {
      renderActivityPage();
    } else if (page === "notifications") {
      renderNotificationsPage();
    } else if (page === "settings") {
      renderSettingsPage();
    } else if (
      page === "login" ||
      page === "register" ||
      page === "forgot" ||
      page === "reset" ||
      page === "lock"
    ) {
      renderAuthPage();
    }
  }

  function boot() {
    if (I) {
      I.render(document);
    }
    updateThemeButtons();
    initTheme();
    initSidebar();
    initDropdowns();
    initModals();
    initTabs();
    initPasswordToggles();
    initForms();
    initCopy();
    initActions();
    initSearch();
    renderPage();

    if (I) {
      I.render(document);
    }
    initTables();
    initProgress();
    renderCharts();

    document.addEventListener("keydown", function (event) {
      if (
        event.key === "/" &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) &&
        document.activeElement.getAttribute("contenteditable") !== "true"
      ) {
        var search = $("#global-search");
        if (search) {
          event.preventDefault();
          search.focus();
        }
      }
    });
  }

  window.Meridian = {
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    renderCharts: renderCharts,
    data: D,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
