/* Josh Logistics — legal modal (sample documents) */
(function () {
  "use strict";
  var CONTENT = {
    privacy: { t: "Privacy Policy (sample)", b: "<p>Josh Logistics respects your privacy. We collect only the information needed to fulfil your orders — contact details, order data and shipping addresses — and never sell personal data to third parties.</p><p>Tracking numbers, order history and inventory data are stored securely and used solely to operate your fulfilment. You may request a copy or deletion of your data at any time by emailing <a href='mailto:joshlogistics@gmail.com'>joshlogistics@gmail.com</a>.</p><p>This is a sample policy placeholder for the Josh Logistics demo site.</p>" },
    terms: { t: "Terms of Service (sample)", b: "<p>By using Josh Logistics fulfilment services you agree to our standard terms: transparent per-order pricing (sample rates shown on this site), a 100% order-accuracy SLA with courtesy credits if missed, and no long-term contract — you may cancel anytime with 30 days' notice.</p><p>Storage is billed monthly per occupied location. Liability for stored goods is covered by our warehouse insurance; claims must be filed within 14 days of delivery.</p><p>This is a sample terms placeholder for the Josh Logistics demo site.</p>" },
    compliance: { t: "Compliance (sample)", b: "<p>Josh Logistics prepares shipments to Amazon FBA and Walmart WFS routing guides, follows ISTA packaging standards for fragile goods, and partners with certified carriers for any regulated items.</p><p>Our warehouse at 509 Courtney Way, Mount Laurel, NJ 08054 operates under standard US customs and OSHA workplace-safety requirements.</p><p>This is a sample compliance placeholder for the Josh Logistics demo site.</p>" }
  };
  function open(key) {
    var c = CONTENT[key];
    if (!c) return;
    var m = document.getElementById("legal-modal");
    if (!m) {
      m = document.createElement("div");
      m.id = "legal-modal";
      m.setAttribute("role", "dialog");
      m.setAttribute("aria-modal", "true");
      m.style.cssText = "position:fixed;inset:0;z-index:1300;background:rgba(6,12,30,.55);display:none;align-items:center;justify-content:center;padding:20px";
      m.innerHTML = '<div style="background:#fff;border-radius:20px;max-width:640px;width:100%;max-height:80vh;overflow:auto;padding:34px 34px 28px;position:relative;box-shadow:0 30px 80px rgba(0,0,0,.35)"><button id="legal-close" style="position:absolute;top:14px;right:16px;border:none;background:#F3F4F6;width:38px;height:38px;border-radius:50%;font-size:16px;font-weight:700" aria-label="Close">✕</button><h3 id="legal-title" style="margin-bottom:14px"></h3><div id="legal-body" style="color:#4B5563;font-size:15px;line-height:1.7;display:grid;gap:12px"></div></div>';
      document.body.appendChild(m);
      m.addEventListener("click", function (e) { if (e.target === m) m.style.display = "none"; });
      document.getElementById("legal-close").addEventListener("click", function () { m.style.display = "none"; });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") m.style.display = "none"; });
    }
    document.getElementById("legal-title").textContent = c.t;
    document.getElementById("legal-body").innerHTML = c.b;
    m.style.display = "flex";
  }
  document.querySelectorAll("[data-legal]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); open(a.getAttribute("data-legal")); });
  });
})();
