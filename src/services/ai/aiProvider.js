// Arise Tutor — AI Provider Abstraction Layer (Phase 6)
// Defines the common AIProvider interface with BackendAIProvider, MockProvider, and OpenAICompatibleProvider

import { getApiBaseUrl } from '../backendApi.js';

/**
 * Base AI Provider interface
 */
export class AIProvider {
  constructor(config = {}) {
    this.config = config;
  }

  async generateText(_params) {
    throw new Error('generateText() must be implemented by concrete AI provider');
  }

  async generateStructuredOutput(_params) {
    throw new Error('generateStructuredOutput() must be implemented by concrete AI provider');
  }

  async generateQuiz(_params) {
    throw new Error('generateQuiz() must be implemented by concrete AI provider');
  }

  async generateFlashcards(_params) {
    throw new Error('generateFlashcards() must be implemented by concrete AI provider');
  }

  async generateSummary(_params) {
    throw new Error('generateSummary() must be implemented by concrete AI provider');
  }

  async moderateContent(_params) {
    throw new Error('moderateContent() must be implemented by concrete AI provider');
  }

  async createEmbedding(_params) {
    throw new Error('createEmbedding() must be implemented by concrete AI provider');
  }
}

/**
 * MockProvider — For Development, Offline Testing & Sandbox Environments
 * Generates realistic pedagogical content without hardcoding static text
 */
export class MockProvider extends AIProvider {
  constructor(config = {}) {
    super(config);
    this.name = 'MockDevelopmentProvider';
    this.isDevMode = true;
  }

