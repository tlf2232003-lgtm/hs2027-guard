(function (root) {
  "use strict";

  // All 44 verified sunset CRM properties from HubSpot's official Dec 3, 2026 changelog
  // https://developers.hubspot.com/changelog/remove-sunset-crm-object-properties-from-the-api
  const SUNSET_PROPERTIES = [
    { obj: "CONTACT", objId: "0-1", prop: "currentlyinworkflow", replacement: null },
    { obj: "CONTACT", objId: "0-1", prop: "ownername", replacement: null },
    { obj: "CONTACT", objId: "0-1", prop: "hs_enriched_email_bounce_detected", replacement: null },
    { obj: "CONTACT", objId: "0-1", prop: "hs_feedback_last_nps_rating", replacement: "hs_feedback_last_nps_rating_number" },
    { obj: "LEAD", objId: "0-136", prop: "hs_lead_title", replacement: "hs_lead_name" },
    { obj: "GOAL_TARGET", objId: "0-74", prop: "hs_currency", replacement: null },
    { obj: "GOAL_TARGET", objId: "0-74", prop: "hs__migration_soft_delete", replacement: null },
    { obj: "GOAL_TARGET", objId: "0-74", prop: "hs_legacy_sql_id", replacement: "legacy_unique_sql_id" },
    { obj: "CUSTOMER_SUCCESS_ALERT", objId: "0-500", prop: "hs_alert_type", replacement: null },
    { obj: "USER", objId: "0-115", prop: "hs_direct_teams", replacement: null },
    { obj: "TICKET", objId: "0-5", prop: "hs_cx_negative_signals", replacement: null },
    { obj: "TICKET", objId: "0-5", prop: "hs_cx_positive_signals", replacement: null },
    { obj: "TICKET", objId: "0-5", prop: "hs_first_assignee_type", replacement: null },
    { obj: "TICKET", objId: "0-5", prop: "hs_time_to_first_assign", replacement: null },
    { obj: "TICKET", objId: "0-5", prop: "hs_first_visitor_message_sentiment", replacement: null },
    { obj: "TICKET", objId: "0-5", prop: "hs_last_visitor_message_sentiment", replacement: null },
    { obj: "TICKET", objId: "0-5", prop: "hs_overall_visitor_messages_sentiment", replacement: null },
    { obj: "SERVICE_QUALITY_ASSESSMENT", objId: "0-1221", prop: "hs_overall_communication_score", replacement: null },
    { obj: "MARKETING_EMAIL", objId: "0-29", prop: "hs_email_type", replacement: "hs_type" },
    { obj: "MARKETING_EMAIL", objId: "0-29", prop: "hs_content_folder_id", replacement: null },
    { obj: "PARTNER_CLIENT", objId: "0-145", prop: "hs_platform_engagement_updated_at", replacement: null },
    { obj: "PARTNER_CLIENT", objId: "0-145", prop: "hs_platform_engagement_index", replacement: null },
    { obj: "PARTNER_CLIENT", objId: "0-145", prop: "hs_platform_engagement_level", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "hs_template", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "hs_upcoming_reminder_date", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "hs_proposal_domain", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "hs_proposal_slug", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "hs_proposal_template_path", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "hs_buyer_tax_id", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "hs_legacy_stripe_migrated", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "hs_show_bill_to_details", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "num_contacted_notes", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "notes_next_activity_date", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "num_notes", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "notes_last_updated", replacement: null },
    { obj: "QUOTE", objId: "0-14", prop: "notes_last_contacted", replacement: null },
    { obj: "OBJECT_LIST", objId: "0-45", prop: "hs_unique_list_reference_types", replacement: null },
    { obj: "PARTNER_ACCOUNT", objId: "0-125", prop: "hs_total_tier_points", replacement: null },
    { obj: "PARTNER_ACCOUNT", objId: "0-125", prop: "hs_sold_tier_points", replacement: null },
    { obj: "PARTNER_ACCOUNT", objId: "0-125", prop: "hs_sourced_sold_points", replacement: null },
    { obj: "PARTNER_ACCOUNT", objId: "0-125", prop: "hs_managed_tier_points", replacement: null },
    { obj: "PARTNER_ACCOUNT", objId: "0-125", prop: "hs_median_app_usage", replacement: null },
    { obj: "PARTNER_ACCOUNT", objId: "0-125", prop: "hs_credited_tier", replacement: "hs_tier_points_credited_tier" },
    { obj: "PARTNER_ACCOUNT", objId: "0-125", prop: "hs_tier_performance", replacement: "hs_tier_points_tier_performance" }
  ];

  const TIMELINE_EVENTS = [
    {
      id: "dm-serverless-no-new",
      track: "Design Manager Serverless",
      date: "2026-11-03",
      severity: "past",
      title: "No new Design Manager serverless functions",
      detail: "Creating new Design Manager serverless functions (/_hcms/api/) stopped on 2026-11-03; editing stopped on 2026-11-17. Existing functions continue executing until 2027-02-01."
    },
    {
      id: "api-2027-03-preview-changes",
      track: "2027.03 Date-Based API",
      date: "2027-01-11",
      severity: "urgent",
      title: "2027.03 date-based public API changes take effect (originally Jan 4)",
      detail: "Applies ONLY to integrations targeting the 2027.03 date-based API version — older API versions stay as-is. All-success batch archive changes from 204 to 200 (with body); partial batch failures return 207; batch 5xx or 429 return that status code instead of 207."
    },
    {
      id: "dm-serverless-shutdown",
      track: "Design Manager Serverless",
      date: "2027-02-01",
      severity: "urgent",
      title: "Design Manager serverless (/_hcms/api/) stops running",
      detail: "Migrate functions to HubSpot developer projects (/hs/serverless/). Requires Content Hub Enterprise."
    },
    {
      id: "api-2027-03-ga",
      track: "2027.03 Date-Based API",
      date: "2027-03-01",
      severity: "warn",
      title: "2027.03 date-based API General Availability (GA)",
      detail: "Scheduled GA date for the 2027.03 date-based public API version."
    },
    {
      id: "sunset-props-and-v4",
      track: "44 Sunset Properties & v4 API",
      date: "2027-03-30",
      severity: "urgent",
      title: "HubSpot begins removing 44 sunset CRM properties & v4 API goes unsupported",
      detail: "Rollout begins 2027-03-30 (no fixed completion date). Only 6 of the 44 properties have replacements; 38 must be removed if referenced. Integrations not referencing them need no changes. v4 API goes unsupported the same day."
    },
    {
      id: "v1-v3-unsupported",
      track: "v1–v3 APIs",
      date: "2027-09-01",
      severity: "info",
      title: "v1–v3 APIs go unsupported (September 2027)",
      detail: "Separate from the March 30, 2027 v4 cutoff: HubSpot v1–v3 APIs remain supported until September 2027."
    }
  ];

  function redactSecret(str) {
    if (!str) return "";
    let out = String(str);
    out = out.replace(/\bpat-(?:na1|eu1|ap1)-[A-Za-z0-9\-]{12,}/gi, "[REDACTED_HUBSPOT_PAT]");
    out = out.replace(/(Bearer\s+)[A-Za-z0-9._\-]{12,}/gi, "$1[REDACTED_BEARER]");
    out = out.replace(/(hapikey=)([A-Za-z0-9\-]{8,})/gi, "$1[REDACTED_HAPIKEY]");
    return out;
  }

  function auditText(filename, content) {
    const findings = [];
    const lines = String(content || "").split(/\r?\n/);
    const fileLabel = filename || "pasted-snippet";

    const add = (lineNo, severity, track, rule, snippet, guidance) => {
      findings.push({
        file: fileLabel,
        line: lineNo,
        severity,
        track,
        rule,
        snippet: redactSecret(snippet).slice(0, 180),
        guidance
      });
    };

    lines.forEach((rawLine, idx) => {
      const lineNo = idx + 1;
      const line = rawLine.trim();
      if (!line) return;

      // 1. Design Manager Serverless /_hcms/api/ (2027-02-01 shutdown)
      if (/\/_hcms\/api\//i.test(line)) {
        add(
          lineNo,
          "high",
          "2027-02-01 Serverless",
          "Legacy Design Manager serverless path (/_hcms/api/)",
          line,
          "Design Manager serverless functions stop executing on 2027-02-01. Migrate to developer projects (/hs/serverless/); requires Content Hub Enterprise."
        );
      }

      // Safe developer projects serverless path
      if (/\/hs\/serverless\//i.test(line)) {
        add(
          lineNo,
          "safe",
          "2027-02-01 Serverless",
          "Developer Projects serverless path (/hs/serverless/)",
          line,
          "Already targeting the new /hs/serverless/ developer projects route."
        );
      }

      // 2. 2027.03 Date-Based API checks (2027-01-11 changes; GA 2027-03-01)
      if (/2027\.03|2027-03/.test(line) && /hubspot|crm|api/i.test(line)) {
        add(
          lineNo,
          "med",
          "2027-01-11 API 2027.03",
          "References 2027.03 date-based API version",
          line,
          "Verify batch archive status handling (204 → 200 with body), partial batch failures (207), and batch 5xx/429 (returned directly, not 207). Changes take effect 2027-01-11 for 2027.03 only; GA is 2027-03-01."
        );
      }

      if (/batch\/archive/i.test(line) || (/204/.test(line) && /archive|batch/i.test(line))) {
        add(
          lineNo,
          "med",
          "2027-01-11 API 2027.03",
          "Batch archive or HTTP 204 status check",
          line,
          "If migrating to the 2027.03 date-based API (changes 2027-01-11), all-success batch archive changes from HTTP 204 to HTTP 200 with a JSON body, and partial failures return 207. Older API versions are unaffected."
        );
      }

      // 3. v4 API (2027-03-30 unsupported) vs v1-v3 (Sep 2027)
      if (/\/crm\/v4\/|\/v4\/objects\//i.test(line)) {
        add(
          lineNo,
          "high",
          "2027-03-30 v4 API",
          "HubSpot v4 API endpoint detected",
          line,
          "HubSpot v4 APIs go unsupported on 2027-03-30 (same date the 44 sunset property removals begin rolling out). Plan upgrade to a date-based API version."
        );
      } else if (/\/crm\/v[123]\/|\/contacts\/v1\//i.test(line)) {
        add(
          lineNo,
          "info",
          "Sep 2027 v1–v3 APIs",
          "HubSpot v1–v3 API endpoint detected",
          line,
          "v1–v3 APIs go unsupported in September 2027 (NOT March 30, 2027). Still audit whether this call references any of the 44 sunset CRM properties starting 2027-03-30."
        );
      }

      // 4. All 44 Sunset CRM Object Properties (begins removing 2027-03-30)
      SUNSET_PROPERTIES.forEach((sp) => {
        const rx = new RegExp("(^|[^A-Za-z0-9_])" + sp.prop + "([^A-Za-z0-9_]|$)");
        if (rx.test(line)) {
          const action = sp.replacement
            ? `Replace \`${sp.prop}\` with \`${sp.replacement}\` (${sp.obj}, objectTypeId ${sp.objId}). HubSpot begins removing these 44 sunset properties on 2027-03-30.`
            : `Remove reference to \`${sp.prop}\` (${sp.obj}, objectTypeId ${sp.objId}) — no replacement exists. HubSpot begins removing these 44 sunset properties on 2027-03-30.`;
          add(
            lineNo,
            "high",
            "2027-03-30 Sunset Props",
            `Sunset ${sp.obj} property: ${sp.prop}` + (sp.replacement ? ` → ${sp.replacement}` : " (No replacement)"),
            line,
            action
          );
        }
      });
    });

    const summary = {
      file: fileLabel,
      total: findings.length,
      high: findings.filter((f) => f.severity === "high").length,
      med: findings.filter((f) => f.severity === "med").length,
      info: findings.filter((f) => f.severity === "info").length,
      safe: findings.filter((f) => f.severity === "safe").length
    };
    return { summary, findings };
  }

  function generateIcs(events) {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//HS2027Guard//Offline HubSpot 2027 Milestones//EN"
    ];
    events.forEach((ev) => {
      const dt = ev.date.replace(/-/g, "");
      lines.push("BEGIN:VEVENT");
      lines.push("UID:hs2027guard-" + ev.id + "@offline.local");
      lines.push("DTSTART;VALUE=DATE:" + dt);
      lines.push("SUMMARY:[HubSpot 2027] " + ev.track + ": " + ev.title);
      lines.push("DESCRIPTION:" + ev.detail.replace(/\n/g, " "));
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  const api = { SUNSET_PROPERTIES, TIMELINE_EVENTS, redactSecret, auditText, generateIcs };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.HS2027GuardEngine = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
