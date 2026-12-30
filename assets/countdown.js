/* RuleOfTwo — First look countdown banner. No cookies, no storage, no network requests. */
(function () {
  "use strict";
  var banner = document.getElementById("fl-countdown");
  if (!banner) return;
  var target = Date.parse(banner.getAttribute("data-target"));
  if (isNaN(target)) return;
  var timer = document.getElementById("fl-timer");
  var before = banner.querySelector(".fl-before");
  var after = banner.querySelector(".fl-after");
  var fields = {
    d: document.getElementById("fl-d"),
    h: document.getElementById("fl-h"),
    m: document.getElementById("fl-m"),
    s: document.getElementById("fl-s")
  };
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function showEnded() {
    timer.hidden = true;
    before.hidden = true;
    after.hidden = false;
    banner.classList.add("fl-ended");
  }
  function tick() {
    var left = target - Date.now();
    if (left <= 0) { showEnded(); return false; }
    var secs = Math.floor(left / 1000);
    fields.d.textContent = String(Math.floor(secs / 86400));
    fields.h.textContent = pad(Math.floor(secs / 3600) % 24);
    fields.m.textContent = pad(Math.floor(secs / 60) % 60);
    fields.s.textContent = pad(secs % 60);
    return true;
  }
  if (Date.now() >= target) { showEnded(); return; }
  timer.hidden = false;
  if (tick()) {
    var id = setInterval(function () { if (!tick()) clearInterval(id); }, 1000);
  }
})();