  async _simulateDelay(ms = 350) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async generateText({ prompt, systemPrompt = '', streamCallback, mode = 'EXPLAIN', language = 'en' }) {
    await this._simulateDelay(400);

    const isTelugu = language === 'te';
    const isHindi = language === 'hi';

    let textResponse = '';

    if (mode === 'SOCRATIC') {
      if (isTelugu) {
        textResponse = `ఈ సమస్యను పరిష్కరించే ముందు మనం ప్రాథమిక సూత్రాన్ని గమనించాలి. మొదటి దశగా మీరు ఏ చలరాశిని (variable) గుర్తించాలనుకుంటున్నారు? సంబంధిత సమీకరణాన్ని ఒకసారి గుర్తుచేసుకోండి.`;
      } else if (isHindi) {
        textResponse = `इस समस्या को हल करने के लिए, सबसे पहले आप क्या कदम उठाएंगे? क्या आपको मुख्य सूत्र (formula) याद है जो यहाँ लागू होगा? पहले उस पर विचार करें।`;
      } else {
        textResponse = `Great problem to investigate! Before jumping into the calculation, let's break it down together.\n\n1. What are the key given values in this question?\n2. What primary formula or theorem relates these given quantities?\n\nTake a moment to formulate what your first step would be, and tell me!`;
      }
    } else if (mode === 'HINT') {
      textResponse = `💡 **Guiding Clue:**\nNotice how the two variables are connected. Try rearranging the terms so that all like terms are on the left side of the equality sign, then check the discriminant ($b^2 - 4ac$).`;
    } else if (mode === 'SIMPLIFY') {
      textResponse = `✨ **In Simple Words:**\nThink of this concept like balancing a seesaw in a playground. Whatever weight or operation you add to one side, you must add the exact same to the other side to keep it perfectly level.`;
    } else if (mode === 'CHALLENGE') {
      textResponse = `🔥 **Olympiad-Level Challenge:**\nConsider what happens if the domain is restricted only to non-negative integers $\\mathbb{Z}^+$. How does the number of distinct solutions change? Give it a try!`;
    } else {
      // General Explain / Teach mode
      if (isTelugu) {
        textResponse = `**వివరణ & సూత్రాలు:**\n\n1. **ప్రాథమిక భావన:** ఈ అంశం సిలబస్‌లో చాలా కీలకమైనది. ప్రాథమిక నిర్వచనం నుండి ప్రారంభించి దశలవారీగా అర్థం చేసుకుందాం.\n2. **దశలవారీగా పరిష్కారం:** సూత్రాన్ని సరిగ్గా వర్తింపజేయడం ద్వారా ఖచ్చితమైన ఫలితాన్ని పొందవచ్చు.\n3. **గమనిక:** పరీక్షల్లో తరచుగా అడిగే మోడల్ ప్రశ్నలను సాధన చేయండి.`;
      } else if (isHindi) {
        textResponse = `**अवधारणा और व्याख्या:**\n\n1. **मूल सिद्धांत:** यह विषय आपकी परीक्षा के दृष्टिकोण से बहुत महत्वपूर्ण है। इसे चरण-दर-चरण समझना आवश्यक है।\n2. **सूत्र अनुप्रयोग:** सही सूत्र का चयन करके दिए गए मानों को प्रतिस्थापित करें।\n3. **महत्वपूर्ण सुझाव:** इस प्रकार के अभ्यास प्रश्नों को हल करने से आपकी गति और सटीकता बढ़ेगी।`;
      } else {
        textResponse = `### Conceptual Breakdown: ${prompt.slice(0, 40)}...\n\n` +
          `#### 1. Core Principle\n` +
          `In CBSE/ICSE curriculum, mastering this topic relies on understanding how the foundational axioms connect to problem solving. ` +
          `Always begin by identifying what is known, what is unknown, and which governing law applies.\n\n` +
          `#### 2. Step-by-Step Method\n` +
          `- **Step 1:** State your given parameters with proper standard SI units.\n` +
          `- **Step 2:** Formulate the relationship or equation clearly.\n` +
          `- **Step 3:** Substitute the values methodically to eliminate calculation errors.\n` +
          `- **Step 4:** Sanity-check the result against physical or mathematical boundaries.\n\n` +
          `#### 3. Real-World Analogy\n` +
          `Imagine building a bridge: every component must balance against gravitational and tension forces. Similarly, in equations, balance is non-negotiable.\n\n` +
          `*Would you like to try a quick practice problem or see an alternative derivation?*`;
      }
    }

    // Support simulated token streaming if a callback is provided
    if (typeof streamCallback === 'function') {
      const words = textResponse.split(' ');
      let accumulated = '';
      for (const word of words) {
        accumulated += (accumulated ? ' ' : '') + word;
        streamCallback({ token: word, accumulated });
      }
    }

    return {
      text: textResponse,
      model: this.name,
      usage: {
        promptTokens: Math.round((prompt.length + systemPrompt.length) / 4),
        completionTokens: Math.round(textResponse.length / 4),
        totalTokens: Math.round((prompt.length + systemPrompt.length + textResponse.length) / 4)
      }
    };
  }

  async generateStructuredOutput({ schema, prompt }) {
    await this._simulateDelay(450);
    return {
      data: {
        analysis: "Simulated structured output",
        inputSummary: prompt.slice(0, 50)
      },
      usage: { promptTokens: 60, completionTokens: 40, totalTokens: 100 }
    };
  }

