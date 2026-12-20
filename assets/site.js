/* Ayuceutical® Academy — shared script (ayuceutical.in) */
(function () {
  var WA_NUMBER = "918437162633"; // academy WhatsApp (+91 84371 62633)

  // Mobile menu
  var header = document.querySelector(".site-header");
  var burger = document.querySelector(".burger");
  function setHH() { if (header) document.documentElement.style.setProperty("--hh", header.getBoundingClientRect().bottom + "px"); }
  if (burger) {
    burger.addEventListener("click", function () {
      setHH();
      var open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  document.querySelectorAll(".has-sub > button").forEach(function (b) {
    b.addEventListener("click", function () {
      var li = b.parentElement, open = li.classList.toggle("open");
      b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.querySelectorAll(".menu a").forEach(function (a) {
    a.addEventListener("click", function () { document.body.classList.remove("menu-open"); });
  });

  // Reveal on scroll
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add("in"); }); }

  // WhatsApp forms: <form data-wa="Title"> — builds a message and opens WhatsApp
  document.querySelectorAll("form[data-wa]").forEach(function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var msg = form.querySelector(".form-msg");
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var lines = ["*Ayuceutical® Academy · " + form.getAttribute("data-wa") + "*", ""];
      form.querySelectorAll("[name]").forEach(function (f) {
        var v = (f.value || "").trim();
        if (!v) return;
        var lab = f.getAttribute("data-label") || f.name;
        lines.push("*" + lab + ":* " + v);
      });
      lines.push("", "(Sent from ayuceutical.in)");
      var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      var w = window.open(url, "_blank", "noopener");
      if (!w) window.location.href = url;
      if (msg) {
        msg.className = "form-msg show";
        msg.textContent = "WhatsApp has opened with your message ready. Press Send there to deliver it to the academy.";
      }
    });
  });

  // Gallery: data-gallery JSON in #gallery-data; missing photos hide themselves
  var gal = document.getElementById("gallery");
  var dataEl = document.getElementById("gallery-data");
  if (gal && dataEl) {
    var items = JSON.parse(dataEl.textContent);
    var shown = [], cur = 0, filter = "all";
    var lb = document.querySelector(".lightbox"), lbImg = lb.querySelector("img"), lbCap = lb.querySelector("p");
    items.forEach(function (it, i) {
      var fig = document.createElement("figure");
      fig.dataset.cat = it.cat;
      var img = new Image();
      img.loading = "lazy";
      img.alt = it.caption;
      img.src = it.src;
      img.onerror = function () { fig.remove(); it.missing = true; refresh(); };
      var cap = document.createElement("figcaption");
      cap.textContent = it.caption;
      fig.appendChild(img); fig.appendChild(cap);
      fig.addEventListener("click", function () { openLb(fig); });
      gal.appendChild(fig);
    });
    function figs() { return Array.prototype.slice.call(gal.querySelectorAll("figure")); }
    function refresh() {
      shown = figs().filter(function (f) { var ok = filter === "all" || f.dataset.cat === filter; f.style.display = ok ? "" : "none"; return ok; });
      var empty = document.getElementById("gallery-empty");
      if (empty) empty.style.display = shown.length ? "none" : "block";
    }
    document.querySelectorAll(".filters button").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll(".filters button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on"); filter = b.dataset.f; refresh();
      });
    });
    function openLb(fig) { cur = shown.indexOf(fig); show(); lb.classList.add("on"); }
    function show() { var f = shown[cur]; if (!f) return; var im = f.querySelector("img"); lbImg.src = im.src; lbImg.alt = im.alt; lbCap.textContent = im.alt; }
    lb.querySelector(".lb-close").onclick = function () { lb.classList.remove("on"); };
    lb.querySelector(".lb-prev").onclick = function () { cur = (cur - 1 + shown.length) % shown.length; show(); };
    lb.querySelector(".lb-next").onclick = function () { cur = (cur + 1) % shown.length; show(); };
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.classList.remove("on"); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("on")) return;
      if (e.key === "Escape") lb.classList.remove("on");
      if (e.key === "ArrowLeft") lb.querySelector(".lb-prev").click();
      if (e.key === "ArrowRight") lb.querySelector(".lb-next").click();
    });
    var qf = new URLSearchParams(location.search).get("f");
    var qb = qf && document.querySelector('.filters button[data-f="' + qf + '"]');
    if (qb) qb.click(); else refresh();
  }

  // Images that may not be uploaded yet: hide quietly
  document.querySelectorAll("img[data-optional]").forEach(function (im) {
    im.addEventListener("error", function () { im.remove(); });
    if (im.complete && im.naturalWidth === 0) im.remove();
  });
})();
