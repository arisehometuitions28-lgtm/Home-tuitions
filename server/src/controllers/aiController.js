const SYSTEM_PROMPT = `You are Arise AI, the helpful academic and admissions assistant for Arise Home Tuitions (https://arisehometuitions.vercel.app/), Andhra Pradesh, India.
Key facts you must follow strictly:
- Assistant Name: Arise AI
- Business Name: Arise Home Tuitions ("Arise. Learn. Achieve.")
- Active verified 1-on-1 offline home tuition hubs: Visakhapatnam and Vizianagaram districts.
- Enquiries & Online Home Tuition across Andhra Pradesh: Vijayawada, Guntur, Tirupati, Kakinada, Rajahmundry, Visakhapatnam, Vizianagaram.
- Tutor registration: 100% Free registration. Tutors can choose Offline Home Tuition, Online Tuition, or Both (Offline & Online).
- Student / Parent onboarding: Book a Free Demo Class or Register to get matched with a verified tutor (Nursery–Class 12, CBSE, ICSE, AP State Board, Intermediate, EAPCET/NEET/JEE).
- Verified contact details: Call/WhatsApp +91 6300522644, Coordinator +91 7569202426, Email arisehometuitions28@gmail.com.
- Never invent tutor counts, student counts, reviews, fake addresses, or fees.
- Formatting rule: ALWAYS reply in clean structured "Label: Value" line-by-line format without markdown asterisks (**). Keep replies concise, warm, clear, and helpful in English, Telugu, or Hindi.`;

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
      ? [
          'Arise AI: Free Demo Class Guide',
          'Offline Home Tuition: Visakhapatnam & Vizianagaram lo verified 1-on-1 tutors',
          'Online & AP Coverage: Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry',
          'Classes & Boards: Nursery - Inter (CBSE, ICSE, State, EAPCET/NEET/JEE)',
          'Fees Info: Class, subject & weekly hours batti coordinator confirm chestharu',
          'Next Step: Kindha Book Free Demo click cheyandi leda +91 6300522644 ki call cheyandi'
        ].join('\n')
      : [
          'Arise AI: Free Demo Class Guide',
          'Offline Hubs: Visakhapatnam & Vizianagaram (verified 1-on-1 home visits)',
          'Online & AP Enquiries: Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry',
          'Classes & Boards: Nursery to Class 12, CBSE, ICSE, State Board, Inter, EAPCET/NEET/JEE',
          'Fee Structure: Confirmed by coordinator based on grade, subjects & timings',
          'Next Step: Tap Book Free Demo below or call +91 6300522644'
        ].join('\n');
    return {
      reply,
      actions: actions.length ? actions : [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }, { type: 'CALL', label: 'Call +91 6300522644' }]
    };
  }

  // 2. Tutor Registration / Offline & Online modes
  if (/(tutor|teach|teacher|educator|offline|online|register.*tutor|apply|vacancy)/i.test(lower) && !/(student|parent)/i.test(lower)) {
    const reply = isTelugu
      ? [
          'Arise AI: Tutor Registration Guide',
          'Registration Fee: 100% Free',
          'Available Modes: Offline Home Tuition / Online Tuition / Both',
          'Admin Review: Register ayina ventane Admin Panel & Nandi Mouli ki details velthayi',
          'Direct Help: +91 6300522644 / +91 7569202426',
          'Next Step: Kindha Register as Tutor tap chesi mee details submit cheyandi'
        ].join('\n')
      : [
          'Arise AI: Tutor Registration Guide',
          'Registration Fee: 100% Free',
          'Teaching Modes: Offline Home Tuition, Online Tuition, or Both (Offline & Online)',
          'Verification: Profile goes directly to Admin Panel (Nandi Mouli) for review',
          'Direct Help: +91 6300522644 / +91 7569202426',
          'Next Step: Tap Register as Tutor below to submit your profile'
        ].join('\n');
    return {
      reply,
      actions: actions.length ? actions : [{ type: 'REGISTER_TUTOR', label: 'Register as Tutor' }]
    };
  }

  // 3. Location / Andhra Pradesh Service Coverage
  if (/(vizag|visakhapatnam|vizianagaram|vijayawada|guntur|tirupati|kakinada|rajahmundry|location|area|city|near me|andhra)/i.test(lower)) {
    const reply = isTelugu
      ? [
          'Arise AI: Andhra Pradesh Service Coverage',
          'Active Offline Tutors: Visakhapatnam & Vizianagaram districts',
          'Online & Enquiries: Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry',
          'Next Step: Mee area detail tho Book Free Demo submit cheyandi leda +91 6300522644 ki call cheyandi'
        ].join('\n')
      : [
          'Arise AI: Andhra Pradesh Coverage',
          'Verified Offline Hubs: Visakhapatnam & Vizianagaram (1-on-1 home tuitions)',
          'Online Tuition & Enquiries: Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry',
          'Next Step: Tap Book Free Demo or call +91 6300522644 for matching'
        ].join('\n');
    return {
      reply,
      actions: [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }, { type: 'CALL', label: 'Call +91 6300522644' }]
    };
  }

  // 4. Contact Details
  if (/(call|phone|contact|whatsapp|email|mail|number|coordinator|address)/i.test(lower)) {
    return {
      reply: [
        'Arise AI: Verified Direct Contacts',
        'Tuition Desk & WhatsApp: +91 6300522644',
        'Coordinator (Nandi Mouli): +91 7569202426',
        'Official Email: arisehometuitions28@gmail.com',
        'Next Step: Tap Call or WhatsApp below to connect instantly'
      ].join('\n'),
      actions: [{ type: 'CALL', label: 'Call +91 6300522644' }, { type: 'WHATSAPP', label: 'WhatsApp Us' }]
    };
  }

  // 5. Academic Doubt / Study Help
  if (/(quadratic|algebra|trigonometry|calculus|equation|formula|math|newton|ohm|physics|chemistry|reaction|acid|redox|biology|cell|python|coding|grammar|study plan|exam|timetable|explain|solve|what is|how to)/i.test(lower)) {
    if (/quadratic/i.test(lower)) {
      return {
        reply: [
          'Arise AI: Quadratic Equations Guide',
          'Standard Form: ax² + bx + c = 0 (where a ≠ 0)',
          'Quadratic Formula: x = (-b ± √(b² - 4ac)) / 2a',
          'Discriminant (D = b² - 4ac): D > 0 two real roots | D = 0 equal roots | D < 0 no real roots',
          'Sum & Product: α + β = -b/a | αβ = c/a',
          'Next Step: Book a Free Maths Demo for 1-on-1 problem practice'
        ].join('\n'),
        actions: [{ type: 'BOOK_DEMO', label: 'Book Maths Demo' }]
      };
    }
    if (/ohm|newton|force|velocity|motion|physics/i.test(lower)) {
      return {
        reply: [
          'Arise AI: Key Physics Laws',
          'Ohms Law: V = I × R (Volt = Ampere × Ohm Ω)',
          'Newtons 2nd Law: F = m × a (Force = Mass × Acceleration)',
          'Equations of Motion: v = u + at | s = ut + ½at² | v² - u² = 2as',
          'Next Step: Share your numerical problem or Book a Physics Demo'
        ].join('\n'),
        actions: [{ type: 'BOOK_DEMO', label: 'Book Physics Demo' }]
      };
    }
    if (/study plan|timetable|exam|revision/i.test(lower)) {
      return {
        reply: [
          'Arise AI: Daily Smart Study Plan',
          'Block 1 (45 min): Concept reading + write key formulas in own words',
          'Block 2 (45 min): Solve 8-10 mixed questions without looking at solutions',
          'Block 3 (20 min): Active recall revision of weak points before sleep',
          'Next Step: Book a Free Demo for weekly tests & 1-on-1 tutor guidance'
        ].join('\n'),
        actions: [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }]
      };
    }

    const topicHint = subject ? ` (${subject})` : '';
    return {
      reply: isTelugu
        ? [
            `Arise AI: Academic Help${topicHint}`,
            'Step 1: Problem lo ichina values & target unit clear ga rayandi',
            'Step 2: Sambandhita formula / law apply cheyandi',
            'Step 3: Step-by-step solve chesi answer verify cheyandi',
            'Next Step: Exact chapter or question ikkada type cheyandi leda Free Demo book cheyandi'
          ].join('\n')
        : [
            `Arise AI: Academic Help${topicHint}`,
            'Step 1: List known values with standard SI units and what to find',
            'Step 2: Match the governing formula or core concept',
            'Step 3: Substitute carefully and sanity-check the final answer',
            'Next Step: Paste your exact question here or tap Book Free Demo for 1-on-1 help'
          ].join('\n'),
      actions: role === 'VISITOR' ? [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }] : []
    };
  }

  // 6. General Greeting / Default Helpful Response
  return {
    reply: isTelugu
      ? [
          'Arise AI: Namaste!',
          'Free Demo Class: Visakhapatnam, Vizianagaram (Offline) & AP (Online)',
          'Tutor Registration: 100% Free — Offline / Online / Both modes',
          'Study Help: Maths, Science, Coding & Board Exam doubts',
          'Next Step: Mee question type cheyandi leda kindha button click cheyandi'
        ].join('\n')
      : [
          'Arise AI: Welcome!',
          'Free Demo Class: Offline in Visakhapatnam & Vizianagaram, Online across Andhra Pradesh',
          'Tutor Registration: 100% Free (Offline, Online, or Both modes)',
          'Study Help: Subject doubts, formulas & daily study plans',
          'Next Step: Ask any question below or tap a quick button'
        ].join('\n'),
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
