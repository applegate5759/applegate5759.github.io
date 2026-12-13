(function () {
  "use strict";

  var EMAIL = "applegate5759@gmail.com";
  var CASHTAG = "$Applegate5759";
  var DASH = "\u2014";

  var FIELDS = [
    { id: "client-name", label: "Name & business name" },
    { id: "revenues", label: "Corporation revenues" },
    { id: "margins", label: "Profit margins on products" },
    { id: "license", label: "Business license status" },
    { id: "tax", label: "Tax information" },
    { id: "lawsuits", label: "Any & all lawsuits pending and past" },
    { id: "advertising", label: "Advertising revenue" },
    { id: "overhead", label: "Overhead" }
  ];

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function setNav(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", open);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setNav(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNav(false);
    });

    document.addEventListener("click", function (event) {
      if (!header.contains(event.target)) setNav(false);
    });
  }

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#site-nav a[href^="#"]'));
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function markCurrent() {
    if (!sections.length) return;
    var marker = Math.max(96, window.innerHeight * 0.28);
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= marker) current = section;
    });
    navLinks.forEach(function (link) {
      var on = link.getAttribute("href") === "#" + current.id;
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  markCurrent();
  window.addEventListener("scroll", markCurrent, { passive: true });

  window.addEventListener("hashchange", function () {
    var id = location.hash.slice(1);
    var target = id && document.getElementById(id);
    if (target) target.focus({ preventScroll: true });
  });

  function fieldValue(id) {
    var el = document.getElementById(id);
    if (!el) return "";
    return el.value.replace(/\r\n/g, "\n").replace(/\u0000/g, "").trim();
  }

  function clip(value, max) {
    var chars = Array.from(value);
    if (chars.length <= max) return value;
    return chars.slice(0, max - 1).join("") + "…";
  }

  function subjectLine() {
    var name = fieldValue("client-name").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
    if (!name) return "Appleconsult Inquiry";
    return "Appleconsult Inquiry " + DASH + " " + clip(name, 80);
  }

  function messageBody() {
    var lines = [
      "Appleconsult Inquiry",
      "",
      "To: Jesse Raines <" + EMAIL + ">",
      "Service: Appleconsult, $100 flat rate, email consulting",
      ""
    ];
    FIELDS.forEach(function (field, index) {
      lines.push((index + 1) + ". " + field.label);
      lines.push(fieldValue(field.id));
      lines.push("");
    });
    lines.push("Payment of the $100 flat rate is sent separately.");
    lines.push("Stripe: https://buy.stripe.com/9B68wI4IidI77fuclR1Fe00");
    lines.push("Cash App: " + CASHTAG + " (https://cash.app/$Applegate5759/100)");
    lines.push("Do not include payment details, passwords, or government ID numbers in this email.");
    return lines.join("\n");
  }

  function formattedTemplate() {
    return "Subject: " + subjectLine() + "\n\n" + messageBody();
  }

  function mailtoHref() {
    return "mailto:" + EMAIL +
      "?subject=" + encodeURIComponent(subjectLine()) +
      "&body=" + encodeURIComponent(messageBody());
  }

  var form = document.getElementById("consult-form");
  var openEmail = document.getElementById("open-email");
  var preview = document.getElementById("email-preview");
  var copyButton = document.getElementById("copy-template");
  var copyStatus = document.getElementById("copy-status");
  var lengthNote = document.getElementById("length-note");
  var statusTimer = 0;

  function refresh() {
    if (!openEmail || !preview) return;
    var href = mailtoHref();
    openEmail.href = href;
    preview.textContent = "To: " + EMAIL + "\nSubject: " + subjectLine() + "\n\n" + messageBody();
    if (lengthNote) lengthNote.hidden = href.length <= 1900;
    FIELDS.forEach(function (field) {
      var card = document.querySelector('.metric[data-for="' + field.id + '"]');
      if (!card) return;
      card.classList.toggle("is-filled", fieldValue(field.id).length > 0);
    });
  }

  function setStatus(message) {
    if (!copyStatus) return;
    copyStatus.textContent = message;
    window.clearTimeout(statusTimer);
    if (message) {
      statusTimer = window.setTimeout(function () {
        copyStatus.textContent = "";
      }, 4000);
    }
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  if (form) {
    form.addEventListener("input", refresh);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      refresh();
      if (openEmail) window.location.href = openEmail.href;
    });
    FIELDS.forEach(function (field) {
      var input = document.getElementById(field.id);
      var card = document.querySelector('.metric[data-for="' + field.id + '"]');
      if (!input || !card) return;
      input.addEventListener("focus", function () {
        card.classList.add("is-active");
      });
      input.addEventListener("blur", function () {
        card.classList.remove("is-active");
      });
    });
    refresh();
  }

  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var text = formattedTemplate();
      var done = function () {
        setStatus("Copied. Paste it into Gmail or Outlook.");
      };
      var failed = function () {
        setStatus("Copy was blocked. Select the message preview and copy it from there.");
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          if (fallbackCopy(text)) done();
          else failed();
        });
      } else if (fallbackCopy(text)) {
        done();
      } else {
        failed();
      }
    });
  }
})();