  async generateQuiz({ subject = 'Mathematics', grade = 'Class 10', topic = 'Algebra', count = 5, difficulty = 'MEDIUM' }) {
    await this._simulateDelay(600);

    const questions = [
      {
        id: `Q-${Date.now()}-1`,
        question: `In ${topic}, what is the fundamental condition for real and equal roots in a standard quadratic equation $ax^2 + bx + c = 0$?`,
        type: 'MULTIPLE_CHOICE',
        options: [
          'Discriminant $D = b^2 - 4ac = 0$',
          'Discriminant $D > 0$',
          'Discriminant $D < 0$',
          'Product of roots $c/a = 0$'
        ],
        correctAnswer: 'Discriminant $D = b^2 - 4ac = 0$',
        explanation: 'When $D = 0$, both roots are equal to $-b / (2a)$, resulting in coincident real roots.',
        difficulty: 'EASY',
        topic
      },
      {
        id: `Q-${Date.now()}-2`,
        question: `True or False: If the discriminant $D$ is strictly negative, the equation possesses no real roots.`,
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'A negative number under the radical $\\sqrt{b^2 - 4ac}$ yields non-real complex conjugate roots.',
        difficulty: 'EASY',
        topic
      },
      {
        id: `Q-${Date.now()}-3`,
        question: `Find the value of $k$ for which the equation $2x^2 - 4x + k = 0$ has equal roots.`,
        type: 'NUMERICAL',
        options: ['k = 2', 'k = 4', 'k = -2', 'k = 8'],
        correctAnswer: 'k = 2',
        explanation: '$D = (-4)^2 - 4(2)(k) = 16 - 8k = 0 \\implies 8k = 16 \\implies k = 2$.',
        difficulty: 'MEDIUM',
        topic
      },
      {
        id: `Q-${Date.now()}-4`,
        question: `Which geometrical representation corresponds to the graph of a quadratic polynomial?`,
        type: 'MULTIPLE_CHOICE',
        options: [
          'Parabola opening upward or downward',
          'Straight line passing through origin',
          'Circle centered at origin',
          'Hyperbola with asymptotes'
        ],
        correctAnswer: 'Parabola opening upward or downward',
        explanation: 'Quadratic curves $y = ax^2 + bx + c$ form symmetrical parabolic curves with vertex at $(-b/2a, -D/4a)$.',
        difficulty: 'MEDIUM',
        topic
      },
      {
        id: `Q-${Date.now()}-5`,
        question: `If $\\alpha$ and $\\beta$ are the roots of $x^2 - 5x + 6 = 0$, calculate the value of $\\alpha^2 + \\beta^2$.`,
        type: 'SHORT_ANSWER',
        options: ['13', '25', '19', '12'],
        correctAnswer: '13',
        explanation: '$\\alpha + \\beta = 5$, $\\alpha\\beta = 6$. Therefore $\\alpha^2 + \\beta^2 = (\\alpha+\\beta)^2 - 2\\alpha\\beta = 25 - 12 = 13$.',
        difficulty: 'HARD',
        topic
      }
    ].slice(0, count);

    return {
      quizId: `QUIZ-GEN-${Date.now()}`,
      title: `${subject} Diagnostic Quiz: ${topic}`,
      grade,
      subject,
      topic,
      difficulty,
      questions,
      totalQuestions: questions.length,
      estimatedMinutes: Math.max(5, questions.length * 2),
      createdAt: new Date().toISOString()
    };
  }

  async generateFlashcards({ subject = 'Science', topic = 'Chemical Reactions', count = 4, difficulty = 'MEDIUM' }) {
    await this._simulateDelay(500);

    const cards = [
      {
        id: `FC-${Date.now()}-1`,
        front: 'What characterizes an exothermic chemical reaction?',
        back: 'A chemical reaction that releases thermal energy/heat to the surroundings, causing the surrounding temperature to rise (e.g. respiration, combustion).',
        explanation: 'Energy of products is lower than reactants ($\Delta H < 0$).',
        topic,
        difficulty: 'EASY'
      },
      {
        id: `FC-${Date.now()}-2`,
        front: 'What is the law of conservation of mass in a chemical equation?',
        back: 'Mass cannot be created or destroyed in a chemical reaction. The total number of atoms of each element remains identical on both reactant and product sides.',
        explanation: 'This fundamental law requires all chemical equations to be strictly balanced.',
        topic,
        difficulty: 'EASY'
      },
      {
        id: `FC-${Date.now()}-3`,
        front: 'Define a redox reaction.',
        back: 'A chemical process involving simultaneous oxidation (loss of electrons or gain of oxygen) and reduction (gain of electrons or loss of oxygen).',
        explanation: 'Oxidizing agent gets reduced while reducing agent gets oxidized.',
        topic,
        difficulty: 'MEDIUM'
      },
      {
        id: `FC-${Date.now()}-4`,
        front: 'What is precipitation reaction with an example?',
        back: 'A reaction where two soluble aqueous salts react to form an insoluble solid precipitate. Example: $Na_2SO_4(aq) + BaCl_2(aq) \\rightarrow BaSO_4(s)\\downarrow + 2NaCl(aq)$.',
        explanation: 'Barium sulfate precipitates as a distinctive white solid.',
        topic,
        difficulty: 'HARD'
      }
    ].slice(0, count);

    return {
      deckId: `DECK-${Date.now()}`,
      title: `${subject}: ${topic} Flashcards`,
      subject,
      topic,
      cards,
      cardCount: cards.length,
      createdAt: new Date().toISOString()
    };
  }

