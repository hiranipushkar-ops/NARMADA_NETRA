/**
 * Data Store, Seed Complaints, Water Quality Datasets & Conservation Quiz
 * Uses browser localStorage for instant persistence.
 */
(function () {
  const STORAGE_KEYS = {
    REPORTS: "narmada_netra_reports_v1",
    SCORE: "narmada_netra_score_v1",
    USER_COUNT: "narmada_netra_user_reports_v1",
    QUIZ_BEST: "narmada_netra_quiz_best_v1",
    GEMINI_KEY: "narmada_netra_gemini_key_v1"
  };

  // Helper to generate crisp inline SVG photo illustrations (works offline & never breaks)
  function makeSampleSvgDataUrl(type) {
    const configs = {
      plastic: {
        bg1: "#0e7490",
        bg2: "#155e75",
        accent: "#fca5a5",
        label: "PLASTIC & SOLID WASTE",
        sub: "Observed near Ghat Steps",
        icon: "🥤🛍️"
      },
      sewage: {
        bg1: "#334155",
        bg2: "#1e293b",
        accent: "#fdba74",
        label: "SEWAGE DRAIN DISCHARGE",
        sub: "Untreated urban drain outlet",
        icon: "🚰💧"
      },
      foam: {
        bg1: "#0f766e",
        bg2: "#134e4a",
        accent: "#fde047",
        label: "INDUSTRIAL EFFLUENT / FOAM",
        sub: "Surface discoloration & froth",
        icon: "🏭🫧"
      },
      ritual: {
        bg1: "#7c2d12",
        bg2: "#431407",
        accent: "#fed7aa",
        label: "RITUAL / ORGANIC WASTE",
        sub: "Accumulated floral & cloth waste",
        icon: "🪔🌸"
      }
    };
    const c = configs[type] || configs.plastic;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c.bg1}"/>
          <stop offset="100%" stop-color="${c.bg2}"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#g)"/>
      <path d="M0 245 Q160 215 320 245 T640 245 L640 360 L0 360 Z" fill="rgba(255,255,255,0.12)"/>
      <path d="M0 280 Q180 255 360 280 T640 275 L640 360 L0 360 Z" fill="rgba(255,255,255,0.16)"/>
      <rect x="36" y="34" width="568" height="292" rx="18" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-dasharray="8 6"/>
      <text x="320" y="135" text-anchor="middle" font-size="52">${c.icon}</text>
      <text x="320" y="192" text-anchor="middle" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="800">${c.label}</text>
      <text x="320" y="224" text-anchor="middle" fill="${c.accent}" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600">${c.sub}</text>
      <text x="320" y="305" text-anchor="middle" fill="rgba(255,255,255,0.75)" font-family="Inter, Arial, sans-serif" font-size="13">Narmada Netra Evidence Snapshot</text>
    </svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  const SAMPLE_PHOTOS = {
    plastic: makeSampleSvgDataUrl("plastic"),
    sewage: makeSampleSvgDataUrl("sewage"),
    foam: makeSampleSvgDataUrl("foam"),
    ritual: makeSampleSvgDataUrl("ritual")
  };

  const SEED_REPORTS = [
    {
      id: "NR-2026-1001",
      reporter: "Ananya Verma",
      location: "Gwarighat, Jabalpur",
      lat: 23.1112,
      lng: 79.9278,
      category: "Plastic & Solid Waste",
      severity: "High",
      description: "Plastic bottles, polythene bags, and food wrappers piling up along the lower steps of Gwarighat.",
      status: "Pending",
      photo: SAMPLE_PHOTOS.plastic,
      timestamp: "2026-12-06 09:40 AM",
      adminNote: "Awaiting municipal ghat cleanup team inspection."
    },
    {
      id: "NR-2026-1002",
      reporter: "Rohan Tiwari",
      location: "Tilwara Ghat, Jabalpur",
      lat: 23.1055,
      lng: 79.8825,
      category: "Sewage / Drain Discharge",
      severity: "High",
      description: "Open storm drain carrying grey household sewage directly into the river channel near Tilwara.",
      status: "Under Review",
      photo: SAMPLE_PHOTOS.sewage,
      timestamp: "2026-12-05 04:15 PM",
      adminNote: "Jabalpur Municipal sanitation unit notified for drain diversion check."
    },
    {
      id: "NR-2026-1003",
      reporter: "Meera Patel",
      location: "Bhedaghat, Jabalpur",
      lat: 23.1306,
      lng: 79.8012,
      category: "Plastic & Solid Waste",
      severity: "Medium",
      description: "Tourist snack packaging floating near the boating jetty after weekend rush.",
      status: "Resolved",
      photo: SAMPLE_PHOTOS.plastic,
      timestamp: "2026-12-03 11:20 AM",
      adminNote: "Cleaned by Bhedaghat Eco-Club volunteers & extra dustbins placed."
    },
    {
      id: "NR-2026-1004",
      reporter: "Siddharth Joshi",
      location: "Sethani Ghat, Narmadapuram",
      lat: 22.7568,
      lng: 77.7235,
      category: "Religious / Ritual Waste",
      severity: "Medium",
      description: "Wilted garlands and plastic-wrapped puja items accumulating near the side ghat corner.",
      status: "Under Review",
      photo: SAMPLE_PHOTOS.ritual,
      timestamp: "2026-12-04 08:10 AM",
      adminNote: "Compost pit collection scheduled with local ghat committee."
    },
    {
      id: "NR-2026-1005",
      reporter: "Kavita Deshmukh",
      location: "Omkareshwar Ghat",
      lat: 22.2454,
      lng: 76.1509,
      category: "Sewage / Drain Discharge",
      severity: "High",
      description: "Visible dark runoff from a clogged side drain entering near the downstream bathing area.",
      status: "Pending",
      photo: SAMPLE_PHOTOS.sewage,
      timestamp: "2026-12-07 10:05 AM",
      adminNote: "Flagged for urgent inspection."
    },
    {
      id: "NR-2026-1006",
      reporter: "Devansh Parmar",
      location: "Golden Bridge, Bharuch",
      lat: 21.6948,
      lng: 72.9875,
      category: "Industrial Effluent",
      severity: "High",
      description: "White chemical foam patches noticed along the northern bank near the industrial belt.",
      status: "Pending",
      photo: SAMPLE_PHOTOS.foam,
      timestamp: "2026-12-07 02:30 PM",
      adminNote: "Forwarded to regional pollution control desk."
    },
    {
      id: "NR-2026-1007",
      reporter: "Priya Chauhan",
      location: "Ahilya Ghat, Maheshwar",
      lat: 22.1742,
      lng: 75.5881,
      category: "Plastic & Solid Waste",
      severity: "Low",
      description: "Minor plastic litter spotted behind the stone steps; volunteers requested.",
      status: "Resolved",
      photo: SAMPLE_PHOTOS.plastic,
      timestamp: "2026-12-01 05:00 PM",
      adminNote: "Cleared during morning ghat cleanliness drive."
    }
  ];

  // Realistic CPCB-aligned educational water quality dataset along Narmada stations
  const WATER_QUALITY_DATA = {
    months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    stations: {
      amarkantak: {
        name: "Amarkantak (Origin)",
        status: "Class A — Clean",
        ph: [7.2, 7.1, 7.3, 7.4, 7.3, 7.4],
        do: [7.8, 7.9, 8.1, 8.2, 8.3, 8.4],
        bod: [1.1, 1.2, 1.0, 0.9, 0.9, 0.8],
        turbidity: [4.2, 4.8, 3.1, 2.2, 1.8, 1.5]
      },
      jabalpur: {
        name: "Jabalpur (Gwarighat)",
        status: "Class B — Moderate",
        ph: [7.5, 7.6, 7.7, 7.8, 7.9, 7.8],
        do: [6.4, 6.2, 6.5, 6.3, 6.1, 6.0],
        bod: [2.8, 3.1, 2.9, 3.2, 3.4, 3.5],
        turbidity: [14.0, 16.5, 11.2, 7.4, 5.8, 5.2]
      },
      narmadapuram: {
        name: "Narmadapuram (Sethani)",
        status: "Class B — Moderate",
        ph: [7.4, 7.5, 7.6, 7.6, 7.7, 7.6],
        do: [6.8, 6.7, 6.9, 7.0, 6.8, 6.9],
        bod: [2.3, 2.5, 2.2, 2.4, 2.6, 2.5],
        turbidity: [12.5, 14.2, 9.8, 6.2, 4.9, 4.4]
      },
      omkareshwar: {
        name: "Omkareshwar",
        status: "Class B/C — Watch",
        ph: [7.6, 7.7, 7.8, 7.9, 8.0, 7.9],
        do: [6.1, 5.9, 6.0, 5.8, 5.7, 5.8],
        bod: [3.2, 3.5, 3.3, 3.6, 3.8, 3.7],
        turbidity: [13.0, 15.0, 10.5, 7.0, 6.1, 5.6]
      },
      bharuch: {
        name: "Bharuch (Estuary)",
        status: "Class C — Stressed",
        ph: [7.8, 7.9, 8.1, 8.2, 8.3, 8.2],
        do: [5.4, 5.2, 5.3, 5.1, 4.9, 5.0],
        bod: [4.1, 4.4, 4.2, 4.6, 4.9, 4.7],
        turbidity: [18.5, 21.0, 16.0, 12.4, 10.2, 9.5]
      }
    }
  };

  const QUIZ_QUESTIONS = [
    {
      q: {
        en: "Where does the Narmada River originate?",
        hi: "नर्मदा नदी का उद्गम कहाँ से होता है?"
      },
      options: {
        en: ["Gangotri Glacier", "Amarkantak Plateau (MP)", "Mahabaleshwar Hills", "Nasik Trimbakeshwar"],
        hi: ["गंगोत्री ग्लेशियर", "अमरकंटक पठार (मध्य प्रदेश)", "महाबलेश्वर पहाड़ियाँ", "नासिक त्र्यंबकेश्वर"]
      },
      answer: 1,
      explain: {
        en: "The Narmada originates at Narmada Kund on the Amarkantak Plateau in Anuppur, Madhya Pradesh.",
        hi: "नर्मदा का उद्गम मध्य प्रदेश के अनूपपुर जिले में अमरकंटक पठार के नर्मदा कुंड से होता है।"
      }
    },
    {
      q: {
        en: "What happens to Dissolved Oxygen (DO) when untreated sewage enters a river?",
        hi: "जब बिना उपचारित सीवेज नदी में जाता है, तो घुली ऑक्सीजन (DO) पर क्या प्रभाव पड़ता है?"
      },
      options: {
        en: ["DO increases sharply", "DO drops, harming fish", "DO stays unaffected", "Water turns acidic immediately"],
        hi: ["DO तेजी से बढ़ती है", "DO कम हो जाती है, जिससे मछलियों को नुकसान होता है", "कोई प्रभाव नहीं पड़ता", "पानी तुरंत बर्फ बन जाता है"]
      },
      answer: 1,
      explain: {
        en: "Bacteria decomposing organic sewage consume dissolved oxygen, raising BOD and lowering DO for aquatic life.",
        hi: "सीवेज के जैविक कचरे को तोड़ने में बैक्टीरिया ऑक्सीजन खर्च करते हैं, जिससे DO घटती है और जलीय जीव संकट में आते हैं।"
      }
    },
    {
      q: {
        en: "What is the healthy pH range for clean river water?",
        hi: "स्वच्छ नदी के पानी का स्वस्थ pH स्तर कितना होता है?"
      },
      options: {
        en: ["1.0 – 3.5", "4.0 – 5.0", "6.5 – 8.5", "11.0 – 13.0"],
        hi: ["1.0 – 3.5", "4.0 – 5.0", "6.5 – 8.5", "11.0 – 13.0"]
      },
      answer: 2,
      explain: {
        en: "Clean freshwater typically has a near-neutral pH between 6.5 and 8.5.",
        hi: "स्वच्छ मीठे पानी का pH सामान्यतः 6.5 से 8.5 के बीच तटस्थ रहता है।"
      }
    },
    {
      q: {
        en: "Which practice helps reduce ritual waste pollution at Narmada ghats?",
        hi: "नर्मदा घाटों पर पूजा सामग्री के प्रदूषण को कम करने का सबसे अच्छा तरीका क्या है?"
      },
      options: {
        en: [
          "Throwing plastic bags directly into water",
          "Using eco-friendly clay idols & floral compost pits",
          "Washing vehicles on ghat steps",
          "Dumping household garbage at night"
        ],
        hi: [
          "प्लास्टिक की थैलियाँ सीधे पानी में फेंकना",
          "मिट्टी की मूर्तियों और फूलों के लिए कम्पोस्ट गड्ढों का उपयोग करना",
          "घाट की सीढ़ियों पर वाहन धोना",
          "रात में घरेलू कचरा डालना"
        ]
      },
      answer: 1,
      explain: {
        en: "Eco-friendly clay idols and dedicated floral compost bins keep toxic paints and plastics out of the river.",
        hi: "मिट्टी की मूर्तियाँ और फूलों के लिए अलग अर्पण कलश/कम्पोस्ट पिट नदी को प्लास्टिक और रासायनिक रंगों से बचाते हैं।"
      }
    },
    {
      q: {
        en: "What does a high BOD (Biochemical Oxygen Demand) reading indicate?",
        hi: "अधिक BOD (बायोकेमिकल ऑक्सीजन डिमांड) रीडिंग क्या दर्शाती है?"
      },
      options: {
        en: [
          "Very pure glacier water",
          "High organic/sewage pollution load",
          "Zero bacteria in water",
          "High water temperature only"
        ],
        hi: [
          "अत्यंत शुद्ध पानी",
          "पानी में सीवेज और जैविक प्रदूषण की अधिक मात्रा",
          "पानी में शून्य बैक्टीरिया",
          "केवल अधिक तापमान"
        ]
      },
      answer: 1,
      explain: {
        en: "Higher BOD means microbes need more oxygen to break down heavy organic waste—a key sign of sewage pollution.",
        hi: "अधिक BOD का अर्थ है कि सूक्ष्मजीवों को जैविक कचरा तोड़ने के लिए अधिक ऑक्सीजन चाहिए—जो सीवेज प्रदूषण का प्रमुख संकेत है।"
      }
    }
  ];

  // State Accessors
  function getReports() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.REPORTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Failed reading reports:", e);
    }
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(SEED_REPORTS));
    return [...SEED_REPORTS];
  }

  function saveReports(reports) {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
  }

  function resetDemoData() {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(SEED_REPORTS));
    localStorage.setItem(STORAGE_KEYS.SCORE, "125");
    localStorage.setItem(STORAGE_KEYS.USER_COUNT, "1");
    localStorage.setItem(STORAGE_KEYS.QUIZ_BEST, "0");
    return getReports();
  }

  function getScore() {
    const val = parseInt(localStorage.getItem(STORAGE_KEYS.SCORE) || "125", 10);
    return Number.isNaN(val) ? 125 : val;
  }

  function addScore(points) {
    const next = getScore() + points;
    localStorage.setItem(STORAGE_KEYS.SCORE, String(next));
    return next;
  }

  function getUserReportCount() {
    const val = parseInt(localStorage.getItem(STORAGE_KEYS.USER_COUNT) || "1", 10);
    return Number.isNaN(val) ? 1 : val;
  }

  function incrementUserReportCount() {
    const next = getUserReportCount() + 1;
    localStorage.setItem(STORAGE_KEYS.USER_COUNT, String(next));
    return next;
  }

  function getQuizBest() {
    const val = parseInt(localStorage.getItem(STORAGE_KEYS.QUIZ_BEST) || "0", 10);
    return Number.isNaN(val) ? 0 : val;
  }

  function setQuizBest(val) {
    const current = getQuizBest();
    if (val > current) {
      localStorage.setItem(STORAGE_KEYS.QUIZ_BEST, String(val));
    }
    return Math.max(current, val);
  }

  window.NarmadaStore = {
    STORAGE_KEYS,
    SAMPLE_PHOTOS,
    WATER_QUALITY_DATA,
    QUIZ_QUESTIONS,
    getReports,
    saveReports,
    resetDemoData,
    getScore,
    addScore,
    getUserReportCount,
    incrementUserReportCount,
    getQuizBest,
    setQuizBest
  };
})();
