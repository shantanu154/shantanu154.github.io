/* ============================================================================
   SHANTANU WARKARI — Core Software Engineering Bento Portfolio
   5 Signature Experiences:
     01. Microservices Playground (Discovery, Circuit Breaker, Claims, RAG)
     02. Interactive Terminal (history, autocomplete, live actions)
     03. Expandable Expertise Cards (search + accordion + expand all)
     04. Engineering Case Studies (filterable + Problem/Arch/Decisions modal)
     05. Interactive Career Timeline (filterable node track + detail view)
   ============================================================================ */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var root = document.documentElement;
  var toastEl = $("#toast");
  var toastTimer = null;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2500);
  }

  function copyText(text, label) {
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("Copied " + (label || text));
      }).catch(function () {
        fallbackCopy(text, label);
      });
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("Copied " + (label || text));
    } catch (e) {
      showToast("Copy unavailable — select text manually");
    }
  }

  /* -------------------------------------------------------------------------
     THEME SYSTEM (Default: Dark Obsidian Bento · Optional: Light Blueprint)
     ------------------------------------------------------------------------- */
  var THEME_KEY = "sw-theme";
  var themeToggle = $("#theme-toggle");
  var bentoThemeToggle = $("#bento-theme-toggle");
  var themeLabel = $("#theme-label");
  var bentoThemeCaption = $("#bento-theme-caption");
  var themeMeta = $("#theme-color-meta");

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function applyTheme(t, persist, announce) {
    var next = t === "light" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    root.style.colorScheme = next;
    if (themeMeta) themeMeta.setAttribute("content", next === "light" ? "#EBF0F5" : "#080A0D");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
      themeToggle.setAttribute("aria-label", next === "dark" ? "Switch to Blueprint Paper light theme" : "Switch to Obsidian Bento dark theme");
    }
    if (themeLabel) themeLabel.textContent = next === "dark" ? "Light" : "Dark";
    if (bentoThemeCaption) bentoThemeCaption.textContent = next === "dark" ? "Obsidian" : "Blueprint";
    if (persist) {
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    }
    if (typeof ms !== "undefined" && ms) drawSparkline();
    if (announce) showToast(next === "dark" ? "Obsidian Bento (Dark) active" : "Blueprint Paper (Light) active");
  }

  (function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    applyTheme((saved === "light" || saved === "dark") ? saved : "dark", false, false);
    requestAnimationFrame(function () { root.classList.remove("no-theme-transition"); });
  })();

  function toggleTheme() {
    applyTheme(currentTheme() === "dark" ? "light" : "dark", true, true);
  }
  if (themeToggle) themeToggle.addEventListener("click", toggleTheme);
  if (bentoThemeToggle) bentoThemeToggle.addEventListener("click", toggleTheme);

  /* Header menu & scroll progress */
  var menuBtn = $("#menu-toggle");
  var nav = $("#nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (a && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }
  function updateScrollBar() {
    var max = Math.max(1, (document.documentElement.scrollHeight || 1) - (window.innerHeight || 0));
    var p = Math.min(1, Math.max(0, (window.scrollY || 0) / max));
    root.style.setProperty("--scroll-p", p.toFixed(4));
  }
  window.addEventListener("scroll", updateScrollBar, { passive: true });
  updateScrollBar();
  var yrEl = $("#yr");
  if (yrEl) yrEl.textContent = String(new Date().getFullYear());

  /* -------------------------------------------------------------------------
     DATA: CASE STUDIES (1 Production Engagement + 3 Standalone Projects)
     ------------------------------------------------------------------------- */
  var CASES = [
    {
      id: "claims-automation",
      cat: "production",
      kicker: "PRODUCTION · INFOSYS / NORTHWESTERN MUTUAL",
      metric: "SAFE ROLLOUT",
      metricWarn: false,
      title: "Insurance Claims Automation Platform",
      summary: "Spring Boot REST services evaluating scanned care invoices for automatic payment, using claim payment history, feature flags, and Java/SQL balance verification.",
      stack: ["Java", "Spring Boot", "REST APIs", "SQL", "GitLab", "Feature Flags"],
      problem: "Manual review of scanned care invoices is slow and error-prone when prior payout histories or benefit deduction balances contain edge cases.",
      architecture: "Spring Boot microservices checking claim payment history and benefit ledgers, exposing new endpoints behind feature flags for zero-disruption rollout.",
      decisions: [
        "Automated payment-readiness checks using claim payment history so ineligible invoices route cleanly to manual review.",
        "Gated a new REST API behind a feature flag so the existing production flow stayed untouched during staged rollout.",
        "Resolved Java and SQL benefit calculation defects so days and payout amounts deduct from the correct balance.",
        "Collaborated with front-end developers on Spring Boot API contracts for a new claims feature."
      ],
      outcome: "Automated eligibility gating, protected existing production flows during rollout, and restored accurate benefit-balance deductions.",
      svg:
        '<svg viewBox="0 0 420 112" fill="none" aria-hidden="true">' +
        '<rect x="8" y="34" width="76" height="44" rx="8" stroke="#38BDF8" stroke-width="1.4" fill="rgba(56,189,248,0.08)"/>' +
        '<text x="46" y="54" fill="#F0F4F8" font-size="9" font-family="JetBrains Mono,monospace" text-anchor="middle">Invoice</text>' +
        '<text x="46" y="67" fill="#94A3B8" font-size="7.5" font-family="JetBrains Mono,monospace" text-anchor="middle">Readiness</text>' +
        '<line x1="84" y1="56" x2="112" y2="56" stroke="#38BDF8" stroke-width="1.4"/>' +
        '<rect x="112" y="34" width="84" height="44" rx="8" stroke="#34D399" stroke-width="1.4" fill="rgba(52,211,153,0.08)"/>' +
        '<text x="154" y="54" fill="#34D399" font-size="9" font-family="JetBrains Mono,monospace" text-anchor="middle">History DB</text>' +
        '<text x="154" y="67" fill="#94A3B8" font-size="7.5" font-family="JetBrains Mono,monospace" text-anchor="middle">Eligible?</text>' +
        '<line x1="196" y1="56" x2="224" y2="56" stroke="#38BDF8" stroke-width="1.4"/>' +
        '<rect x="224" y="34" width="84" height="44" rx="8" stroke="#F59E0B" stroke-width="1.4" fill="rgba(245,158,11,0.08)"/>' +
        '<text x="266" y="54" fill="#F59E0B" font-size="9" font-family="JetBrains Mono,monospace" text-anchor="middle">Flag Gate</text>' +
        '<text x="266" y="67" fill="#94A3B8" font-size="7.5" font-family="JetBrains Mono,monospace" text-anchor="middle">new-api-v2</text>' +
        '<line x1="308" y1="48" x2="334" y2="30" stroke="#34D399" stroke-width="1.4"/>' +
        '<line x1="308" y1="64" x2="334" y2="82" stroke="#F59E0B" stroke-width="1.4" stroke-dasharray="3 2"/>' +
        '<rect x="334" y="12" width="76" height="32" rx="7" stroke="#34D399" stroke-width="1.3" fill="#0F172A"/>' +
        '<text x="372" y="32" fill="#34D399" font-size="8.5" font-family="JetBrains Mono,monospace" text-anchor="middle">AUTO_PAY</text>' +
        '<rect x="334" y="66" width="76" height="32" rx="7" stroke="#F59E0B" stroke-width="1.3" fill="#0F172A"/>' +
        '<text x="372" y="86" fill="#F59E0B" font-size="8.5" font-family="JetBrains Mono,monospace" text-anchor="middle">HOLD_REV</text>' +
        '</svg>'
    },
    {
      id: "twitter-clone",
      cat: "systems",
      kicker: "MICROSERVICES · DISTRIBUTED SYSTEMS",
      metric: "80%+ COVERAGE",
      metricWarn: false,
      title: "Twitter Clone — Microservices Social Platform",
      summary: "Spring Boot + Angular distributed platform with API Gateway, service discovery, authentication, circuit breaker fault isolation, and Jenkins CI/CD.",
      stack: ["Java", "Spring Boot", "Angular", "API Gateway", "Service Discovery", "Circuit Breaker", "Jenkins", "JUnit", "Mockito"],
      problem: "Monolithic social backends tightly couple auth, posts, and feeds, creating cascading outage risk and brittle deployments.",
      architecture: "Decomposed Spring Boot services behind an API Gateway with dynamic routing, load balancing, service discovery, and circuit breakers.",
      decisions: [
        "Isolated services with REST APIs, authentication, and independent data persistence.",
        "Added circuit breaker protection to prevent cascading failures under downstream degradation.",
        "Built a Jenkins CI/CD pipeline enforcing automated JUnit and Mockito test suites."
      ],
      outcome: "Achieved 80%+ automated unit test coverage and resilient inter-service communication.",
      svg:
        '<svg viewBox="0 0 420 112" fill="none" aria-hidden="true">' +
        '<rect x="10" y="34" width="76" height="44" rx="8" stroke="#38BDF8" stroke-width="1.4" fill="rgba(56,189,248,0.08)"/>' +
        '<text x="48" y="60" fill="#F0F4F8" font-size="9" font-family="JetBrains Mono,monospace" text-anchor="middle">Angular</text>' +
        '<line x1="86" y1="56" x2="122" y2="56" stroke="#38BDF8" stroke-width="1.5"/>' +
        '<rect x="122" y="24" width="96" height="64" rx="9" stroke="#38BDF8" stroke-width="1.5" fill="#121821"/>' +
        '<text x="170" y="51" fill="#38BDF8" font-size="9.5" font-family="JetBrains Mono,monospace" text-anchor="middle">API Gateway</text>' +
        '<text x="170" y="68" fill="#94A3B8" font-size="8" font-family="JetBrains Mono,monospace" text-anchor="middle">+ Discovery</text>' +
        '<line x1="218" y1="40" x2="258" y2="22" stroke="#34D399" stroke-width="1.4"/>' +
        '<line x1="218" y1="56" x2="258" y2="56" stroke="#38BDF8" stroke-width="1.4"/>' +
        '<line x1="218" y1="72" x2="258" y2="90" stroke="#F59E0B" stroke-width="1.4" stroke-dasharray="3 2"/>' +
        '<rect x="258" y="8" width="96" height="26" rx="6" stroke="#34D399" stroke-width="1.3" fill="rgba(52,211,153,0.08)"/>' +
        '<text x="306" y="25" fill="#34D399" font-size="8.5" font-family="JetBrains Mono,monospace" text-anchor="middle">Auth Service</text>' +
        '<rect x="258" y="43" width="96" height="26" rx="6" stroke="#38BDF8" stroke-width="1.3" fill="rgba(56,189,248,0.08)"/>' +
        '<text x="306" y="60" fill="#F0F4F8" font-size="8.5" font-family="JetBrains Mono,monospace" text-anchor="middle">Post / Feed</text>' +
        '<rect x="258" y="78" width="96" height="26" rx="6" stroke="#F59E0B" stroke-width="1.3" fill="rgba(245,158,11,0.08)"/>' +
        '<text x="306" y="95" fill="#F59E0B" font-size="8.5" font-family="JetBrains Mono,monospace" text-anchor="middle">Circuit Breaker</text>' +
        '<rect x="368" y="34" width="44" height="44" rx="7" stroke="#34D399" stroke-width="1.3" fill="#0F172A"/>' +
        '<text x="390" y="54" fill="#34D399" font-size="8" font-family="JetBrains Mono,monospace" text-anchor="middle">CI</text>' +
        '<text x="390" y="66" fill="#94A3B8" font-size="7" font-family="JetBrains Mono,monospace" text-anchor="middle">80%+</text>' +
        '</svg>'
    },
    {
      id: "healthassist-ai",
      cat: "ai",
      kicker: "SPRING AI · RAG & VECTOR SEARCH",
      metric: "1536→1024 FIX",
      metricWarn: true,
      title: "HealthAssist AI — Secure Medical RAG Service",
      summary: "Production-ready LLM & RAG assistant backed by MariaDB vector search, REST APIs, input sanitization, and multi-user session memory.",
      stack: ["Java", "Spring AI", "RAG", "MariaDB", "Vector Search", "REST APIs", "Session Memory"],
      problem: "Semantic retrieval broke down when query embeddings did not match the stored vector dimension inside MariaDB, risking inaccurate medical answers.",
      architecture: "Secure query pipeline performing input sanitization, prompt augmentation, isolated session memory, and dimension-aligned MariaDB vector lookup.",
      decisions: [
        "Diagnosed and resolved an embedding dimension mismatch (1536 vs 1024), restoring accurate semantic search.",
        "Implemented input sanitization and prompt augmentation guardrails ahead of LLM generation.",
        "Built session-based memory for concurrent multi-user interactions and tuned response latency."
      ],
      outcome: "Restored reliable grounded retrieval over medical documents with safer multi-user query handling.",
      svg:
        '<svg viewBox="0 0 420 112" fill="none" aria-hidden="true">' +
        '<rect x="10" y="32" width="90" height="48" rx="8" stroke="#34D399" stroke-width="1.4" fill="rgba(52,211,153,0.08)"/>' +
        '<text x="55" y="53" fill="#34D399" font-size="9" font-family="JetBrains Mono,monospace" text-anchor="middle">Sanitizer</text>' +
        '<text x="55" y="67" fill="#94A3B8" font-size="7.5" font-family="JetBrains Mono,monospace" text-anchor="middle">Input Guard</text>' +
        '<line x1="100" y1="56" x2="140" y2="56" stroke="#38BDF8" stroke-width="1.5"/>' +
        '<rect x="140" y="20" width="136" height="72" rx="9" stroke="#38BDF8" stroke-width="1.5" fill="#121821"/>' +
        '<text x="208" y="45" fill="#38BDF8" font-size="9.5" font-family="JetBrains Mono,monospace" text-anchor="middle">MariaDB Vectors</text>' +
        '<text x="208" y="62" fill="#F59E0B" font-size="8" font-family="JetBrains Mono,monospace" text-anchor="middle">fixed: 1536 → 1024</text>' +
        '<text x="208" y="77" fill="#34D399" font-size="8" font-family="JetBrains Mono,monospace" text-anchor="middle">top-k cosine aligned</text>' +
        '<line x1="276" y1="56" x2="312" y2="56" stroke="#38BDF8" stroke-width="1.5"/>' +
        '<rect x="312" y="32" width="96" height="48" rx="8" stroke="#38BDF8" stroke-width="1.4" fill="rgba(56,189,248,0.08)"/>' +
        '<text x="360" y="53" fill="#F0F4F8" font-size="9" font-family="JetBrains Mono,monospace" text-anchor="middle">Spring AI</text>' +
        '<text x="360" y="67" fill="#94A3B8" font-size="7.5" font-family="JetBrains Mono,monospace" text-anchor="middle">Session Memory</text>' +
        '</svg>'
    },
    {
      id: "dialogue-system",
      cat: "ai",
      kicker: "MODULAR NLP · TRANSFORMERS",
      metric: "+20% TASK RATE",
      metricWarn: false,
      title: "Task-Oriented Dialogue System",
      summary: "Modular NLU/NLG pipeline using BERT, T5, and BART enhanced with vector knowledge retrieval on MultiWOZ and CamRest.",
      stack: ["Python", "BERT", "T5", "BART", "NLP", "Vector Retrieval", "MultiWOZ", "CamRest"],
      problem: "Monolithic dialogue models struggle to maintain factual relevance and task completion across multi-turn conversations.",
      architecture: "Clean separation between Natural Language Understanding (NLU) and Natural Language Generation (NLG) grounded by vector retrieval.",
      decisions: [
        "Decoupled intent recognition (BERT) from response generation (T5/BART) for modularity and independent testing.",
        "Benchmarked systematically on MultiWOZ and CamRest with BLEU, F1, and task success rate.",
        "Added vector-based knowledge retrieval to boost factual grounding."
      ],
      outcome: "Improved task completion rate by 20% while keeping NLU and NLG components independently maintainable.",
      svg:
        '<svg viewBox="0 0 420 112" fill="none" aria-hidden="true">' +
        '<rect x="14" y="32" width="96" height="48" rx="8" stroke="#38BDF8" stroke-width="1.4" fill="#121821"/>' +
        '<text x="62" y="53" fill="#38BDF8" font-size="9.5" font-family="JetBrains Mono,monospace" text-anchor="middle">NLU</text>' +
        '<text x="62" y="67" fill="#94A3B8" font-size="8" font-family="JetBrains Mono,monospace" text-anchor="middle">BERT Intent</text>' +
        '<line x1="110" y1="56" x2="152" y2="56" stroke="#38BDF8" stroke-width="1.5"/>' +
        '<rect x="152" y="22" width="116" height="68" rx="9" stroke="#34D399" stroke-width="1.5" fill="rgba(52,211,153,0.08)"/>' +
        '<text x="210" y="48" fill="#34D399" font-size="9.5" font-family="JetBrains Mono,monospace" text-anchor="middle">Vector KB</text>' +
        '<text x="210" y="63" fill="#F0F4F8" font-size="8" font-family="JetBrains Mono,monospace" text-anchor="middle">MultiWOZ · CamRest</text>' +
        '<text x="210" y="77" fill="#94A3B8" font-size="7.5" font-family="JetBrains Mono,monospace" text-anchor="middle">+20% task rate</text>' +
        '<line x1="268" y1="56" x2="310" y2="56" stroke="#34D399" stroke-width="1.5"/>' +
        '<rect x="310" y="32" width="96" height="48" rx="8" stroke="#38BDF8" stroke-width="1.4" fill="#121821"/>' +
        '<text x="358" y="53" fill="#38BDF8" font-size="9.5" font-family="JetBrains Mono,monospace" text-anchor="middle">NLG</text>' +
        '<text x="358" y="67" fill="#94A3B8" font-size="8" font-family="JetBrains Mono,monospace" text-anchor="middle">T5 / BART</text>' +
        '</svg>'
    }
  ];

  var csDialog = $("#cs-dialog");
  var csBody = $("#cs-body");
  var csKicker = $("#cs-kicker");
  var csClose = $("#cs-close");

  function openCaseById(id) {
    var c = CASES.filter(function (x) { return x.id === id; })[0];
    if (!c || !csDialog || !csBody) return;
    if (csKicker) csKicker.textContent = c.kicker;
    csBody.innerHTML =
      '<h2 id="cs-title">' + esc(c.title) + '</h2>' +
      '<p class="cs-lead">' + esc(c.summary) + '</p>' +
      '<div class="exp-tags" style="margin-bottom:14px">' + c.stack.map(function (s) { return '<span class="tag">' + esc(s) + '</span>'; }).join("") + '</div>' +
      '<div class="case-art" style="border-radius:12px;border:1px solid var(--border);margin-bottom:14px">' + c.svg + '</div>' +
      '<div class="cs-grid">' +
      '<div class="cs-box"><h4>Problem</h4><p>' + esc(c.problem) + '</p></div>' +
      '<div class="cs-box"><h4>Architecture</h4><p>' + esc(c.architecture) + '</p></div>' +
      '</div>' +
      '<div class="cs-box" style="margin-bottom:12px"><h4>Key Engineering Decisions</h4><ul>' +
      c.decisions.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join("") +
      '</ul></div>' +
      '<div class="cs-box"><h4>Verified Outcome</h4><p style="color:var(--emerald);font-weight:500">' + esc(c.outcome) + '</p></div>';
    if (csDialog.showModal) csDialog.showModal();
  }

  $$("[data-open-case]").forEach(function (btn) {
    btn.addEventListener("click", function () { openCaseById(btn.dataset.openCase); });
  });
  if (csClose && csDialog) csClose.addEventListener("click", function () { csDialog.close(); });
  if (csDialog) csDialog.addEventListener("click", function (e) { if (e.target === csDialog) csDialog.close(); });

  /* -------------------------------------------------------------------------
     01. MICROSERVICES PLAYGROUND
     ------------------------------------------------------------------------- */
  var ms = {
    selected: "gateway",
    feedMode: "healthy",
    registryMode: "up",
    cbState: "CLOSED", // CLOSED | OPEN | HALF-OPEN
    claimsFlag: "on",
    claimsHistory: "clean",
    ragDim: "1024",
    reqs: 0,
    fails: 0,
    fallbacks: 0,
    recent: [],
    logs: ["[BOOT] API Gateway & Service Discovery online.", "[POLICY] Circuit breaker CLOSED (trip: 3 consecutive failures)."]
  };

  var SVC_INFO = {
    client: { kicker: "EDGE CLIENT", title: "Angular UI Client", desc: "Consumes Spring Boot REST APIs through the API Gateway. Built end-to-end UI components during Infosys full-stack training and in the Twitter Clone project." },
    registry: { kicker: "SERVICE DISCOVERY", title: "Dynamic Registry", desc: "Tracks live instances for dynamic routing and load balancing. When degraded, gateway falls back to cached routes while warning operators." },
    gateway: { kicker: "NODE INSPECTOR · GATEWAY", title: "API Gateway & Circuit Breaker", desc: "Central edge router handling authentication, dynamic routing, and circuit breaker protection (CLOSED -> OPEN -> HALF-OPEN) to stop cascading failures." },
    auth: { kicker: "SECURITY SERVICE", title: "Auth Service", desc: "Validates caller identity and authentication tokens before forwarding requests to protected backend resources." },
    feed: { kicker: "DISTRIBUTED WORKLOAD", title: "Feed / Post Service", desc: "Microservice backing social feed & persistence. Inject faults here to watch the Gateway trip OPEN and return fast fallback responses." },
    claims: { kicker: "INFOSYS · NORTHWESTERN MUTUAL", title: "Claims Readiness Engine", desc: "Evaluates scanned care invoices using payment history, feature flags (new-api-v2), and SQL benefit balance checks. Toggle controls below." },
    mariadb: { kicker: "PERSISTENCE & VECTOR STORE", title: "MariaDB (SQL + 1024-dim Vectors)", desc: "Stores relational claim balances and HealthAssist AI medical embeddings. Toggle 1536 vs 1024 to reproduce the dimension mismatch fix." }
  };

  function pushMsLog(line) {
    ms.logs.unshift(line);
    if (ms.logs.length > 14) ms.logs.pop();
  }

  function updateInspector() {
    var info = SVC_INFO[ms.selected] || SVC_INFO.gateway;
    if ($("#insp-kicker")) $("#insp-kicker").textContent = info.kicker;
    if ($("#insp-title")) $("#insp-title").textContent = info.title;
    if ($("#insp-desc")) $("#insp-desc").textContent = info.desc;

    var cBox = $("#insp-claims-box");
    var dBox = $("#insp-db-box");
    if (cBox) cBox.hidden = ms.selected !== "claims";
    if (dBox) dBox.hidden = ms.selected !== "mariadb";

    var cOut = $("#insp-claims-out");
    if (cOut) {
      if (ms.claimsHistory === "ineligible") cOut.textContent = "Decision: HOLD_REVIEW (422) · routed to manual review";
      else if (ms.claimsFlag === "off") cOut.textContent = "Decision: LEGACY_FLOW (200) · existing flow preserved";
      else cOut.textContent = "Decision: AUTO_PAY (200) · new-api-v2 active";
    }
    var dOut = $("#insp-db-out");
    if (dOut) {
      dOut.textContent = ms.ragDim === "1024"
        ? "Semantic retrieval score: 0.91 (1024 == 1024 aligned)"
        : "Dimension mismatch! Score collapsed to 0.11 (1536 != 1024)";
    }

    $$(".svc-node").forEach(function (g) {
      g.classList.toggle("is-selected", g.getAttribute("data-svc") === ms.selected);
    });
  }

  function syncSvgColors() {
    var cbCol = ms.cbState === "CLOSED" ? "#34D399" : (ms.cbState === "HALF-OPEN" ? "#F59E0B" : "#F87171");
    var feedCol = ms.feedMode === "healthy" ? "#34D399" : "#F87171";
    var regCol = ms.registryMode === "up" ? "#34D399" : "#F59E0B";
    var dbCol = ms.ragDim === "1024" ? "#34D399" : "#F59E0B";

    if ($("#lbl-gw-state")) { $("#lbl-gw-state").textContent = ms.cbState; $("#lbl-gw-state").setAttribute("fill", cbCol); }
    if ($("#lbl-feed")) { $("#lbl-feed").textContent = ms.feedMode === "healthy" ? "HEALTHY · 32ms" : "FAULT · TIMEOUT"; $("#lbl-feed").setAttribute("fill", feedCol); }
    if ($("#lbl-registry")) { $("#lbl-registry").textContent = ms.registryMode === "up" ? "UP · 4 nodes" : "DEGRADED · CACHE"; $("#lbl-registry").setAttribute("fill", regCol); }
    if ($("#lbl-claims")) { $("#lbl-claims").textContent = ms.claimsFlag === "on" ? "FLAG v2: ON" : "LEGACY FLOW"; }
    if ($("#lbl-db")) { $("#lbl-db").textContent = ms.ragDim === "1024" ? "SQL · 1024-dim" : "ERR · 1536!=1024"; $("#lbl-db").setAttribute("fill", dbCol); }

    if ($("#rect-feed")) $("#rect-feed").setAttribute("stroke", feedCol);
    if ($("#rect-registry")) $("#rect-registry").setAttribute("stroke", regCol);
    if ($("#rect-mariadb")) $("#rect-mariadb").setAttribute("stroke", dbCol);
    if ($("#edge-gw-feed")) {
      $("#edge-gw-feed").setAttribute("stroke", ms.cbState === "OPEN" ? "#F59E0B" : feedCol);
      $("#edge-gw-feed").setAttribute("stroke-dasharray", ms.cbState === "OPEN" ? "4 3" : "none");
    }
    if ($("#edge-gw-reg")) $("#edge-gw-reg").setAttribute("stroke", regCol);
  }

  function drawSparkline() {
    var canvas = $("#cb-canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { width: 560, height: 112 };
    var w = Math.max(260, Math.round(rect.width || 560));
    var h = Math.max(100, Math.round(rect.height || 112));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    if (ctx.setTransform) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(148,163,184,0.16)";
    ctx.beginPath(); ctx.moveTo(40, 26); ctx.lineTo(w - 12, 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, h - 22); ctx.lineTo(w - 12, h - 22); ctx.stroke();
    ctx.fillStyle = "#768499";
    ctx.font = "9.5px 'JetBrains Mono', monospace";
    ctx.fillText("180ms", 4, 28);
    ctx.fillText("0ms", 12, h - 20);

    if (!ms.recent.length) {
      ctx.fillStyle = "#94A3B8";
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.fillText("Send a request burst to inspect latency & fallback states", 46, Math.round(h / 2) + 4);
      return;
    }
    var plotW = w - 58;
    var slot = plotW / 24;
    ms.recent.forEach(function (r, idx) {
      var bh = Math.max(6, Math.min(h - 46, (r.ms / 180) * (h - 46)));
      ctx.fillStyle = r.ok ? "#34D399" : (r.fb ? "#F59E0B" : "#F87171");
      ctx.fillRect(42 + idx * slot, h - 22 - bh, Math.max(4, slot - 3), bh);
    });
  }

  function updateMsUi() {
    var st = $("#cb-state");
    if (st) {
      st.textContent = "CIRCUIT: " + ms.cbState;
      st.className = "status-chip " + (ms.cbState === "CLOSED" ? "is-ok" : (ms.cbState === "HALF-OPEN" ? "is-warn" : "is-err"));
    }
    if ($("#cb-reqs")) $("#cb-reqs").textContent = String(ms.reqs);
    if ($("#cb-fail")) $("#cb-fail").textContent = ms.reqs ? Math.round((ms.fails / ms.reqs) * 100) + "%" : "0%";
    if ($("#cb-fall")) $("#cb-fall").textContent = String(ms.fallbacks);
    if ($("#ms-log")) $("#ms-log").textContent = ms.logs.join("\n");
    syncSvgColors();
    updateInspector();
    drawSparkline();
  }

  function sendOneMsReq() {
    ms.reqs += 1;
    var ok = false, fb = false, latency = 0;
    if (ms.cbState === "OPEN") {
      fb = true; ms.fallbacks += 1; latency = 7;
      pushMsLog("#" + ms.reqs + " 503 FALLBACK (OPEN circuit · fast fail 7ms)");
    } else if (ms.feedMode === "healthy") {
      ok = true;
      latency = (ms.registryMode === "up" ? 24 : 58) + (ms.reqs * 11) % 19;
      if (ms.cbState === "HALF-OPEN") {
        ms.cbState = "CLOSED";
        pushMsLog("#" + ms.reqs + " 200 OK (" + latency + "ms) -> Recovery probe passed! CLOSED.");
      } else {
        pushMsLog("#" + ms.reqs + " 200 OK via " + (ms.registryMode === "up" ? "Discovery" : "RouteCache") + " (" + latency + "ms)");
      }
    } else {
      ms.fails += 1; latency = 135 + (ms.reqs * 17) % 40;
      var last2 = ms.recent.slice(-2).filter(function (x) { return !x.ok && !x.fb; }).length;
      if (ms.cbState === "HALF-OPEN" || last2 + 1 >= 3) {
        ms.cbState = "OPEN"; ms.fallbacks += 1;
        pushMsLog("#" + ms.reqs + " 500 TIMEOUT (" + latency + "ms) -> Threshold hit! OPEN.");
      } else {
        pushMsLog("#" + ms.reqs + " 500 FeedService timeout (" + latency + "ms)");
      }
    }
    ms.recent.push({ ok: ok, fb: fb, ms: latency });
    if (ms.recent.length > 24) ms.recent.shift();
  }

  $$(".svc-node").forEach(function (g) {
    g.addEventListener("click", function () {
      ms.selected = g.getAttribute("data-svc");
      updateInspector();
    });
  });

  function bindSeg(ctrlName, onChange) {
    $$('[data-ctrl="' + ctrlName + '"] .seg-btn').forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$('[data-ctrl="' + ctrlName + '"] .seg-btn').forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        onChange(btn.dataset.val);
      });
    });
  }
  bindSeg("feedMode", function (v) { ms.feedMode = v; pushMsLog("[CFG] FeedService -> " + v.toUpperCase()); updateMsUi(); });
  bindSeg("registryMode", function (v) { ms.registryMode = v; pushMsLog("[CFG] Service Discovery -> " + v.toUpperCase()); updateMsUi(); });
  bindSeg("claimsFlag", function (v) { ms.claimsFlag = v; pushMsLog("[CLAIMS] Feature flag new-api-v2 -> " + v.toUpperCase()); updateMsUi(); });
  bindSeg("claimsHistory", function (v) { ms.claimsHistory = v; pushMsLog("[CLAIMS] Payment history -> " + v.toUpperCase()); updateMsUi(); });
  bindSeg("ragDim", function (v) { ms.ragDim = v; pushMsLog("[VECTOR] MariaDB query dim -> " + v + (v === "1024" ? " (ALIGNED)" : " (MISMATCH!)")); updateMsUi(); });

  if ($("#ms-burst")) $("#ms-burst").addEventListener("click", function () { for (var i = 0; i < 6; i++) sendOneMsReq(); updateMsUi(); });
  if ($("#ms-probe")) $("#ms-probe").addEventListener("click", function () {
    if (ms.cbState === "OPEN") { ms.cbState = "HALF-OPEN"; pushMsLog("[PROBE] OPEN -> HALF-OPEN. Next request tests recovery."); updateMsUi(); }
    else { sendOneMsReq(); updateMsUi(); }
  });
  if ($("#ms-reset")) $("#ms-reset").addEventListener("click", function () {
    ms.cbState = "CLOSED"; ms.reqs = 0; ms.fails = 0; ms.fallbacks = 0; ms.recent = [];
    ms.logs = ["[RESET] Counters cleared. Circuit breaker CLOSED."];
    updateMsUi();
  });
  window.addEventListener("resize", function () { if (typeof ms !== "undefined" && ms) drawSparkline(); });
  updateMsUi();

  /* -------------------------------------------------------------------------
     02. INTERACTIVE TERMINAL
     ------------------------------------------------------------------------- */
  var termOut = $("#term-out");
  var termForm = $("#term-form");
  var termInput = $("#term-input");
  var termHistory = [];
  var termHistIdx = -1;
  var ALL_CMDS = ["help", "whoami", "experience", "projects", "open claims", "open twitter", "open healthassist", "open dialogue", "skills", "architecture", "edu", "certs", "contact", "theme dark", "theme light", "cv", "clear"];

  function appendTerm(html) {
    if (!termOut) return;
    termOut.innerHTML += html + "\n";
    termOut.scrollTop = termOut.scrollHeight;
  }

  function runTerminal(raw) {
    var cmd = String(raw || "").trim();
    if (!cmd) return;
    termHistory.unshift(cmd);
    termHistIdx = -1;
    var low = cmd.toLowerCase();
    appendTerm('<span class="t-prompt">shantanu@portfolio:~$</span> <span class="t-cmd">' + esc(cmd) + '</span>');

    if (low === "clear") { termOut.innerHTML = ""; return; }
    if (low === "help") {
      appendTerm(
        '<span class="t-accent">Available commands:</span>\n' +
        '  whoami         Role, company & summary\n' +
        '  experience     Infosys (Northwestern Mutual) & Piyush IT\n' +
        '  projects       List engineering case studies\n' +
        '  open &lt;id&gt;      claims | twitter | healthassist | dialogue\n' +
        '  skills         Core stack across 6 domains\n' +
        '  architecture   ASCII microservices + RAG overview\n' +
        '  edu            Degrees & CGPA\n' +
        '  certs          Certifications & TA leadership\n' +
        '  contact        Phone, email, LinkedIn\n' +
        '  theme &lt;mode&gt;   dark | light\n' +
        '  cv             Download 1-page PDF resume\n' +
        '  clear          Reset terminal screen'
      );
    } else if (low === "whoami") {
      appendTerm(
        '<span class="t-accent">Shantanu Prashant Warkari</span> — Digital Specialist Engineer @ Infosys Ltd.\n' +
        'Focus   : Java, Spring Boot, REST APIs, Microservices, SQL, CI/CD, Spring AI / RAG\n' +
        'Client  : Northwestern Mutual (US Life Insurance Claims Automation)\n' +
        'Degrees : M.Tech COEP (8.10) · B.E. SPPU (8.70)'
      );
    } else if (low === "experience") {
      appendTerm(
        '<span class="t-accent">[Dec 2025 – Present] Digital Specialist Engineer — Infosys Ltd.</span>\n' +
        '  Client: Northwestern Mutual (Insurance Claims Automation)\n' +
        '  • Payment-readiness checks in Spring Boot from claim payment history\n' +
        '  • New REST API integrated behind a feature flag (existing flow safe)\n' +
        '  • Fixed Java/SQL benefit balance deductions (days & amounts)\n' +
        '<span class="t-accent">[Aug 2021 – Oct 2022] Junior Data Scientist — Piyush IT Services</span>\n' +
        '  • Python/SQL pipelines reducing manual effort by 50%\n' +
        '  • Power BI dashboards & forecasting/segmentation ML models'
      );
    } else if (low === "projects" || low === "ls") {
      appendTerm(
        '  <span class="t-accent">claims</span>        Northwestern Mutual Claims Automation  [PROD]\n' +
        '  <span class="t-accent">twitter</span>       Twitter Clone Microservices Platform   [80%+ COV]\n' +
        '  <span class="t-accent">healthassist</span>  HealthAssist AI (Spring AI + MariaDB)  [1536→1024]\n' +
        '  <span class="t-accent">dialogue</span>      Task-Oriented Dialogue (BERT/T5/BART)  [+20% TASK]\n' +
        '<span class="t-muted">Tip: run "open healthassist" or "open twitter" to launch case study modal.</span>'
      );
    } else if (low.indexOf("open ") === 0) {
      var target = low.slice(5).trim();
      var map = { claims: "claims-automation", twitter: "twitter-clone", healthassist: "healthassist-ai", dialogue: "dialogue-system" };
      if (map[target]) {
        openCaseById(map[target]);
        appendTerm('<span class="t-accent">Opening case study modal:</span> ' + esc(target));
      } else {
        appendTerm('<span class="t-warn">Unknown case study.</span> Try: open claims | open twitter | open healthassist | open dialogue');
      }
    } else if (low.indexOf("skills") === 0) {
      appendTerm(
        '  Languages : Java, Python, SQL\n' +
        '  Backend   : Spring Boot, REST APIs, Microservices, API Gateway, Service Discovery, Circuit Breaker, Feature Flags, Spring AI\n' +
        '  Databases : MySQL, MariaDB (Vector Search), MS SQL Server\n' +
        '  Frontend  : Angular\n' +
        '  CI/CD     : Git, GitLab, Jenkins, Docker, JUnit, Mockito\n' +
        '  AI / ML   : LLMs, RAG, NLP, BERT, T5, BART, Power BI, Data Pipelines'
      );
    } else if (low === "architecture") {
      appendTerm(
        '  [Angular UI] ──► [API Gateway + Circuit Breaker] ◄──► [Service Discovery]\n' +
        '                          │\n' +
        '         ┌────────────────┼────────────────┐\n' +
        '         ▼                ▼                ▼\n' +
        '    [Auth Svc]       [Feed Svc]     [Claims Engine · Flag v2]\n' +
        '                          └──────► [MariaDB · SQL + 1024-dim Vectors]'
      );
    } else if (low === "edu") {
      appendTerm('  M.Tech  COEP Technological University      2022–2024  CGPA 8.10\n  B.E.    Savitribai Phule Pune University   2017–2021  CGPA 8.70');
    } else if (low === "certs") {
      appendTerm('  • NPTEL Certification in DBMS\n  • British Airways (Forage)\n  • Deloitte (Forage)\n  • Teaching Assistant, COEP · Led team of 4 · Mentored 20+ students');
    } else if (low === "contact") {
      appendTerm('  Phone    : +91 7769927262\n  Email    : shantanuwarkari777@gmail.com\n  LinkedIn : linkedin.com/in/shantanu-warkari');
    } else if (low === "theme dark" || low === "theme light") {
      var mode = low.split(" ")[1];
      applyTheme(mode, true, true);
      appendTerm('Switched theme to <span class="t-accent">' + mode + '</span>.');
    } else if (low === "cv") {
      appendTerm('<span class="t-accent">Downloading Shantanu_Warkari_CV.pdf ...</span>');
      window.location.href = "Shantanu_Warkari_CV.pdf";
    } else {
      appendTerm('<span class="t-warn">command not found:</span> ' + esc(cmd) + ' — type <span class="t-accent">help</span> for available commands.');
    }
  }

  if (termOut) {
    appendTerm('<span class="t-muted">Obsidian Blueprint Shell v1.0 · Shantanu Warkari Engineering Portfolio</span>');
    runTerminal("whoami");
  }
  if (termForm && termInput) {
    termForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = termInput.value;
      termInput.value = "";
      runTerminal(v);
    });
    termInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" && termHistory.length) {
        e.preventDefault();
        termHistIdx = Math.min(termHistory.length - 1, termHistIdx + 1);
        termInput.value = termHistory[termHistIdx];
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        termHistIdx = Math.max(-1, termHistIdx - 1);
        termInput.value = termHistIdx >= 0 ? termHistory[termHistIdx] : "";
      } else if (e.key === "Tab") {
        var cur = termInput.value.trim().toLowerCase();
        var hit = ALL_CMDS.filter(function (c) { return c.indexOf(cur) === 0; })[0];
        if (hit) { e.preventDefault(); termInput.value = hit; }
      }
    });
  }
  $$("[data-cmd-run]").forEach(function (btn) {
    btn.addEventListener("click", function () { runTerminal(btn.dataset.cmdRun); });
  });

  /* -------------------------------------------------------------------------
     03. EXPANDABLE EXPERTISE CARDS
     ------------------------------------------------------------------------- */
  var EXPERTISE = [
    {
      id: "java-spring", idx: "01 · CORE BACKEND", title: "Java & Spring Boot Services",
      summary: "Production REST services, claims eligibility rules, and clean API contracts.",
      tags: ["Java", "Spring Boot", "REST APIs", "Feature Flags"],
      points: [
        "Automated payment-readiness checks from claim payment history at Infosys (Northwestern Mutual).",
        "Integrated new REST APIs behind feature flags to preserve existing flows during rollout.",
        "Built Spring Boot APIs integrated cleanly with Angular front ends."
      ],
      where: "Infosys · Twitter Clone · HealthAssist AI"
    },
    {
      id: "microservices", idx: "02 · DISTRIBUTED SYSTEMS", title: "Microservices & Resilience",
      summary: "Fault-isolated distributed topologies with dynamic routing and fallbacks.",
      tags: ["Microservices", "API Gateway", "Service Discovery", "Circuit Breaker"],
      points: [
        "Implemented API Gateway and service discovery for dynamic routing and load balancing.",
        "Applied circuit breaker patterns to stop cascading downstream failures.",
        "Designed modular service boundaries separating auth, feed, and persistence."
      ],
      where: "Twitter Clone · Infosys Foundations"
    },
    {
      id: "databases", idx: "03 · DATA & CORRECTNESS", title: "SQL, Databases & ETL",
      summary: "Relational accuracy, benefit balance debugging, vector stores, and Python ETL.",
      tags: ["SQL", "MySQL", "MariaDB", "MS SQL Server", "MariaDB Vector Search", "Python", "Data Pipelines"],
      points: [
        "Resolved Java & SQL benefit calculation defects so days and amounts deduct accurately.",
        "Built Python/SQL data pipelines at Piyush IT Services reducing manual effort by 50%.",
        "Integrated MariaDB vector search for grounded semantic retrieval."
      ],
      where: "Northwestern Mutual · Piyush IT · HealthAssist AI"
    },
    {
      id: "cicd", idx: "04 · QUALITY & DELIVERY", title: "CI/CD, Containers & Testing",
      summary: "Automated build pipelines, containerization, and high-coverage unit testing.",
      tags: ["Git", "GitLab", "Jenkins", "CI/CD", "Docker", "JUnit", "Mockito"],
      points: [
        "Built a Jenkins CI/CD pipeline achieving 80%+ test coverage with JUnit and Mockito.",
        "Day-to-day enterprise delivery using Git, GitLab, and Docker."
      ],
      where: "Infosys · Twitter Clone"
    },
    {
      id: "ai-rag", idx: "05 · APPLIED AI", title: "Spring AI, RAG & NLP",
      summary: "Dimension-aligned vector search, prompt guardrails, and transformer pipelines.",
      tags: ["Spring AI", "LLMs", "RAG", "NLP", "BERT", "T5", "BART"],
      points: [
        "Resolved MariaDB embedding dimension mismatch (1536 vs 1024) in HealthAssist AI.",
        "Built input sanitization, prompt augmentation, and session-based multi-user memory.",
        "Improved dialogue task completion by 20% with modular NLU/NLG + vector retrieval."
      ],
      where: "HealthAssist AI · Dialogue System · Infosys"
    },
    {
      id: "frontend-bi", idx: "06 · FULL-STACK & ANALYTICS", title: "Angular UI & BI Reporting",
      summary: "Front-end API integration, stakeholder dashboards, and predictive ML basics.",
      tags: ["Angular", "Power BI", "Forecasting & Segmentation"],
      points: [
        "Built Angular UI components integrating directly with Spring Boot microservices.",
        "Delivered Power BI dashboards for real-time stakeholder insights and ML segmentation models."
      ],
      where: "Twitter Clone · Piyush IT Services"
    }
  ];

  var expGrid = $("#expertise-grid");
  var openExp = { "java-spring": true };
  var skillQuery = "";

  function renderExpertise() {
    if (!expGrid) return;
    var q = skillQuery.trim().toLowerCase();
    var hits = 0;
    var html = EXPERTISE.map(function (item) {
      var blob = (item.title + " " + item.summary + " " + item.tags.join(" ") + " " + item.points.join(" ")).toLowerCase();
      var visible = !q || blob.indexOf(q) !== -1;
      if (visible) hits += 1;
      var isOpen = q ? visible : Boolean(openExp[item.id]);
      return (
        '<article class="bento-tile exp-card' + (isOpen ? ' is-open' : '') + '"' + (visible ? '' : ' hidden') + '>' +
        '<button type="button" class="exp-trigger" data-exp-id="' + item.id + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
        '<div class="exp-top"><span class="exp-idx">' + esc(item.idx) + '</span><span class="exp-caret" aria-hidden="true">+</span></div>' +
        '<h3>' + esc(item.title) + '</h3>' +
        '<p class="exp-summary">' + esc(item.summary) + '</p>' +
        '<div class="exp-tags">' + item.tags.map(function (t) {
          var match = q && t.toLowerCase().indexOf(q) !== -1;
          return '<span class="tag' + (match ? ' is-match' : '') + '">' + esc(t) + '</span>';
        }).join("") + '</div>' +
        '</button>' +
        '<div class="exp-panel"' + (isOpen ? '' : ' hidden') + '>' +
        '<ul class="exp-list">' + item.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join("") + '</ul>' +
        '<span class="exp-where">Applied: ' + esc(item.where) + '</span>' +
        '</div></article>'
      );
    }).join("");
    expGrid.innerHTML = html;
    if ($("#skill-status")) {
      $("#skill-status").textContent = q
        ? ("Showing " + hits + " matching expertise card" + (hits === 1 ? "" : "s") + ' for "' + skillQuery.trim() + '"')
        : "6 expandable capability cards · click any card to inspect engineering practices";
    }
  }

  if (expGrid) {
    expGrid.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("[data-exp-id]") : null;
      if (btn) {
        var id = btn.getAttribute("data-exp-id");
        openExp[id] = !openExp[id];
        renderExpertise();
      }
    });
  }
  var expToggleAll = $("#exp-toggle-all");
  var allExpanded = false;
  if (expToggleAll) {
    expToggleAll.addEventListener("click", function () {
      allExpanded = !allExpanded;
      EXPERTISE.forEach(function (item) { openExp[item.id] = allExpanded; });
      expToggleAll.textContent = allExpanded ? "Collapse All" : "Expand All";
      renderExpertise();
    });
  }
  var toolSearch = $("#tool-search");
  if (toolSearch) {
    toolSearch.addEventListener("input", function () {
      skillQuery = toolSearch.value;
      renderExpertise();
    });
  }
  $$("[data-jump-skill]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var q = btn.dataset.jumpSkill;
      if (toolSearch) toolSearch.value = q;
      skillQuery = q;
      renderExpertise();
      window.location.hash = "#expertise";
    });
  });
  renderExpertise();

  /* -------------------------------------------------------------------------
     04. ENGINEERING CASE STUDIES GRID
     ------------------------------------------------------------------------- */
  var casesGrid = $("#cases-grid");
  function renderCases(filter) {
    if (!casesGrid) return;
    casesGrid.innerHTML = CASES.filter(function (c) {
      return filter === "all" || c.cat === filter;
    }).map(function (c) {
      return (
        '<button type="button" class="bento-tile case-card" data-case-id="' + c.id + '">' +
        '<div class="case-art">' + c.svg + '</div>' +
        '<div class="case-body">' +
        '<div class="case-meta"><span>' + esc(c.kicker) + '</span><span class="case-metric' + (c.metricWarn ? ' is-amber' : '') + '">' + esc(c.metric) + '</span></div>' +
        '<h3>' + esc(c.title) + '</h3>' +
        '<p>' + esc(c.summary) + '</p>' +
        '<div class="exp-tags">' + c.stack.slice(0, 4).map(function (s) { return '<span class="tag">' + esc(s) + '</span>'; }).join("") + '</div>' +
        '<div class="case-foot"><span class="case-cta">Problem · Architecture · Decisions →</span><span class="corner-arrow" aria-hidden="true">↗</span></div>' +
        '</div></button>'
      );
    }).join("");
  }
  if (casesGrid) {
    casesGrid.addEventListener("click", function (e) {
      var card = e.target && e.target.closest ? e.target.closest("[data-case-id]") : null;
      if (card) openCaseById(card.getAttribute("data-case-id"));
    });
  }
  $$("#case-filters .filter-pill").forEach(function (btn) {
    btn.addEventListener("click", function () {
      $$("#case-filters .filter-pill").forEach(function (b) {
        var on = b === btn; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderCases(btn.dataset.filter);
    });
  });
  renderCases("all");

  /* -------------------------------------------------------------------------
     05. INTERACTIVE CAREER TIMELINE
     ------------------------------------------------------------------------- */
  var MILESTONES = [
    {
      id: "be", cat: "edu", badge: "EDUCATION", dates: "2017 – 2021",
      short: "B.E. · SPPU", orgShort: "Savitribai Phule Pune Univ", metric: "CGPA 8.70",
      title: "Bachelor of Engineering (B.E.)",
      org: "Savitribai Phule Pune University",
      bullets: [
        "Completed undergraduate engineering degree with a CGPA of 8.70.",
        "Built foundational programming, DBMS, and software engineering fundamentals."
      ],
      tags: ["Engineering", "DBMS", "Java", "SQL"],
      impact: "Strong academic distinction — 8.70 CGPA"
    },
    {
      id: "piyush", cat: "work", badge: "INDUSTRY", dates: "Aug 2021 – Oct 2022",
      short: "Jr. Data Scientist", orgShort: "Piyush IT Services", metric: "50% ETL cut",
      title: "Junior Data Scientist",
      org: "Piyush IT Services",
      bullets: [
        "Built Python/SQL data pipelines, reducing manual effort by 50% and improving data reliability.",
        "Created Power BI dashboards delivering real-time insights to business stakeholders.",
        "Developed ML models for forecasting and customer segmentation."
      ],
      tags: ["Python", "SQL", "Power BI", "ETL", "ML"],
      impact: "50% reduction in manual pipeline effort"
    },
    {
      id: "mtech", cat: "edu", badge: "EDUCATION & TA", dates: "2022 – 2024",
      short: "M.Tech · COEP", orgShort: "COEP Tech Univ + TA", metric: "8.10 · 20+ mentored",
      title: "M.Tech & Teaching Assistant",
      org: "COEP Technological University",
      bullets: [
        "Completed postgraduate M.Tech with 8.10 CGPA.",
        "Served as Teaching Assistant supporting instruction and lab mentoring.",
        "Led a team of 4 and mentored 20+ students in Python and full-stack development."
      ],
      tags: ["M.Tech", "Teaching Assistant", "Leadership", "NLP / BERT / T5"],
      impact: "Led team of 4 · mentored 20+ students"
    },
    {
      id: "infosys", cat: "work", badge: "CURRENT ROLE", dates: "Dec 2025 – Present",
      short: "Digital Specialist Eng.", orgShort: "Infosys · Northwestern Mutual", metric: "PROD CLAIMS",
      title: "Digital Specialist Engineer",
      org: "Infosys Ltd. · Client: Northwestern Mutual",
      bullets: [
        "Work on a platform that reads scanned care invoices and determines which can be paid automatically.",
        "Automated payment-readiness checks in Spring Boot using claim payment history to hold ineligible invoices.",
        "Integrated a new REST API behind a feature flag keeping existing production flows unchanged.",
        "Resolved Java/SQL benefit calculation defects so days and amounts deduct accurately.",
        "Full-stack training: Spring Boot, Angular, API Gateway, service discovery, and Spring AI / RAG."
      ],
      tags: ["Java", "Spring Boot", "REST APIs", "SQL", "GitLab", "Feature Flags"],
      impact: "Automated payment-readiness & safe v2 rollout"
    }
  ];

  var tlCat = "all";
  var tlActiveId = "infosys";
  var tlNodes = $("#tl-nodes");

  function visibleMilestones() {
    return MILESTONES.filter(function (m) { return tlCat === "all" || m.cat === tlCat; });
  }

  function renderTimeline() {
    var list = visibleMilestones();
    if (!list.some(function (m) { return m.id === tlActiveId; })) tlActiveId = list[list.length - 1].id;
    var active = list.filter(function (m) { return m.id === tlActiveId; })[0];
    var activeIdx = list.indexOf(active);

    if (tlNodes) {
      tlNodes.innerHTML = list.map(function (m) {
        var on = m.id === tlActiveId;
        return (
          '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') +
          '" class="tl-node' + (on ? ' is-active' : '') + '" data-tl-id="' + m.id + '">' +
          '<div class="tl-node-top"><span>' + esc(m.dates) + '</span><span>' + esc(m.cat.toUpperCase()) + '</span></div>' +
          '<strong>' + esc(m.short) + '</strong>' +
          '<span>' + esc(m.orgShort) + '</span>' +
          '<div class="tl-node-metric">' + esc(m.metric) + '</div></button>'
        );
      }).join("");
    }
    if (active) {
      if ($("#tl-badge")) {
        $("#tl-badge").textContent = active.badge;
        $("#tl-badge").className = "status-chip " + (active.id === "infosys" ? "is-ok" : "is-info");
      }
      if ($("#tl-dates")) $("#tl-dates").textContent = active.dates;
      if ($("#tl-title")) $("#tl-title").textContent = active.title;
      if ($("#tl-org")) $("#tl-org").textContent = active.org;
      if ($("#tl-bullets")) $("#tl-bullets").innerHTML = active.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
      if ($("#tl-tags")) $("#tl-tags").innerHTML = active.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join("");
      if ($("#tl-impact")) $("#tl-impact").textContent = active.impact;
      if ($("#tl-step")) $("#tl-step").textContent = (activeIdx + 1) + " / " + list.length;
    }
  }

  if (tlNodes) {
    tlNodes.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-tl-id]") : null;
      if (b) { tlActiveId = b.getAttribute("data-tl-id"); renderTimeline(); }
    });
  }
  $$("#tl-filters .filter-pill").forEach(function (btn) {
    btn.addEventListener("click", function () {
      tlCat = btn.dataset.tlcat;
      $$("#tl-filters .filter-pill").forEach(function (b) {
        var on = b === btn; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderTimeline();
    });
  });
  if ($("#tl-prev")) $("#tl-prev").addEventListener("click", function () {
    var list = visibleMilestones();
    var idx = list.map(function (m) { return m.id; }).indexOf(tlActiveId);
    tlActiveId = list[(idx - 1 + list.length) % list.length].id;
    renderTimeline();
  });
  if ($("#tl-next")) $("#tl-next").addEventListener("click", function () {
    var list = visibleMilestones();
    var idx = list.map(function (m) { return m.id; }).indexOf(tlActiveId);
    tlActiveId = list[(idx + 1) % list.length].id;
    renderTimeline();
  });
  renderTimeline();

  /* -------------------------------------------------------------------------
     CONTACT COMPOSER & COPY
     ------------------------------------------------------------------------- */
  if ($("#copy-email")) $("#copy-email").addEventListener("click", function () { copyText("shantanuwarkari777@gmail.com", "email address"); });
  function buildNote() {
    var name = ($("#inq-name") && $("#inq-name").value.trim()) || "";
    var topic = ($("#inq-topic") && $("#inq-topic").value) || "Engineering Inquiry";
    var msg = ($("#inq-msg") && $("#inq-msg").value.trim()) || "Hi Shantanu, I would love to connect regarding software engineering roles.";
    return { subject: topic + (name ? " — " + name : ""), body: (name ? "From: " + name + "\n\n" : "") + msg };
  }
  if ($("#contact-composer")) {
    $("#contact-composer").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = buildNote();
      window.location.href = "mailto:shantanuwarkari777@gmail.com?subject=" + encodeURIComponent(n.subject) + "&body=" + encodeURIComponent(n.body);
      showToast("Opening mail client with draft");
    });
  }
  if ($("#copy-brief")) $("#copy-brief").addEventListener("click", function () {
    var n = buildNote();
    copyText("Subject: " + n.subject + "\n\n" + n.body, "message draft");
  });

  /* -------------------------------------------------------------------------
     COMMAND PALETTE (⌘K)
     ------------------------------------------------------------------------- */
  var cmdDialog = $("#cmd-dialog");
  var cmdInput = $("#cmd-input");
  var cmdList = $("#cmd-list");
  var COMMANDS = [
    { label: "01 · Microservices Playground", meta: "LAB", run: function () { window.location.hash = "#playground"; } },
    { label: "02 · Interactive Terminal", meta: "SHELL", run: function () { window.location.hash = "#terminal"; if (termInput && termInput.focus) termInput.focus(); } },
    { label: "03 · Expandable Expertise Cards", meta: "SKILLS", run: function () { window.location.hash = "#expertise"; } },
    { label: "04 · Engineering Case Studies", meta: "CASES", run: function () { window.location.hash = "#case-studies"; } },
    { label: "05 · Interactive Career Timeline", meta: "TIMELINE", run: function () { window.location.hash = "#timeline"; } },
    { label: "Open Case Study: Northwestern Mutual Claims", meta: "PROD", run: function () { openCaseById("claims-automation"); } },
    { label: "Open Case Study: Twitter Clone Microservices", meta: "MSVC", run: function () { openCaseById("twitter-clone"); } },
    { label: "Open Case Study: HealthAssist AI (RAG)", meta: "RAG", run: function () { openCaseById("healthassist-ai"); } },
    { label: "Open Case Study: Task-Oriented Dialogue", meta: "NLP", run: function () { openCaseById("dialogue-system"); } },
    { label: "Toggle Obsidian Dark / Blueprint Light", meta: "THEME", run: toggleTheme },
    { label: "Download CV (PDF)", meta: "PDF", run: function () { window.location.href = "Shantanu_Warkari_CV.pdf"; } },
    { label: "Copy Email (shantanuwarkari777@gmail.com)", meta: "COPY", run: function () { copyText("shantanuwarkari777@gmail.com", "email address"); } },
    { label: "Open LinkedIn Profile", meta: "LINK", run: function () { window.open("https://www.linkedin.com/in/shantanu-warkari", "_blank", "noopener,noreferrer"); } }
  ];
  function renderCmds(q) {
    if (!cmdList) return;
    var query = (q || "").trim().toLowerCase();
    var hits = COMMANDS.filter(function (c) { return !query || c.label.toLowerCase().indexOf(query) !== -1 || c.meta.toLowerCase().indexOf(query) !== -1; });
    cmdList.innerHTML = hits.map(function (c) {
      return '<li><button type="button" class="cmd-item" data-cmd="' + COMMANDS.indexOf(c) + '"><span>' + esc(c.label) + '</span><span class="mono">' + esc(c.meta) + '</span></button></li>';
    }).join("") || '<li style="padding:12px;color:var(--text-muted);font-size:13px">No matching commands.</li>';
  }
  function openCmd() {
    if (!cmdDialog) return;
    renderCmds("");
    if (cmdInput) cmdInput.value = "";
    if (cmdDialog.showModal) cmdDialog.showModal();
    if (cmdInput && cmdInput.focus) cmdInput.focus();
  }
  if ($("#cmd-open")) $("#cmd-open").addEventListener("click", openCmd);
  if ($("#bento-cmd-btn")) $("#bento-cmd-btn").addEventListener("click", openCmd);
  if ($("#cmd-open-footer")) $("#cmd-open-footer").addEventListener("click", openCmd);
  if ($("#cmd-close") && cmdDialog) $("#cmd-close").addEventListener("click", function () { cmdDialog.close(); });
  if (cmdInput) cmdInput.addEventListener("input", function () { renderCmds(cmdInput.value); });
  if (cmdList && cmdDialog) {
    cmdList.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-cmd]") : null;
      if (b) { var c = COMMANDS[Number(b.dataset.cmd)]; cmdDialog.close(); if (c) c.run(); }
    });
    cmdDialog.addEventListener("click", function (e) { if (e.target === cmdDialog) cmdDialog.close(); });
  }
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === "k") {
      e.preventDefault();
      if (cmdDialog && cmdDialog.open) cmdDialog.close(); else openCmd();
    }
  });
})();
