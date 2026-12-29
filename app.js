/* ============================================================================
   SHANTANU WARKARI — Modern Engineering Editorial
   Zero-build GitHub Pages portfolio app
   Includes: Theme Switcher (OS + localStorage), Alternating Editorial Projects,
   Architecture Playground, Developer Terminal (typing effect + autocomplete),
   Keyboard-navigable Ctrl+K Command Palette, Skills Filter & Mailto Composer.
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

  function reducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2400);
  }

  function copyText(text, label) {
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("Copied " + (label || text));
      }).catch(function () { fallbackCopy(text, label); });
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
      showToast("Copy unavailable — select manually");
    }
  }

  /* -------------------------------------------------------------------------
     1. THEME SYSTEM (Light #F7F7F4 / Dark #101820 · OS + localStorage)
     ------------------------------------------------------------------------- */
  var THEME_KEY = "sw-theme";
  var themeToggle = $("#theme-toggle");
  var themeLabel = $("#theme-label");
  var themeMeta = $("#theme-color-meta");

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme, persist, announce) {
    var next = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    root.style.colorScheme = next;
    if (themeMeta) themeMeta.setAttribute("content", next === "dark" ? "#101820" : "#F7F7F4");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
      themeToggle.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
    if (themeLabel) themeLabel.textContent = next === "dark" ? "Light" : "Dark";
    if (persist) {
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    }
    if (announce) showToast(next === "dark" ? "Dark mode active" : "Light mode active");
  }

  (function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    var osDark = Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    applyTheme((saved === "light" || saved === "dark") ? saved : (osDark ? "dark" : "light"), false, false);
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      if (mq.addEventListener) {
        mq.addEventListener("change", function (ev) {
          var stored = null;
          try { stored = localStorage.getItem(THEME_KEY); } catch (e) {}
          if (stored !== "light" && stored !== "dark") applyTheme(ev.matches ? "dark" : "light", false, false);
        });
      }
    }
    requestAnimationFrame(function () { root.classList.remove("no-theme-transition"); });
  })();

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark", true, true);
    });
  }

  /* -------------------------------------------------------------------------
     2. HEADER NAV, MOBILE DRAWER, SCROLL PROGRESS, ACTIVE SPY & REVEAL
     ------------------------------------------------------------------------- */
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

  var reveals = $$(".reveal");
  if (typeof IntersectionObserver !== "undefined" && reveals.length) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el) { revObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Active nav spy
  var navLinks = $$(".site-nav a");
  if (typeof IntersectionObserver !== "undefined" && navLinks.length) {
    var sections = navLinks.map(function (a) {
      var id = (a.getAttribute("href") || "").slice(1);
      return id ? $("#" + id) : null;
    }).filter(Boolean);
    var spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var id = "#" + en.target.id;
          navLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === id); });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(function (s) { spyObs.observe(s); });
  }

  var yrEl = $("#yr");
  if (yrEl) yrEl.textContent = String(new Date().getFullYear());

  /* -------------------------------------------------------------------------
     3. SELECTED PROJECTS (ALTERNATING EDITORIAL ROWS + DETAIL DIALOG)
     ------------------------------------------------------------------------- */
  var PROJECTS = [
    {
      id: "claims-automation",
      num: "01",
      cat: "production",
      type: "Production Engagement · Infosys / Northwestern Mutual",
      outcome: "Safe Feature-Flag Rollout",
      title: "Insurance Claims Automation Platform",
      desc: "Spring Boot backend services evaluating scanned care invoices to automate eligible insurance payouts while holding edge-case claims for manual review.",
      architecture: "Spring Boot REST services checking claim payment history against relational benefit ledgers, gated behind feature flags to protect existing production traffic.",
      challenge: "Automating eligibility decisions safely alongside live workflows while ensuring benefit days and payout amounts deduct from the exact balance.",
      implementation: [
        "Automated payment-readiness checks in Spring Boot using claim payment history to hold ineligible invoices for manual review.",
        "Integrated a new REST API behind a feature flag, preserving the existing production flow unchanged during rollout.",
        "Resolved benefit calculation defects in Java and SQL so days and amounts deduct accurately.",
        "Built Spring Boot APIs for a new claims feature alongside front-end integration."
      ],
      stack: ["Java", "Spring Boot", "REST APIs", "SQL", "GitLab", "Feature Flags"],
      diagramLabel: "FIG. 01 · CLAIMS PIPELINE",
      svg:
        '<svg viewBox="0 0 420 156" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="10" y="54" width="84" height="48" rx="4" stroke="var(--border-strong)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="52" y="75" fill="var(--text)" font-size="9.5" font-family="Inter,sans-serif" font-weight="600" text-anchor="middle">Care Invoice</text>' +
        '<text x="52" y="90" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Scanned PDF</text>' +
        '<line x1="94" y1="78" x2="124" y2="78" stroke="var(--accent)" stroke-width="1.5"/>' +
        '<rect x="124" y="46" width="102" height="64" rx="4" stroke="var(--accent)" stroke-width="1.5" fill="var(--accent-tint)"/>' +
        '<text x="175" y="71" fill="var(--accent)" font-size="9.5" font-family="Inter,sans-serif" font-weight="600" text-anchor="middle">Spring Boot</text>' +
        '<text x="175" y="86" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">History + Flag</text>' +
        '<text x="175" y="98" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Balance SQL</text>' +
        '<line x1="226" y1="64" x2="278" y2="42" stroke="var(--status-ok)" stroke-width="1.4"/>' +
        '<line x1="226" y1="92" x2="278" y2="114" stroke="var(--status-warn)" stroke-width="1.4" stroke-dasharray="4 3"/>' +
        '<rect x="278" y="20" width="128" height="42" rx="4" stroke="var(--status-ok)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="342" y="38" fill="var(--status-ok)" font-size="9" font-family="IBM Plex Mono,monospace" font-weight="600" text-anchor="middle">AUTO_PAY (200)</text>' +
        '<text x="342" y="52" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Eligible &amp; verified</text>' +
        '<rect x="278" y="94" width="128" height="42" rx="4" stroke="var(--status-warn)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="342" y="112" fill="var(--status-warn)" font-size="9" font-family="IBM Plex Mono,monospace" font-weight="600" text-anchor="middle">HOLD_REVIEW</text>' +
        '<text x="342" y="126" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Manual analyst queue</text>' +
        '</svg>'
    },
    {
      id: "twitter-clone",
      num: "02",
      cat: "systems",
      type: "Engineering Project · Distributed Systems",
      outcome: "80%+ Test Coverage",
      title: "Twitter Clone — Microservices Social Platform",
      desc: "Scalable microservices-based social application built with Spring Boot and Angular, incorporating API Gateway routing, service discovery, circuit breakers, and Jenkins CI/CD.",
      architecture: "Decoupled backend services communicating via REST APIs behind an API Gateway with dynamic routing, load balancing, and service discovery.",
      challenge: "Preventing cascading downstream failures while maintaining confident, repeatable releases across independent services.",
      implementation: [
        "Implemented authentication, data persistence, and inter-service REST communication across microservices.",
        "Integrated API Gateway and service discovery for dynamic routing and load balancing.",
        "Applied the circuit breaker pattern for fault tolerance during service degradation.",
        "Built a Jenkins CI/CD pipeline achieving 80%+ test coverage with JUnit and Mockito."
      ],
      stack: ["Java", "Spring Boot", "Angular", "API Gateway", "Service Discovery", "Circuit Breaker", "Jenkins", "JUnit", "Mockito"],
      diagramLabel: "FIG. 02 · MICROSERVICES TOPOLOGY",
      svg:
        '<svg viewBox="0 0 420 156" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="10" y="54" width="76" height="48" rx="4" stroke="var(--border-strong)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="48" y="75" fill="var(--text)" font-size="9.5" font-family="Inter,sans-serif" font-weight="600" text-anchor="middle">Angular</text>' +
        '<text x="48" y="89" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">UI Client</text>' +
        '<line x1="86" y1="78" x2="118" y2="78" stroke="var(--accent)" stroke-width="1.5"/>' +
        '<rect x="118" y="42" width="102" height="72" rx="4" stroke="var(--accent)" stroke-width="1.5" fill="var(--accent-tint)"/>' +
        '<text x="169" y="70" fill="var(--accent)" font-size="9.5" font-family="Inter,sans-serif" font-weight="600" text-anchor="middle">API Gateway</text>' +
        '<text x="169" y="85" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Discovery</text>' +
        '<text x="169" y="98" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Circuit Breaker</text>' +
        '<line x1="220" y1="58" x2="262" y2="34" stroke="var(--border-strong)" stroke-width="1.3"/>' +
        '<line x1="220" y1="78" x2="262" y2="78" stroke="var(--accent)" stroke-width="1.4"/>' +
        '<line x1="220" y1="98" x2="262" y2="122" stroke="var(--border-strong)" stroke-width="1.3" stroke-dasharray="4 3"/>' +
        '<rect x="262" y="16" width="98" height="34" rx="4" stroke="var(--border-strong)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="311" y="37" fill="var(--text)" font-size="8.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Auth Service</text>' +
        '<rect x="262" y="61" width="98" height="34" rx="4" stroke="var(--accent)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="311" y="82" fill="var(--text)" font-size="8.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Post / Feed</text>' +
        '<rect x="262" y="106" width="98" height="34" rx="4" stroke="var(--status-warn)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="311" y="127" fill="var(--status-warn)" font-size="8.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Fallback Guard</text>' +
        '<rect x="372" y="48" width="38" height="60" rx="4" stroke="var(--status-ok)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="391" y="75" fill="var(--status-ok)" font-size="8" font-family="IBM Plex Mono,monospace" font-weight="600" text-anchor="middle">CI</text>' +
        '<text x="391" y="89" fill="var(--text-secondary)" font-size="7" font-family="IBM Plex Mono,monospace" text-anchor="middle">80%+</text>' +
        '</svg>'
    },
    {
      id: "healthassist-ai",
      num: "03",
      cat: "ai",
      type: "Engineering Project · Spring AI & Vector Search",
      outcome: "1536 → 1024 Fixed",
      title: "HealthAssist AI — Secure Medical RAG Service",
      desc: "Production-ready LLM assistant using Retrieval-Augmented Generation (RAG) and MariaDB vector search to serve grounded answers from medical documents via REST APIs.",
      architecture: "Secure query pipeline combining input sanitization, prompt augmentation, session-based multi-user memory, and dimension-aligned MariaDB vector lookup.",
      challenge: "Semantic retrieval failed accuracy due to an embedding dimension mismatch (1536 vs 1024), alongside multi-user concurrency and prompt-safety requirements.",
      implementation: [
        "Integrated MariaDB vector search and resolved the 1536 vs 1024 embedding dimension mismatch, restoring accurate semantic retrieval.",
        "Built a secure query pipeline with input sanitization and prompt augmentation.",
        "Implemented session-based memory handling for concurrent multi-user conversations.",
        "Optimized response generation latency and retrieval accuracy."
      ],
      stack: ["Java", "Spring AI", "RAG", "MariaDB", "Vector Search", "REST APIs", "Session Memory"],
      diagramLabel: "FIG. 03 · RAG PIPELINE",
      svg:
        '<svg viewBox="0 0 420 156" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="10" y="52" width="90" height="52" rx="4" stroke="var(--status-ok)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="55" y="74" fill="var(--status-ok)" font-size="9" font-family="IBM Plex Mono,monospace" font-weight="600" text-anchor="middle">Sanitizer</text>' +
        '<text x="55" y="89" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Input Guard</text>' +
        '<line x1="100" y1="78" x2="132" y2="78" stroke="var(--accent)" stroke-width="1.5"/>' +
        '<rect x="132" y="38" width="144" height="80" rx="4" stroke="var(--accent)" stroke-width="1.5" fill="var(--accent-tint)"/>' +
        '<text x="204" y="64" fill="var(--accent)" font-size="9.5" font-family="Inter,sans-serif" font-weight="600" text-anchor="middle">MariaDB Vector Store</text>' +
        '<text x="204" y="81" fill="var(--status-warn)" font-size="8" font-family="IBM Plex Mono,monospace" text-anchor="middle">fix: 1536 → 1024 dim</text>' +
        '<text x="204" y="96" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Cosine retrieval restored</text>' +
        '<line x1="276" y1="78" x2="306" y2="78" stroke="var(--accent)" stroke-width="1.5"/>' +
        '<rect x="306" y="48" width="102" height="60" rx="4" stroke="var(--border-strong)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="357" y="74" fill="var(--text)" font-size="9.5" font-family="Inter,sans-serif" font-weight="600" text-anchor="middle">Spring AI</text>' +
        '<text x="357" y="89" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">Session Memory</text>' +
        '</svg>'
    },
    {
      id: "dialogue-system",
      num: "04",
      cat: "ai",
      type: "Engineering Project · Modular NLP",
      outcome: "+20% Task Completion",
      title: "Task-Oriented Dialogue System",
      desc: "End-to-end NLP system for intent recognition and response generation using transformer models (BERT, T5, BART) evaluated on MultiWOZ and CamRest.",
      architecture: "Modular separation between Natural Language Understanding (NLU) and Natural Language Generation (NLG) grounded by vector-based knowledge retrieval.",
      challenge: "Keeping multi-turn responses factually grounded while separating intent understanding from generation for maintainability.",
      implementation: [
        "Trained and evaluated BERT, T5, and BART models on MultiWOZ and CamRest using BLEU, F1, and task success rate.",
        "Integrated vector-based knowledge retrieval to raise response relevance and improve task completion by 20%.",
        "Designed decoupled NLU and NLG modules for independent scaling and maintenance."
      ],
      stack: ["Python", "BERT", "T5", "BART", "NLP", "Vector Retrieval", "MultiWOZ", "CamRest"],
      diagramLabel: "FIG. 04 · MODULAR NLU / NLG",
      svg:
        '<svg viewBox="0 0 420 156" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="12" y="50" width="98" height="56" rx="4" stroke="var(--border-strong)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="61" y="74" fill="var(--text)" font-size="9.5" font-family="Inter,sans-serif" font-weight="600" text-anchor="middle">NLU Module</text>' +
        '<text x="61" y="89" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">BERT Intent</text>' +
        '<line x1="110" y1="78" x2="146" y2="78" stroke="var(--accent)" stroke-width="1.5"/>' +
        '<rect x="146" y="40" width="128" height="76" rx="4" stroke="var(--accent)" stroke-width="1.5" fill="var(--accent-tint)"/>' +
        '<text x="210" y="68" fill="var(--accent)" font-size="9.5" font-family="Inter,sans-serif" font-weight="600" text-anchor="middle">Vector Retrieval</text>' +
        '<text x="210" y="83" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">MultiWOZ · CamRest</text>' +
        '<text x="210" y="97" fill="var(--status-ok)" font-size="8" font-family="IBM Plex Mono,monospace" font-weight="600" text-anchor="middle">+20% task rate</text>' +
        '<line x1="274" y1="78" x2="310" y2="78" stroke="var(--accent)" stroke-width="1.5"/>' +
        '<rect x="310" y="50" width="98" height="56" rx="4" stroke="var(--border-strong)" stroke-width="1.3" fill="var(--bg)"/>' +
        '<text x="359" y="74" fill="var(--text)" font-size="9.5" font-family="Inter,sans-serif" font-weight="600" text-anchor="middle">NLG Module</text>' +
        '<text x="359" y="89" fill="var(--text-secondary)" font-size="7.5" font-family="IBM Plex Mono,monospace" text-anchor="middle">T5 / BART</text>' +
        '</svg>'
    }
  ];

  var projectsList = $("#projects-list");
  function renderProjects(filter) {
    if (!projectsList) return;
    projectsList.innerHTML = PROJECTS.filter(function (p) {
      return filter === "all" || p.cat === filter;
    }).map(function (p, i) {
      return (
        '<article class="project-row' + (i % 2 === 1 ? ' is-reversed' : '') + '">' +
        '<div class="proj-copy">' +
        '<div class="proj-meta"><span class="pm-num">' + p.num + '</span><span>' + esc(p.type) + '</span><span class="pm-outcome">' + esc(p.outcome) + '</span></div>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<p class="proj-desc">' + esc(p.desc) + '</p>' +
        '<dl class="proj-specs">' +
        '<div><dt>Architecture</dt><dd>' + esc(p.architecture) + '</dd></div>' +
        '<div><dt>Challenge</dt><dd>' + esc(p.challenge) + '</dd></div>' +
        '</dl>' +
        '<div class="mono-tags">' + p.stack.slice(0, 6).map(function (t) { return '<span class="m-tag">' + esc(t) + '</span>'; }).join("") + '</div>' +
        '<div class="proj-actions">' +
        '<button type="button" class="proj-detail-btn" data-open-case="' + p.id + '">Read implementation details →</button>' +
        '<a class="ed-link mono" style="font-size:12px" href="https://github.com/shantanu154" target="_blank" rel="noopener noreferrer">GitHub ↗</a>' +
        '</div>' +
        '</div>' +
        '<figure class="proj-visual" style="margin:0">' +
        '<div class="pv-caption"><span>' + esc(p.diagramLabel) + '</span><span>SVG SCHEMATIC</span></div>' +
        p.svg +
        '</figure>' +
        '</article>'
      );
    }).join("");
  }
  renderProjects("all");

  $$("#proj-filters .f-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      $$("#proj-filters .f-btn").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderProjects(btn.dataset.filter);
    });
  });

  var csDialog = $("#cs-dialog");
  var csBody = $("#cs-body");
  var csKicker = $("#cs-kicker");
  var csClose = $("#cs-close");

  function openCase(id) {
    var p = PROJECTS.filter(function (x) { return x.id === id; })[0];
    if (!p || !csDialog || !csBody) return;
    if (csKicker) csKicker.textContent = p.num + " · " + p.type.toUpperCase();
    csBody.innerHTML =
      '<h2 id="cs-title">' + esc(p.title) + '</h2>' +
      '<p class="dlg-lead">' + esc(p.desc) + '</p>' +
      '<div class="mono-tags" style="margin-bottom:16px">' + p.stack.map(function (s) { return '<span class="m-tag">' + esc(s) + '</span>'; }).join("") + '</div>' +
      '<div class="proj-visual" style="margin-bottom:16px"><div class="pv-caption"><span>' + esc(p.diagramLabel) + '</span><span>' + esc(p.outcome) + '</span></div>' + p.svg + '</div>' +
      '<div class="dlg-cols">' +
      '<div class="dlg-block"><h4>Architecture</h4><p>' + esc(p.architecture) + '</p></div>' +
      '<div class="dlg-block"><h4>Engineering Challenge</h4><p>' + esc(p.challenge) + '</p></div>' +
      '</div>' +
      '<div class="dlg-block" style="margin-bottom:14px"><h4>Implementation Details</h4><ul>' +
      p.implementation.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") +
      '</ul></div>' +
      '<div class="dlg-block"><h4>Verified Outcome</h4><p style="color:var(--status-ok);font-weight:500">' + esc(p.outcome) + '</p></div>';
    if (csDialog.showModal) csDialog.showModal();
  }

  if (projectsList) {
    projectsList.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-open-case]") : null;
      if (b) openCase(b.getAttribute("data-open-case"));
    });
  }
  if (csClose && csDialog) csClose.addEventListener("click", function () { csDialog.close(); });
  if (csDialog) csDialog.addEventListener("click", function (e) { if (e.target === csDialog) csDialog.close(); });

  /* -------------------------------------------------------------------------
     4. ARCHITECTURE PLAYGROUND
     ------------------------------------------------------------------------- */
  var ARCH_DATA = {
    client: {
      kicker: "COMPONENT 01 / CONSUMER",
      title: "Client Layer",
      desc: "Web UI (Angular) and API consumers interacting strictly over HTTPS REST contracts without coupling to internal service topologies.",
      points: [
        "Issues authenticated REST requests to the API Gateway.",
        "Receives predictable JSON payloads and explicit HTTP status codes.",
        "Shielded from internal service discovery, retries, and database schemas."
      ],
      meta: "Connected: API Gateway · Related work: Angular UI (Infosys & Twitter Clone)",
      edges: ["edge-client-gw"]
    },
    gateway: {
      kicker: "COMPONENT 02 / EDGE",
      title: "API Gateway",
      desc: "Single entry point handling dynamic routing, service discovery lookups, feature-flag routing, and circuit breaker protection before traffic reaches backend services.",
      points: [
        "Routes requests dynamically to healthy Spring Boot service instances.",
        "Applies authentication checks and circuit breaker isolation against cascading failures.",
        "Evaluates feature flags so new endpoints roll out alongside existing flows."
      ],
      meta: "Connected: Client ↔ Spring Boot Services · Related work: Twitter Clone, Northwestern Mutual",
      edges: ["edge-client-gw", "edge-gw-svc"]
    },
    services: {
      kicker: "COMPONENT 03 / CORE BACKEND",
      title: "Spring Boot Services",
      desc: "Domain services implementing business rules, REST endpoints, claims payment-readiness checks, benefit balance math, and Spring AI / RAG orchestration.",
      points: [
        "Executes payment-readiness checks and SQL benefit deductions in Java.",
        "Coordinates relational persistence, async event publishing, and sanitized external calls.",
        "Verified via automated JUnit and Mockito tests in CI/CD pipelines."
      ],
      meta: "Connected: API Gateway, Database, Message Broker, External API",
      edges: ["edge-gw-svc", "edge-svc-db", "edge-svc-broker", "edge-svc-ext"]
    },
    database: {
      kicker: "COMPONENT 04 / PERSISTENCE",
      title: "Database (SQL & Vector)",
      desc: "Relational persistence across MySQL, MariaDB (including vector similarity search for RAG), and MS SQL Server for transactional state and claim balances.",
      points: [
        "Stores authoritative claim history and benefit deduction ledgers.",
        "Hosts aligned 1024-dim medical embeddings in MariaDB for semantic retrieval.",
        "Guards transactional integrity for days and payout balance updates."
      ],
      meta: "Connected: Spring Boot Services · Related work: Northwestern Mutual, HealthAssist AI",
      edges: ["edge-svc-db"]
    },
    broker: {
      kicker: "COMPONENT 05 / ASYNC PATTERN",
      title: "Message Broker",
      desc: "Illustrative asynchronous decoupling boundary separating slow downstream tasks (document ingestion, notifications, retries) from synchronous API latency.",
      points: [
        "Buffers events published by Spring Boot services so HTTP threads stay responsive.",
        "Supports retries and dead-letter handling for transient downstream outages.",
        "Included as a reference distributed-systems pattern (not listed as a prior production tool)."
      ],
      meta: "Connected: Spring Boot Services → External API (reference pattern)",
      edges: ["edge-svc-broker", "edge-broker-ext"]
    },
    external: {
      kicker: "COMPONENT 06 / INTEGRATION BOUNDARY",
      title: "External API",
      desc: "Third-party integration boundary such as scanned-invoice OCR or LLM inference endpoints, wrapped behind input sanitization, timeouts, and fallbacks.",
      points: [
        "Validates and sanitizes outbound prompts and inputs before leaving the VPC.",
        "Isolated behind timeouts and circuit breakers so provider slowdowns don’t stall core APIs.",
        "Feeds structured responses back into Spring Boot orchestration or async queues."
      ],
      meta: "Connected: Spring Boot Services & Message Broker · Related work: HealthAssist AI / Claims",
      edges: ["edge-svc-ext", "edge-broker-ext"]
    }
  };

  var FLOW_TRACES = {
    sync: {
      edges: ["edge-client-gw", "edge-gw-svc", "edge-svc-db"],
      nodes: ["client", "gateway", "services", "database"],
      text: "[SYNC API TRACE]\n1. Client   → HTTPS POST /api/claims/readiness\n2. Gateway  → Auth verified · Flag gate evaluated\n3. Services → Payment history + balance SQL check\n4. Database → Committed row · HTTP 200 AUTO_PAY"
    },
    async: {
      edges: ["edge-client-gw", "edge-gw-svc", "edge-svc-broker", "edge-broker-ext"],
      nodes: ["client", "gateway", "services", "broker", "external"],
      text: "[ASYNC EVENT TRACE — reference pattern]\n1. Client   → Accepted HTTP 202 (fast ack)\n2. Services → Publishes event to Message Broker\n3. Broker   → Queues with retry/backoff policy\n4. External → Consumed independently off request thread"
    },
    external: {
      edges: ["edge-client-gw", "edge-gw-svc", "edge-svc-db", "edge-svc-ext"],
      nodes: ["client", "gateway", "services", "database", "external"],
      text: "[EXTERNAL API / RAG TRACE]\n1. Services → Input sanitizer strips unsafe tokens\n2. Database → MariaDB 1024-dim vector lookup (top-k)\n3. External → Augmented prompt sent with timeout guard\n4. Services → Grounded answer returned via REST"
    }
  };

  var activeComp = "gateway";
  var activeFlow = null;

  function renderArch() {
    var d = ARCH_DATA[activeComp] || ARCH_DATA.gateway;
    if ($("#insp-kicker")) $("#insp-kicker").textContent = d.kicker;
    if ($("#insp-title")) $("#insp-title").textContent = d.title;
    if ($("#insp-desc")) $("#insp-desc").textContent = d.desc;
    if ($("#insp-list")) $("#insp-list").innerHTML = d.points.map(function (pt) { return "<li>" + esc(pt) + "</li>"; }).join("");
    if ($("#insp-meta")) $("#insp-meta").textContent = d.meta;

    $$(".arch-node").forEach(function (g) {
      var id = g.getAttribute("data-comp");
      g.classList.toggle("is-selected", id === activeComp);
      g.classList.toggle("is-hop", Boolean(activeFlow && FLOW_TRACES[activeFlow].nodes.indexOf(id) !== -1 && id !== activeComp));
    });
    $$("[data-comp-pill]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-comp-pill") === activeComp);
    });

    var flowEdges = activeFlow ? FLOW_TRACES[activeFlow].edges : null;
    $$(".arch-edge").forEach(function (edge) {
      var eid = edge.id;
      var inComp = d.edges.indexOf(eid) !== -1;
      var inFlow = flowEdges ? flowEdges.indexOf(eid) !== -1 : false;
      edge.classList.toggle("is-flow", inFlow);
      edge.classList.toggle("is-active", !inFlow && inComp);
      edge.classList.toggle("is-dim", Boolean((flowEdges && !inFlow) || (!flowEdges && !inComp)));
    });

    if ($("#arch-trace")) {
      $("#arch-trace").textContent = activeFlow ? FLOW_TRACES[activeFlow].text : "Select a flow button above to trace request hops across the topology.";
    }
  }

  $$(".arch-node").forEach(function (g) {
    function pick() { activeComp = g.getAttribute("data-comp"); activeFlow = null; renderArch(); }
    g.addEventListener("click", pick);
    g.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); }
    });
  });
  $$("[data-comp-pill]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeComp = btn.getAttribute("data-comp-pill");
      activeFlow = null;
      renderArch();
    });
  });
  $$("[data-flow]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-flow");
      activeFlow = f;
      $$("[data-flow]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
      renderArch();
    });
  });
  renderArch();

  /* -------------------------------------------------------------------------
     5. DEVELOPER TERMINAL (typing effect, history, Tab autocomplete)
     ------------------------------------------------------------------------- */
  var termLog = $("#term-log");
  var termForm = $("#term-form");
  var termInput = $("#term-input");
  var termHist = [];
  var termIdx = -1;
  var typingTimer = null;

  var TERM_CMDS = ["help", "about", "projects", "skills", "experience", "education", "contact", "resume", "theme light", "theme dark", "clear", "open claims", "open twitter", "open healthassist", "open dialogue"];

  function writeLine(html) {
    if (!termLog) return;
    termLog.innerHTML += html + "\n";
    termLog.scrollTop = termLog.scrollHeight;
  }

  function writeLinesAnimated(lines) {
    if (!termLog) return;
    if (typingTimer) { clearInterval(typingTimer); typingTimer = null; }
    if (reducedMotion()) {
      lines.forEach(writeLine);
      return;
    }
    var i = 0;
    writeLine(lines[i++]);
    if (i < lines.length) {
      typingTimer = setInterval(function () {
        if (i >= lines.length) { clearInterval(typingTimer); typingTimer = null; return; }
        writeLine(lines[i++]);
      }, 36);
    }
  }

  function execCmd(raw) {
    var cmd = String(raw || "").trim();
    if (!cmd) return;
    termHist.unshift(cmd);
    termIdx = -1;
    var low = cmd.toLowerCase();
    writeLine('<span class="t-prompt">shantanu@backend:~$</span> <span class="t-cmd">' + esc(cmd) + '</span>');

    if (low === "clear") {
      if (typingTimer) { clearInterval(typingTimer); typingTimer = null; }
      termLog.innerHTML = "";
      return;
    }
    if (low === "help") {
      writeLinesAnimated([
        '<span class="t-head">Commands</span>',
        '  about          Profile summary &amp; current role',
        '  experience     Infosys (Northwestern Mutual) &amp; Piyush IT Services',
        '  projects       Selected engineering case studies',
        '  open &lt;id&gt;      claims | twitter | healthassist | dialogue',
        '  skills         Technical skills grouped by category',
        '  education      Degrees, TA role &amp; certifications',
        '  contact        Email, phone, GitHub &amp; LinkedIn',
        '  resume         Download Shantanu_Warkari_CV.pdf',
        '  theme &lt;mode&gt;   light | dark',
        '  clear          Clear terminal output'
      ]);
    } else if (low === "about" || low === "whoami") {
      writeLinesAnimated([
        '<span class="t-head">Shantanu Prashant Warkari</span> — Java Backend Engineer',
        'Current  : Digital Specialist Engineer @ Infosys Ltd. (Dec 2025 – Present)',
        'Client   : Northwestern Mutual — Insurance Claims Automation',
        'Focus    : Spring Boot, REST APIs, Microservices, SQL, CI/CD, Spring AI / RAG',
        'Academic : M.Tech COEP (8.10) · B.E. SPPU (8.70)'
      ]);
    } else if (low === "experience") {
      writeLinesAnimated([
        '<span class="t-head">Dec 2025 – Present · Digital Specialist Engineer, Infosys Ltd.</span>',
        '  Client: Northwestern Mutual (Insurance Claims Automation)',
        '  - Automated payment-readiness checks in Spring Boot from claim history',
        '  - Integrated new REST API behind a feature flag (existing flow preserved)',
        '  - Resolved Java &amp; SQL benefit balance calculation defects',
        '<span class="t-head">Aug 2021 – Oct 2022 · Junior Data Scientist, Piyush IT Services</span>',
        '  - Built Python/SQL data pipelines cutting manual effort by 50%',
        '  - Created Power BI dashboards and forecasting/segmentation ML models'
      ]);
    } else if (low === "projects" || low === "ls") {
      writeLinesAnimated([
        '  <span class="t-ok">claims</span>        Northwestern Mutual Claims Automation  [PROD]',
        '  <span class="t-ok">twitter</span>       Twitter Clone Microservices Platform   [80%+ COV]',
        '  <span class="t-ok">healthassist</span>  HealthAssist AI (Spring AI + MariaDB)  [1536→1024]',
        '  <span class="t-ok">dialogue</span>      Task-Oriented Dialogue (BERT/T5/BART)  [+20% TASK]',
        '<span class="t-muted">Hint: run "open claims" or "open healthassist" for full breakdown.</span>'
      ]);
    } else if (low.indexOf("open ") === 0) {
      var id = low.slice(5).trim();
      var map = { claims: "claims-automation", twitter: "twitter-clone", healthassist: "healthassist-ai", dialogue: "dialogue-system" };
      if (map[id]) {
        openCase(map[id]);
        writeLine('<span class="t-ok">Opened case study:</span> ' + esc(id));
      } else {
        writeLine('<span class="t-warn">Unknown id.</span> Use: claims | twitter | healthassist | dialogue');
      }
    } else if (low === "skills") {
      writeLinesAnimated([
        '  Backend   : Spring Boot, REST APIs, Microservices, API Gateway, Service Discovery, Circuit Breaker, Feature Flags, Spring AI',
        '  Languages : Java, Python, SQL',
        '  Databases : MySQL, MariaDB, MariaDB Vector Search, MS SQL Server',
        '  Infra     : Docker, Jenkins, CI/CD',
        '  Tools     : Git, GitLab, JUnit, Mockito, Angular, Power BI',
        '  Concepts  : API Contracts, Fault Tolerance, Data Pipelines, Input Sanitization, RAG / LLMs, NLP'
      ]);
    } else if (low === "education" || low === "edu") {
      writeLinesAnimated([
        '  2022–2024  M.Tech  COEP Technological University       CGPA 8.10 (TA)',
        '  2017–2021  B.E.    Savitribai Phule Pune University    CGPA 8.70',
        '  Certs    : NPTEL DBMS · British Airways (Forage) · Deloitte (Forage)'
      ]);
    } else if (low === "contact") {
      writeLinesAnimated([
        '  Email    : shantanuwarkari777@gmail.com',
        '  Phone    : +91 7769927262',
        '  GitHub   : https://github.com/shantanu154',
        '  LinkedIn : https://www.linkedin.com/in/shantanu-warkari'
      ]);
    } else if (low === "resume" || low === "cv") {
      writeLine('<span class="t-ok">Downloading Shantanu_Warkari_CV.pdf ...</span>');
      window.location.href = "Shantanu_Warkari_CV.pdf";
    } else if (low === "theme light" || low === "theme dark") {
      var mode = low.split(" ")[1];
      applyTheme(mode, true, true);
      writeLine('Switched color theme to <span class="t-head">' + mode + '</span>.');
    } else {
      writeLine('<span class="t-warn">Command not found:</span> ' + esc(cmd) + ' — run <span class="t-head">help</span>.');
    }
  }

  if (termLog) {
    writeLine('<span class="t-muted">Shantanu Warkari · Backend Engineering Shell</span>');
    execCmd("about");
  }
  if (termForm && termInput) {
    termForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = termInput.value;
      termInput.value = "";
      execCmd(v);
    });
    termInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" && termHist.length) {
        e.preventDefault();
        termIdx = Math.min(termHist.length - 1, termIdx + 1);
        termInput.value = termHist[termIdx];
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        termIdx = Math.max(-1, termIdx - 1);
        termInput.value = termIdx >= 0 ? termHist[termIdx] : "";
      } else if (e.key === "Tab") {
        var cur = termInput.value.trim().toLowerCase();
        var hit = TERM_CMDS.filter(function (c) { return c.indexOf(cur) === 0; })[0];
        if (hit) { e.preventDefault(); termInput.value = hit; }
      }
    });
  }
  $$("[data-term-cmd]").forEach(function (b) {
    b.addEventListener("click", function () { execCmd(b.getAttribute("data-term-cmd")); });
  });

  /* -------------------------------------------------------------------------
     6. TECHNICAL EXPERTISE (6 Categories · Typography-Led)
     ------------------------------------------------------------------------- */
  var SKILL_CATS = [
    { num: "01", name: "Backend Engineering", items: ["Spring Boot", "REST APIs", "Microservices", "API Gateway", "Service Discovery", "Circuit Breaker", "Feature Flags", "Spring AI"] },
    { num: "02", name: "Programming Languages", items: ["Java", "Python", "SQL"] },
    { num: "03", name: "Databases", items: ["MySQL", "MariaDB", "MariaDB Vector Search", "MS SQL Server"] },
    { num: "04", name: "Infrastructure", items: ["Docker", "Jenkins", "CI/CD"] },
    { num: "05", name: "Development Tools", items: ["Git", "GitLab", "JUnit", "Mockito", "Angular", "Power BI"] },
    { num: "06", name: "Software Engineering Concepts", items: ["API Contract Design", "Fault Tolerance", "Safe Feature-Flagged Rollouts", "Data Pipelines", "Input Sanitization", "Session Memory", "LLMs & RAG", "NLP (BERT, T5, BART)", "Forecasting & Segmentation"] }
  ];

  var skillsTable = $("#skills-table");
  var skillSearch = $("#skill-search");
  function renderSkills(q) {
    if (!skillsTable) return;
    var query = (q || "").trim().toLowerCase();
    var rows = SKILL_CATS.map(function (cat) {
      var anyHit = !query || cat.name.toLowerCase().indexOf(query) !== -1 || cat.items.some(function (it) { return it.toLowerCase().indexOf(query) !== -1; });
      return (
        '<div class="skill-row"' + (anyHit ? '' : ' hidden') + '>' +
        '<div class="skill-cat"><span>' + cat.num + '</span>' + esc(cat.name) + '</div>' +
        '<div class="skill-items">' +
        cat.items.map(function (it) {
          var hit = query && it.toLowerCase().indexOf(query) !== -1;
          return '<span class="skill-item' + (hit ? ' is-match' : '') + '">' + esc(it) + '</span>';
        }).join("") +
        '</div></div>'
      );
    }).join("");
    skillsTable.innerHTML = rows;
  }
  renderSkills("");
  if (skillSearch) skillSearch.addEventListener("input", function () { renderSkills(skillSearch.value); });

  /* -------------------------------------------------------------------------
     7. CONTACT COMPOSER & COPY
     ------------------------------------------------------------------------- */
  if ($("#copy-email")) $("#copy-email").addEventListener("click", function () { copyText("shantanuwarkari777@gmail.com", "email address"); });
  function buildNote() {
    var name = ($("#inq-name") && $("#inq-name").value.trim()) || "";
    var topic = ($("#inq-topic") && $("#inq-topic").value) || "Backend Engineering Inquiry";
    var msg = ($("#inq-msg") && $("#inq-msg").value.trim()) || "Hi Shantanu, I would like to connect regarding backend engineering.";
    return { subject: topic + (name ? " — " + name : ""), body: (name ? "From: " + name + "\n\n" : "") + msg };
  }
  if ($("#contact-form")) {
    $("#contact-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = buildNote();
      window.location.href = "mailto:shantanuwarkari777@gmail.com?subject=" + encodeURIComponent(n.subject) + "&body=" + encodeURIComponent(n.body);
      showToast("Opening mail client with draft");
    });
  }
  if ($("#copy-note")) $("#copy-note").addEventListener("click", function () {
    var n = buildNote();
    copyText("Subject: " + n.subject + "\n\n" + n.body, "draft note");
  });

  /* -------------------------------------------------------------------------
     8. COMMAND PALETTE (Ctrl+K / Cmd+K with ArrowUp/ArrowDown/Enter)
     ------------------------------------------------------------------------- */
  var cmdDialog = $("#cmd-dialog");
  var cmdInput = $("#cmd-input");
  var cmdList = $("#cmd-list");
  var cmdActiveIdx = 0;

  var COMMANDS = [
    { label: "01 · About & Engineering Philosophy", meta: "SECTION", run: function () { window.location.hash = "#about"; } },
    { label: "02 · Professional Experience", meta: "SECTION", run: function () { window.location.hash = "#experience"; } },
    { label: "03 · Selected Projects", meta: "SECTION", run: function () { window.location.hash = "#projects"; } },
    { label: "04 · Architecture Playground", meta: "INTERACTIVE", run: function () { window.location.hash = "#playground"; } },
    { label: "05 · Developer Terminal", meta: "CLI", run: function () { window.location.hash = "#terminal"; if (termInput && termInput.focus) termInput.focus(); } },
    { label: "06 · Technical Expertise", meta: "SKILLS", run: function () { window.location.hash = "#skills"; } },
    { label: "07 · Education & Credentials", meta: "SECTION", run: function () { window.location.hash = "#education"; } },
    { label: "08 · Contact", meta: "SECTION", run: function () { window.location.hash = "#contact"; } },
    { label: "Open Project: Northwestern Mutual Claims", meta: "PROD", run: function () { openCase("claims-automation"); } },
    { label: "Open Project: Twitter Clone Microservices", meta: "MSVC", run: function () { openCase("twitter-clone"); } },
    { label: "Open Project: HealthAssist AI (RAG)", meta: "RAG", run: function () { openCase("healthassist-ai"); } },
    { label: "Open Project: Task-Oriented Dialogue System", meta: "NLP", run: function () { openCase("dialogue-system"); } },
    { label: "Inspect Playground: Message Broker", meta: "ARCH", run: function () { activeComp = "broker"; activeFlow = "async"; renderArch(); window.location.hash = "#playground"; } },
    { label: "Toggle Light / Dark Theme", meta: "THEME", run: function () { applyTheme(currentTheme() === "dark" ? "light" : "dark", true, true); } },
    { label: "Download Resume (Shantanu_Warkari_CV.pdf)", meta: "PDF", run: function () { window.location.href = "Shantanu_Warkari_CV.pdf"; } },
    { label: "Copy Email (shantanuwarkari777@gmail.com)", meta: "COPY", run: function () { copyText("shantanuwarkari777@gmail.com", "email address"); } },
    { label: "Open GitHub (github.com/shantanu154)", meta: "LINK", run: function () { window.open("https://github.com/shantanu154", "_blank", "noopener,noreferrer"); } },
    { label: "Open LinkedIn Profile", meta: "LINK", run: function () { window.open("https://www.linkedin.com/in/shantanu-warkari", "_blank", "noopener,noreferrer"); } }
  ];

  var visibleCmds = COMMANDS.slice();
  function renderCmdList(q) {
    if (!cmdList) return;
    var query = (q || "").trim().toLowerCase();
    visibleCmds = COMMANDS.filter(function (c) {
      return !query || c.label.toLowerCase().indexOf(query) !== -1 || c.meta.toLowerCase().indexOf(query) !== -1;
    });
    if (cmdActiveIdx >= visibleCmds.length) cmdActiveIdx = 0;
    cmdList.innerHTML = visibleCmds.length
      ? visibleCmds.map(function (c, i) {
        return '<li><button type="button" class="cmd-item' + (i === cmdActiveIdx ? ' is-active' : '') + '" data-cmd-idx="' + i + '"><span>' + esc(c.label) + '</span><span class="mono">' + esc(c.meta) + '</span></button></li>';
      }).join("")
      : '<li style="padding:12px;color:var(--text-secondary);font-size:13px">No matching commands.</li>';
  }

  function openCmd() {
    if (!cmdDialog) return;
    cmdActiveIdx = 0;
    if (cmdInput) cmdInput.value = "";
    renderCmdList("");
    if (cmdDialog.showModal) cmdDialog.showModal();
    if (cmdInput && cmdInput.focus) cmdInput.focus();
  }

  if ($("#cmd-open")) $("#cmd-open").addEventListener("click", openCmd);
  if ($("#cmd-open-footer")) $("#cmd-open-footer").addEventListener("click", openCmd);
  if ($("#cmd-close") && cmdDialog) $("#cmd-close").addEventListener("click", function () { cmdDialog.close(); });
  if (cmdInput) {
    cmdInput.addEventListener("input", function () { cmdActiveIdx = 0; renderCmdList(cmdInput.value); });
    cmdInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" && visibleCmds.length) {
        e.preventDefault();
        cmdActiveIdx = (cmdActiveIdx + 1) % visibleCmds.length;
        renderCmdList(cmdInput.value);
      } else if (e.key === "ArrowUp" && visibleCmds.length) {
        e.preventDefault();
        cmdActiveIdx = (cmdActiveIdx - 1 + visibleCmds.length) % visibleCmds.length;
        renderCmdList(cmdInput.value);
      } else if (e.key === "Enter" && visibleCmds[cmdActiveIdx]) {
        e.preventDefault();
        var chosen = visibleCmds[cmdActiveIdx];
        cmdDialog.close();
        chosen.run();
      }
    });
  }
  if (cmdList && cmdDialog) {
    cmdList.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-cmd-idx]") : null;
      if (b) {
        var c = visibleCmds[Number(b.getAttribute("data-cmd-idx"))];
        cmdDialog.close();
        if (c) c.run();
      }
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
