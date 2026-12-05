// Arise Tutor — AI Platform Configuration & Feature Flags (Phase 6)

export const AI_PROVIDERS = {
  MOCK: 'mock',
  OPENAI: 'openai',
  GROQ: 'groq',
  ANTHROPIC: 'anthropic',
  CUSTOM: 'custom'
};

export const AI_MODELS = {
  MOCK: 'mock-tutor-v2',
  GPT4O_MINI: 'gpt-4o-mini',
  GPT4O: 'gpt-4o',
  LLAMA_3_70B: 'llama-3.3-70b-versatile',
  CLAUDE_3_5_HAIKU: 'claude-3-5-haiku-20241022'
};

export const AI_LANGUAGES = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी' }
];

export const AI_EXPLANATION_LEVELS = [
  { id: 'BEGINNER', label: 'Beginner', desc: 'Simple analogies, intuitive concepts' },
  { id: 'STANDARD', label: 'Standard', desc: 'Grade-appropriate curriculum depth' },
  { id: 'DETAILED', label: 'Detailed', desc: 'Comprehensive step-by-step breakdown' },
  { id: 'ADVANCED', label: 'Advanced', desc: 'Rigorous academic depth & derivations' }
];

export const AI_TUTOR_MODES = [
  { id: 'EXPLAIN', label: 'Explain Concept', icon: 'BookOpen', promptGuide: 'Explain clearly with real-world examples.' },
  { id: 'TEACH', label: 'Step-by-Step Teach', icon: 'GraduationCap', promptGuide: 'Teach progressively, verifying understanding at each milestone.' },
  { id: 'SOCRATIC', label: 'Socratic Inquiry', icon: 'HelpCircle', promptGuide: 'Never give the answer outright. Ask guiding questions to lead student to discovery.' },
  { id: 'PRACTICE', label: 'Practice Problems', icon: 'Target', promptGuide: 'Provide guided practice questions with hints on demand.' },
  { id: 'QUIZ', label: 'Quick Quiz', icon: 'Award', promptGuide: 'Test knowledge with quick diagnostic questions.' },
  { id: 'HINT', label: 'Give a Hint', icon: 'Lightbulb', promptGuide: 'Provide only a directional clue to unblock thinking.' },
  { id: 'SIMPLIFY', label: 'Simplify Language', icon: 'Sparkles', promptGuide: 'Explain in very simple words without jargon.' },
  { id: 'CHALLENGE', label: 'Challenge Problem', icon: 'Zap', promptGuide: 'Provide an olympiad/higher-order thinking problem.' }
];

export const DEFAULT_AI_CONFIG = {
  provider: AI_PROVIDERS.MOCK,
  isDevMode: true,
  model: AI_MODELS.MOCK,
  apiKey: '',
  endpoint: '',
  temperature: 0.3,
  maxOutputTokens: 1200,
  timeoutMs: 15000,
  maxRetries: 2,
  rateLimits: {
    studentDailyRequests: 50,
    tutorDailyRequests: 100,
    requestCooldownSeconds: 2
  },
  costPer1kTokensPaise: {
    input: 12, // ₹0.12 per 1k
    output: 48 // ₹0.48 per 1k
  },
  featureFlags: {
    AI_TUTOR_ENABLED: true,
    AI_HOMEWORK_ENABLED: true,
    AI_STUDY_PLANNER_ENABLED: true,
    AI_QUIZ_GENERATION_ENABLED: true,
    AI_FLASHCARDS_ENABLED: true,
    AI_SUMMARIES_ENABLED: true,
    AI_LEARNING_INSIGHTS_ENABLED: true,
    AI_TUTOR_ASSISTANT_ENABLED: true,
    AI_PARENT_INSIGHTS_ENABLED: true,
    AI_RECOMMENDATIONS_ENABLED: true,
    AI_VOICE_STUB_ENABLED: false
  }
};
