(function () {
  "use strict";
  var EMAIL = "applegate5759@gmail.com";
  var DASH = "\u2014";

  /* ---------- Owner yield estimator ---------- */
  var ids = ["pm-units", "pm-rent", "pm-fee", "pm-reserve", "pm-vacancy"];
  var inputs = {};
  ids.forEach(function (id) { inputs[id] = document.getElementById(id); });
  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  var warn = document.getElementById("pm-warn");

  function num(id, max) {
    var el = inputs[id];
    var v = el ? parseFloat(el.value) : 0;
    if (!isFinite(v) || v < 0) v = 0;
    if (max != null && v > max) v = max;
    return v;
  }
  function put(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = money.format(value);
  }
  function calc() {
    if (!inputs["pm-units"]) return;
    var units = Math.floor(num("pm-units"));
    var rent = num("pm-rent");
    var fee = num("pm-fee", 100);
    var reserve = num("pm-reserve", 100);
    var vacancy = num("pm-vacancy", 100);
    var gross = units * rent;
    var vacLoss = gross * vacancy / 100;
    var collected = gross - vacLoss;
    var feeAmt = collected * fee / 100;
    var resAmt = collected * reserve / 100;
    var net = collected - feeAmt - resAmt;
    var rows = [["gross", gross], ["vac", vacLoss], ["fee", feeAmt], ["res", resAmt], ["net", net]];
    rows.forEach(function (row) {
      put("pm-" + row[0] + "-m", row[1]);
      var y = document.getElementById("pm-" + row[0] + "-y");
      if (y) y.textContent = money.format(row[1] * 12) + " / yr";
    });
    if (warn) {
      var msg = "";
      if (fee + reserve + vacancy > 100) msg = "Fee, reserve, and vacancy add up to more than 100%.";
      else if (!units || !rent) msg = "Enter the number of units and the average rent to see an estimate.";
      warn.textContent = msg;
      warn.hidden = !msg;
    }
  }
  ids.forEach(function (id) {
    if (inputs[id]) inputs[id].addEventListener("input", calc);
  });
  var calcForm = document.getElementById("pm-calc-form");
  if (calcForm) calcForm.addEventListener("submit", function (e) { e.preventDefault(); });
  calc();

  /* ---------- Tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll("#pm-hub [role=tab]"));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var j = -1;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = tabs.length - 1;
      if (j >= 0) { e.preventDefault(); select(tabs[j], true); }
    });
  });

  /* ---------- Request builders (static: mailto or copy) ---------- */
  function clean(v) { return String(v || "").replace(/\r\n/g, "\n").replace(/\u0000/g, "").trim(); }
  function clip(v, max) {
    var chars = Array.from(v);
    return chars.length <= max ? v : chars.slice(0, max - 1).join("") + "\u2026";
  }
  function value(form, name) {
    var el = form.elements[name];
    return el ? clean(el.value) : "";
  }

  function wire(form) {
    var open = form.querySelector(".pm-open");
    var copy = form.querySelector(".pm-copy");
    var preview = form.querySelector(".pm-preview");
    var status = form.querySelector(".pm-status");
    var lengthNote = form.querySelector(".pm-length");
    var title = form.getAttribute("data-title");
    var timer = 0;

    function subject() {
      var parts = [title];
      var urgencyField = form.getAttribute("data-urgency-field");
      if (urgencyField) parts.push(value(form, urgencyField).toUpperCase());
      var who = value(form, form.getAttribute("data-subject-field")).replace(/\s+/g, " ");
      if (who) parts.push(clip(who, 70));
      return parts.join(" " + DASH + " ");
    }
    function body() {
      var lines = [(/^Property Management/.test(title) ? title : "Property Management " + DASH + " " + title), "", "To: Applegate Industries Property Management <" + EMAIL + ">", ""];
      Array.prototype.forEach.call(form.elements, function (el) {
        var label = el.getAttribute && el.getAttribute("data-label");
        if (!label) return;
        lines.push(label + ": " + clean(el.value));
      });
      lines.push("", "Do not include Social Security numbers, passwords, or card numbers in this email.");
      return lines.join("\n");
    }
    function refresh() {
      var href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject()) + "&body=" + encodeURIComponent(body());
      if (open) open.href = href;
      if (preview) preview.textContent = "To: " + EMAIL + "\nSubject: " + subject() + "\n\n" + body();
      if (lengthNote) lengthNote.hidden = href.length <= 1900;
    }
    function say(msg) {
      if (!status) return;
      status.textContent = msg;
      window.clearTimeout(timer);
      if (msg) timer = window.setTimeout(function () { status.textContent = ""; }, 4000);
    }
    function fallback(text) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      area.remove();
      return ok;
    }
    form.addEventListener("input", refresh);
    form.addEventListener("change", refresh);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    if (copy) copy.addEventListener("click", function () {
      var text = "Subject: " + subject() + "\n\n" + body();
      var done = function () { say("Copied. Paste it into Gmail or Outlook."); };
      var failed = function () { say("Copy was blocked. Select the message preview and copy it from there."); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { if (fallback(text)) done(); else failed(); });
      } else if (fallback(text)) done(); else failed();
    });
    refresh();
  }
  Array.prototype.forEach.call(document.querySelectorAll(".pm-form"), wire);
})();
