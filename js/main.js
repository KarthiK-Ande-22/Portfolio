(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "theme";
  var themeColor = document.querySelector('meta[name="theme-color"]');
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  var themeToggles = document.querySelectorAll("[data-theme-toggle]");

  /* ---------------- Theme ---------------- */
  function storedTheme() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function applyTheme(theme, animate) {
    if (animate) {
      root.classList.add("theme-switching");
      window.setTimeout(function () { root.classList.remove("theme-switching"); }, 400);
    }
    root.setAttribute("data-theme", theme);

    var next = theme === "dark" ? "light" : "dark";
    themeToggles.forEach(function (btn) {
      btn.setAttribute("aria-label", "Switch to " + next + " theme");
      btn.setAttribute("data-tip", next === "dark" ? "Dark mode" : "Light mode");
    });
    if (themeColor) {
      themeColor.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim());
    }
  }

  function chooseTheme(theme) {
    if (theme === root.getAttribute("data-theme")) return;
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) {}
    applyTheme(theme, true);
  }

  applyTheme(root.getAttribute("data-theme") || (systemDark.matches ? "dark" : "light"), false);

  themeToggles.forEach(function (btn) {
    btn.addEventListener("click", function () {
      chooseTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  });

  // Follow the OS setting live, until the visitor picks a theme themselves.
  var onSystemChange = function (e) {
    if (!storedTheme()) applyTheme(e.matches ? "dark" : "light", true);
  };
  if (systemDark.addEventListener) systemDark.addEventListener("change", onSystemChange);
  else if (systemDark.addListener) systemDark.addListener(onSystemChange);

  /* ---------------- Sidebar drawer (small screens) ---------------- */
  var sidebar = document.getElementById("sidebar");
  var scrim = document.getElementById("scrim");
  var menuToggle = document.getElementById("menu-toggle");
  var drawerMedia = window.matchMedia("(max-width: 900px)");

  function setDrawer(open) {
    sidebar.classList.toggle("open", open);
    scrim.hidden = !open;
    document.body.classList.toggle("drawer-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  menuToggle.addEventListener("click", function () {
    setDrawer(!sidebar.classList.contains("open"));
  });
  scrim.addEventListener("click", function () { setDrawer(false); });
  sidebar.addEventListener("click", function (e) {
    if (drawerMedia.matches && e.target.closest(".side-nav a")) setDrawer(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && sidebar.classList.contains("open")) {
      setDrawer(false);
      menuToggle.focus();
    }
  });
  var onDrawerMedia = function (e) { if (!e.matches) setDrawer(false); };
  if (drawerMedia.addEventListener) drawerMedia.addEventListener("change", onDrawerMedia);
  else if (drawerMedia.addListener) drawerMedia.addListener(onDrawerMedia);

  /* ---------------- Active nav link ---------------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".side-nav a"));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  function setActive(id) {
    links.forEach(function (a) {
      var match = a.getAttribute("href") === "#" + id;
      a.classList.toggle("active", match);
      if (match) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { sectionObserver.observe(s); });

    // The last section can be too short to reach the middle of the viewport.
    window.addEventListener("scroll", function () {
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && sections.length) setActive(sections[sections.length - 1].id);
    }, { passive: true });
  }
  if (sections.length) setActive(sections[0].id);

  /* ---------------- Reveal on scroll ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------------- Project accordion ---------------- */
  document.querySelectorAll(".project-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.closest(".project").classList.toggle("open", open);
    });
  });

  /* ---------------- Project filters ---------------- */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var projectCards = Array.prototype.slice.call(document.querySelectorAll(".project[data-category]"));
  var filterStatus = document.getElementById("filter-status");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Each card gets its own name so the browser can animate it to its new spot.
  projectCards.forEach(function (card, i) { card.style.viewTransitionName = "project-" + i; });

  // Show counts, and hide categories that have no projects yet.
  filterButtons.forEach(function (btn) {
    var f = btn.getAttribute("data-filter");
    var count = projectCards.filter(function (c) { return f === "all" || c.getAttribute("data-category") === f; }).length;
    btn.querySelector(".count").textContent = String(count);
    btn.hidden = count === 0;
  });

  function applyFilter(filter, label) {
    var matches = function (card) { return filter === "all" || card.getAttribute("data-category") === filter; };
    var shown = projectCards.filter(matches).length;
    var update = function () {
      projectCards.forEach(function (card) {
        var match = matches(card);
        if (match) card.classList.add("visible"); // make sure scroll-reveal never leaves it hidden
        card.hidden = !match;
      });
      filterButtons.forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-filter") === filter));
      });
    };

    if (document.startViewTransition && !reduceMotion.matches) {
      document.startViewTransition(update);
    } else {
      update();
      if (!reduceMotion.matches) {
        projectCards.forEach(function (card) {
          if (card.hidden) return;
          card.classList.remove("filter-in");
          void card.offsetWidth; // restart the animation
          card.classList.add("filter-in");
        });
      }
    }
    if (filterStatus) {
      filterStatus.textContent = "Showing " + shown + " " + (filter === "all" ? "" : label + " ") + "project" + (shown === 1 ? "" : "s");
    }
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.getAttribute("aria-pressed") === "true") return;
      var label = btn.firstChild.textContent.trim();
      applyFilter(btn.getAttribute("data-filter"), label);
    });
  });

  /* ---------------- Copy buttons (email / phone) ---------------- */
  var copyStatus = document.getElementById("copy-status");

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  // Fallback for non-secure contexts (e.g. opening the file directly)
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var timer;
    btn.addEventListener("click", function () {
      var name = btn.getAttribute("data-copy-name") || "Text";
      copyText(btn.getAttribute("data-copy")).then(function () {
        btn.classList.add("copied");
        btn.setAttribute("data-tip", "Copied!");
        if (copyStatus) copyStatus.textContent = name + " copied to clipboard";
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          btn.classList.remove("copied");
          btn.setAttribute("data-tip", "Copy");
          if (copyStatus) copyStatus.textContent = "";
        }, 1800);
      }, function () {
        btn.setAttribute("data-tip", "Press Ctrl+C");
      });
    });
  });

  /* ---------------- Quick note form ---------------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var fields = {
      name: form.querySelector("#cf-name"),
      email: form.querySelector("#cf-email"),
      message: form.querySelector("#cf-message")
    };
    var formStatus = document.getElementById("form-status");
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitLabel = submitBtn.querySelector(".btn-label");

    var messages = {
      name: function (el) {
        if (!el.value.trim()) return "Please enter your name.";
        if (el.value.trim().length < 2) return "That name looks a little short.";
        return "";
      },
      email: function (el) {
        if (!el.value.trim()) return "Please enter your email so I can reply.";
        if (el.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim())) return "Please enter a valid email address.";
        return "";
      },
      message: function (el) {
        if (!el.value.trim()) return "Please write a short message.";
        if (el.value.trim().length < 10) return "Could you add a little more detail?";
        return "";
      }
    };

    function checkField(key) {
      var el = fields[key];
      var msg = messages[key](el);
      var errorEl = document.getElementById(el.id + "-error");
      errorEl.textContent = msg;
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      return !msg;
    }

    // Validate a field once the visitor leaves it, then live while they fix it.
    Object.keys(fields).forEach(function (key) {
      var el = fields[key];
      el.addEventListener("blur", function () { if (el.value) checkField(key); });
      el.addEventListener("input", function () {
        if (el.getAttribute("aria-invalid") === "true") checkField(key);
      });
    });

    function setStatus(type, text) {
      var icon = type === "success" ? "#i-check" : type === "error" ? "#i-alert" : null;
      formStatus.className = "form-status is-" + type;
      formStatus.innerHTML = (icon ? '<svg class="icon" aria-hidden="true"><use href="' + icon + '"/></svg>' : "");
      formStatus.appendChild(document.createTextNode(text));
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = ["name", "email", "message"].map(checkField);
      if (valid.indexOf(false) !== -1) {
        var firstBad = ["name", "email", "message"][valid.indexOf(false)];
        fields[firstBad].focus();
        setStatus("error", "Please fix the highlighted field" + (valid.filter(function (v) { return !v; }).length > 1 ? "s." : "."));
        return;
      }
      if (form.querySelector(".hp").value) return; // bot

      var name = fields.name.value.trim();
      var email = fields.email.value.trim();
      var message = fields.message.value.trim();
      var endpoint = form.getAttribute("data-endpoint");

      if (endpoint) {
        // Send through a form service (e.g. Formspree)
        submitBtn.disabled = true;
        submitLabel.textContent = "Sending…";
        setStatus("info", "");
        fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form)
        }).then(function (res) {
          if (!res.ok) throw new Error("Request failed");
          form.reset();
          Object.keys(fields).forEach(function (k) { fields[k].removeAttribute("aria-invalid"); });
          setStatus("success", "Thanks, " + name.split(" ")[0] + "! Your note is on its way.");
        }).catch(function () {
          setStatus("error", "Couldn't send right now. Please email me directly.");
        }).then(function () {
          submitBtn.disabled = false;
          submitLabel.textContent = "Send message";
        });
      } else {
        // No form service configured: open the visitor's email app, pre-filled.
        var to = form.getAttribute("data-mailto");
        var subject = "Portfolio note from " + name;
        var body = message + "\n\n— " + name + " (" + email + ")";
        window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        setStatus("success", "Opening your email app with your note ready to send…");
      }
    });
  }

  /* ---------------- Footer year ---------------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