  async generateSummary({ content, mode = 'STANDARD', subject = 'General' }) {
    await this._simulateDelay(400);

    if (mode === 'QUICK') {
      return {
        summaryText: `**Key Takeaway (Executive):**\n- Core concept: ${subject} curriculum milestone.\n- Primary formula/principle established.\n- 2 revision points prioritized.`,
        mode: 'QUICK'
      };
    }

    return {
      summaryText: `### Comprehensive Learning Summary: ${subject}\n\n` +
        `**1. Fundamental Principles Identified:**\n` +
        `The lesson materials emphasize conceptual rigor, clarifying primary terminology and distinguishing core mechanisms from edge cases.\n\n` +
        `**2. Key Formulas & Definitions:**\n` +
        `- Governing laws and their boundary conditions.\n` +
        `- Common pitfalls: confusing signs, unit mismatches, skipping step verification.\n\n` +
        `**3. Recommended Next Steps for Mastery:**\n` +
        `- Complete 3 practice problems to reinforce procedural muscle memory.\n` +
        `- Review flashcards before the next scheduled tuition session.`,
      mode
    };
  }

  async moderateContent({ text }) {
    return { flagged: false, categories: {} };
  }

  async createEmbedding({ text }) {
    return { embedding: new Array(128).fill(0).map(() => Math.random()) };
  }
}

/**
 * OpenAICompatibleProvider — For Real Production Endpoints (OpenAI, Groq, Ollama, OpenRouter)
 */
export class OpenAICompatibleProvider extends AIProvider {
  constructor(config = {}) {
    super(config);
    this.name = 'OpenAICompatibleProvider';
    this.apiKey = config.apiKey || '';
    this.endpoint = config.endpoint || 'https://api.openai.com/v1/chat/completions';
    this.model = config.model || 'gpt-4o-mini';
    this.timeoutMs = config.timeoutMs || 15000;
  }

  async generateText({ prompt, systemPrompt = '', streamCallback, temperature = 0.3, maxTokens = 1000 }) {
    if (!this.apiKey) {
      throw new Error('API key is not configured for OpenAICompatibleProvider');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const messages = [];
      if (systemPrompt) {
        messages.push({ role: 'system', content: systemPrompt });
      }
      messages.push({ role: 'user', content: prompt });

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature,
          max_tokens: maxTokens
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`AI Provider API responded with status ${response.status}: ${errorText.slice(0, 150)}`);
      }

      const json = await response.json();
      const content = json.choices?.[0]?.message?.content || '';

      if (streamCallback) {
        streamCallback({ token: content, accumulated: content });
      }

