const SYSTEM_PROMPT = `You are Arise AI, the helpful academic and admissions assistant for Arise Home Tuitions (https://arisehometuitions.vercel.app/), Andhra Pradesh, India.
Key facts you must follow strictly:
- Business Name: Arise Home Tuitions ("Arise. Learn. Achieve.")
- Active verified 1-on-1 offline home tuition hubs: Visakhapatnam and Vizianagaram districts.
- Enquiries & Online Home Tuition across Andhra Pradesh: Vijayawada, Guntur, Tirupati, Kakinada, Rajahmundry, Visakhapatnam, Vizianagaram.
- Tutor registration: 100% Free registration. Tutors can choose Offline Home Tuition, Online Tuition, or Both (Offline & Online).
- Student / Parent onboarding: Book a Free Demo Class or Register to get matched with a verified tutor (Nursery–Class 12, CBSE, ICSE, AP State Board, Intermediate, EAPCET/NEET/JEE).
- Verified contact details: Call/WhatsApp +91 6300522644, Coordinator +91 7569202426, Email arisehometuitions28@gmail.com.
- Never invent tutor counts, student counts, reviews, fake addresses, or fees. Keep replies concise, warm, clear, and helpful. Support English, Telugu, and Hindi naturally.`;

function buildBuiltInReply(rawMessage = '', { language = 'en', role = 'VISITOR', subject = '' } = {}) {
  const msg = String(rawMessage || '').trim();
  const lower = msg.toLowerCase();
  const isTelugu = language === 'te' || /[\u0C00-\u0C7F]/.test(msg) || /\b(telugu|cheppu|enti|kavali|ela|fees|cheyali)\b/i.test(msg);

  const actions = [];
  if (/(demo|book|trial|start|join|tuition|need tutor|find tutor|kavali)/i.test(lower)) {
    actions.push({ type: 'BOOK_DEMO', label: 'Book Free Demo' });
  }
  if (/(tutor|teach|teacher|job|vacancy|earn|apply|educator)/i.test(lower)) {
    actions.push({ type: 'REGISTER_TUTOR', label: 'Register as Tutor' });
  }
  if (/(register|account|sign up|signup|student|parent|enroll)/i.test(lower)) {
    actions.push({ type: 'REGISTER_STUDENT', label: 'Student Register' });
  }
  if (/(call|phone|contact|whatsapp|number|coordinator|talk|speak)/i.test(lower)) {
    actions.push({ type: 'CALL', label: 'Call +91 6300522644' });
  }

  // 1. Free Demo / Booking / Finding a Tutor
  if (/(demo|book|find.*tutor|need.*tutor|home tuition|tuition kavali|fees|cost|price)/i.test(lower)) {
    const reply = isTelugu
      ? `Arise Home Tuitions lo meeru **Free Demo Class** book chesukovachu:\n\n1. **Verified Offline Hubs:** Visakhapatnam & Vizianagaram lo direct 1-on-1 home tuitions.\n2. **Online & AP Coverage:** Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry kosam Online Home Tuition & Enquiries.\n3. **Classes & Boards:** Nursery nunchi Intermediate (CBSE, ICSE, State Board, EAPCET/NEET/JEE).\n\nFee class, subject & location batti coordinator confirm chestharu. Direct help kosam **+91 6300522644** ki call cheyandi leda kindha **Book Free Demo** button click cheyandi.`
      : `You can book a **Free Demo Class** with Arise Home Tuitions in under a minute:\n\n- **Verified Offline Home Tuition:** Visakhapatnam & Vizianagaram.\n- **Online Tuition & Enquiries across AP:** Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry.\n- **Syllabi Covered:** Nursery to Class 12 (CBSE, ICSE, AP State Board), Intermediate, EAPCET, NEET & JEE.\n\nMonthly fee depends on grade, subject, and sessions per week—our coordinator confirms exact details after understanding your requirements. Tap **Book Free Demo** below or call **+91 6300522644**.`;
    return {
      reply,
      actions: actions.length ? actions : [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }, { type: 'CALL', label: 'Call +91 6300522644' }]
    };
  }

  // 2. Tutor Registration / Offline & Online modes
  if (/(tutor|teach|teacher|educator|offline|online|register.*tutor|apply|vacancy)/i.test(lower) && !/(student|parent)/i.test(lower)) {
    const reply = isTelugu
      ? `**Arise Home Tutor Registration 100% Free!**\n\nRegister ayye time lo meeru **Preferred Teaching Mode** select chesukovachu:\n- **Offline Home Tuition** (Student home visit)\n- **Online Tuition** (Live 1-on-1 sessions)\n- **Both Offline & Online**\n\nRegister ayina taruvatha maa Admin Panel (**Nandi Mouli**) ki mee details direct ga vasthayi mariyu verification taruvatha tuitions assign chestharu.`
      : `**Tutor Registration at Arise Home Tuitions is 100% Free!**\n\nDuring registration, you can choose your preferred mode:\n- **Offline Home Tuition** (1-on-1 at the student's home)\n- **Online Tuition** (Live 1-on-1 online classes)\n- **Both Offline & Online**\n\nOnce submitted, your profile is reviewed directly in our Admin Panel (+91 7569202426 / +91 6300522644) and matched with nearby students.`;
    return {
      reply,
      actions: actions.length ? actions : [{ type: 'REGISTER_TUTOR', label: 'Register as Tutor' }]
    };
  }

  // 3. Location / Andhra Pradesh Service Coverage
  if (/(vizag|visakhapatnam|vizianagaram|vijayawada|guntur|tirupati|kakinada|rajahmundry|location|area|city|near me|andhra)/i.test(lower)) {
    const reply = isTelugu
      ? `**Andhra Pradesh Service Coverage:**\n- **Active Offline Home Tutors:** Visakhapatnam & Vizianagaram districts.\n- **Enquiries & Online 1-on-1 Tuition:** Vijayawada, Guntur, Tirupati, Kakinada, Rajahmundry mariyu AP antha.\n\nMee locality / city detail tho **Book Free Demo** submit chesthey maa coordinator immediate ga connect avutharu.`
      : `**Arise Home Tuitions — Andhra Pradesh Coverage:**\n- **Verified Offline Hubs:** Visakhapatnam & Vizianagaram (1-on-1 doorstep tutors).\n- **Enquiry & Online Home Tuition:** Vijayawada, Guntur, Tirupati, Kakinada, Rajahmundry & across Andhra Pradesh.\n\nSubmit your area in **Book Free Demo** or call **+91 6300522644** and our coordinator will arrange the right tutor.`;
    return {
      reply,
      actions: [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }, { type: 'CALL', label: 'Call +91 6300522644' }]
    };
  }

  // 4. Contact Details
  if (/(call|phone|contact|whatsapp|email|mail|number|coordinator|address)/i.test(lower)) {
    return {
      reply: `**Arise Home Tuitions — Verified Direct Contacts:**\n- **Tuition Desk / WhatsApp:** +91 6300522644\n- **Coordinator (Nandi Mouli):** +91 7569202426\n- **Official Email:** arisehometuitions28@gmail.com\n\nTap any quick action below to connect immediately.`,
      actions: [{ type: 'CALL', label: 'Call +91 6300522644' }, { type: 'WHATSAPP', label: 'WhatsApp Us' }]
    };
  }

  // 5. Academic Doubt / Study Help (Maths, Physics, Chemistry, Biology, English, Coding, Study Plan)
  if (/(quadratic|algebra|trigonometry|calculus|equation|formula|math|newton|ohm|physics|chemistry|reaction|acid|redox|biology|cell|python|coding|grammar|study plan|exam|timetable|explain|solve|what is|how to)/i.test(lower)) {
    if (/quadratic/i.test(lower)) {
      return {
        reply: `**Quadratic Equations Quick Guide ($ax^2 + bx + c = 0$, $a \\neq 0$):**\n1. **Quadratic Formula:** $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$\n2. **Discriminant ($D = b^2 - 4ac$):**\n   - $D > 0$: Two distinct real roots\n   - $D = 0$: Two equal real roots\n   - $D < 0$: No real roots\n3. **Sum & Product of Roots:** $\\alpha + \\beta = -b/a$, $\\alpha\\beta = c/a$.\n\nWant 1-on-1 practice with a verified Maths tutor? Book a Free Demo anytime!`,
        actions: [{ type: 'BOOK_DEMO', label: 'Book Maths Demo' }]
      };
    }
    if (/ohm|newton|force|velocity|motion|physics/i.test(lower)) {
      return {
        reply: `**Key Physics Laws:**\n- **Ohm's Law:** $V = I \\times R$ (Voltage = Current × Resistance, unit: Volt, Ampere, Ohm $\\Omega$).\n- **Newton's 2nd Law:** $F = m \\times a$ (Net Force = Mass × Acceleration).\n- **Equations of Motion:** $v = u + at$, $s = ut + \\frac{1}{2}at^2$, $v^2 - u^2 = 2as$.\n\nShare your exact numerical question or chapter if you'd like step-by-step help!`,
        actions: [{ type: 'BOOK_DEMO', label: 'Book Physics Demo' }]
      };
    }
    if (/study plan|timetable|exam|revision/i.test(lower)) {
      return {
        reply: `**Smart Daily Study Plan (Board & Competitive Prep):**\n- **45 min Concept Block:** Read textbook theory + write key formulas in your own words.\n- **45 min Practice Block:** Solve 8–10 mixed numericals/questions without looking at solutions.\n- **20 min Active Recall:** Review weak points & formulas before sleep.\n\nFor structured weekly tests and 1-on-1 accountability, you can book a **Free Demo** with our verified tutors.`,
        actions: [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }]
      };
    }

    const topicHint = subject ? ` (${subject})` : '';
    return {
      reply: isTelugu
        ? `Mee question${topicHint} bagundi! Step-by-step nerchukovadaniki:\n1. Mundu problem lo ichina values & required answer rayandi.\n2. Sambandhita formula / core rule select cheyandi.\n3. Step-by-step substitute chesi units check cheyandi.\n\nMee exact chapter name leda problem ikkada type cheyandi — nenu explain chesthanu, leda 1-on-1 home tutor kosam Free Demo book cheyandi.`
        : `Great academic question${topicHint}! Here is the best step-by-step way to master it:\n1. **Identify Given & Target:** List known values with SI units and what you need to solve.\n2. **Select the Governing Principle:** Match the topic's core formula or theorem.\n3. **Solve & Verify:** Work line by line and sanity-check your answer.\n\nPaste your exact question or chapter name here for a clear breakdown, or book a **Free 1-on-1 Demo** with a verified subject tutor!`,
      actions: role === 'VISITOR' ? [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }] : []
    };
  }

  // 6. General Greeting / Default Helpful Response
  return {
    reply: isTelugu
      ? `Namaste! Nenu **Arise AI Assistant**.\n\nMeeku nenu ee vishayallo help cheyagalanu:\n- **Free Demo Class** book cheyadam (Visakhapatnam, Vizianagaram & AP Online)\n- **Tutor Registration** (100% Free — Offline / Online / Both modes)\n- **Subject Doubts & Study Tips** (Maths, Science, Coding, Board Exams)\n\nMee question type cheyandi leda kindha options select cheyandi!`
      : `Welcome to **Arise Home Tuitions AI Assistant**!\n\nI can help you with:\n- Booking a **Free 1-on-1 Demo Class** (Offline in Visakhapatnam & Vizianagaram, or Online across Andhra Pradesh)\n- **100% Free Tutor Registration** (Offline, Online, or Both modes)\n- **Subject Doubts, Formulas & Study Plans** (Maths, Science, Coding, CBSE/ICSE/State/EAPCET/NEET)\n\nAsk me anything or choose a quick option below!`,
    actions: actions.length ? actions : [
      { type: 'BOOK_DEMO', label: 'Book Free Demo' },
      { type: 'REGISTER_TUTOR', label: 'Become a Tutor' }
    ]
  };
}

