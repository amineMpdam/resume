// Portfolio web clone — vanilla JS, static data from data/portfolio_data.json
(function () {
  "use strict";

  const ACCENTS = ["#6685E3", "#EE92C2", "#59C9A5", "#F4D068"]; // blue, pink, green, mustard (cardAccent order)
  const CATEGORY_META = {
    architecture: { icon: "🧩", color: "#F4D068" },
    sdkDevelopment: { icon: "📦", color: "#6685E3" },
    leadership: { icon: "👥", color: "#EE92C2" },
    delivery: { icon: "⚡", color: "#59C9A5" },
    analytics: { icon: "📈", color: "#F2785C" },
  };
  const HIGHLIGHT_ICONS = ["✨", "🪄", "💫", "⬡"];

  const TECH_DIAL = [
    { title: "Swift", color: "#F4D068", icon: "🐦", proficiency: 0.97, tagline: { en: "10+ yrs · language-level mastery", fr: "10+ ans · maîtrise du langage", ar: "أكثر من 10 سنوات · إتقان اللغة" }, highlights: ["Swift 6 strict concurrency", "Sendable & actor isolation", "Protocol-oriented design"] },
    { title: "SwiftUI", color: "#EE92C2", icon: "📱", proficiency: 0.93, tagline: { en: "5 yrs · SwiftUI-first architecture", fr: "5 ans · architecture SwiftUI d'abord", ar: "5 سنوات · هندسة SwiftUI أولاً" }, highlights: ["Custom transitions & animations", "ViewBuilder composition", "UIKit interop"] },
    { title: "Clean Arch", color: "#6685E3", icon: "🏗️", proficiency: 0.94, tagline: { en: "7 yrs · multi-brand platform builder", fr: "7 ans · plateformes multi-marques", ar: "7 سنوات · بناء منصات متعددة العلامات" }, highlights: ["UseCase/Repository/Presenter", "Modular SPM packages", "DI & testability"] },
    { title: "Firebase", color: "#59C9A5", icon: "🔥", proficiency: 0.80, tagline: { en: "Firestore · Auth · Cloud Functions", fr: "Firestore · Auth · Cloud Functions", ar: "Firestore · Auth · Cloud Functions" }, highlights: ["Real-time Firestore listeners", "Secure seeding & rules", "SPM integration"] },
    { title: "BLE / NFC", color: "#F4D068", icon: "📡", proficiency: 0.88, tagline: { en: "4 yrs · badge dematerialisation", fr: "4 ans · dématérialisation de badge", ar: "4 سنوات · رقمنة البطاقات" }, highlights: ["CoreBluetooth & CoreNFC", "PackId SDK at Orange", "Secure mobile access"] },
    { title: "SDK Dev", color: "#EE92C2", icon: "🚚", proficiency: 0.90, tagline: { en: "Reusable platform SDKs", fr: "SDKs de plateforme réutilisables", ar: "حزم SDK قابلة لإعادة الاستخدام" }, highlights: ["L'Oréal OneDiag SDK suite", "OpenCV image analysis", "Cross-brand modularisation"] },
    { title: "CI/CD", color: "#59C9A5", icon: "🔁", proficiency: 0.85, tagline: { en: "Fastlane · GitLab CI · SonarQube", fr: "Fastlane · GitLab CI · SonarQube", ar: "Fastlane · GitLab CI · SonarQube" }, highlights: ["Automated build pipelines", "AppCenter & TestFlight deploy", "Code quality gates"] },
    { title: "iOS SDK", color: "#6685E3", icon: "⚙️", proficiency: 0.95, tagline: { en: "Full platform depth", fr: "Profondeur complète de la plateforme", ar: "عمق كامل للمنصة" }, highlights: ["UIKit + SwiftUI hybrid apps", "Core Data, Combine, async/await", "Performance & memory profiling"] },
  ];

  const state = {
    lang: localStorage.getItem("portfolio_lang") || "en",
    data: null,
    activeTab: "profile",
    dialIndex: 0,
  };

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function loc(entity, field, fallback) {
    const l = entity && entity.localizations && entity.localizations[state.lang];
    return (l && l[field]) || fallback;
  }

  function locArr(entity, field, fallback) {
    const l = entity && entity.localizations && entity.localizations[state.lang];
    return (l && l[field]) || fallback || [];
  }

  function accentFor(index) {
    return ACCENTS[((index % ACCENTS.length) + ACCENTS.length) % ACCENTS.length];
  }

  // ---------------- Rendering ----------------

  function sectionHeader(titleKey, subtitleKey, accentColor) {
    return `
      <div class="section-header">
        <div class="bar-row">
          <span class="bar" style="background:${accentColor}"></span>
          <h2>${esc(t(state.lang, titleKey))}</h2>
        </div>
        <p>${esc(t(state.lang, subtitleKey))}</p>
      </div>`;
  }

  function renderProfile() {
    const profile = state.data.profile;
    if (!profile) {
      $("#screen-profile").innerHTML = `<div class="state-card">${esc(t(state.lang, "error.profile.unavailable") || "Profile unavailable")}</div>`;
      return;
    }

    const title = loc(profile, "title", profile.title);
    const summary = loc(profile, "summary", profile.summary);
    const highlights = locArr(profile, "highlights", profile.highlights);
    const phoneHref = "tel:" + (profile.phone || "").replace(/[^0-9+]/g, "");

    const html = `
      <div class="card profile-header">
        <div class="profile-header-top">
          <img class="profile-photo" src="assets/amine.png" alt="${esc(profile.fullName)}" />
          <div>
            <p class="profile-name">${esc(profile.fullName)}</p>
            <p class="profile-title">${esc(title)}</p>
            <div class="stat-pills">
              <span class="stat-pill" style="background:${withAlpha("#F4D068", 0.75)}">📍 ${esc(profile.location)}</span>
              <span class="stat-pill" style="background:${withAlpha("#59C9A5", 0.75)}">✨ ${esc(t(state.lang, "format.years", { n: profile.yearsOfExperience }))}</span>
            </div>
          </div>
        </div>
        <div class="contact-row">
          <a class="contact-btn" href="${esc(profile.linkedInURL)}" target="_blank" rel="noopener">
            <span class="contact-icon" style="background:${withAlpha("#6685E3", 0.8)}">🔗</span>
            <span class="contact-text"><span class="contact-label">${esc(t(state.lang, "button.linkedin"))}</span><span class="contact-value">${esc(t(state.lang, "linkedin.action"))}</span></span>
          </a>
          <a class="contact-btn" href="mailto:${esc(profile.email)}">
            <span class="contact-icon" style="background:${withAlpha("#EE92C2", 0.8)}">✉️</span>
            <span class="contact-text"><span class="contact-label">${esc(t(state.lang, "button.email"))}</span><span class="contact-value">${esc(profile.email)}</span></span>
          </a>
        </div>
        <div class="contact-row">
          <a class="contact-btn" href="${esc(phoneHref)}">
            <span class="contact-icon" style="background:${withAlpha("#F4D068", 0.8)}">📞</span>
            <span class="contact-text"><span class="contact-label">${esc(t(state.lang, "button.phone"))}</span><span class="contact-value">${esc(profile.phone)}</span></span>
          </a>
          <button class="contact-btn" id="btn-export-pdf" type="button" style="border:1px solid var(--stroke-subtle)">
            <span class="contact-icon" style="background:${withAlpha("#59C9A5", 0.8)}">⬆️</span>
            <span class="contact-text"><span class="contact-label">${esc(t(state.lang, "button.resume"))}</span><span class="contact-value">${esc(t(state.lang, "button.exportpdf"))}</span></span>
          </button>
        </div>
      </div>

      <div class="card techstack-card">
        ${sectionHeaderInline("section.techstack", "section.techstack.subtitle", "#F4D068")}
        <div class="dial-track" id="dial-track">
          ${TECH_DIAL.map((d, i) => `<button class="dial-item ${i === state.dialIndex ? "active" : ""}" data-index="${i}" style="${i === state.dialIndex ? `background:${d.color}` : ""}">${esc(d.title)}</button>`).join("")}
        </div>
        <div class="dial-dots">${TECH_DIAL.map((d, i) => `<span class="${i === state.dialIndex ? "active" : ""}" style="background:${i === state.dialIndex ? d.color : ""}"></span>`).join("")}</div>
        <div class="dial-detail" id="dial-detail"></div>
      </div>

      <div>
        ${sectionHeader("section.about", "section.about.subtitle", "#EE92C2")}
        <div class="card" style="margin-top:16px">
          <p class="about-summary">${esc(summary)}</p>
          <div class="info-stats">
            <div class="info-stat"><span>📍</span><span class="info-stat-title">${esc(t(state.lang, "label.location"))}</span><span class="info-stat-value">${esc(profile.location)}</span></div>
            <div class="info-stat"><span>⏱️</span><span class="info-stat-title">${esc(t(state.lang, "label.experience"))}</span><span class="info-stat-value">${esc(t(state.lang, "format.years", { n: profile.yearsOfExperience }))}</span></div>
            <div class="info-stat"><span>📱</span><span class="info-stat-title">${esc(t(state.lang, "label.focus"))}</span><span class="info-stat-value">SwiftUI</span></div>
          </div>
        </div>
      </div>

      <div>
        ${sectionHeader("section.highlights", "section.highlights.subtitle", "#59C9A5")}
        <div class="highlights-grid" style="margin-top:16px">
          ${highlights.map((h, i) => `
            <div class="highlight-card">
              <span class="icon" style="color:${accentFor(i)}">${HIGHLIGHT_ICONS[i % HIGHLIGHT_ICONS.length]}</span>
              <p>${esc(h)}</p>
            </div>`).join("")}
        </div>
      </div>
    `;
    $("#screen-profile").innerHTML = html;
    renderDial();
    $("#btn-export-pdf")?.addEventListener("click", () => window.print());
    $$("#dial-track .dial-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dialIndex = parseInt(btn.dataset.index, 10);
        renderProfile();
        btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    });
  }

  function sectionHeaderInline(titleKey, subtitleKey, accentColor) {
    return `
      <div class="section-header">
        <div class="bar-row">
          <span class="bar" style="background:${accentColor}"></span>
          <h2 style="color:var(--text-primary)">${esc(t(state.lang, titleKey))}</h2>
        </div>
        <p style="color:var(--text-secondary)">${esc(t(state.lang, subtitleKey))}</p>
      </div>`;
  }

  function renderDial() {
    const d = TECH_DIAL[state.dialIndex];
    const tagline = d.tagline[state.lang] || d.tagline.en;
    $("#dial-detail").innerHTML = `
      <div class="dial-detail-top">
        <span class="dial-icon" style="background:${withAlpha(d.color, 0.18)}">${d.icon}</span>
        <div style="flex:1">
          <div class="dial-tagline">${esc(tagline)}</div>
          <div class="dial-progress-track"><div class="dial-progress-fill" style="width:${d.proficiency * 100}%;background:${d.color}"></div></div>
        </div>
      </div>
      <div class="dial-highlights">
        ${d.highlights.map((h) => `<div class="h-item"><span class="dot" style="background:${d.color}"></span>${esc(h)}</div>`).join("")}
      </div>
    `;
  }

  function renderExperience() {
    const list = (state.data.experiences || []).slice().sort((a, b) => a.order - b.order);
    if (list.length === 0) {
      $("#screen-experience").innerHTML = `<div class="state-card">${esc(t(state.lang, "empty.experience"))}</div>`;
      return;
    }
    const cards = list.map((exp, index) => {
      const accent = accentFor(index);
      const title = loc(exp, "title", exp.title);
      const summary = loc(exp, "summary", exp.summary);
      const achievements = locArr(exp, "achievements", exp.achievements);
      const dateRange = exp.isCurrent ? `${exp.startDate} – ${esc(t(state.lang, "present"))}` : `${exp.startDate} – ${exp.endDate}`;

      const projectsHtml = (exp.projects || []).map((p, pi) => {
        const pRole = loc(p, "role", p.role);
        const pSummary = loc(p, "summary", p.summary);
        const pHighlights = locArr(p, "highlights", p.highlights);
        const pColor = accentFor(index + pi + 1);
        return `
          <div class="project-card" style="background:${withAlpha(pColor, 0.14)}">
            <h4>${esc(p.name)}</h4>
            <div class="role">${esc(pRole)}</div>
            <p class="summary">${esc(pSummary)}</p>
            ${(p.stack || []).length ? `<div class="chip-row">${p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>` : ""}
            <ul class="p-highlights">${pHighlights.map((h) => `<li><span>✅</span>${esc(h)}</li>`).join("")}</ul>
          </div>`;
      }).join("");

      return `
        <div class="exp-card" style="border-top:4px solid ${accent}">
          <div class="exp-card-head">
            <div>
              <p class="exp-company">${esc(exp.company)}</p>
              <p class="exp-title">${esc(title)}</p>
            </div>
            <span class="exp-badge" style="background:${accent}">${exp.isCurrent ? "★" : "💼"}</span>
          </div>
          <p class="exp-daterange" style="color:${accent}">${dateRange}</p>
          <div class="exp-location">📍 ${esc(exp.location)}</div>
          ${summary ? `<p class="exp-summary">${esc(summary)}</p>` : ""}
          ${(exp.stack || []).length ? `<div class="chip-row">${exp.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>` : ""}
          ${achievements.length ? `
            <div>
              <h4 class="exp-subheading">${esc(t(state.lang, "card.achievements"))}</h4>
              <ul class="achv-list">${achievements.map((a) => `<li><span class="dot" style="background:${accent}"></span>${esc(a)}</li>`).join("")}</ul>
            </div>` : ""}
          ${(exp.projects || []).length ? `
            <div>
              <h4 class="exp-subheading">${esc(t(state.lang, "card.projects"))}</h4>
              ${projectsHtml}
            </div>` : ""}
        </div>`;
    }).join("");

    $("#screen-experience").innerHTML = `
      ${sectionHeader("section.experience", "section.experience.subtitle", "#6685E3")}
      <div class="exp-grid">${cards}</div>`;
  }

  function renderEducation() {
    const eduList = (state.data.education || []).slice().sort((a, b) => b.order - a.order);
    const langList = (state.data.languages || []).slice().sort((a, b) => a.order - b.order);

    const eduHtml = eduList.length === 0
      ? `<div class="state-card">${esc(t(state.lang, "empty.education"))}</div>`
      : `
        ${sectionHeader("section.education", "section.education.subtitle", "#F4D068")}
        <div class="edu-list" style="margin-top:16px">
          ${eduList.map((e, i) => `
            <div class="edu-row">
              <div class="edu-rail">
                <span class="dot"></span>
                ${i < eduList.length - 1 ? '<span class="line"></span>' : ""}
              </div>
              <div class="card edu-card">
                <div class="edu-top">
                  <div>
                    <p class="edu-degree">${esc(loc(e, "degree", e.degree))}</p>
                    <p class="edu-institution">${esc(e.institution)}</p>
                  </div>
                  <span class="edu-period">${e.startYear} – ${e.endYear}</span>
                </div>
                <p class="edu-field">${esc(loc(e, "fieldOfStudy", e.fieldOfStudy))}</p>
                <div class="edu-location">🎓 ${esc(e.location)}</div>
                ${loc(e, "summary", e.summary) ? `<p class="edu-summary">${esc(loc(e, "summary", e.summary))}</p>` : ""}
              </div>
            </div>`).join("")}
        </div>`;

    const langHtml = langList.length === 0
      ? `<div class="state-card">${esc(t(state.lang, "empty.languages"))}</div>`
      : `
        ${sectionHeader("section.languages", "section.languages.subtitle", "#59C9A5")}
        <div class="lang-grid" style="margin-top:16px">
          ${langList.map((l, i) => {
            const c = accentFor(i);
            return `
              <div class="lang-badge" style="background:${withAlpha(c, 0.72)}">
                <div class="name-row"><span class="dot" style="background:${c}"></span><span class="name">${esc(loc(l, "name", l.name))}</span></div>
                <span class="level">${esc(loc(l, "level", l.level))}</span>
                ${l.certification ? `<span class="cert">${esc(l.certification)}</span>` : ""}
              </div>`;
          }).join("")}
        </div>`;

    $("#screen-education").innerHTML = `<div>${eduHtml}</div><div>${langHtml}</div>`;
  }

  function renderSkills() {
    const skills = state.data.skills || [];
    if (skills.length === 0) {
      $("#screen-skills").innerHTML = `<div class="state-card">${esc(t(state.lang, "empty.skills"))}</div>`;
      return;
    }
    const order = ["architecture", "sdkDevelopment", "leadership", "delivery", "analytics"];
    const grouped = order
      .map((cat) => ({ cat, values: skills.filter((s) => s.category === cat).sort((a, b) => a.order - b.order) }))
      .filter((g) => g.values.length > 0);

    const groupsHtml = grouped.map((g) => {
      const meta = CATEGORY_META[g.cat] || { icon: "⭐", color: "#F4D068" };
      const count = g.values.length;
      const countLabel = count === 1 ? t(state.lang, "specialty.one") : t(state.lang, "specialty.other", { n: count });
      return `
        <div class="card skill-group">
          <div class="skill-group-header">
            <span class="skill-group-icon">${meta.icon}</span>
            <div>
              <h3>${esc(t(state.lang, "skill.category." + g.cat))}</h3>
              <div class="count">${esc(countLabel)}</div>
            </div>
          </div>
          <div class="skill-grid">
            ${g.values.map((s) => `
              <div class="skill-card" style="background:${withAlpha(meta.color, 0.82)}">
                <span class="icon-badge">${meta.icon}</span>
                <p class="skill-name">${esc(loc(s, "name", s.name))}</p>
                <p class="skill-category">${esc(t(state.lang, "skill.category." + g.cat))}</p>
              </div>`).join("")}
          </div>
        </div>`;
    }).join("");

    $("#screen-skills").innerHTML = `
      ${sectionHeader("section.skills", "section.skills.subtitle", "#EE92C2")}
      <div style="display:flex;flex-direction:column;gap:24px;margin-top:16px">${groupsHtml}</div>`;
  }

  function withAlpha(hex, alpha) {
    const h = hex.replace("#", "");
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // ---------------- Tabs / language / chrome ----------------

  function renderAll() {
    renderProfile();
    renderExperience();
    renderEducation();
    renderSkills();
    updateChrome();
  }

  function updateChrome() {
    document.documentElement.lang = state.lang;
    document.body.dir = state.lang === "ar" ? "rtl" : "ltr";

    $$(".tab-item [data-i18n]").forEach((el) => {
      el.textContent = t(state.lang, el.dataset.i18n);
    });
    $$("[data-i18n]").forEach((el) => {
      if (el.closest(".tab-item")) return;
      el.textContent = t(state.lang, el.dataset.i18n);
    });

    const subtitleKeyMap = {
      profile: ["tab.profile", "screen.profile.subtitle"],
      experience: ["tab.experience", "screen.experience.subtitle"],
      education: ["tab.education", "screen.education.subtitle"],
      skills: ["tab.skills", "screen.skills.subtitle"],
    };
    const [titleKey, subtitleKey] = subtitleKeyMap[state.activeTab];
    $("#topbar-title").textContent = t(state.lang, titleKey);
    $("#topbar-subtitle").textContent = t(state.lang, subtitleKey);

    $("#lang-btn-label").textContent = state.lang.toUpperCase();
    $$("#lang-dropdown button").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });
  }

  function setTab(tab) {
    state.activeTab = tab;
    $$(".tab-item").forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === tab));
    ["profile", "experience", "education", "skills"].forEach((name) => {
      $("#screen-" + name).hidden = name !== tab;
    });
    updateChrome();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setLang(lang) {
    state.lang = lang;
    localStorage.setItem("portfolio_lang", lang);
    $("#lang-dropdown").classList.remove("open");
    renderAll();
    setTab(state.activeTab);
  }

  function bindChrome() {
    $$(".tab-item").forEach((btn) => btn.addEventListener("click", () => setTab(btn.dataset.tab)));

    const langBtn = $("#lang-btn");
    const dropdown = $("#lang-dropdown");
    langBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      dropdown.classList.toggle("open");
    });
    document.addEventListener("click", () => dropdown.classList.remove("open"));
    $$("#lang-dropdown button").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.dataset.lang));
    });
  }

  async function init() {
    bindChrome();
    if (window.PORTFOLIO_DATA) {
      state.data = window.PORTFOLIO_DATA;
    } else {
      try {
        const res = await fetch("data/portfolio_data.json");
        state.data = await res.json();
      } catch (err) {
        state.data = {};
        console.error("Failed to load portfolio data", err);
      }
    }
    renderAll();
    setTab("profile");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
