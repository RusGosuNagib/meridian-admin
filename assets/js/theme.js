/* ============================================================
   Meridian Admin — theme bootstrap
   Runs in <head> before first paint to avoid a theme flash.
   Modes: "light" | "dark" | "system"
   ============================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "meridian.theme";
  var root = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: dark)");

  function readMode() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      if (value === "light" || value === "dark" || value === "system") {
        return value;
      }
    } catch (error) {
      /* storage can be blocked; fall through to system */
    }
    return "system";
  }

  function effective(mode) {
    if (mode === "system") {
      return media.matches ? "dark" : "light";
    }
    return mode;
  }

  function paint(mode) {
    var theme = effective(mode);
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-theme-mode", mode);

    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", theme === "dark" ? "#0e1319" : "#ffffff");

    return theme;
  }

  var mode = readMode();
  paint(mode);

  var listeners = [];

  function notify(theme, nextMode) {
    for (var i = 0; i < listeners.length; i += 1) {
      listeners[i](theme, nextMode);
    }
    try {
      document.dispatchEvent(
        new CustomEvent("meridian:themechange", {
          detail: { theme: theme, mode: nextMode },
        })
      );
    } catch (error) {
      /* CustomEvent is widely supported; ignore exotic failures */
    }
  }

  var api = {
    getMode: function () {
      return mode;
    },
    getTheme: function () {
      return effective(mode);
    },
    set: function (nextMode) {
      if (nextMode !== "light" && nextMode !== "dark" && nextMode !== "system") {
        return;
      }
      mode = nextMode;
      try {
        localStorage.setItem(STORAGE_KEY, mode);
      } catch (error) {
        /* non-persistent fallback */
      }
      var theme = paint(mode);
      notify(theme, mode);
    },
    toggle: function () {
      var next = effective(mode) === "dark" ? "light" : "dark";
      api.set(next);
      return next;
    },
    onChange: function (fn) {
      if (typeof fn === "function") {
        listeners.push(fn);
      }
    },
  };

  media.addEventListener("change", function () {
    if (mode === "system") {
      var theme = paint(mode);
      notify(theme, mode);
    }
  });

  window.MeridianTheme = api;
})();
