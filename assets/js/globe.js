/* Josh Logistics — animated global route globe (canvas) */
(function () {
  "use strict";
  var panel = document.getElementById("globe-panel");
  if (!panel) return;
  var canvas = document.getElementById("globe-canvas");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  if (!ctx) { panel.classList.add("no-canvas"); return; }

  var DOTS = window.LAND_DOTS || [];
  var HUB = { name: "Mount Laurel Hub", lat: 39.95, lon: -74.92, role: "Fulfilment Hub", color: "#FFD9A0",
    info: "509 Courtney Way, Mount Laurel, NJ 08054, USA · Receiving, storage, pick & pack, same-day shipping (2PM cutoff), 1–2 day ground to the US East Coast." };
  var SRCS = [
    { name: "Shanghai", lat: 31.23, lon: 121.47, role: "Origin", color: "#FF8A2A", info: "Ocean freight origin — FCL/LCL consolidation into our weekly US-bound sailings." },
    { name: "Karachi", lat: 24.86, lon: 67.0, role: "Origin", color: "#FF8A2A", info: "Primary Pakistan origin port for seller inventory bound for US fulfilment." },
    { name: "Mumbai", lat: 19.08, lon: 72.88, role: "Origin", color: "#FF8A2A", info: "Indian subcontinent origin — air and ocean consolidation to Mount Laurel." },
    { name: "Ho Chi Minh City", lat: 10.82, lon: 106.63, role: "Origin", color: "#FF8A2A", info: "Southeast Asia origin — e-commerce inventory routed through our hub." }
  ];
  var DSTS = [
    { name: "New York", lat: 40.71, lon: -74.0, role: "Destination", color: "#2B7FFF", info: "1–2 day ground from Mount Laurel." },
    { name: "Chicago", lat: 41.88, lon: -87.63, role: "Destination", color: "#2B7FFF", info: "2–3 day ground from Mount Laurel." },
    { name: "Dallas", lat: 41.88 - 9.1, lon: -96.8, role: "Destination", color: "#2B7FFF", info: "2–4 day ground from Mount Laurel." },
    { name: "Los Angeles", lat: 34.05, lon: -118.24, role: "Destination", color: "#2B7FFF", info: "3–5 day ground / next-day air from Mount Laurel." }
  ];
  var METROS = [
    [40.71, -74.0], [34.05, -118.24], [41.88, -87.63], [32.78, -96.8], [37.77, -122.42], [29.76, -95.37],
    [33.75, -84.39], [25.76, -80.19], [47.6, -122.33], [42.36, -71.06], [39.95, -74.92], [43.65, -79.38],
    [49.28, -123.12], [19.43, -99.13], [20.66, -103.35], [8.98, -79.52], [4.71, -74.07], [-12.05, -77.04],
    [-33.45, -70.67], [-34.6, -58.38], [-23.55, -46.63], [51.5, -0.12], [48.85, 2.35], [50.11, 8.68],
    [52.37, 4.9], [40.42, -3.7], [41.9, 12.5], [55.76, 37.62], [41.0, 28.97], [30.04, 31.24], [24.71, 46.68],
    [32.08, 34.78], [37.98, 23.73], [52.52, 13.4], [59.33, 18.07], [53.35, -6.26], [25.2, 55.27],
    [24.86, 67.0], [28.61, 77.21], [23.81, 90.41], [19.08, 72.88], [6.93, 79.86], [31.23, 121.47],
    [22.32, 114.17], [10.82, 106.63], [13.76, 100.5], [1.35, 103.82], [3.14, 101.69], [14.6, 120.98],
    [21.03, 105.85], [35.68, 139.69], [37.57, 126.98], [25.03, 121.57], [-6.21, 106.85], [-33.87, 151.21],
    [-36.85, 174.76], [-33.92, 18.42], [-1.29, 36.82], [6.52, 3.37], [27.72, 85.32]
  ];
  var ALL_NODES = SRCS.concat([HUB], DSTS);

  var W = 0, H = 0, DPR = 1, R = 100, CX = 0, CY = 0;
  var rot = 0.7, tilt = -0.38, running = true, visible = true, raf = null, t0 = performance.now();
  var particles = [];
  for (var i = 0; i < 70; i++) particles.push({ x: Math.random(), y: Math.random(), s: Math.random() * 1.6 + 0.4, v: Math.random() * 0.008 + 0.002, p: Math.random() * 6.28 });

  function resize() {
    var r = panel.getBoundingClientRect();
    var cw = canvas.clientWidth || r.width, ch = canvas.clientHeight || r.height;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = cw; H = ch;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var m = Math.min(W, H);
    R = m * 0.335; CX = W / 2; CY = H / 2 + m * 0.02;
  }
  if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(panel);
  window.addEventListener("resize", resize);
  resize();

  function toVec(lat, lon) {
    var la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
    return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
  }
  function rotate(v, rotY, tiltX) {
    var c = Math.cos(rotY), s = Math.sin(rotY);
    var x = v[0] * c + v[2] * s, z = -v[0] * s + v[2] * c, y = v[1];
    var ct = Math.cos(tiltX), st = Math.sin(tiltX);
    var y2 = y * ct - z * st, z2 = y * st + z * ct;
    return [x, y2, z2];
  }
  function proj(v) {
    var r = rotate(v, rot, tilt);
    return { x: CX + R * r[0], y: CY - R * r[1], z: r[2] };
  }
  function slerp(a, b, t) {
    var dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
    var om = Math.acos(dot), so = Math.sin(om);
    if (so < 1e-6) return a.slice();
    var k1 = Math.sin((1 - t) * om) / so, k2 = Math.sin(t * om) / so;
    return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
  }
  function arcPoints(a, b, lift) {
    var va = toVec(a.lat, a.lon), vb = toVec(b.lat, b.lon), pts = [];
    for (var i = 0; i <= 48; i++) {
      var t = i / 48;
      var p = slerp(va, vb, t);
      var alt = 1 + lift * Math.sin(Math.PI * t);
      pts.push(proj([p[0] * alt, p[1] * alt, p[2] * alt]));
    }
    return pts;
  }

  var arcs = SRCS.map(function (s) { return { from: s, to: HUB, color: "#FF8A2A", lift: 0.22, speed: 0.05, off: Math.random() }; })
    .concat(DSTS.map(function (d) { return { from: HUB, to: d, color: "#2B7FFF", lift: 0.13, speed: 0.07, off: Math.random() }; }));

  var nodePos = [];
  function draw(now) {
    var t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    // particles
    particles.forEach(function (p) {
      p.x += p.v * 0.016; if (p.x > 1.05) p.x = -0.05;
      var a = 0.12 + 0.1 * Math.sin(t * 1.5 + p.p);
      ctx.fillStyle = "rgba(160,190,255," + a.toFixed(3) + ")";
      ctx.fillRect(p.x * W, (p.y + Math.sin(t * 0.4 + p.p) * 0.01) * H, p.s, p.s);
    });
    // sphere
    var g = ctx.createRadialGradient(CX - R * 0.35, CY - R * 0.4, R * 0.1, CX, CY, R * 1.05);
    g.addColorStop(0, "#16295E"); g.addColorStop(0.7, "#0B1E4B"); g.addColorStop(1, "#060F2A");
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, 6.2832); ctx.fillStyle = g; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, 6.2832); ctx.clip();
    ctx.shadowColor = "rgba(90,140,255,.8)"; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, 6.2832); ctx.strokeStyle = "rgba(120,170,255,.35)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.shadowBlur = 0;
    // land dots
    var ds = Math.max(1.1, R / 90);
    for (var j = 0; j < DOTS.length; j++) {
      var v = toVec(DOTS[j][0], DOTS[j][1]);
      var pr = rotate(v, rot, tilt);
      var x = CX + R * pr[0], y = CY - R * pr[1], z = pr[2];
      if (x < -R || x > 2 * R) continue;
      var a = z > 0 ? 0.28 + 0.55 * z : 0.06 + 0.05 * (1 + z);
      ctx.fillStyle = "rgba(150,185,235," + a.toFixed(3) + ")";
      ctx.fillRect(x - ds / 2, y - ds / 2, ds, ds);
    }
    // city light clusters
    METROS.forEach(function (m, i) {
      var pr = rotate(toVec(m[0], m[1]), rot, tilt);
      var x = CX + R * pr[0], y = CY - R * pr[1], z = pr[2];
      var a = z > 0 ? 0.5 + 0.5 * z : 0.08;
      var r = (z > 0 ? 1.6 + z * 1.6 : 1.2) * (R / 220);
      ctx.fillStyle = "rgba(255,205,110," + a.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(x, y, Math.max(0.8, r), 0, 6.2832); ctx.fill();
      if (z > 0.3) {
        ctx.fillStyle = "rgba(255,180,80," + (0.10 * z).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(x, y, Math.max(2, r * 3.2), 0, 6.2832); ctx.fill();
      }
    });
    // arcs (recomputed each frame so they rotate with the globe)
    arcs.forEach(function (a) {
      var pts = arcPoints(a.from, a.to, a.lift);
      ctx.lineCap = "round";
      for (var k = 0; k < pts.length - 1; k++) {
        var z = (pts[k].z + pts[k + 1].z) / 2;
        if (z < -0.25) continue;
        var alpha = z > 0 ? 0.75 : 0.12;
        ctx.strokeStyle = a.color;
        ctx.globalAlpha = alpha * 0.9;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(pts[k].x, pts[k].y); ctx.lineTo(pts[k + 1].x, pts[k + 1].y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // packets
      for (var n = 0; n < 3; n++) {
        var tt = (t * a.speed + a.off + n / 3) % 1;
        var idx = tt * (pts.length - 1), i0 = Math.floor(idx), fr = idx - i0;
        var pp = pts[Math.min(i0 + 1, pts.length - 1)], p0 = pts[i0];
        var x = p0.x + (pp.x - p0.x) * fr, y = p0.y + (pp.y - p0.y) * fr;
        var z = p0.z + (pp.z - p0.z) * fr;
        if (z < -0.1) continue;
        ctx.globalAlpha = Math.max(0.25, z);
        ctx.fillStyle = "#FFFFFF";
        ctx.shadowColor = a.color; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.2832); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    });
    // nodes
    nodePos = [];
    ALL_NODES.forEach(function (c, i) {
      var pr = rotate(toVec(c.lat, c.lon), rot, tilt);
      var x = CX + R * pr[0], y = CY - R * pr[1], z = pr[2];
      var front = z > 0;
      var pulse = 3.2 + Math.sin(t * 2.4 + i) * 1.1 + (front ? 1.2 : 0);
      nodePos.push({ x: x, y: y, z: z, city: c });
      ctx.globalAlpha = front ? 0.95 : 0.22;
      ctx.fillStyle = c.color || "#FFD9A0";
      ctx.shadowColor = c.color || "#FFD9A0"; ctx.shadowBlur = front ? 14 : 4;
      ctx.beginPath(); ctx.arc(x, y, Math.max(2, pulse), 0, 6.2832); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255," + (front ? 0.7 : 0.15) + ")";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, Math.max(2, pulse) + 3.5 + Math.sin(t * 2.4 + i) * 1.5, 0, 6.2832); ctx.stroke();
      ctx.globalAlpha = 1;
    });
    ctx.restore();
    // roman numeral ring
    var ringR = R * 1.24;
    ctx.strokeStyle = "rgba(255,200,110,.35)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(CX, CY, ringR, 0, 6.2832); ctx.stroke();
    var numerals = ["XII", "III", "VI", "IX"];
    ctx.fillStyle = "rgba(255,205,120,.9)";
    ctx.font = "700 " + Math.max(11, R * 0.075) + "px -apple-system, Segoe UI, Roboto, Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (var q = 0; q < 4; q++) {
      var ang = rot * 0.35 + q * Math.PI / 2 + Math.PI / 2;
      var nx = CX + ringR * Math.cos(ang), ny = CY + ringR * Math.sin(ang);
      ctx.fillText(numerals[q], nx, ny);
    }
  }

  function loop(now) {
    if (!running || !visible) return;
    rot += 0.0016;
    draw(now);
    raf = requestAnimationFrame(loop);
  }
  function start() { if (!raf && running && visible && !reduced) raf = requestAnimationFrame(loop); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

  if (reduced) { draw(t0 + 4000); }
  else {
    var visIO = new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      if (visible) start(); else stop();
    }, { threshold: 0.05 });
    visIO.observe(panel);
    start();
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
  }

  /* ---------- node info cards ---------- */
  var card = document.getElementById("globe-card");
  var closeBtn = document.getElementById("globe-card-close");
  function openCard(node, x, y) {
    if (!card) return;
    var c = node.city;
    card.innerHTML = '<button class="globe-close" id="globe-card-close" aria-label="Close">✕</button>' +
      '<div class="role">' + c.role + "</div><h5><i style='background:" + (c.color || "#FFD9A0") + "'></i>" + c.name + "</h5><p>" + c.info + "</p>";
    card.classList.add("show");
    var pw = panel.clientWidth, ph = panel.clientHeight;
    var cw = 280, chh = 150;
    var lx = Math.min(Math.max(10, x - cw / 2), pw - cw - 10);
    var ly = Math.min(Math.max(10, y - chh - 18), ph - chh - 10);
    if (y - chh - 18 < 10) ly = Math.min(y + 22, ph - chh - 10);
    card.style.left = lx + "px"; card.style.top = ly + "px";
    var cb = document.getElementById("globe-card-close");
    if (cb) cb.addEventListener("click", function () { card.classList.remove("show"); });
  }
  function closeCard() { if (card) card.classList.remove("show"); }
  if (canvas) {
    canvas.addEventListener("click", function (e) {
      var r = canvas.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      var best = null, bd = 30;
      nodePos.forEach(function (n) {
        var d = Math.hypot(n.x - x, n.y - y);
        if (d < bd) { bd = d; best = n; }
      });
      if (best) openCard(best, best.x, best.y); else closeCard();
    });
    canvas.style.cursor = "pointer";
    canvas.setAttribute("role", "button");
    canvas.setAttribute("aria-label", "Interactive globe — click a city node for route details. City list below.");
    canvas.tabIndex = 0;
    canvas.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && nodePos.length) openCard(nodePos[0], nodePos[0].x, nodePos[0].y);
    });
  }
  // keyboard-accessible city chips
  var chipRow = document.getElementById("globe-cities");
  if (chipRow) {
    ALL_NODES.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "city-chip";
      b.innerHTML = '<i style="background:' + (c.color || "#FFD9A0") + '"></i>' + c.name;
      b.addEventListener("click", function () {
        var n = null;
        nodePos.forEach(function (p) { if (p.city === c) n = p; });
        if (n) openCard(n, n.x, n.y);
        else openCard({ city: c, x: panel.clientWidth / 2, y: panel.clientHeight / 2 }, panel.clientWidth / 2, panel.clientHeight / 2);
      });
      chipRow.appendChild(b);
    });
  }

  /* ---------- live HUD clocks ---------- */
  var clocks = [
    ["GMT", "UTC"], ["New York", "America/New_York"], ["London", "Europe/London"], ["Tokyo", "Asia/Tokyo"]
  ];
  var clockEls = [];
  clocks.forEach(function (c) {
    var chip = document.querySelector('.clock-chip[data-tz="' + c[1] + '"] b');
    clockEls.push([c[0], c[1], chip]);
  });
  function tickClocks() {
    var now = new Date();
    clockEls.forEach(function (c) {
      if (!c[2]) return;
      try {
        c[2].textContent = new Intl.DateTimeFormat("en-GB", {
          timeZone: c[1], hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
        }).format(now);
      } catch (e) { c[2].textContent = now.toISOString().substr(11, 8) + "Z"; }
    });
  }
  tickClocks();
  setInterval(tickClocks, 1000);
})();
