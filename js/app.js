/**
 * Narmada Netra — Core Application Controller
 */
(function () {
  window.NarmadaAppLang = "en";
  let uploadedPhotoDataUrl = "";
  let quizState = { index: 0, correct: 0, answered: false, finished: false };
  let adminUnlocked = false;

  document.addEventListener("DOMContentLoaded", () => {
    bindNavigation();
    bindAuthSystem();
    bindImpactShowcase();
    bindLanguageToggle();
    bindHomeStatsAndScore();
    bindReportForm();
    bindTrackers();
    bindWaterQualityControls();
    bindMapControls();
    bindAssistantControls();
    bindAdminDashboard();
    bindModals();
    syncAuthUI();
    renderQuiz();
    renderRecentReportChips();
    initScrollAnimations();

    // Support initial URL hash
    const initialPage = (location.hash || "#home").replace("#", "");
    const validPages = ["home", "report", "quality", "map", "assistant", "admin"];
    navigateTo(validPages.includes(initialPage) ? initialPage : "home");
  });

  /* ==================== NAVIGATION ==================== */
  function bindNavigation() {
    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-nav]");
      if (!target) return;
      e.preventDefault();
      const page = target.getAttribute("data-nav");
      navigateTo(page);
      document.getElementById("navLinks")?.classList.remove("open");
    });

    const mobileBtn = document.getElementById("mobileMenuBtn");
    mobileBtn?.addEventListener("click", () => {
      const nav = document.getElementById("navLinks");
      const open = nav.classList.toggle("open");
      mobileBtn.setAttribute("aria-expanded", String(open));
    });
  }

  function navigateTo(pageId) {
    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
    const targetPage = document.getElementById(`page-${pageId}`);
    if (targetPage) targetPage.classList.add("active");

    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-nav") === pageId);
    });

    if (location.hash !== `#${pageId}`) {
      history.replaceState(null, "", `#${pageId}`);
    }

    if (pageId === "home") {
      bindHomeStatsAndScore();
    } else if (pageId === "quality") {
      window.NarmadaCharts.renderWaterQualityDashboard();
    } else if (pageId === "map") {
      window.NarmadaMap.initMap();
    } else if (pageId === "assistant") {
      window.NarmadaAssistant.initAssistant();
    } else if (pageId === "admin") {
      renderAdminTable();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ==================== BILINGUAL (EN / HI) ==================== */
  function bindLanguageToggle() {
    const btn = document.getElementById("langToggle");
    btn?.addEventListener("click", () => {
      window.NarmadaAppLang = window.NarmadaAppLang === "en" ? "hi" : "en";
      applyTranslations();
    });
  }

  function applyTranslations() {
    const lang = window.NarmadaAppLang;
    const dict = window.NARMADA_I18N[lang] || window.NARMADA_I18N.en;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!dict[key]) return;
      if (key.startsWith("fact_")) {
        el.innerHTML = dict[key];
      } else {
        el.textContent = dict[key];
      }
    });

    const toggleText = document.getElementById("langToggleText");
    if (toggleText) {
      toggleText.textContent = lang === "en" ? "हिंदी" : "English";
    }

    renderQuiz();
    if (window.NarmadaAssistant?.refreshLanguage) {
      window.NarmadaAssistant.refreshLanguage();
    }
  }

  /* ==================== STATS & AWARENESS SCORE ==================== */
  function bindHomeStatsAndScore() {
    const reports = window.NarmadaStore.getReports();
    const resolved = reports.filter((r) => r.status === "Resolved").length;
    const active = reports.length - resolved;

    setText("statTotalReports", reports.length);
    setText("statResolved", resolved);
    setText("statPending", active);

    const score = window.NarmadaStore.getScore();
    setText("headerScoreValue", score);
    setText("homeScoreValue", score);
    setText("userReportsCount", window.NarmadaStore.getUserReportCount());
    setText("quizBestScore", `${window.NarmadaStore.getQuizBest()}/5`);

    let rank = "Narmada Mitra";
    let nextTarget = 100;
    if (score >= 400) {
      rank = "Narmada Senani";
      nextTarget = 500;
    } else if (score >= 250) {
      rank = "Jal Rakshak";
      nextTarget = 400;
    } else if (score >= 100) {
      rank = "Ghat Guardian";
      nextTarget = 250;
    }

    setText("citizenRankBadge", rank);
    const pct = Math.min(100, Math.round((score / nextTarget) * 100));
    setText("scoreProgressPct", `${pct}%`);
    const fill = document.getElementById("scoreProgressFill");
    if (fill) fill.style.width = `${pct}%`;
  }

  /* ==================== REPORT POLLUTION ==================== */
  function bindReportForm() {
    const locationSelect = document.getElementById("locationPreset");
    const customGroup = document.getElementById("customLocationGroup");
    const uploadArea = document.getElementById("uploadArea");
    const photoInput = document.getElementById("photoInput");
    const clearBtn = document.getElementById("clearPhotoBtn");
    const form = document.getElementById("reportForm");

    locationSelect?.addEventListener("change", () => {
      customGroup?.classList.toggle("hidden", locationSelect.value !== "custom");
    });

    uploadArea?.addEventListener("click", () => photoInput?.click());

    photoInput?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      compressImageFile(file, (dataUrl) => {
        setPhotoPreview(dataUrl);
      });
    });

    document.querySelectorAll("[data-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-sample");
        const sample = window.NarmadaStore.SAMPLE_PHOTOS[key];
        if (sample) setPhotoPreview(sample);
      });
    });

    clearBtn?.addEventListener("click", () => {
      uploadedPhotoDataUrl = "";
      if (photoInput) photoInput.value = "";
      document.getElementById("photoPreview")?.classList.add("hidden");
      document.getElementById("uploadPlaceholder")?.classList.remove("hidden");
      clearBtn.classList.add("hidden");
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const category = document.getElementById("pollutionCategory").value;
      const severity = document.getElementById("severityLevel").value;
      const reporter = document.getElementById("reporterName").value.trim() || "Concerned Citizen";
      const description = document.getElementById("pollutionDesc").value.trim();

      let locationName = locationSelect.value;
      let lat = 23.1112;
      let lng = 79.9278;

      if (locationName === "custom") {
        locationName = document.getElementById("customLocationInput").value.trim();
        lat = parseFloat(document.getElementById("customLat").value);
        lng = parseFloat(document.getElementById("customLng").value);
        if (!locationName || Number.isNaN(lat) || Number.isNaN(lng)) {
          alert("Please enter a valid custom location name and coordinates.");
          return;
        }
      } else {
        const opt = locationSelect.options[locationSelect.selectedIndex];
        lat = parseFloat(opt.getAttribute("data-lat")) + (Math.random() - 0.5) * 0.008;
        lng = parseFloat(opt.getAttribute("data-lng")) + (Math.random() - 0.5) * 0.008;
      }

      if (!description) {
        alert("Please describe the pollution you observed.");
        return;
      }

      // Default photo matching category if user didn't upload one
      let photo = uploadedPhotoDataUrl;
      if (!photo) {
        if (category.includes("Sewage")) photo = window.NarmadaStore.SAMPLE_PHOTOS.sewage;
        else if (category.includes("Industrial") || category.includes("Oil"))
          photo = window.NarmadaStore.SAMPLE_PHOTOS.foam;
        else if (category.includes("Religious")) photo = window.NarmadaStore.SAMPLE_PHOTOS.ritual;
        else photo = window.NarmadaStore.SAMPLE_PHOTOS.plastic;
      }

      const reports = window.NarmadaStore.getReports();
      const nextNum = 1001 + reports.length + Math.floor(Math.random() * 5);
      const reportId = `NR-2026-${nextNum}`;

      const now = new Date();
      const timestamp = now.toLocaleString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

      const newReport = {
        id: reportId,
        reporter,
        location: locationName,
        lat: Number(lat.toFixed(4)),
        lng: Number(lng.toFixed(4)),
        category,
        severity,
        description,
        status: "Pending",
        photo,
        timestamp,
        adminNote: "Submitted via citizen portal. Pending verification."
      };

      reports.unshift(newReport);
      window.NarmadaStore.saveReports(reports);
      window.NarmadaStore.addScore(25);
      window.NarmadaStore.incrementUserReportCount();

      // Update UI
      bindHomeStatsAndScore();
      renderRecentReportChips();
      window.NarmadaMap.renderMapMarkers();

      const confirmBox = document.getElementById("reportConfirmation");
      setText("confirmReportId", reportId);
      confirmBox?.classList.remove("hidden");

      // Pre-fill tracker with newly generated ID
      const pageTrackInput = document.getElementById("pageTrackInput");
      if (pageTrackInput) {
        pageTrackInput.value = reportId;
        lookupComplaint(reportId, "pageTrackResult");
      }

      form.reset();
      syncAuthUI();
      showToast(`Report ${reportId} submitted! +25 Awareness Points earned.`, "success");
      uploadedPhotoDataUrl = "";
      document.getElementById("photoPreview")?.classList.add("hidden");
      document.getElementById("uploadPlaceholder")?.classList.remove("hidden");
      clearBtn?.classList.add("hidden");
      customGroup?.classList.add("hidden");
    });
  }

  function setPhotoPreview(dataUrl) {
    uploadedPhotoDataUrl = dataUrl;
    const preview = document.getElementById("photoPreview");
    const placeholder = document.getElementById("uploadPlaceholder");
    const clearBtn = document.getElementById("clearPhotoBtn");
    if (preview) {
      preview.src = dataUrl;
      preview.classList.remove("hidden");
    }
    placeholder?.classList.add("hidden");
    clearBtn?.classList.remove("hidden");
  }

  function compressImageFile(file, callback) {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        callback(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* ==================== COMPLAINT TRACKER ==================== */
  function bindTrackers() {
    document.getElementById("homeTrackBtn")?.addEventListener("click", () => {
      const val = document.getElementById("homeTrackInput").value;
      lookupComplaint(val, "homeTrackResult");
    });

    document.getElementById("pageTrackBtn")?.addEventListener("click", () => {
      const val = document.getElementById("pageTrackInput").value;
      lookupComplaint(val, "pageTrackResult");
    });
  }

  function renderRecentReportChips() {
    const container = document.getElementById("recentIdChips");
    if (!container) return;
    const reports = window.NarmadaStore.getReports().slice(0, 5);
    container.innerHTML = reports
      .map((r) => `<button type="button" class="chip-btn" data-track-id="${escapeHtml(r.id)}">${escapeHtml(r.id)}</button>`)
      .join("");

    container.querySelectorAll("[data-track-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-track-id");
        const input = document.getElementById("pageTrackInput");
        if (input) input.value = id;
        lookupComplaint(id, "pageTrackResult");
      });
    });
  }

  function lookupComplaint(rawId, resultElementId) {
    const box = document.getElementById(resultElementId);
    if (!box) return;
    const id = String(rawId || "").trim().toUpperCase();
    if (!id) {
      box.classList.remove("hidden");
      box.innerHTML = `<span class="text-red">Please enter a Report ID (e.g., NR-2026-1001).</span>`;
      return;
    }

    const report = window.NarmadaStore.getReports().find((r) => r.id.toUpperCase() === id);
    box.classList.remove("hidden");

    if (!report) {
      box.innerHTML = `<span class="text-red">No complaint found with ID <strong>${escapeHtml(id)}</strong>.</span>`;
      return;
    }

    const badgeClass =
      report.status === "Resolved"
        ? "badge-green"
        : report.status === "Under Review"
          ? "badge-amber"
          : "badge-red";

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <strong>${escapeHtml(report.id)}</strong>
        <span class="badge ${badgeClass}">${escapeHtml(report.status)}</span>
      </div>
      <div><strong>Location:</strong> ${escapeHtml(report.location)}</div>
      <div><strong>Category:</strong> ${escapeHtml(report.category)}</div>
      <div style="margin-top:4px;color:#52637a;"><strong>Update:</strong> ${escapeHtml(report.adminNote || "Logged in system.")}</div>
    `;
  }

  /* ==================== QUIZ ==================== */
  function renderQuiz() {
    const container = document.getElementById("quizContainer");
    const counter = document.getElementById("quizCounter");
    if (!container) return;

    const lang = window.NarmadaAppLang;
    const questions = window.NarmadaStore.QUIZ_QUESTIONS;

    if (quizState.finished) {
      if (counter) counter.textContent = lang === "hi" ? "पूर्ण!" : "Completed!";
      const ptsEarned = quizState.correct * 10;
      container.innerHTML = `
        <div style="text-align:center;padding:1rem 0;">
          <h4 style="font-size:1.3rem;color:#094d4d;margin-bottom:0.4rem;">
            ${lang === "hi" ? "शाबाश!" : "Great Job!"} ${quizState.correct} / ${questions.length}
          </h4>
          <p class="muted" style="margin-bottom:1rem;">
            ${lang === "hi"
          ? `आपने इस क्विज़ में +${ptsEarned} जागरूकता अंक अर्जित किए।`
          : `You earned +${ptsEarned} Awareness Points in this round!`
        }
          </p>
          <button class="btn btn-primary" id="restartQuizBtn">
            ${lang === "hi" ? "पुनः क्विज़ खेलें" : "Play Quiz Again"}
          </button>
        </div>
      `;
      document.getElementById("restartQuizBtn")?.addEventListener("click", () => {
        quizState = { index: 0, correct: 0, answered: false, finished: false };
        renderQuiz();
      });
      return;
    }

    const qObj = questions[quizState.index];
    if (counter) {
      counter.textContent =
        lang === "hi"
          ? `प्रश्न ${quizState.index + 1} / ${questions.length}`
          : `Question ${quizState.index + 1} / ${questions.length}`;
    }

    const optionsHtml = qObj.options[lang]
      .map(
        (opt, i) =>
          `<button type="button" class="quiz-option" data-opt-idx="${i}">${escapeHtml(opt)}</button>`
      )
      .join("");

    container.innerHTML = `
      <div class="quiz-question">${escapeHtml(qObj.q[lang])}</div>
      <div class="quiz-options">${optionsHtml}</div>
      <div id="quizFeedback" class="quiz-feedback hidden"></div>
    `;

    container.querySelectorAll(".quiz-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (quizState.answered) return;
        quizState.answered = true;

        const chosen = parseInt(btn.getAttribute("data-opt-idx"), 10);
        const isCorrect = chosen === qObj.answer;

        container.querySelectorAll(".quiz-option").forEach((b, idx) => {
          b.disabled = true;
          if (idx === qObj.answer) b.classList.add("correct");
          else if (idx === chosen && !isCorrect) b.classList.add("wrong");
        });

        if (isCorrect) {
          quizState.correct += 1;
          window.NarmadaStore.addScore(10);
          window.NarmadaStore.setQuizBest(quizState.correct);
          bindHomeStatsAndScore();
        }

        const fb = document.getElementById("quizFeedback");
        if (fb) {
          fb.classList.remove("hidden");
          const nextLabel =
            quizState.index < questions.length - 1
              ? lang === "hi"
                ? "अगला प्रश्न →"
                : "Next Question →"
              : lang === "hi"
                ? "परिणाम देखें"
                : "See Results";

          fb.innerHTML = `
            <div><strong>${isCorrect ? (lang === "hi" ? "✓ सही उत्तर! (+10 अंक)" : "✓ Correct! (+10 pts)") : (lang === "hi" ? "✕ गलत उत्तर" : "✕ Incorrect")}</strong></div>
            <div style="margin:0.35rem 0 0.65rem;">${escapeHtml(qObj.explain[lang])}</div>
            <button type="button" class="btn btn-sm btn-primary" id="nextQuizBtn">${nextLabel}</button>
          `;

          document.getElementById("nextQuizBtn")?.addEventListener("click", () => {
            if (quizState.index < questions.length - 1) {
              quizState.index += 1;
              quizState.answered = false;
            } else {
              window.NarmadaStore.setQuizBest(quizState.correct);
              quizState.finished = true;
              bindHomeStatsAndScore();
            }
            renderQuiz();
          });
        }
      });
    });
  }

  /* ==================== WATER QUALITY & MAP CONTROLS ==================== */
  function bindWaterQualityControls() {
    document.getElementById("stationSelect")?.addEventListener("change", () => {
      window.NarmadaCharts.renderWaterQualityDashboard();
    });
  }

  function bindMapControls() {
    document.getElementById("mapCategoryFilter")?.addEventListener("change", () => {
      window.NarmadaMap.renderMapMarkers();
    });
    document.getElementById("mapStatusFilter")?.addEventListener("change", () => {
      window.NarmadaMap.renderMapMarkers();
    });
    document.getElementById("resetMapViewBtn")?.addEventListener("click", () => {
      window.NarmadaMap.fitBasin();
    });
  }

  /* ==================== AI ASSISTANT CONTROLS ==================== */
  function bindAssistantControls() {
    const form = document.getElementById("chatForm");
    const input = document.getElementById("chatInput");

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!input) return;
      const q = input.value;
      input.value = "";
      window.NarmadaAssistant.handleUserQuestion(q);
    });

    document.getElementById("clearChatBtn")?.addEventListener("click", () => {
      window.NarmadaAssistant.clearChat();
      showToast("Started a fresh conversation with Maa Rewa.", "info");
    });
  }

  /* ==================== INTERACTIVE RIVER & POLLUTION SHOWCASE ==================== */
  const IMPACT_SCENARIOS = {
    plastic: {
      img: "assets/pollution-plastic.jpg",
      label: "⚠️ Plastic Pollution",
      title: "Plastic & Solid Waste Along Ghats",
      desc: "Discarded bottles, polythene bags, and food wrappers pile up along ghats, break into toxic microplastics, and endanger fish and river turtles.",
      category: "Plastic & Solid Waste",
      question: "How does plastic waste harm Maa Narmada and what can citizens do?",
      metrics: ["DO: 6.1 mg/L (Mild Drop)", "Turbidity: 8.5 NTU", "Harm: Microplastics & Wildlife Choking"]
    },
    sewage: {
      img: "assets/pollution-sewage.jpg",
      label: "⚠️ Untreated Sewage",
      desc: "Untreated household drains dump organic waste into the river. Bacteria consume oxygen while decomposing it, causing Dissolved Oxygen to fall sharply.",
      title: "Untreated Sewage & Drain Discharge",
      category: "Sewage / Drain Discharge",
      question: "What are the effects of untreated sewage on river water, DO, and BOD?",
      metrics: ["DO: Drops to 4.2 mg/L", "BOD: Spikes to 4.8 mg/L", "Harm: Fish Stress & Waterborne Germs"]
    },
    industrial: {
      img: "assets/pollution-industrial.jpg",
      label: "⚠️ Industrial Effluent",
      title: "Industrial Chemical Foam & Runoff",
      desc: "Chemical and factory effluents create surface foam that blocks sunlight, shifts river pH outside 6.5–8.5, and harms downstream communities.",
      category: "Industrial Effluent",
      question: "How does industrial effluent and chemical foam affect river pH and aquatic life?",
      metrics: ["pH: Shifts to 8.6+", "Turbidity: 14+ NTU", "Harm: Toxic Foam & Fish Mortality"]
    }
  };

  function bindImpactShowcase() {
    const range = document.getElementById("riverCompareRange");
    const pollutedImg = document.getElementById("comparePollutedImg");
    const divider = document.getElementById("compareDivider");

    if (range && pollutedImg && divider) {
      range.addEventListener("input", () => {
        const pct = Number(range.value);
        pollutedImg.style.clipPath = `inset(0 0 0 ${pct}%)`;
        divider.style.left = `${pct}%`;
      });
    }

    document.querySelectorAll("[data-impact]").forEach((btn) => {
      btn.addEventListener("click", () => selectImpactScenario(btn.getAttribute("data-impact")));
    });

    document.querySelectorAll("[data-select-impact]").forEach((card) => {
      card.addEventListener("click", () => selectImpactScenario(card.getAttribute("data-select-impact")));
    });

    document.querySelectorAll("[data-gallery-action]").forEach((card) => {
      card.addEventListener("click", () => {
        const action = card.getAttribute("data-gallery-action");
        if (action === "amarkantak") {
          const select = document.getElementById("stationSelect");
          if (select) select.value = "amarkantak";
          navigateTo("quality");
        } else if (action === "map") {
          navigateTo("map");
        } else if (action === "assistant") {
          navigateTo("assistant");
          window.NarmadaAssistant.handleUserQuestion(
            "How can devotees and citizens keep evening ghat rituals and aarti eco-friendly for Maa Narmada?"
          );
        }
      });
    });

    selectImpactScenario("plastic");
  }

  function selectImpactScenario(key) {
    const data = IMPACT_SCENARIOS[key];
    if (!data) return;

    document.querySelectorAll("[data-impact]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-impact") === key);
    });
    document.querySelectorAll("[data-select-impact]").forEach((c) => {
      c.classList.toggle("active", c.getAttribute("data-select-impact") === key);
    });

    const pollutedImg = document.getElementById("comparePollutedImg");
    const labelEl = document.getElementById("comparePollutedLabel");
    if (pollutedImg) pollutedImg.src = data.img;
    if (labelEl) labelEl.textContent = data.label;

    const bar = document.getElementById("impactDetailsBar");
    if (!bar) return;

    const metricsHtml = data.metrics
      .map((m) => `<span class="impact-metric-pill">${escapeHtml(m)}</span>`)
      .join("");

    bar.innerHTML = `
      <strong style="color:#094d4d;">${escapeHtml(data.title)}</strong>
      <p class="muted" style="margin-top:0.25rem;">${escapeHtml(data.desc)}</p>
      <div class="impact-metrics">${metricsHtml}</div>
      <div class="impact-actions">
        <button type="button" class="btn btn-sm btn-primary" id="impactReportBtn">📸 Report ${escapeHtml(data.category)}</button>
        <button type="button" class="btn btn-sm btn-secondary" id="impactAskRewaBtn">🪷 Ask Maa Rewa</button>
      </div>
    `;

    document.getElementById("impactReportBtn")?.addEventListener("click", () => {
      navigateTo("report");
      const catSelect = document.getElementById("pollutionCategory");
      if (catSelect) catSelect.value = data.category;
    });

    document.getElementById("impactAskRewaBtn")?.addEventListener("click", () => {
      navigateTo("assistant");
      window.NarmadaAssistant.handleUserQuestion(data.question);
    });
  }

  /* ==================== SEPARATE CITIZEN & ADMIN AUTH ==================== */
  function bindAuthSystem() {
    document.getElementById("openCitizenLoginBtn")?.addEventListener("click", () => openAuthModal("citizen"));
    document.getElementById("openAdminLoginBtn")?.addEventListener("click", () => openAuthModal("admin"));
    document.getElementById("switchToCitizenFromGateBtn")?.addEventListener("click", () => openAuthModal("citizen"));
    document.getElementById("closeAuthModal")?.addEventListener("click", () => {
      document.getElementById("authModal")?.classList.add("hidden");
    });

    document.getElementById("tabCitizenBtn")?.addEventListener("click", () => switchAuthTab("citizen"));
    document.getElementById("tabAdminBtn")?.addEventListener("click", () => switchAuthTab("admin"));

    document.getElementById("citizenLoginForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("citizenNameInput")?.value.trim();
      const email = document.getElementById("citizenEmailInput")?.value.trim() || "citizen@narmadanetra.in";
      if (!name) {
        alert("Please enter your name.");
        return;
      }
      loginAsCitizen(name, email);
    });

    document.getElementById("demoCitizenLoginBtn")?.addEventListener("click", () => {
      loginAsCitizen("Aarav Sharma", "aarav@student.in");
    });

    document.getElementById("adminModalLoginForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("modalAdminIdInput")?.value.trim();
      const pin = document.getElementById("modalAdminPinInput")?.value.trim();
      attemptAdminLogin(id, pin, true);
    });

    document.getElementById("demoAdminLoginBtn")?.addEventListener("click", () => {
      attemptAdminLogin("admin", "admin123", true);
    });

    document.getElementById("logoutBtn")?.addEventListener("click", logoutUser);
    document.getElementById("adminLogoutBtn")?.addEventListener("click", logoutUser);
  }

  function openAuthModal(defaultTab) {
    switchAuthTab(defaultTab || "citizen");
    document.getElementById("authModal")?.classList.remove("hidden");
  }

  function switchAuthTab(tab) {
    const isAdmin = tab === "admin";
    document.getElementById("tabCitizenBtn")?.classList.toggle("active", !isAdmin);
    document.getElementById("tabAdminBtn")?.classList.toggle("active", isAdmin);
    document.getElementById("citizenLoginForm")?.classList.toggle("hidden", isAdmin);
    document.getElementById("adminModalLoginForm")?.classList.toggle("hidden", !isAdmin);
  }

  function loginAsCitizen(name, email) {
    window.NarmadaStore.setSession({ role: "citizen", name, email });
    document.getElementById("authModal")?.classList.add("hidden");
    syncAuthUI();
    showToast(`Welcome, ${name}! Signed in as Citizen.`, "success");
  }

  function attemptAdminLogin(adminId, pin, redirectToAdmin) {
    const cleanId = (adminId || "").trim().toLowerCase();
    const cleanPin = (pin || "").trim();
    if ((cleanId === "admin" || cleanId === "admin@narmadanetra.org") && cleanPin === "admin123") {
      window.NarmadaStore.setSession({ role: "admin", name: "Administrator", email: "admin@narmadanetra.org" });
      document.getElementById("authModal")?.classList.add("hidden");
      syncAuthUI();
      showToast("Administrator Dashboard unlocked.", "success");
      if (redirectToAdmin) navigateTo("admin");
    } else {
      showToast("Invalid Admin credentials (Demo: admin / admin123).", "error");
    }
  }

  function logoutUser() {
    window.NarmadaStore.clearSession();
    syncAuthUI();
    showToast("Logged out successfully.", "info");
  }

  function syncAuthUI() {
    const session = window.NarmadaStore.getSession();
    adminUnlocked = session?.role === "admin";

    const guestControls = document.getElementById("authGuestControls");
    const userControls = document.getElementById("authUserControls");
    const badge = document.getElementById("activeUserBadge");

    if (session) {
      guestControls?.classList.add("hidden");
      userControls?.classList.remove("hidden");
      if (badge) {
        if (session.role === "admin") {
          badge.textContent = "🛡️ Admin";
          badge.classList.add("is-admin");
        } else {
          badge.textContent = `👤 ${session.name} (Citizen)`;
          badge.classList.remove("is-admin");
        }
      }
      const reporterInput = document.getElementById("reporterName");
      if (reporterInput && !reporterInput.value.trim() && session.role === "citizen") {
        reporterInput.value = session.name;
      }
    } else {
      guestControls?.classList.remove("hidden");
      userControls?.classList.add("hidden");
    }

    document.getElementById("adminLoginGate")?.classList.toggle("hidden", adminUnlocked);
    document.getElementById("adminDashboardContent")?.classList.toggle("hidden", !adminUnlocked);
    document.getElementById("adminLogoutBtn")?.classList.toggle("hidden", !adminUnlocked);

    if (adminUnlocked) {
      renderAdminTable();
    }
  }

  /* ==================== ADMIN DASHBOARD ==================== */
  function bindAdminDashboard() {
    const loginBtn = document.getElementById("adminLoginBtn");
    const idInput = document.getElementById("adminGateIdInput");
    const pinInput = document.getElementById("adminPinInput");

    loginBtn?.addEventListener("click", () => {
      attemptAdminLogin(idInput?.value || "admin", pinInput?.value, false);
    });

    document.getElementById("adminSearchInput")?.addEventListener("input", renderAdminTable);
    document.getElementById("adminStatusFilter")?.addEventListener("change", renderAdminTable);

    document.getElementById("resetDemoDataBtn")?.addEventListener("click", () => {
      if (confirm("Reset all reports and awareness score back to the initial Class 12 demo dataset?")) {
        window.NarmadaStore.resetDemoData();
        bindHomeStatsAndScore();
        renderRecentReportChips();
        renderAdminTable();
        window.NarmadaMap.renderMapMarkers();
      }
    });
  }

  function renderAdminTable() {
    if (!adminUnlocked) return;

    const allReports = window.NarmadaStore.getReports();
    setText("adminTotal", allReports.length);
    setText("adminPending", allReports.filter((r) => r.status === "Pending").length);
    setText("adminReview", allReports.filter((r) => r.status === "Under Review").length);
    setText("adminResolved", allReports.filter((r) => r.status === "Resolved").length);

    const search = (document.getElementById("adminSearchInput")?.value || "").toLowerCase();
    const statusFilter = document.getElementById("adminStatusFilter")?.value || "all";

    const filtered = allReports.filter((r) => {
      const statusOk = statusFilter === "all" || r.status === statusFilter;
      const searchOk =
        !search ||
        r.id.toLowerCase().includes(search) ||
        r.location.toLowerCase().includes(search) ||
        r.category.toLowerCase().includes(search) ||
        r.description.toLowerCase().includes(search);
      return statusOk && searchOk;
    });

    const tbody = document.getElementById("adminTableBody");
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:#52637a;">No matching complaints found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((r) => {
        const badgeClass =
          r.status === "Resolved"
            ? "badge-green"
            : r.status === "Under Review"
              ? "badge-amber"
              : "badge-red";

        return `
          <tr>
            <td>
              <strong>${escapeHtml(r.id)}</strong><br/>
              <small class="muted">${escapeHtml(r.timestamp)}</small>
            </td>
            <td>
              <img src="${r.photo}" class="thumb-img" alt="Evidence" data-inspect-id="${escapeHtml(r.id)}" />
            </td>
            <td>
              <strong>${escapeHtml(r.location)}</strong><br/>
              <small class="muted">${escapeHtml(r.category)} • ${escapeHtml(r.severity)}</small>
            </td>
            <td style="max-width:260px;">${escapeHtml(r.description)}</td>
            <td>
              <span class="badge ${badgeClass}">${escapeHtml(r.status)}</span>
            </td>
            <td>
              <div style="display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap;">
                <select class="status-select" data-status-id="${escapeHtml(r.id)}">
                  <option value="Pending" ${r.status === "Pending" ? "selected" : ""}>Pending</option>
                  <option value="Under Review" ${r.status === "Under Review" ? "selected" : ""}>Under Review</option>
                  <option value="Resolved" ${r.status === "Resolved" ? "selected" : ""}>Resolved</option>
                </select>
                <button type="button" class="btn btn-sm btn-secondary" data-inspect-id="${escapeHtml(r.id)}">View</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-status-id]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const id = sel.getAttribute("data-status-id");
        updateComplaintStatus(id, sel.value);
      });
    });

    tbody.querySelectorAll("[data-inspect-id]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-inspect-id");
        openInspectModal(id);
      });
    });
  }

  function updateComplaintStatus(id, newStatus, customNote) {
    const reports = window.NarmadaStore.getReports();
    const target = reports.find((r) => r.id === id);
    if (!target) return;

    const wasResolved = target.status === "Resolved";
    target.status = newStatus;

    if (typeof customNote === "string") {
      target.adminNote = customNote;
    } else if (newStatus === "Resolved") {
      target.adminNote = "Verified clean-up completed by municipal team & local volunteers.";
    } else if (newStatus === "Under Review") {
      target.adminNote = "Inspection team assigned to verify site.";
    } else {
      target.adminNote = "Awaiting initial verification.";
    }

    window.NarmadaStore.saveReports(reports);

    if (!wasResolved && newStatus === "Resolved") {
      window.NarmadaStore.addScore(50);
      showToast(`Complaint ${id} marked Resolved! +50 Citizen Awareness Points awarded.`, "success");
    } else {
      showToast(`Complaint ${id} updated to ${newStatus}.`, "info");
    }

    bindHomeStatsAndScore();
    renderAdminTable();
    window.NarmadaMap.renderMapMarkers();
  }

  function openInspectModal(id) {
    const report = window.NarmadaStore.getReports().find((r) => r.id === id);
    if (!report) return;

    setText("inspectModalTitle", `Complaint ${report.id} — ${report.location}`);
    const body = document.getElementById("inspectModalBody");
    if (body) {
      body.innerHTML = `
        <img src="${report.photo}" class="inspect-img" alt="Full pollution photo" />
        <p><strong>Reporter:</strong> ${escapeHtml(report.reporter)} | <strong>Time:</strong> ${escapeHtml(report.timestamp)}</p>
        <p><strong>Category:</strong> ${escapeHtml(report.category)} | <strong>Severity:</strong> ${escapeHtml(report.severity)}</p>
        <p style="margin:0.5rem 0;"><strong>Description:</strong> ${escapeHtml(report.description)}</p>
        <div class="form-group" style="margin-top:0.85rem;">
          <label for="inspectAdminNote">Administrator Remarks</label>
          <input type="text" id="inspectAdminNote" value="${escapeHtml(report.adminNote || "")}" />
        </div>
        <div class="form-group">
          <label for="inspectStatusSelect">Update Status</label>
          <select id="inspectStatusSelect">
            <option value="Pending" ${report.status === "Pending" ? "selected" : ""}>Pending</option>
            <option value="Under Review" ${report.status === "Under Review" ? "selected" : ""}>Under Review</option>
            <option value="Resolved" ${report.status === "Resolved" ? "selected" : ""}>Resolved (+50 Citizen Points)</option>
          </select>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary" id="saveInspectBtn">Save Update</button>
        </div>
      `;

      document.getElementById("saveInspectBtn")?.addEventListener("click", () => {
        const nextStatus = document.getElementById("inspectStatusSelect").value;
        const note = document.getElementById("inspectAdminNote").value.trim();
        updateComplaintStatus(report.id, nextStatus, note);
        document.getElementById("inspectModal")?.classList.add("hidden");
      });
    }

    document.getElementById("inspectModal")?.classList.remove("hidden");
  }

  /* ==================== MODALS ==================== */
  function bindModals() {
    const cloudModal = document.getElementById("cloudConfigModal");
    const inspectModal = document.getElementById("inspectModal");

    document.getElementById("openCloudConfigBtn")?.addEventListener("click", () => {
      cloudModal?.classList.remove("hidden");
    });
    document.getElementById("closeCloudModal")?.addEventListener("click", () => cloudModal?.classList.add("hidden"));
    document.getElementById("closeCloudModalBtn")?.addEventListener("click", () => cloudModal?.classList.add("hidden"));
    document.getElementById("closeInspectModal")?.addEventListener("click", () => inspectModal?.classList.add("hidden"));

    const authModal = document.getElementById("authModal");
      [authModal, cloudModal, inspectModal].forEach((modal) => {
        modal?.addEventListener("click", (e) => {
          if (e.target === modal) modal.classList.add("hidden");
        });
      });
    }

  /* ==================== ANIMATIONS & TOASTS ==================== */
  function initScrollAnimations() {
        const targets = document.querySelectorAll(
          ".gallery-card, .feature-card, .step-item, .visual-impact-card, .explain-card"
        );
        if (!("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12 }
        );

        targets.forEach((el, idx) => {
          el.classList.add("reveal-item");
          el.style.transitionDelay = `${(idx % 4) * 70}ms`;
          observer.observe(el);
        });
      }

  function showToast(message, type) {
        const container = document.getElementById("toastContainer");
        if (!container) return;
        const toast = document.createElement("div");
        toast.className = `toast toast-${type || "info"}`;
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => {
          toast.style.opacity = "0";
          toast.style.transform = "translateY(8px)";
          toast.style.transition = "all 0.25s ease";
          setTimeout(() => toast.remove(), 260);
        }, 3400);
      }

  /* ==================== HELPERS ==================== */
  function setText(id, val) {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
      }

  function escapeHtml(str) {
        return String(str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }
}) ();
