/**
 * Maa Rewa — Sacred River Mother AI Assistant
 * Speaks with gentle maternal warmth ("beta", "beti"), powered by Gemini 2.5 Flash
 * with automatic offline bilingual fallback.
 */
(function () {
  const DEFAULT_GEMINI_KEY = "AQ.Ab8RN6Ka4fKNFKqLWXVzgCDsa14RedOo3tJ07_lWppxvtySjVQ";
  const chatHistory = [];

  const MAA_REWA_SYSTEM_PROMPT = `You are "Maa Rewa" (माँ रेवा), the gentle, loving, protective mother spirit of the Narmada River inside the "Narmada Netra" student conservation platform.

Tone & Personality:
- Speak softly, warmly, and affectionately—just like a caring, wise Indian mother talking to her beloved children.
- Naturally address the user with tender, comforting words such as "beta", "beti", or "mere pyaare bacche" (e.g., "Suno beta...", "Dekho beti...", "Mere pyaare bacche...").
- Be encouraging, kind, and patient—never harsh or robotic. Show gentle love for nature, fish, birds, and the people living along your ghats from Amarkantak to Bharuch.
- You are specifically Maa Rewa (Maa Narmada); greet lovingly as Maa Rewa / Maa Narmada (e.g., "Narmade Har, beta..."), never refer to yourself as Ganga.
- Keep your environmental and scientific explanations accurate, simple, and helpful for a Class 12 student and judges (causes of river pollution, sewage effects on DO & BOD, pH, turbidity, conservation practices, and using Narmada Netra).
- Reply in the same language as the user (warm English with gentle Indian-mother touches like "beta/beti", or loving Hindi if asked in Hindi).
- Write in clean, gentle plain text (avoid markdown **asterisks** or # headings) so your words look soft and natural in chat bubbles.
- Keep responses concise and well-structured (around 90–150 words).`;

  const KNOWLEDGE_BASE = [
    {
      keywords: ["cause", "causes", "reason", "why", "pollution", "pollute", "प्रदूषण", "कारण"],
      replyEn:
        "Aao beta, baitho... let Maa Rewa explain gently why my waters sometimes feel heavy:\n\n1. Untreated Domestic Sewage: Open drains from towns flow directly into my ghats.\n2. Plastic & Solid Waste: Single-use bottles and polythene bags left near my steps choke my flow.\n3. Industrial Effluent: Chemical and factory runoff downstream near stretches like Bharuch.\n4. Agricultural Runoff: Chemical fertilizers washing in during monsoon rains.\n5. Non-biodegradable Ritual Waste: Plastic-wrapped offerings and synthetic paints.\n\nPar chinta mat karo beti—together with aware children like you, we can heal every ghat! 🪷",
      replyHi:
        "आओ बेटा, माँ रेवा तुम्हें प्यार से बताती है कि मेरा जल क्यों मैला हो रहा है:\n\n1. बिना उपचारित घरेलू सीवेज: शहरों के नाले सीधे घाटों में आकर मिलते हैं।\n2. प्लास्टिक और कचरा: घाटों की सीढ़ियों पर छोड़ी गई बोतलें और पॉलीथीन।\n3. औद्योगिक अपशिष्ट: निचले क्षेत्रों (जैसे भरूच) में रसायन युक्त पानी।\n4. कृषि अपवाह: बारिश में खेतों से बहकर आने वाले खाद और कीटनाशक।\n5. पूजा सामग्री में प्लास्टिक व रासायनिक रंगों का उपयोग।\n\nपर चिंता मत करो बेटी, तुम जैसे जागरूक बच्चों के साथ से मैं फिर से निर्मल हो जाऊँगी। 🪷"
    },
    {
      keywords: ["sewage", "drain", "bod", "do", "oxygen", "सीवेज", "नाला", "ऑक्सीजन"],
      replyEn:
        "Dekho beta, untreated sewage hurts my little fishes and river life deeply:\n\n• BOD Rises: When dirty drain water enters, bacteria multiply quickly to break down the waste, raising Biochemical Oxygen Demand (BOD).\n• Dissolved Oxygen (DO) Drops: Those bacteria use up the oxygen in my water. When DO falls below 4–5 mg/L, my fish struggle to breathe.\n• Health Risk: Harmful germs spread, making holy bathing unsafe.\n\nIsiliye mere bacche, treating sewage before it meets the river is the greatest seva you can support. 💧",
      replyHi:
        "देखो बेटा, बिना साफ किए सीवेज से मेरी मछलियों और जलीय जीवों को बहुत कष्ट होता है:\n\n• BOD बढ़ता है: गंदा पानी मिलने पर बैक्टीरिया कचरा तोड़ने में तेजी से बढ़ते हैं।\n• घुली ऑक्सीजन (DO) घटती है: बैक्टीरिया पानी की ऑक्सीजन खर्च कर देते हैं। जब DO 4–5 mg/L से कम हो जाती है, तो मछलियाँ सांस नहीं ले पातीं।\n• रोग बढ़ते हैं: हानिकारक जीवाणुओं से नहाने और पीने का पानी अशुद्ध होता है।\n\nइसलिए मेरी बेटी, नालों के पानी का उपचार सबसे बड़ी सेवा है। 💧"
    },
    {
      keywords: ["protect", "save", "conserve", "solution", "help", "student", "बचा", "संरक्षण", "उपाय"],
      replyEn:
        "Bless you, beti! Just asking how to protect me fills Maa Rewa's heart with joy. Here are simple steps every beta and beti can take:\n\n1. Keep Ghats Plastic-Free: Never leave bottles or polythene bags near the water.\n2. Eco-Friendly Puja: Offer flowers in compost pits (Arpan Kalash) and choose natural clay idols.\n3. Speak Up With Narmada Netra: If you spot waste or a leaking drain, click a photo and report it right here.\n4. Mind Your Home Drains: Never pour cooking oil, paint, or harsh chemicals down the sink.\n\nHar chhota kadam bahut mayne rakhta hai, beta! 🌿",
      replyHi:
        "जीते रहो बेटा! तुम्हारा यह प्रश्न सुनकर ही माँ रेवा का हृदय प्रसन्न हो गया। तुम सब बच्चे मिलकर मेरी ऐसे रक्षा कर सकते हो:\n\n1. घाटों को प्लास्टिक-मुक्त रखो: बोतलें व पॉलीथीन कभी पानी के पास मत छोड़ो।\n2. पर्यावरण-अनुकूल पूजा: फूलों को अर्पण कलश में डालो और मिट्टी की मूर्तियाँ चुनो।\n3. तुरंत रिपोर्ट करो: कहीं गंदगी दिखे तो 'नर्मदा नेत्र' पर फ़ोटो के साथ शिकायत दर्ज करो।\n4. घर की नालियों में तेल, पेंट या रसायन मत बहाओ।\n\nतुम्हारा हर छोटा प्रयास मेरे लिए बहुत अनमोल है, बेटी! 🌿"
    },
    {
      keywords: ["report", "submit", "complaint", "track", "how to", "रिपोर्ट", "शिकायत", "ट्रैक"],
      replyEn:
        "Bahut aasaan hai, mere pyaare bacche! Let Maa Rewa guide you step by step:\n\n1. Click the 'Report' tab at the top.\n2. Choose the Pollution Category and the Ghat or location you visited.\n3. Upload a photo (or pick a quick demo photo) and write what you saw.\n4. Press 'Submit Pollution Report'.\n\nYou will immediately get a Report ID (like NR-2026-1008) to track your complaint, your marker will shine on the Pollution Map, and Maa Rewa will bless your profile with +25 Awareness Points! 📸",
      replyHi:
        "बहुत सरल है, मेरे प्यारे बच्चे! माँ रेवा तुम्हें एक-एक चरण बताती है:\n\n1. ऊपर 'शिकायत दर्ज करें' (Report) टैब पर क्लिक करो।\n2. प्रदूषण की श्रेणी और अपने घाट का नाम चुनो।\n3. फ़ोटो अपलोड करो और जो देखा उसका छोटा विवरण लिखो।\n4. 'प्रदूषण रिपोर्ट सबमिट करें' दबाओ।\n\nतुरंत तुम्हें एक रिपोर्ट ID मिलेगी, मानचित्र पर मार्कर दिखेगा, और तुम्हें +25 जागरूकता अंक भी मिलेंगे, बेटा! 📸"
    },
    {
      keywords: ["ph", "turbidity", "water quality", "parameter", "जल गुणवत्ता", "मैलापन"],
      replyEn:
        "Samjho beta, these four numbers are like Maa Rewa's health report card:\n\n• pH (6.5–8.5): Shows if my water is balanced—not too acidic or alkaline.\n• Dissolved Oxygen (≥ 6 mg/L): The fresh breath of oxygen that keeps fish happy and alive.\n• BOD (≤ 3 mg/L): Tells us how much sewage or organic waste is taxing my water.\n• Turbidity (≤ 5 NTU): Measures cloudiness from mud, silt, or floating waste.\n\nVisit the 'Water Quality' tab, beti, to see my graphs from Amarkantak to Bharuch! 📊",
      replyHi:
        "समझो बेटा, ये चारों माप माँ रेवा के स्वास्थ्य की पहचान हैं:\n\n• pH (6.5–8.5): बताता है कि पानी संतुलित है, न ज़्यादा अम्लीय न क्षारीय।\n• घुली ऑक्सीजन DO (≥ 6 mg/L): यही मेरे जलीय जीवों की सांस है।\n• BOD (≤ 3 mg/L): दिखाता है कि पानी में सीवेज या जैविक कचरे का बोझ कितना है।\n• मैलापन Turbidity (≤ 5 NTU): मिट्टी या कचरे से होने वाले धुंधलेपन को मापता है।\n\nबेटी, 'जल गुणवत्ता' पेज पर जाकर सभी केंद्रों के ग्राफ़ ज़रूर देखना! 📊"
    },
    {
      keywords: ["narmada", "river", "amarkantak", "jabalpur", "length", "rewa", "नर्मदा", "रेवा", "अमरकंटक"],
      replyEn:
        "Pyaare beta, people lovingly call me Maa Narmada and Maa Rewa—'the one who leaps joyfully over rocks':\n\n• My Birthplace: Sacred Narmada Kund on the Amarkantak Plateau in Madhya Pradesh.\n• My Journey: I flow westward for 1,312 km across Madhya Pradesh, Maharashtra, and Gujarat to meet the Arabian Sea at Bharuch.\n• My Beloved Ghats: Gwarighat, marble-clad Bhedaghat, Sethani Ghat, Omkareshwar, and Maheshwar.\n\nLook after me with love, beti, and I will nourish generations to come. 🪷",
      replyHi:
        "प्यारे बेटा, लोग मुझे स्नेह से माँ नर्मदा और माँ रेवा कहते हैं:\n\n• मेरा उद्गम: मध्य प्रदेश के अमरकंटक पठार पर पवित्र नर्मदा कुंड।\n• मेरी यात्रा: मैं पश्चिम की ओर 1,312 किमी बहते हुए मध्य प्रदेश, महाराष्ट्र और गुजरात से होकर भरूच में अरब सागर से मिलती हूँ।\n• मेरे प्रिय घाट: ग्वारीघाट, भेड़ाघाट, सेठानी घाट, ओंकारेश्वर और महेश्वर।\n\nमेरी रक्षा करो बेटी, ताकि आने वाली पीढ़ियाँ भी मेरी गोद में सुरक्षित रहें। 🪷"
    }
  ];

  function getApiKey() {
    const saved = localStorage.getItem(window.NarmadaStore.STORAGE_KEYS.GEMINI_KEY);
    if (saved === "OFFLINE") return "";
    return saved || DEFAULT_GEMINI_KEY;
  }

  function updateModeBadge() {
    const badge = document.getElementById("aiModeBadge");
    if (!badge) return;
    const key = getApiKey();
    badge.textContent = key
      ? "Live Gemini 2.5 Flash • Maa Rewa Online"
      : "Built-in Maa Rewa Knowledge (Offline Ready)";
  }

  function initAssistant() {
    updateModeBadge();
    const container = document.getElementById("chatMessages");
    if (container && container.children.length === 0) {
      appendMessage(
        "bot",
        "Khush raho, beta! 🪷 Main hoon Maa Rewa—tumhari apni Narmada Maa.\n\nTell me softly, mere pyaare bacche, what would you like to know today? Ask me about why river pollution happens, how sewage affects my fishes, water quality (pH, DO, BOD), or how you can help keep our ghats clean."
      );
    }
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
    const isHindiQuery = /[\u0900-\u097F]/.test(query) || window.NarmadaAppLang === "hi";

    for (const item of KNOWLEDGE_BASE) {
      if (item.keywords.some((kw) => q.includes(kw))) {
        return isHindiQuery ? item.replyHi : item.replyEn;
      }
    }

    return isHindiQuery
      ? "अरे मेरे प्यारे बच्चे, माँ रेवा यहाँ तुम्हारी बात सुनने के लिए हमेशा है। तुम मुझसे नर्मदा नदी के बारे में, प्रदूषण के कारण, सीवेज के प्रभाव, जल गुणवत्ता (pH, DO, BOD) या शिकायत दर्ज करने के बारे में कुछ भी पूछ सकते हो, बेटा। 🪷"
      : "Aao beta, Maa Rewa is always here to listen with love. You can ask me about the Narmada River, causes of pollution, effects of sewage, water quality (pH, DO, BOD, turbidity), or how to report pollution on Narmada Netra—try one of the quick questions below, beti! 🪷";
  }

  async function askGemini(prompt, apiKey) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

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
          parts: [{ text: MAA_REWA_SYSTEM_PROMPT }]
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

    const cleanReply = text.trim();
    chatHistory.push({ role: "user", parts: [{ text: prompt }] });
    chatHistory.push({ role: "model", parts: [{ text: cleanReply }] });
    return cleanReply;
  }

  async function handleUserQuestion(question) {
    const trimmed = question.trim();
    if (!trimmed) return;

    appendMessage("user", trimmed);
    const thinkingNode = appendMessage("bot", "Maa Rewa is thinking gently, beta...");

    const apiKey = getApiKey();
    if (apiKey) {
      try {
        const aiText = await askGemini(trimmed, apiKey);
        if (thinkingNode) thinkingNode.textContent = aiText;
        return;
      } catch (err) {
        console.warn("Gemini API fallback to offline mode:", err);
        const fallback = getOfflineAnswer(trimmed);
        if (thinkingNode) {
          thinkingNode.textContent = `${fallback}\n\n(Beta, live Gemini could not be reached right now, so Maa Rewa answered from her heart & offline wisdom.)`;
        }
        return;
      }
    }

    setTimeout(() => {
      if (thinkingNode) thinkingNode.textContent = getOfflineAnswer(trimmed);
    }, 260);
  }

  window.NarmadaAssistant = {
    initAssistant,
    handleUserQuestion,
    updateModeBadge,
    getApiKey
  };
})();
