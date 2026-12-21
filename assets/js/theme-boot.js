/**
 * theme-boot.js
 * Tiny classic (non-module) script loaded in <head> so the saved theme is applied
 * before the first paint. The full logic lives in core/theme.js.
 */
(function () {
  "use strict";
  var theme = "light";
  try {
    var saved = JSON.parse(localStorage.getItem("dtk:theme"));
    if (saved === "light" || saved === "dark") theme = saved;
    else theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch (error) {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.setAttribute("data-theme", theme);
})();
