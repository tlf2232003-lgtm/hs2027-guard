(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const cfg = window.HS2027GUARD_CONFIG || {};
  const isPro = !!(window.HS2027GUARD_CONFIG && window.HS2027GUARD_CONFIG.offlinePro === true);
  function row(body, values) {
    const tr = document.createElement("tr");
    values.forEach(v => {
      const td = document.createElement("td");
      td.textContent = String(v == null ? "" : v);
      tr.appendChild(td);
    });
    body.appendChild(tr);
  }
  function clear(el) { el.replaceChildren(); }
  function stat(body, label, value) {
    const d = document.createElement("div");
    d.className = "stat-card";
    const a = document.createElement("div"); a.className = "stat-label"; a.textContent = label;
    const b = document.createElement("div"); b.className = "stat-val"; b.textContent = String(value);
    d.append(a, b); body.appendChild(d);
  }
  function download(name, content, mime) {
    if (!isPro) return;
    const url = URL.createObjectURL(new Blob([content], {type: mime}));
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function cell(v) { return String(v == null ? "" : v).replace(/\|/g, "\\|").replace(/\r?\n/g, " "); }
  function init() {
    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === btn.getAttribute("data-tab")));
      });
    });
    ["exportMdBtn","exportJsonBtn","exportIcsBtn"].forEach(id => { $(id).disabled = !isPro; });
    $("proStatusBadge").textContent = isPro ? "Pro Offline Unlocked" : "Free Mode — " + cfg.proPriceLabel;
    $("proStatusBadge").className = isPro ? "pill ok" : "pill info";

    const E = window.HS2027GuardEngine;
    let reports = [];
    function render() {
      clear($("auditSummary")); clear($("auditTableBody"));
      const findings = reports.flatMap(r => r.findings);
      stat($("auditSummary"), "Files scanned", reports.length);
      stat($("auditSummary"), "Findings", findings.length);
      stat($("auditSummary"), "High severity", findings.filter(f => f.severity === "high").length);
      stat($("auditSummary"), "Medium severity", findings.filter(f => f.severity === "med").length);
      findings.forEach(f => row($("auditTableBody"), [f.file + ":" + f.line, f.severity + " / " + f.track + " — " + f.rule, f.snippet, f.guidance]));
      if (!findings.length) {
        row($("auditTableBody"), ["No findings detected in the scanned content."]);
        $("auditTableBody").firstChild.firstChild.colSpan = 5;
      }
    }
    $("scanBtn").addEventListener("click", () => {
      reports = [E.auditText("pasted-snippet", $("codeInput").value)];
      render();
    });
    $("loadSampleBtn").addEventListener("click", () => {
      $("codeInput").value = [
        '// Synthetic HubSpot integration: https://example.invalid',
        'const legacy = "/_hcms/api/example";',
        'const associations = "/crm/v4/objects/contacts";',
        'const properties = { currentlyinworkflow: false, hs_lead_title: "Example" };',
        'const current = "/hs/serverless/example";'
      ].join("\n");
      $("scanBtn").click();
    });
    async function files(list) {
      if (!list.length) return;
      try {
        reports = await Promise.all(Array.from(list).map(async f => E.auditText(f.name, await f.text())));
        render();
      } catch (err) {
        alert("Could not read the selected files: " + err.message);
      }
    }
    $("fileDropzone").addEventListener("click", () => $("filePicker").click());
    $("filePicker").addEventListener("click", e => e.stopPropagation());
    $("filePicker").addEventListener("change", () => files($("filePicker").files));
    $("fileDropzone").addEventListener("dragover", e => e.preventDefault());
    $("fileDropzone").addEventListener("drop", e => { e.preventDefault(); files(e.dataTransfer.files); });

    [...new Set(E.SUNSET_PROPERTIES.map(p => p.obj))].forEach(obj => {
      const o = document.createElement("option"); o.value = obj; o.textContent = obj;
      $("objFilter").appendChild(o);
    });
    function props() {
      clear($("propsCatalogBody"));
      const q = $("propSearch").value.trim().toLowerCase();
      E.SUNSET_PROPERTIES.forEach((p, i) => {
        if ($("objFilter").value !== "ALL" && $("objFilter").value !== p.obj) return;
        if (q && ![p.obj,p.prop,p.replacement || ""].join(" ").toLowerCase().includes(q)) return;
        row($("propsCatalogBody"), [i + 1, p.obj + " (" + p.objId + ")", p.prop, p.replacement || "Remove property"]);
      });
    }
    $("objFilter").addEventListener("change", props);
    $("propSearch").addEventListener("input", props);
    props();
    E.TIMELINE_EVENTS.forEach(ev => {
      const d = document.createElement("div");
      d.className = "notice-box";
      const h = document.createElement("h3"); h.textContent = ev.date + " — " + ev.title;
      const p = document.createElement("p"); p.textContent = ev.detail;
      d.append(h,p); $("timelineList").appendChild(d);
    });
    $("exportMdBtn").addEventListener("click", () => {
      const lines = ["# HS2027Guard — Redacted Audit Report", "", "| Location | Severity | Finding | Redacted Snippet | Action |", "|---|---|---|---|---|"];
      reports.flatMap(r => r.findings).forEach(f => lines.push("| " + [f.file+":"+f.line,f.severity,f.rule,f.snippet,f.guidance].map(cell).join(" | ") + " |"));
      download("hs2027guard-audit.md", lines.join("\n"), "text/markdown");
    });
    $("exportJsonBtn").addEventListener("click", () => download("hs2027guard-audit.json", JSON.stringify({reports},null,2), "application/json"));
    $("exportIcsBtn").addEventListener("click", () => download("hs2027guard-deadlines.ics", E.generateIcs(E.TIMELINE_EVENTS), "text/calendar"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

;(function () {
  function renderProPurchase() {
    var cfg = window.HS2027GUARD_CONFIG || {};
    var box = document.getElementById("pro-purchase");
    if (!box) return;
    var price = cfg.proPriceLabel || ("$" + (cfg.proPriceUsd || cfg.priceUsd));
    if (!/one[ -]?time/i.test(price)) price += " one-time";
    document.getElementById("pro-purchase-price").textContent = price;
    var target = document.getElementById("pro-checkout");
    target.textContent = "";
    var url = typeof cfg.checkoutUrl === "string" ? cfg.checkoutUrl.trim() : "";
    if (url && /^https:\/\//i.test(url)) {
      var link = document.createElement("a");
      link.id = "pro-get-link";
      link.className = "btn";
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Get Pro";
      target.appendChild(link);
    } else {
      target.textContent = "Coming soon on SellApp";
    }
    if (cfg.offlinePro === true) {
      target.textContent = "You are using the Pro offline package.";
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderProPurchase);
  else renderProPurchase();
})();
