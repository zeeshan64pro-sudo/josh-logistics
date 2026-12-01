/* Josh Logistics — main interactions */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- loader ---------- */
  window.addEventListener("load", function () {
    setTimeout(function () {
      var l = $("#loader");
      if (l) { l.classList.add("done"); setTimeout(function () { l.remove(); }, 450); }
    }, 650);
  });
  setTimeout(function () { var l = $("#loader"); if (l) { l.classList.add("done"); setTimeout(function () { l.remove(); }, 450); } }, 2500);

  /* ---------- header ---------- */
  var header = $("#header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var burger = $("#hamburger"), mmenu = $("#mobile-menu");
  if (burger && mmenu) {
    burger.addEventListener("click", function () {
      var open = mmenu.classList.toggle("open");
      burger.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", open);
    });
    $$("a", mmenu).forEach(function (a) {
      a.addEventListener("click", function () {
        mmenu.classList.remove("open"); burger.classList.remove("open");
        document.body.classList.remove("menu-open");
      });
    });
  }
  // active nav by page
  var page = location.pathname.split("/").pop() || "index.html";
  $$(".nav a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href && href.split("/").pop().split("#")[0] === page) a.classList.add("active");
  });

  /* ---------- hero headline word animation ---------- */
  $$(".hero h1").forEach(function (h1) {
    var words = h1.textContent.trim().split(/\s+/);
    h1.innerHTML = words.map(function (w, i) {
      return '<span class="w" style="animation-delay:' + (0.15 + i * 0.12) + 's">' + w + "</span>";
    }).join(" ");
  });

  /* ---------- reveal on scroll ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$(".reveal").forEach(function (el) { io.observe(el); });

  /* ---------- count-up stats (final values already in HTML) ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    var pre = el.getAttribute("data-pre") || "", suf = el.getAttribute("data-suf") || "";
    if (reduced || isNaN(target)) return;
    var dur = 1400, t0 = null;
    function frame(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.innerHTML = pre + (target * e).toFixed(dec) + (suf ? '<em>' + suf + "</em>" : "");
      if (p < 1) requestAnimationFrame(frame);
      else el.innerHTML = pre + target.toFixed(dec) + (suf ? '<em>' + suf + "</em>" : "");
    }
    requestAnimationFrame(frame);
  }
  var statIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { animateCount(e.target); statIO.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  $$("[data-count]").forEach(function (el) { statIO.observe(el); });

  /* ---------- tracking bar ---------- */
  var trackForm = $("#track-form"), trackInput = $("#track-input"), trackErr = $("#track-error"), trackRes = $("#track-result");
  function fmt(d) { return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); }
  function fmtT(d) { return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }
  if (trackForm) {
    trackForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var code = (trackInput.value || "").trim().toUpperCase();
      if (!code) { trackErr.textContent = "Please enter a tracking number, e.g. JL8842PK."; trackInput.focus(); return; }
      trackErr.textContent = "";
      var now = new Date();
      var d3 = new Date(now.getTime() - 3 * 864e5), d2 = new Date(now.getTime() - 2 * 864e5),
          d1 = new Date(now.getTime() - 1 * 864e5), d0 = now;
      var stages = [
        { t: "Received at warehouse", d: fmt(d3) + " · 9:12 AM", l: "509 Courtney Way, Mount Laurel, NJ 08054", cls: "done" },
        { t: "In transit — linehaul", d: fmt(d2) + " · 6:40 PM", l: "Departed Newark, NJ hub", cls: "done" },
        { t: "Out for delivery", d: fmt(d1) + " · 8:05 AM", l: "Local carrier hub, Northeast region", cls: "done" },
        { t: "Delivered", d: fmt(d0) + " · " + fmtT(d0), l: "Signed for at front desk", cls: "now" }
      ];
      trackRes.innerHTML = '<h4>Shipment ' + code.replace(/</g, "") + ' <span style="color:var(--orange)">· Delivered</span></h4>' +
        '<div class="tsub">Sample live tracking · Josh Logistics real-time visibility</div>' +
        '<div class="tl">' + stages.map(function (s) {
          return '<div class="tl-item ' + s.cls + '"><div class="t">' + s.t + '</div><div class="d">' + s.d + " — " + s.l + "</div></div>";
        }).join("") + "</div>";
      trackRes.classList.add("show");
    });
  }

  /* ---------- marquee (duplicate track for seamless loop) ---------- */
  $$(".marquee-track").forEach(function (t) { t.innerHTML += t.innerHTML; });

  /* ---------- testimonials ---------- */
  var TESTIMONIALS = [
    {
      quote: "We scaled from 200 to 1,500 orders a day without hiring a single warehouse staffer. Josh Logistics receives our containers from Karachi, preps them, and our US customers get 1–2 day delivery. It feels like we have a US team — because we do.",
      name: "Ayesha Rahman", role: "Founder, Zenara Home · Lahore, Pakistan", img: "assets/img/t3.jpg", cap: "Zenara Home · Lahore → Mount Laurel, NJ"
    },
    {
      quote: "Fulfilment costs dropped 23% in the first quarter and order accuracy has been 99.98%. The 2PM same-day cutoff alone changed how our customers perceive our brand.",
      name: "Marcus Bell", role: "CEO, Bellwright Tools · Austin, TX", img: "assets/img/t1.jpg", cap: "Bellwright Tools · Austin, TX"
    },
    {
      quote: "Walmart WFS and our Shopify DTC store finally run from one dashboard. Returns processing is faster than our old in-house team, and reports land in my inbox every morning.",
      name: "Sofia Marino", role: "COO, Marino Beauty · Toronto, Canada", img: "assets/img/t2.jpg", cap: "Marino Beauty · Toronto, Canada"
    },
    {
      quote: "Our FBA rejection rate went from 4% to effectively zero after moving prep to Josh Logistics. The 7-point prep checklist they run before every shipment is worth every cent.",
      name: "Daniel Okafor", role: "Director of Ops, Okafor Electronics · Chicago, IL", img: "assets/img/t4.jpg", cap: "Okafor Electronics · Chicago, IL"
    },
    {
      quote: "Same-day shipping used to be a marketing lie for us. Now orders placed before 2PM ship the same day, and our repeat-purchase rate is up 18% in six months.",
      name: "Emily Zhang", role: "Founder, Zhang Kitchen Co. · Vancouver, Canada", img: "assets/img/t5.jpg", cap: "Zhang Kitchen Co. · Vancouver, Canada"
    }
  ];
  var tQuote = $("#t-quote"), tName = $("#t-name"), tRole = $("#t-role"), tImg = $("#t-img"), tCap = $("#t-cap"),
      tDots = $("#t-dots"), tLeft = $("#testi-left");
  var tIdx = 0, tTimer = null;
  function renderT(i) {
    var t = TESTIMONIALS[i];
    if (!tQuote) return;
    [tQuote, tName, tRole].forEach(function (el) { el.classList.remove("fade-swap"); void el.offsetWidth; el.classList.add("fade-swap"); });
    tQuote.textContent = "“" + t.quote + "”";
    tName.textContent = t.name; tRole.textContent = t.role;
    tImg.src = t.img; tImg.alt = "Portrait of " + t.name + ", " + t.role;
    tCap.textContent = t.cap;
    $$("button", tDots).forEach(function (b, j) { b.classList.toggle("on", j === i); });
    tIdx = i;
  }
  if (tDots) {
    TESTIMONIALS.forEach(function (_, i) {
      var b = document.createElement("button");
      b.setAttribute("aria-label", "Show testimonial " + (i + 1));
      b.addEventListener("click", function () { renderT(i); restartT(); });
      tDots.appendChild(b);
    });
    renderT(0);
    function restartT() { if (tTimer) clearInterval(tTimer); if (!reduced) tTimer = setInterval(function () { renderT((tIdx + 1) % TESTIMONIALS.length); }, 6000); }
    restartT();
    var prev = $("#t-prev"), next = $("#t-next");
    if (prev) prev.addEventListener("click", function () { renderT((tIdx - 1 + TESTIMONIALS.length) % TESTIMONIALS.length); restartT(); });
    if (next) next.addEventListener("click", function () { renderT((tIdx + 1) % TESTIMONIALS.length); restartT(); });
    if (tLeft) {
      tLeft.addEventListener("mouseenter", function () { if (tTimer) clearInterval(tTimer); });
      tLeft.addEventListener("mouseleave", restartT);
    }
  }

  /* ---------- FAQ accordion ---------- */
  $$(".faq-item").forEach(function (item) {
    var btn = $(".faq-q", item), ans = $(".faq-a", item);
    function setOpen(open) {
      item.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open);
      ans.style.maxHeight = open ? ans.scrollHeight + "px" : "0px";
    }
    btn.addEventListener("click", function () { setOpen(!item.classList.contains("open")); });
    if (item.classList.contains("open")) setOpen(true);
  });
  window.addEventListener("resize", function () {
    $$(".faq-item.open .faq-a").forEach(function (a) { a.style.maxHeight = a.scrollHeight + "px"; });
  });

  /* ---------- cookie banner ---------- */
  var cookie = $("#cookie");
  if (cookie) {
    var saved = null;
    try { saved = localStorage.getItem("jl-cookie"); } catch (e) {}
    if (!saved) setTimeout(function () { cookie.classList.add("show"); }, 1400);
    function closeCookie(v) {
      try { localStorage.setItem("jl-cookie", JSON.stringify(v)); } catch (e) {}
      cookie.classList.remove("show");
    }
    var acc = $("#ck-accept"), rej = $("#ck-reject"), cus = $("#ck-custom"), cusPanel = $("#cookie-custom"), save = $("#ck-save");
    if (acc) acc.addEventListener("click", function () { closeCookie({ necessary: true, analytics: true, marketing: true }); });
    if (rej) rej.addEventListener("click", function () { closeCookie({ necessary: true, analytics: false, marketing: false }); });
    if (cus) cus.addEventListener("click", function () { cusPanel.classList.toggle("open"); });
    if (save) save.addEventListener("click", function () {
      closeCookie({
        necessary: true,
        analytics: !!($("#ck-a") && $("#ck-a").checked),
        marketing: !!($("#ck-m") && $("#ck-m").checked)
      });
    });
  }

  /* ---------- newsletter ---------- */
  var newsForm = $("#news-form");
  if (newsForm) {
    newsForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var em = $("#news-email").value.trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
      var note = $("#news-ok");
      if (!ok) { note.textContent = "Please enter a valid email address."; note.style.color = "#FF9C8A"; note.classList.add("show"); return; }
      note.textContent = "Subscribed! Fulfilment insights are on the way to " + em + ".";
      note.style.color = "#7BE3A8"; note.classList.add("show");
      newsForm.reset();
    });
  }

  /* ---------- footer contact form ---------- */
  var footForm = $("#foot-contact-form");
  if (footForm) {
    footForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var em = $("#fc-email").value.trim();
      var note = $("#fc-note");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
        note.textContent = "Please enter a valid work email."; note.style.color = "#FF9C8A"; note.classList.add("show"); return;
      }
      note.textContent = "Thanks! Our team replies to " + em + " in under 5 minutes on business days.";
      note.style.color = "#7BE3A8"; note.classList.add("show");
      footForm.reset();
    });
  }

  /* ---------- live chat ---------- */
  var fab = $("#chat-fab"), panel = $("#chat-panel"), chatBody = $("#chat-body"), chatInput = $("#chat-input"), chatSend = $("#chat-send");
  function chatToggle(open) {
    panel.classList.toggle("open", open);
    fab.setAttribute("aria-expanded", open);
    if (open && chatBody.children.length <= 1) {
      addMsg("bot", "Hi! I'm Josh, the Josh Logistics assistant. Ask me about Pakistan→USA shipping, pricing, tracking, hours or our warehouse.");
    }
  }
  function addMsg(who, text) {
    var d = document.createElement("div");
    d.className = "msg " + who;
    d.innerHTML = text;
    chatBody.appendChild(d);
    chatBody.scrollTop = chatBody.scrollHeight;
  }
  function botReply(q) {
    var s = q.toLowerCase();
    if (/pak|usa|united states|cross.?border|overseas/.test(s) && /(ship|send|fulfil|fulfill|deliver)/.test(s) || /pakistan/.test(s)) {
      return "Yes — selling in the USA from Pakistan is our specialty. We receive and store your inventory at <b>509 Courtney Way, Mount Laurel, NJ 08054</b>, then pick, pack and ship domestically with same-day dispatch (2PM cutoff). No US entity required, and our support hours overlap both time zones. Want a quote? Use the <a href='contact.html#get-quote'>free quote form</a>.";
    }
    if (/track/.test(s)) {
      return "You can track any shipment from the tracking bar on the <a href='index.html#tracking'>home page</a> — try sample number <b>JL8842PK</b> to see a live timeline. All Josh Logistics shipments include real-time tracking.";
    }
    if (/pric|cost|rate|fee|charge|expensive/.test(s)) {
      return "Plans start from <b>$4.10 per order</b> (sample rate — Starter plan) with free receiving, a dedicated account manager and a 100% accuracy SLA. Storage is billed separately by location (Bin / Shelf / Pallet). See the <a href='pricing.html'>pricing page</a> for live calculators.";
    }
    if (/fba|amazon|walmart|wfs/.test(s)) {
      return "We do full <b>Amazon FBA prep</b> and <b>Walmart WFS prep</b> in-house — labelling, polybagging, inspection and routing to the right fulfilment centre, plus B2B/wholesale shipments. No brokers, no middlemen.";
    }
    if (/hour|open|time|est|when.*(reply|respond|available)/.test(s)) {
      return "Our team is available <b>Mon–Fri, 10AM–5PM EST</b>, with average first response under 5 minutes on business days. Email <a href='mailto:joshlogistics@gmail.com'>joshlogistics@gmail.com</a> or call <a href='tel:+14849359177'>+1 (484) 935-9177</a>.";
    }
    if (/where|address|warehouse|location|mount laurel/.test(s)) {
      return "Our warehouse is at <b>509 Courtney Way, Mount Laurel, NJ 08054, USA</b> — 1–2 day ground shipping to most of the US East Coast. We currently operate one fulfilment centre.";
    }
    if (/return/.test(s)) {
      return "Returns are handled in-house: fast processing, item inspection and grading, restock or quarantine, and detailed return reports — usually within 24–48 hours of the return arriving.";
    }
    if (/integrat|shopify|tiktok|woocommerce|connect|cart/.test(s)) {
      return "We integrate one-click with Shopify, Amazon, Walmart, TikTok Shop, WooCommerce, BigCommerce, Wix, Squarespace, eBay, Etsy and ShipStation — no developer needed. Inventory syncs in real time.";
    }
    if (/hello|hi|hey/.test(s)) {
      return "Hello! How can I help — shipping from Pakistan to the USA, pricing, tracking, or something else?";
    }
    if (/sku|storage|bin|shelf|pallet/.test(s)) {
      return "Storage is billed per location: <b>Bin, Shelf or Pallet</b>, monthly, with no long-term contract. Each unique SKU needs its own location — try the SKU calculator on the <a href='pricing.html#calculators'>pricing page</a>.";
    }
    return "Great question! For anything detailed, email <a href='mailto:joshlogistics@gmail.com'>joshlogistics@gmail.com</a> or call <a href='tel:+14849359177'>+1 (484) 935-9177</a> (Mon–Fri 10AM–5PM EST) — or get a <a href='contact.html#get-quote'>free quote</a> and we'll reply in under 5 minutes on business days.";
  }
  function sendChat() {
    var v = chatInput.value.trim();
    if (!v) return;
    addMsg("user", v.replace(/</g, "&lt;"));
    chatInput.value = "";
    setTimeout(function () { addMsg("bot", botReply(v)); }, 450);
  }
  if (fab && panel) {
    fab.addEventListener("click", function () { chatToggle(!panel.classList.contains("open")); });
    var oc = $("#open-chat");
    if (oc) oc.addEventListener("click", function () { chatToggle(true); });
    if (chatSend) chatSend.addEventListener("click", sendChat);
    if (chatInput) chatInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); sendChat(); } });
  }

  /* ---------- quote wizard ---------- */
  var wizard = $("#wizard");
  if (wizard) {
    var steps = $$(".w-step", wizard);
    var cur = 0;
    var bar = $("#w-bar"), label = $("#w-label");
    function showStep(i) {
      cur = i;
      steps.forEach(function (s, j) { s.style.display = j === i ? "block" : "none"; });
      bar.style.width = ((i + 1) / steps.length * 100) + "%";
      label.textContent = "Step " + (i + 1) + " of " + steps.length;
      var err = $(".w-error", steps[i]); if (err) err.textContent = "";
      wizard.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
    }
    function err(msg) {
      var e = $(".w-error", steps[cur]);
      if (e) e.textContent = msg;
    }
    function field(id) { return $("#" + id); }
    function val(id) { var f = field(id); return f ? f.value.trim() : ""; }
    function mark(id, bad) { var f = field(id); if (f) f.classList.toggle("err", bad); }
    function chipsVal(name) {
      return $$('.chip-opt.on[data-group="' + name + '"]').map(function (c) { return c.getAttribute("data-val"); });
    }
    function validate(i) {
      if (i === 0) {
        var bad = false;
        [["q-first", "Please enter your first name."], ["q-last", "Please enter your last name."]].forEach(function (p) {
          var ok = !!val(p[0]); mark(p[0], !ok); if (!ok) { err(p[1]); bad = true; }
        });
        var em = val("q-email");
        var eok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em); mark("q-email", !eok);
        if (!eok) { err("Please enter a valid email address."); bad = true; }
        var ph = val("q-phone");
        var pok = /^[\d\s()+-]{7,}$/.test(ph); mark("q-phone", !pok);
        if (!pok) { err("Please enter your phone number (local number only, country code selected separately)."); bad = true; }
        return !bad;
      }
      if (i === 1) {
        if (!val("q-volume")) { err("Please select your monthly order volume."); mark("q-volume", true); return false; }
        mark("q-volume", false);
        if (chipsVal("channels").length === 0) { err("Please choose at least one sales channel."); return false; }
        return true;
      }
      if (i === 2) {
        if (chipsVal("services").length === 0) { err("Please choose at least one service you need."); return false; }
        var sk = parseInt(val("q-skus"), 10);
        if (!sk || sk < 1) { err("Please enter the number of SKUs (minimum 1)."); mark("q-skus", true); return false; }
        mark("q-skus", false);
        return true;
      }
      if (i === 3) {
        if (val("q-message").length < 10) { err("Please tell us a little about your operation (at least 10 characters)."); mark("q-message", true); return false; }
        mark("q-message", false);
        return true;
      }
      return true;
    }
    $$(".chip-opt").forEach(function (c) {
      c.addEventListener("click", function () {
        if (c.getAttribute("data-single") === "1") {
          $$('.chip-opt[data-group="' + c.getAttribute("data-group") + '"]').forEach(function (o) { o.classList.remove("on"); });
          c.classList.add("on");
        } else {
          c.classList.toggle("on");
        }
      });
    });
    $$(".w-next", wizard).forEach(function (b) {
      b.addEventListener("click", function () {
        if (validate(cur) && cur < steps.length - 1) showStep(cur + 1);
      });
    });
    $$(".w-back", wizard).forEach(function (b) {
      b.addEventListener("click", function () { if (cur > 0) showStep(cur - 1); });
    });
    wizard.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName !== "TEXTAREA" && e.target.tagName !== "BUTTON") {
        e.preventDefault();
        var nb = $(".w-next", steps[cur]) || $('button[type="submit"]', steps[cur]);
        if (nb && steps[cur].style.display !== "none") nb.click();
      }
    });
    wizard.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(3)) return;
      var ref = "JL-" + Math.floor(100000 + Math.random() * 900000);
      var first = val("q-first"), em = val("q-email"), vol = val("q-volume");
      var body = encodeURIComponent(
        "Free quote request " + ref + "\n\nName: " + val("q-first") + " " + val("q-last") +
        "\nEmail: " + em + "\nPhone: " + val("q-cc") + " " + val("q-phone") +
        "\nMonthly order volume: " + vol +
        "\nChannels: " + chipsVal("channels").join(", ") +
        "\nServices: " + chipsVal("services").join(", ") +
        "\nSKUs: " + val("q-skus") + "\n\nMessage:\n" + val("q-message"));
      var sum = $("#w-summary");
      sum.innerHTML = "<div class='w-success'><div class='ok'>✓</div>" +
        "<h3>Thanks, " + first.replace(/</g, "") + " — your free quote request is in.</h3>" +
        "<p>Our sales team replies in <b>under 5 minutes on business days</b> (Mon–Fri, 10AM–5PM EST).</p>" +
        "<p class='ref'>Reference " + ref + " · " + vol + " orders/mo · " + chipsVal("channels").length + " channel(s)</p>" +
        "<p><a class='btn btn-primary' href='mailto:joshlogistics@gmail.com?subject=" + encodeURIComponent("Free quote request " + ref) + "&body=" + body + "'>Email this request to joshlogistics@gmail.com →</a></p>" +
        "<p style='margin-top:16px'><button type='button' class='btn btn-secondary' id='w-again'>Start another request</button></p></div>";
      steps.forEach(function (s) { s.style.display = "none"; });
      bar.style.width = "100%";
      label.textContent = "Done";
      $("#w-again").addEventListener("click", function () { wizard.reset(); showStep(0); sum.innerHTML = ""; sum.style.display = "none"; });
      sum.style.display = "block";
      wizard.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
    });
    showStep(0);
  }

  /* ---------- calculators ---------- */
  function fmtMoney(n) { return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }
  function bindRange(id, outId, fmt) {
    var r = $("#" + id), o = $(outId);
    if (!r || !o) return;
    function u() { o.textContent = fmt ? fmt(+r.value) : r.value; }
    r.addEventListener("input", u); u();
  }
  // 1. Receiving
  var rc = { p: $("#c1-pallets"), c: $("#c1-cartons"), u: $("#c1-units") };
  function calcReceiving() {
    if (!rc.p) return;
    var p = +rc.p.value, c = +rc.c.value, u = +rc.u.value;
    var pallets = p * 35, cartons = p * c * 0.45, units = p * c * u * 0.06;
    var total = pallets + cartons + units;
    $("#c1-pallets-v").textContent = p;
    $("#c1-cartons-v").textContent = c;
    $("#c1-units-v").textContent = u;
    $("#c1-total").innerHTML = fmtMoney(total) + " <small>one-time (sample rates)</small>";
    $("#c1-break").innerHTML =
      "<div>Pallet handling (" + p + " × $35.00): <b>" + fmtMoney(pallets) + "</b></div>" +
      "<div>Carton processing (" + (p * c) + " × $0.45): <b>" + fmtMoney(cartons) + "</b></div>" +
      "<div>Unit handling (" + (p * c * u).toLocaleString() + " × $0.06): <b>" + fmtMoney(units) + "</b></div>";
  }
  // 2. SKU / storage
  var c2 = { s: $("#c2-skus"), m: $("#c2-months") };
  var RATES = { bin: 8, shelf: 28, pallet: 95 };
  function calcStorage() {
    if (!c2.s) return;
    var s = +c2.s.value, m = +c2.m.value;
    var type = ($('.seg button.on[data-g="c2type"]') || {}).dataset ? $('.seg button.on[data-g="c2type"]').getAttribute("data-val") : "bin";
    var rate = RATES[type] || 8;
    var monthly = s * rate, total = monthly * m;
    $("#c2-skus-v").textContent = s.toLocaleString();
    $("#c2-months-v").textContent = m;
    $("#c2-type-v").textContent = type.charAt(0).toUpperCase() + type.slice(1) + " ($" + rate + "/SKU/mo)";
    $("#c2-total").innerHTML = fmtMoney(total) + " <small>= " + fmtMoney(monthly) + "/mo × " + m + " mo</small>";
    $("#c2-break").innerHTML = "<div>" + s.toLocaleString() + " SKUs × " + type + " location (" + fmtMoney(rate) + "/mo each): <b>" + fmtMoney(monthly) + "/mo</b></div>" +
      "<div>Over " + m + " month(s): <b>" + fmtMoney(total) + "</b></div>";
  }
  // 3. FBA prep
  var c3 = { u: $("#c3-units") };
  var PREP = { label: 0.55, polybag: 0.35, bubble: 0.5, insert: 0.25 };
  function calcFba() {
    if (!c3.u) return;
    var u = +c3.u.value;
    var opts = $$('.chip-opt.on[data-group="c3opts"]').map(function (c) { return c.getAttribute("data-val"); });
    var per = opts.reduce(function (a, k) { return a + (PREP[k] || 0); }, 0);
    var total = u * per;
    $("#c3-units-v").textContent = u.toLocaleString();
    $("#c3-total").innerHTML = fmtMoney(total) + " <small>prep only (sample rates)</small>";
    $("#c3-break").innerHTML = opts.length
      ? "<div>" + u.toLocaleString() + " units × $" + per.toFixed(2) + "/unit (" + opts.join(" + ") + "): <b>" + fmtMoney(total) + "</b></div>"
      : "<div>Select prep options above to price your shipment.</div>";
  }
  ["#c1-pallets", "#c1-cartons", "#c1-units"].forEach(function (id) { var el = $(id); if (el) el.addEventListener("input", calcReceiving); });
  ["#c2-skus", "#c2-months"].forEach(function (id) { var el = $(id); if (el) el.addEventListener("input", calcStorage); });
  $$('.seg button[data-g="c2type"]').forEach(function (b) {
    b.addEventListener("click", function () {
      $$('.seg button[data-g="c2type"]').forEach(function (o) { o.classList.remove("on"); });
      b.classList.add("on"); calcStorage();
    });
  });
  if (c3.u) c3.u.addEventListener("input", calcFba);
  $$('.chip-opt[data-group="c3opts"]').forEach(function (c) { c.addEventListener("click", function () { c.classList.toggle("on"); calcFba(); }); });
  $$(".calc-toggle").forEach(function (b) {
    b.addEventListener("click", function () {
      var d = $("#" + b.getAttribute("data-target"));
      var open = d.style.display === "block";
      d.style.display = open ? "none" : "block";
      b.textContent = open ? "View Complete Calculator" : "Hide Breakdown";
    });
  });
  calcReceiving(); calcStorage(); calcFba();
})();