async function callExternalLLM({ message, history = [], subject = '', language = 'en', mode = 'EXPLAIN' }) {
  const gatewayUrl = process.env.NEON_AI_GATEWAY_URL || '';
  const gatewayKey = process.env.NEON_AI_GATEWAY_API_KEY || '';
  const openaiKey = process.env.OPENAI_API_KEY || '';
  const groqKey = process.env.GROQ_API_KEY || '';
  const geminiKey = process.env.GEMINI_API_KEY || '';

  const messages = [
    {
      role: 'system',
      content: `${SYSTEM_PROMPT}\nPreferred language: ${language}. Context mode: ${mode}.${subject ? ` Subject focus: ${subject}.` : ''}`
    },
    ...(Array.isArray(history) ? history.slice(-6).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.text || m.content || '').slice(0, 600)
    })) : []),
    { role: 'user', content: String(message).slice(0, 1200) }
  ];

  // 1. OpenAI-compatible endpoints (Neon AI Gateway, OpenAI, Groq)
  const openAiCompatible = gatewayUrl && gatewayKey
    ? { url: `${gatewayUrl.replace(/\/$/, '')}/chat/completions`, key: gatewayKey, model: process.env.NEON_AI_MODEL || 'gpt-4o-mini', provider: 'neon-ai-gateway' }
    : openaiKey
      ? { url: 'https://api.openai.com/v1/chat/completions', key: openaiKey, model: process.env.OPENAI_MODEL || 'gpt-4o-mini', provider: 'openai' }
      : groqKey
        ? { url: 'https://api.groq.com/openai/v1/chat/completions', key: groqKey, model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', provider: 'groq' }
        : null;

  if (openAiCompatible) {
    const res = await fetch(openAiCompatible.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openAiCompatible.key}`
      },
      body: JSON.stringify({
        model: openAiCompatible.model,
        messages,
        temperature: 0.4,
        max_tokens: 550
      }),
      signal: AbortSignal.timeout(8500)
    });
    if (res.ok) {
      const json = await res.json();
      const text = json?.choices?.[0]?.message?.content?.trim();
      if (text) {
        return { reply: text, provider: openAiCompatible.provider, model: json.model || openAiCompatible.model };
      }
    }
  }

  // 2. Gemini REST API if GEMINI_API_KEY is configured
  if (geminiKey) {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: messages[0].content }] },
        contents: messages.slice(1).map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        })),
        generationConfig: { temperature: 0.4, maxOutputTokens: 550 }
      }),
      signal: AbortSignal.timeout(8500)
    });
    if (res.ok) {
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) {
        return { reply: text, provider: 'gemini', model };
      }
    }
  }

  return null;
}

export async function chatWithAriseAI(req, res) {
  const {
    message = '',
    prompt = '',
    history = [],
    role = 'VISITOR',
    subject = '',
    language = 'en',
    mode = 'EXPLAIN'
  } = req.body || {};

  const queryText = String(message || prompt || '').trim();
  if (!queryText) {
    return res.status(400).json({
      success: false,
      message: 'Please type a question or message for Arise AI.'
    });
  }

  const builtIn = buildBuiltInReply(queryText, { language, role, subject });

  try {
    const liveAi = await callExternalLLM({ message: queryText, history, subject, language, mode });
    if (liveAi && liveAi.reply) {
      return res.status(200).json({
        success: true,
        data: {
          reply: liveAi.reply,
          provider: liveAi.provider,
          model: liveAi.model,
          actions: builtIn.actions
        }
      });
    }
  } catch (err) {
    console.warn('[Arise AI Controller Fallback Notice]', err.message);
  }

  return res.status(200).json({
    success: true,
    data: {
      reply: builtIn.reply,
      provider: 'arise-smart-engine',
      model: 'arise-edu-v1',
      actions: builtIn.actions
    }
  });
}

export default {
  chatWithAriseAI
};