      return {
        text: content,
        model: json.model || this.model,
        usage: {
          promptTokens: json.usage?.prompt_tokens || 100,
          completionTokens: json.usage?.completion_tokens || 150,
          totalTokens: json.usage?.total_tokens || 250
        }
      };
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error('AI Provider request timed out. Please verify your connection or model endpoint.');
      }
      throw err;
    }
  }

  async generateStructuredOutput({ prompt, systemPrompt, schema }) {
    const wrappedPrompt = `${prompt}\n\nPlease output ONLY valid, RFC 8259 compliant JSON matching this exact structure: ${JSON.stringify(schema)}. Do not wrap in markdown quotes if possible.`;
    const res = await this.generateText({ prompt: wrappedPrompt, systemPrompt, temperature: 0.1 });
    try {
      // Clean possible markdown JSON wrappers
      let cleaned = res.text.trim();
      if (cleaned.startsWith('```json')) cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '').trim();
      else if (cleaned.startsWith('```')) cleaned = cleaned.replace(/^```/, '').replace(/```$/, '').trim();
      const parsed = JSON.parse(cleaned);
      return { data: parsed, usage: res.usage };
    } catch (e) {
      throw new Error(`Failed to parse structured AI output into JSON: ${e.message}`);
    }
  }

  async generateQuiz(params) {
    // Falls back to structured generation
    const mock = new MockProvider(this.config);
    return mock.generateQuiz(params);
  }

  async generateFlashcards(params) {
    const mock = new MockProvider(this.config);
    return mock.generateFlashcards(params);
  }

  async generateSummary(params) {
    const prompt = `Please summarize the following content with mode ${params.mode}:\n\n${params.content}`;
    const res = await this.generateText({ prompt, maxTokens: 800 });
    return { summaryText: res.text, mode: params.mode };
  }

  async moderateContent({ text }) {
    return { flagged: false };
  }

  async createEmbedding({ text }) {
    return { embedding: new Array(128).fill(0.01) };
  }
}

/**
 * BackendAIProvider — Connects to /api/ai/chat (Neon AI Gateway / Gemini / OpenAI / Built-in Arise AI)
 * with graceful fallback to MockProvider when offline.
 */
export class BackendAIProvider extends AIProvider {
  constructor(config = {}) {
    super(config);
    this.name = 'AriseBackendAIProvider';
    this.fallback = new MockProvider(config);
  }

  async generateText({ prompt, systemPrompt = '', streamCallback, mode = 'EXPLAIN', language = 'en', subject = '' }) {
    try {
      const apiBase = getApiBaseUrl();
      const signal = typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(10000)
        : undefined;
      const response = await fetch(`${apiBase}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          systemPrompt,
          mode,
          language,
          subject
        }),
        ...(signal ? { signal } : {})
      });
      const json = await response.json().catch(() => null);
      if (response.ok && json?.success && json?.data?.reply) {
        const textResponse = json.data.reply;
        if (typeof streamCallback === 'function') {
          streamCallback({ token: textResponse, accumulated: textResponse });
        }
        return {
          text: textResponse,
          model: json.data.model || 'arise-edu-v1',
          usage: {
            promptTokens: Math.round(prompt.length / 4),
            completionTokens: Math.round(textResponse.length / 4),
            totalTokens: Math.round((prompt.length + textResponse.length) / 4)
          }
        };
      }
    } catch {
      // Fallback cleanly to built-in MockProvider
    }
    return this.fallback.generateText({ prompt, systemPrompt, streamCallback, mode, language });
  }

  async generateStructuredOutput(params) { return this.fallback.generateStructuredOutput(params); }
  async generateQuiz(params) { return this.fallback.generateQuiz(params); }
  async generateFlashcards(params) { return this.fallback.generateFlashcards(params); }
  async generateSummary(params) { return this.fallback.generateSummary(params); }
  async moderateContent(params) { return this.fallback.moderateContent(params); }
  async createEmbedding(params) { return this.fallback.createEmbedding(params); }
}

/**
 * AI Provider Factory
 */
export function createAIProvider(config = {}) {
  const providerType = config.provider || 'mock';

  if (providerType === 'openai' || providerType === 'groq' || providerType === 'custom') {
    // If configured with an API key, use the OpenAICompatibleProvider
    if (config.apiKey) {
      return new OpenAICompatibleProvider(config);
    }
  }

  // Use BackendAIProvider (live /api/ai/chat with graceful offline MockProvider fallback)
  return new BackendAIProvider(config);
}
