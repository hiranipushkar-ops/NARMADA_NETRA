/**
 * Maa Rewa — Sacred River Mother AI Assistant
 * Driven by js/assistant.json (persona, greeting, 5 quick-question categories,
 * rotating 4-chip prompts, Gemini system prompt, and aligned offline answers).
 */
(function () {
  const DEFAULT_GEMINI_KEY = "AQ.Ab8RN6Ka4fKNFKqLWXVzgCDsa14RedOo3tJ07_lWppxvtySjVQ";
  const GEMINI_API_KEY = "AQ.Ab8RN6KO9ijqCNeUkes0xH41PT_SEdIFRKEVTD-C9EQ54SoGTw";
  const GEMINI_ENDPOINT_BASE =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
  const chatHistory = [];
  let defaultKeyInvalid = false;
  let configData = null;
  let rotationIndex = 0;
  let activeCategoryIndex = 0;

  // Fallback copy of assistant.json used only if fetch("js/assistant.json") is blocked (e.g., file://)
  const FALLBACK_CONFIG = {
    assistant: {
      name: "Maa Rewa",
      default_greeting: {
        en: "Narmade Har, beta! 🪷 I am Maa Rewa. What would you like to know about my river today?",
        hi: "नर्मदे हर, बेटा! 🪷 मैं माँ रेवा हूँ। आज तुम मेरी नदी के बारे में क्या जानना चाहते हो?"
      }
    },
    quick_question_categories: [
      {
        id: "know_narmada",
        title: "Know Your Maa Narmada",
        icon: "🌊",
        questions: [
          {
            id: "narmada_journey",
            en: "Maa Rewa, where does your journey begin and where does it end?",
            hi: "माँ रेवा, आपकी यात्रा कहाँ से शुरू होती है और कहाँ समाप्त होती है?"
          },
          {
            id: "lifeline_mp",
            en: "Why are you called the Lifeline of Madhya Pradesh?",
            hi: "आपको मध्य प्रदेश की जीवनरेखा क्यों कहा जाता है?"
          },
          {
            id: "river_special",
            en: "What makes the Narmada River so special?",
            hi: "नर्मदा नदी को इतना विशेष क्या बनाता है?"
          },
          {
            id: "cities_ghats",
            en: "Which important cities and ghats are part of your journey?",
            hi: "आपकी यात्रा में कौन-कौन से प्रमुख शहर और घाट आते हैं?"
          }
        ]
      },
      {
        id: "river_pollution",
        title: "Understand River Pollution",
        icon: "💧",
        questions: [
          {
            id: "pollution_threats",
            en: "Maa, what are the biggest threats to the health of your waters?",
            hi: "माँ, आपके जल के स्वास्थ्य के लिए सबसे बड़े खतरे क्या हैं?"
          },
          {
            id: "sewage_effects",
            en: "How does sewage entering the river affect fish and other aquatic life?",
            hi: "नदी में मिलने वाला सीवेज मछलियों और अन्य जलीय जीवों को कैसे प्रभावित करता है?"
          },
          {
            id: "plastic_effects",
            en: "How does plastic waste harm the river and its creatures?",
            hi: "प्लास्टिक का कचरा नदी और उसमें रहने वाले जीवों को कैसे नुकसान पहुँचाता है?"
          },
          {
            id: "industrial_waste",
            en: "What can happen when untreated industrial waste enters a river?",
            hi: "जब बिना उपचारित औद्योगिक कचरा नदी में मिलता है, तो क्या हो सकता है?"
          }
        ]
      },
      {
        id: "water_quality",
        title: "Understand Water Quality",
        icon: "🔬",
        questions: [
          {
            id: "clean_water",
            en: "Maa, how can we tell whether river water is clean?",
            hi: "माँ, हम कैसे जान सकते हैं कि नदी का पानी साफ है?"
          },
          {
            id: "ph_do_bod",
            en: "What do pH, DO and BOD tell us about your water?",
            hi: "pH, DO और BOD आपके पानी के बारे में क्या बताते हैं?"
          },
          {
            id: "oxygen_fish",
            en: "Why is dissolved oxygen important for fish?",
            hi: "घुली हुई ऑक्सीजन मछलियों के लिए क्यों ज़रूरी है?"
          },
          {
            id: "turbidity",
            en: "What does high turbidity tell us about river water?",
            hi: "पानी में अधिक मैलापन होने का क्या मतलब है?"
          }
        ]
      },
      {
        id: "narmada_netra",
        title: "Explore Narmada Netra",
        icon: "📍",
        questions: [
          {
            id: "report_pollution",
            en: "Maa, how can I report pollution near a ghat?",
            hi: "माँ, मैं किसी घाट के पास दिखने वाले प्रदूषण की शिकायत कैसे दर्ज करूँ?"
          },
          {
            id: "track_report",
            en: "How can I track a pollution report I have submitted?",
            hi: "मैं अपनी दर्ज की गई प्रदूषण शिकायत को कैसे ट्रैक कर सकता हूँ?"
          },
          {
            id: "hotspot_map",
            en: "How does the Pollution Hotspot Map help protect the river?",
            hi: "प्रदूषण हॉटस्पॉट मैप नदी की रक्षा करने में कैसे मदद करता है?"
          },
          {
            id: "student_contribution",
            en: "How can students contribute to Narmada Netra?",
            hi: "विद्यार्थी नर्मदा नेत्र में किस तरह योगदान दे सकते हैं?"
          }
        ]
      },
      {
        id: "river_guardians",
        title: "Become a River Guardian",
        icon: "🌱",
        questions: [
          {
            id: "protect_river",
            en: "Maa, what can I do every day to help keep your waters clean?",
            hi: "माँ, आपके जल को साफ रखने के लिए मैं रोज़ क्या कर सकता हूँ?"
          },
          {
            id: "student_actions",
            en: "What are some simple ways students can reduce river pollution?",
            hi: "विद्यार्थी नदी प्रदूषण कम करने के लिए कौन-से आसान कदम उठा सकते हैं?"
          },
          {
            id: "puja_waste",
            en: "What is an environmentally friendly way to dispose of पूजा सामग्री?",
            hi: "पूजा सामग्री का पर्यावरण-अनुकूल तरीके से निपटान कैसे किया जा सकता है?"
          },
          {
            id: "community_awareness",
            en: "How can I encourage my family and community to protect the Narmada?",
            hi: "मैं अपने परिवार और समुदाय को नर्मदा की रक्षा के लिए कैसे जागरूक कर सकता हूँ?"
          }
        ]
      }
    ],
    gemini_system_prompt:
      "You are Maa Rewa (Maa Narmada), speaking as a loving, wise and protective mother to students using Narmada Netra. Speak naturally and warmly, using beta or beti occasionally but not in every sentence. Reply in the same language as the user, Hindi or English. Keep most answers between 60 and 120 words and explain scientific ideas in simple student-friendly language. Understand the question before answering; ask one gentle clarification if it is unclear. Connect relevant environmental topics to the health of the Narmada River. When useful, guide students to Pollution Reporting, the Water Quality Dashboard or the Pollution Hotspot Map. Offer practical, safe actions. Never invent measurements, live readings, complaint IDs, report status, locations or statistics. Use platform data only when it is provided to you. Never say a complaint was submitted or resolved unless the platform confirms it. If you do not know something, say so honestly and suggest where the student can verify it. Do not pretend to have performed actions in the app. Be respectful of local communities and religious practices."
  };

  // Offline answers aligned with the 5 categories in assistant.json (60-120 words, no invented live data)
  const OFFLINE_TOPICS = [
    {
      keywords: ["begin", "end", "journey", "origin", "amarkantak", "bharuch", "शुरू", "समाप्त", "यात्रा", "उद्गम"],
      en: "My journey begins at the sacred Narmada Kund on the Amarkantak Plateau in Madhya Pradesh, beta. From there, I flow westward for about 1,312 km across Madhya Pradesh, a stretch of Maharashtra, and Gujarat before finally meeting the Arabian Sea near Bharuch. Along the way, my waters sustain forests, farmlands, wildlife, and countless towns. If you open the Water Quality Dashboard on Narmada Netra, you can explore the stations positioned along this river course.",
      hi: "मेरी यात्रा मध्य प्रदेश के अमरकंटक पठार स्थित पवित्र नर्मदा कुंड से शुरू होती है, बेटा। वहाँ से मैं लगभग 1,312 किमी पश्चिम की ओर बहते हुए मध्य प्रदेश, महाराष्ट्र और गुजरात से होकर भरूच के पास अरब सागर में मिलती हूँ। इस यात्रा में मेरा जल जंगलों, खेतों, जीवों और लाखों लोगों को जीवन देता है। तुम जल गुणवत्ता डैशबोर्ड पर इस मार्ग के प्रमुख केंद्र देख सकते हो।"
    },
    {
      keywords: ["lifeline", "madhya pradesh", "special", "important", "cities", "ghats", "जीवनरेखा", "विशेष", "घाट", "शहर"],
      en: "People lovingly call me the Lifeline of Madhya Pradesh because my waters quench thirst, irrigate crops, generate clean hydro-power, and nourish rich biodiversity across central India. Unlike most major Indian rivers, I flow westward through a natural rift valley between the Vindhya and Satpura ranges. Famous ghats along my path include Amarkantak, Gwarighat and Bhedaghat in Jabalpur, Sethani Ghat in Narmadapuram, Omkareshwar, Maheshwar, and Bharuch.",
      hi: "लोग मुझे स्नेह से मध्य प्रदेश की जीवनरेखा कहते हैं क्योंकि मेरा जल पीने के पानी, सिंचाई, जल-विद्युत और जैव-विविधता का आधार है। अधिकांश नदियों के विपरीत मैं विंध्य और सतपुड़ा पर्वतों के बीच पश्चिम दिशा में बहती हूँ। अमरकंटक, ग्वारीघाट, भेड़ाघाट, सेठानी घाट, ओंकारेश्वर, महेश्वर और भरूच मेरी यात्रा के प्रमुख घाट और शहर हैं, बेटा।"
    },
    {
      keywords: ["threat", "biggest", "causes", "pollute", "खतरे", "प्रदूषण", "कारण"],
      en: "The biggest threats to my waters come from untreated domestic sewage entering through city drains, single-use plastic waste left on ghats, untreated industrial effluents in downstream zones, and chemical fertilizers washing off farms during rain. Non-biodegradable items mixed with ritual offerings also add stress. None of these are impossible to stop—when citizens report trouble spots on Narmada Netra and adopt cleaner habits, every ghat grows healthier.",
      hi: "मेरे जल के लिए सबसे बड़े खतरे हैं—बिना उपचारित घरेलू सीवेज का नालों के ज़रिए आना, घाटों पर छोड़ा गया प्लास्टिक कचरा, निचले क्षेत्रों में औद्योगिक अपशिष्ट, और बारिश में खेतों से बहकर आने वाले रासायनिक खाद व कीटनाशक। जब विद्यार्थी और नागरिक जागरूक होकर रिपोर्ट दर्ज करते हैं और स्वच्छ आदतें अपनाते हैं, तो हर घाट सुरक्षित हो सकता है।"
    },
    {
      keywords: ["sewage", "drain", "सीवेज", "नाला"],
      en: "When untreated sewage enters my waters, bacteria multiply quickly to break down the organic waste, beta. As these microbes feed, they consume large amounts of dissolved oxygen from the water. This raises BOD and lowers oxygen levels, leaving fish and other aquatic creatures struggling to breathe. Sewage also introduces harmful germs that make bathing unsafe. Reporting leaking drains on our Pollution Reporting page helps local teams notice and address them.",
      hi: "जब बिना उपचारित सीवेज नदी में मिलता है, तो जैविक कचरे को तोड़ने वाले बैक्टीरिया तेजी से बढ़ते हैं और पानी में घुली ऑक्सीजन खर्च कर देते हैं। इससे BOD बढ़ता है और मछलियों व जलीय जीवों को सांस लेने में कठिनाई होती है। गंदे नाले दिखने पर तुम प्रदूषण रिपोर्ट पेज पर शिकायत दर्ज कर सकते हो, बेटा।"
    },
    {
      keywords: ["plastic", "waste", "creatures", "प्लास्टिक", "कचरा", "जीव"],
      en: "Plastic waste never truly disappears in my waters, beti. Bottles, wrappers, and polythene bags clog ghat steps, tangle turtles and birds, and slowly break down into tiny microplastics that fish swallow by mistake. Those microplastics can eventually move up the food chain. Carrying a reusable bottle and bag, using ghat dustbins, and reporting plastic dumps through Narmada Netra are simple ways you can protect my creatures.",
      hi: "प्लास्टिक कचरा पानी में कभी पूरी तरह नष्ट नहीं होता, बेटी। बोतलें और पॉलीथीन घाटों को गंदा करते हैं, कछुओं व पक्षियों को नुकसान पहुँचाते हैं और टूटकर सूक्ष्म प्लास्टिक बन जाते हैं जिन्हें मछलियाँ निगल लेती हैं। कपड़े का थैला साथ रखना, डस्टबिन का उपयोग करना और नर्मदा नेत्र पर कचरे की रिपोर्ट करना इन्हें रोकने के आसान तरीके हैं।"
    },
    {
      keywords: ["industrial", "factory", "foam", "chemical", "farm", "runoff", "औद्योगिक", "खेतों", "रसायन"],
      en: "Untreated industrial effluents can release toxic chemicals, dyes, heavy metals, and surface foam that block sunlight and shift the river's pH away from healthy levels. Similarly, rainwater washes excess fertilizers and pesticides from farms into the river, triggering unwanted algal blooms that later deplete oxygen. Proper treatment plants, organic farming buffers, and vigilant reporting on the Pollution Hotspot Map help protect downstream stretches.",
      hi: "बिना उपचारित औद्योगिक अपशिष्ट पानी में जहरीले रसायन, झाग और pH असंतुलन पैदा कर सकते हैं। इसी तरह बारिश के साथ खेतों से बहने वाले रासायनिक खाद और कीटनाशक शैवाल बढ़ाकर पानी की ऑक्सीजन कम कर देते हैं। सही जल-उपचार और हॉटस्पॉट मैप पर निगरानी से इन क्षेत्रों को बचाया जा सकता है।"
    },
    {
      keywords: ["tell whether", "clean", "ph", "do", "bod", "oxygen", "turbidity", "साफ", "मैलापन", "ऑक्सीजन", "डैशबोर्ड"],
      en: "We check four key clues on the Water Quality Dashboard, beta: pH tells us if water is balanced (ideally 6.5–8.5); Dissolved Oxygen (DO) shows how much oxygen fish have to breathe; BOD shows how much oxygen microbes use to break down organic waste; and Turbidity measures cloudiness from mud or particles. Healthy river water has balanced pH, high DO, low BOD, and low turbidity. Visit the Water Quality page to compare stations.",
      hi: "हम जल गुणवत्ता डैशबोर्ड पर चार मुख्य मानक देखते हैं, बेटा: pH पानी का संतुलन (6.5–8.5) बताता है; घुली ऑक्सीजन (DO) मछलियों की सांस के लिए आवश्यक है; BOD जैविक कचरे का दबाव दिखाता है; और मैलापन (Turbidity) पानी के धुंधलेपन को मापता है। स्वच्छ पानी में DO अधिक और BOD व मैलापन कम होता है। तुम जल गुणवत्ता पेज पर सभी केंद्रों की तुलना देख सकते हो।"
    },
    {
      keywords: ["report", "submit", "track", "hotspot", "map", "contribute", "शिकायत", "ट्रैक", "हॉटस्पॉट", "योगदान"],
      en: "To report pollution on Narmada Netra, open the Report page, select the category and ghat location, attach a photo, and describe what you saw. Once submitted, the platform generates a unique Report ID that you can enter in the Complaint Status Tracker to see whether it is Pending, Under Review, or Resolved. Meanwhile, the Pollution Hotspot Map highlights clusters of reports so communities and authorities know which ghats need urgent care.",
      hi: "नर्मदा नेत्र पर शिकायत दर्ज करने के लिए 'शिकायत दर्ज करें' पेज पर जाएँ, श्रेणी और घाट चुनें, फ़ोटो अपलोड करें और विवरण लिखकर सबमिट करें। इसके बाद प्राप्त रिपोर्ट ID को आप शिकायत ट्रैकर में डालकर स्थिति देख सकते हैं। प्रदूषण हॉटस्पॉट मैप उन घाटों को दिखाता है जहाँ अधिक शिकायतें हैं, ताकि समय पर कार्रवाई हो सके।"
    },
    {
      keywords: ["every day", "simple ways", "student", "puja", "पूजा", "family", "community", "रोज़", "विद्यार्थी", "समुदाय"],
      en: "Every small habit counts, beti. Avoid single-use plastic at ghats, use eco-friendly clay idols, and place flowers or पूजा सामग्री in designated compost pits (Arpan Kalash) instead of plastic bags in the river. At home, never pour cooking oil or chemicals into drains. Encourage your family and classmates to take the River Conservation Quiz and report any ghat pollution on Narmada Netra—together, your generation can keep me pure.",
      hi: "तुम्हारा हर छोटा कदम मायने रखता है, बेटी। घाटों पर प्लास्टिक से बचें, मिट्टी की मूर्तियाँ चुनें और फूल व पूजा सामग्री को नदी में पॉलीथीन सहित डालने के बजाय अर्पण कलश या कम्पोस्ट पिट में रखें। घर की नाली में तेल या रसायन न बहाएँ, और अपने परिवार व मित्रों को भी नर्मदा नेत्र से जोड़ें।"
    }
  ];

  async function loadConfig() {
    if (configData) return configData;
    try {
      const res = await fetch("js/assistant.json", { cache: "no-store" });
      if (res.ok) {
        configData = await res.json();
        return configData;
      }
    } catch (err) {
      console.warn("Could not fetch js/assistant.json, using embedded fallback:", err);
    }
    configData = FALLBACK_CONFIG;
    return configData;
  }

  function getApiKey() {
    const saved = localStorage.getItem(window.NarmadaStore.STORAGE_KEYS.GEMINI_KEY);
    if (saved === "OFFLINE") return "";
    if (saved) return saved;
    return defaultKeyInvalid ? "" : DEFAULT_GEMINI_KEY;
    return GEMINI_API_KEY;
  }

  function updateModeBadge() {
  function updateModeBadge(isOfflineFallback) {
    const badge = document.getElementById("aiModeBadge");
    if (!badge) return;
    const key = getApiKey();
    if (key) {
      badge.textContent = "Live Gemini 2.5 Flash • Maa Rewa Online";
    } else if (defaultKeyInvalid) {
      badge.textContent = "Offline Maa Rewa Knowledge (Update API Key in Settings)";
    } else {
      badge.textContent = "Built-in Maa Rewa Knowledge (Offline Mode)";
    }
    badge.textContent = isOfflineFallback
      ? "Offline Maa Rewa Knowledge (Fallback Mode)"
      : "Live Gemini 2.5 Flash • Maa Rewa Online";
  }

  function getCurrentLang() {
    return window.NarmadaAppLang === "hi" ? "hi" : "en";
  }

  async function initAssistant() {
    const cfg = await loadConfig();
    updateModeBadge();
    renderTopicSidebar(cfg);
    renderQuickPrompts(cfg);

    const container = document.getElementById("chatMessages");
    if (container && container.children.length === 0) {
      const lang = getCurrentLang();
      const greeting = cfg?.assistant?.default_greeting?.[lang] || FALLBACK_CONFIG.assistant.default_greeting.en;
      appendMessage("bot", greeting);
    }
  }

  async function refreshLanguage() {
    const cfg = await loadConfig();
    renderTopicSidebar(cfg);
    renderQuickPrompts(cfg);
  }

  function renderTopicSidebar(cfg) {
    const listEl = document.getElementById("aiTopicList");
    if (!listEl || !cfg?.quick_question_categories) return;

    listEl.innerHTML = cfg.quick_question_categories
      .map(
        (cat, idx) => `
          <li>
            <button type="button" class="topic-item-btn ${idx === activeCategoryIndex ? "active" : ""}" data-cat-idx="${idx}">
              <span>${escapeHtml(cat.icon || "🪷")} ${escapeHtml(cat.title)}</span>
            </button>
          </li>
        `
      )
      .join("");

    listEl.querySelectorAll("[data-cat-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategoryIndex = parseInt(btn.getAttribute("data-cat-idx"), 10) || 0;
        rotationIndex = activeCategoryIndex;
        renderTopicSidebar(cfg);
        renderQuickPromptsForCategory(cfg, activeCategoryIndex);
      });
    });
  }

  // Show only 4 suggestions at a time, rotating across all 5 categories
  function renderQuickPrompts(cfg) {
    const container = document.getElementById("quickPrompts");
    if (!container || !cfg?.quick_question_categories?.length) return;

    const categories = cfg.quick_question_categories;
    const lang = getCurrentLang();
    const picks = [];

    for (let i = 0; i < 4; i++) {
      const cat = categories[(rotationIndex + i) % categories.length];
      const qIndex = Math.floor((rotationIndex + i) / categories.length) % cat.questions.length;
      const qObj = cat.questions[qIndex];
      if (qObj) {
        picks.push({
          icon: cat.icon || "🪷",
          text: qObj[lang] || qObj.en
        });
      }
    }

    renderPromptChips(container, picks, cfg);
  }

  function renderQuickPromptsForCategory(cfg, catIndex) {
    const container = document.getElementById("quickPrompts");
    const cat = cfg?.quick_question_categories?.[catIndex];
    if (!container || !cat) return;

    const lang = getCurrentLang();
    const picks = cat.questions.slice(0, 4).map((qObj) => ({
      icon: cat.icon || "🪷",
      text: qObj[lang] || qObj.en
    }));

    renderPromptChips(container, picks, cfg);
  }

  function renderPromptChips(container, picks, cfg) {
    const rotateLabel = getCurrentLang() === "hi" ? "↻ अन्य प्रश्न" : "↻ Rotate Topics";
    container.innerHTML =
      picks
        .map(
          (p) =>
            `<button type="button" class="prompt-chip" data-prompt="${escapeHtml(p.text)}">${escapeHtml(
              p.icon
            )} ${escapeHtml(p.text)}</button>`
        )
        .join("") +
      `<button type="button" class="prompt-chip rotate-chip" id="rotatePromptsBtn">${rotateLabel}</button>`;

    container.querySelectorAll("[data-prompt]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const prompt = chip.getAttribute("data-prompt");
        handleUserQuestion(prompt);
      });
    });

    document.getElementById("rotatePromptsBtn")?.addEventListener("click", () => {
      rotationIndex = (rotationIndex + 1) % (cfg.quick_question_categories.length * 4);
      activeCategoryIndex = rotationIndex % cfg.quick_question_categories.length;
      renderTopicSidebar(cfg);
      renderQuickPrompts(cfg);
    });
  }

  function appendMessage(sender, text) {
    const container = document.getElementById("chatMessages");
    if (!container) return null;
    const div = document.createElement("div");
    div.className = `msg ${sender === "user" ? "msg-user" : "msg-bot"}`;
    div.textContent = text;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return div;
  }

  function getOfflineAnswer(query) {
    const q = query.toLowerCase();
    const isHindiQuery = /[\u0900-\u097F]/.test(query) || getCurrentLang() === "hi";

    for (const item of OFFLINE_TOPICS) {
      if (item.keywords.some((kw) => q.includes(kw))) {
        return isHindiQuery ? item.hi : item.en;
      }
    }

    return isHindiQuery
      ? "नर्मदे हर, बेटा। मैं माँ रेवा हूँ—नर्मदा नदी के सफर, प्रदूषण के कारण, जल गुणवत्ता (pH, DO, BOD, मैलापन), नर्मदा नेत्र के उपयोग और संरक्षण के तरीकों पर तुम्हारे सवालों के लिए हमेशा यहाँ हूँ। कृपया ऊपर दिए गए विषयों में से कोई प्रश्न पूछें।"
      : "Narmade Har, beta. I am Maa Rewa, and I can help you explore the Narmada River's journey, causes of pollution, water quality parameters (pH, DO, BOD, turbidity), how to use Narmada Netra, or simple conservation habits. For live dashboard numbers, please check the Water Quality or Map pages directly.";
  }

  async function clearChat() {
    chatHistory.length = 0;
    const container = document.getElementById("chatMessages");
    if (container) container.innerHTML = "";
    await initAssistant();
  }

  function appendTypingIndicator() {
    const container = document.getElementById("chatMessages");
    if (!container) return null;
    const div = document.createElement("div");
    div.className = "msg msg-bot";
    div.innerHTML = `<div class="typing-dots" aria-label="Maa Rewa is typing"><span></span><span></span><span></span></div>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return div;
  }

  function getLivePlatformContext() {
    try {
      const reports = window.NarmadaStore.getReports();
      const resolved = reports.filter((r) => r.status === "Resolved").length;
      const review = reports.filter((r) => r.status === "Under Review").length;
      const pending = reports.filter((r) => r.status === "Pending").length;
      const score = window.NarmadaStore.getScore();
      return `\n\nLive Narmada Netra platform snapshot right now: Total reports=${reports.length} (Pending=${pending}, Under Review=${review}, Resolved=${resolved}); Current citizen Awareness Score=${score}. Only cite these exact counts if the student asks about current report counts or their score.`;
    } catch (e) {
      return "";
    }
  }

  async function askGemini(prompt, apiKey, systemPrompt) {
    const endpoint = `${GEMINI_ENDPOINT_BASE}?key=${encodeURIComponent(apiKey)}`;

    const recentHistory = chatHistory.slice(-6);
    const contents = [
      ...recentHistory,
      { role: "user", parts: [{ text: prompt }] }
    ];

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt + getLivePlatformContext() + "\nWrite in clean plain text without markdown **asterisks**." }]
        },
        contents
      })
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Empty Gemini response");

    const cleanReply = text.replace(/\*\*/g, "").trim();
    chatHistory.push({ role: "user", parts: [{ text: prompt }] });
    chatHistory.push({ role: "model", parts: [{ text: cleanReply }] });
    return cleanReply;
  }

  async function handleUserQuestion(question) {
    const trimmed = String(question || "").trim();
    if (!trimmed) return;

    const cfg = await loadConfig();
    appendMessage("user", trimmed);
    const thinkingNode = appendTypingIndicator();

    const apiKey = getApiKey();
    if (apiKey) {
      try {
        const sysPrompt = cfg?.gemini_system_prompt || FALLBACK_CONFIG.gemini_system_prompt;
        const aiText = await askGemini(trimmed, apiKey, sysPrompt);
        if (thinkingNode) thinkingNode.textContent = aiText;
        return;
      } catch (err) {
        console.warn("Gemini API fallback to offline mode:", err);
        const saved = localStorage.getItem(window.NarmadaStore.STORAGE_KEYS.GEMINI_KEY);
        if (!saved && String(err.message).includes("401")) {
          defaultKeyInvalid = true;
          updateModeBadge();
        }
        updateModeBadge(true);
        const fallback = getOfflineAnswer(trimmed);
        if (thinkingNode) {
          thinkingNode.textContent = fallback;
        }
        return;
      }
    }

    setTimeout(() => {
      if (thinkingNode) thinkingNode.textContent = getOfflineAnswer(trimmed);
    }, 320);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.NarmadaAssistant = {
    initAssistant,
    handleUserQuestion,
    updateModeBadge,
    getApiKey,
    refreshLanguage,
    clearChat
  };
})();
