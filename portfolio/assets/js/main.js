/* Portfolio interactions: mobile nav, scroll spy, header border, certificate lightbox, reveal. */
(function () {
  "use strict";

  var doc = document;
  var header = doc.querySelector(".site-header");
  var toggle = doc.querySelector(".nav__toggle");
  var navLinks = doc.getElementById("nav-links");
  var links = Array.prototype.slice.call(doc.querySelectorAll(".nav__link"));

  /* ---------- Header: subtle border once scrolled ---------- */
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  function setMenu(open) {
    if (!toggle || !navLinks) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    navLinks.classList.toggle("is-open", open);
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
  }

  links.forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });

  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  window.matchMedia("(min-width: 861px)").addEventListener("change", function (e) {
    if (e.matches) setMenu(false);
  });

  /* ---------- Scroll spy: highlight the active section in the navbar ---------- */
  var sectionIds = links
    .map(function (a) { return a.getAttribute("href"); })
    .filter(function (h) { return h && h.charAt(0) === "#"; })
    .map(function (h) { return h.slice(1); });

  var sections = sectionIds
    .map(function (id) { return doc.getElementById(id); })
    .filter(Boolean);

  function setActive(id) {
    links.forEach(function (a) {
      var match = a.getAttribute("href") === "#" + id;
      a.classList.toggle("is-active", match);
      if (match) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal on scroll (kept subtle) ---------- */
  var revealEls = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && revealEls.length) {
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          reveal.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { reveal.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Certificate lightbox ---------- */
  var dialog = doc.getElementById("lightbox");
  var img = doc.getElementById("lightbox-img");
  var title = doc.getElementById("lightbox-title");
  var closeBtn = dialog ? dialog.querySelector("[data-close]") : null;
  var lastTrigger = null;

  function openLightbox(trigger) {
    if (!dialog || !img) return;
    lastTrigger = trigger;
    img.src = trigger.getAttribute("data-full");
    img.alt = trigger.getAttribute("data-title") || "Sertifikat";
    if (title) title.textContent = trigger.getAttribute("data-title") || "Sertifikat";
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function closeLightbox() {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  Array.prototype.slice.call(doc.querySelectorAll("[data-full]")).forEach(function (btn) {
    btn.addEventListener("click", function () { openLightbox(btn); });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);

  if (dialog) {
    // Close when clicking the backdrop (outside the inner panel).
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) closeLightbox();
    });
    dialog.addEventListener("close", function () {
      img.removeAttribute("src");
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
      lastTrigger = null;
    });
  }

  /* ---------- Skill category filter ---------- */
  var filterBtns = Array.prototype.slice.call(doc.querySelectorAll(".skill-filter"));
  var skillCards = Array.prototype.slice.call(doc.querySelectorAll(".skill-card"));
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      skillCards.forEach(function (card) {
        card.hidden = !(f === "all" || card.getAttribute("data-cat") === f);
      });
    });
  });
})();
