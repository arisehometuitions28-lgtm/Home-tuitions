// Arise Tutor — Phase 6 AI Platform Initial Seed Data
// Production seed data for conversations, study plans, quizzes, flashcards, insights, usage logs, feedbacks, and moderation audits

export const INITIAL_AI_CONVERSATIONS = [
  {
    id: 'CONV-1001',
    studentId: 'STU-1001',
    subject: 'Mathematics',
    topic: 'Quadratic Equations & Roots',
    title: 'Understanding Discriminant and Real Roots',
    createdAt: '2026-03-04T14:20:00Z',
    updatedAt: '2026-03-04T14:28:00Z',
    messageCount: 4
  },
  {
    id: 'CONV-1002',
    studentId: 'STU-1001',
    subject: 'Science',
    topic: 'Chemical Reactions & Equations',
    title: 'Exothermic vs Endothermic Principles',
    createdAt: '2026-03-03T16:10:00Z',
    updatedAt: '2026-03-03T16:18:00Z',
    messageCount: 2
  }
];

export const INITIAL_AI_MESSAGES = [
  {
    id: 'MSG-AI-001',
    conversationId: 'CONV-1001',
    studentId: 'STU-1001',
    sender: 'USER',
    content: 'Why does the discriminant $b^2 - 4ac$ determine if roots are real or imaginary?',
    timestamp: '2026-03-04T14:20:30Z'
  },
  {
    id: 'MSG-AI-002',
    conversationId: 'CONV-1001',
    studentId: 'STU-1001',
    sender: 'AI',
    mode: 'SOCRATIC',
    content: `Great question! Let's think about the quadratic formula itself:\n\n$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n\nNotice where the term $b^2 - 4ac$ sits. It is positioned inside the square root radical symbol ($\\sqrt{\\quad}$). \n\n**Think about this:** In real numbers, what happens when you try to calculate the square root of a negative quantity like $\\sqrt{-9}$? What does that tell you about the roots?`,
    timestamp: '2026-03-04T14:21:00Z',
    feedback: { rating: 'UP', category: 'HELPFUL' }
  },
  {
    id: 'MSG-AI-003',
    conversationId: 'CONV-1001',
    studentId: 'STU-1001',
    sender: 'USER',
    content: 'We cannot take the square root of a negative real number because no real number multiplied by itself gives a negative!',
    timestamp: '2026-03-04T14:22:15Z'
  },
  {
    id: 'MSG-AI-004',
    conversationId: 'CONV-1001',
    studentId: 'STU-1001',
    sender: 'AI',
    mode: 'SOCRATIC',
    content: `**Spot on! Exactly right.** 🎉\n\nBecause no real number squared can be negative, when $b^2 - 4ac < 0$, the square root cannot yield any real value. That is why we get two non-real (complex) conjugate roots.\n\nNow, what happens if $b^2 - 4ac = 0$? How many distinct values does $\\pm \\sqrt{0}$ give you?`,
    timestamp: '2026-03-04T14:22:45Z',
    feedback: { rating: 'UP' }
  }
];

export const INITIAL_AI_STUDY_PLANS = [
  {
    id: 'PLAN-001',
    studentId: 'STU-1001',
    studentName: 'Aditya Varma',
    classGrade: 'Class 10',
    board: 'CBSE',
    startDate: '2026-03-02',
    title: 'Personalized Board Exam Roadmap (Class 10 CBSE)',
    targetObjective: 'Master Quadratic Equations & Surface Areas',
    totalStudyMinutesPerWeek: 285,
    days: [
      {
        day: 'Monday',
        focus: 'Mathematics Foundation & Factorization',
        tasks: [
          {
            id: 'TSK-01',
            subject: 'Mathematics',
            topic: 'Quadratic Equations - Discriminant Analysis',
            durationMinutes: 45,
            difficulty: 'MEDIUM',
            type: 'CONCEPT_REVIEW',
            description: 'Solve 4 NCERT problems finding the nature of roots.',
            status: 'COMPLETED',
            completedAt: '2026-03-02T17:30:00Z',
            adaptivePriority: 'HIGH'
          },
          {
            id: 'TSK-02',
            subject: 'Mathematics',
            topic: 'Formula Application Drill',
            durationMinutes: 30,
            difficulty: 'EASY',
            type: 'PRACTICE',
            description: 'Rapid drill on $-b \\pm \\sqrt{D} / 2a$ calculation.',
            status: 'COMPLETED',
            completedAt: '2026-03-02T18:15:00Z',
            adaptivePriority: 'NORMAL'
          }
        ]
      },
      {
        day: 'Tuesday',
        focus: 'Science Reactions & Stoichiometry',
        tasks: [
          {
            id: 'TSK-03',
            subject: 'Science',
            topic: 'Chemical Reactions & Balancing Equations',
            durationMinutes: 45,
            difficulty: 'MEDIUM',
            type: 'FLASHCARDS',
            description: 'Review 10 flashcards on exothermic & precipitation mechanisms.',
            status: 'COMPLETED',
            completedAt: '2026-03-03T16:45:00Z',
            adaptivePriority: 'HIGH'
          }
        ]
      },
      {
        day: 'Wednesday',
        focus: 'Homework Review & Tuition Session Prep',
        tasks: [
          {
            id: 'TSK-04',
            subject: 'Mathematics',
            topic: 'Word Problems & Real-World Framing',
            durationMinutes: 40,
            difficulty: 'MEDIUM',
            type: 'HOMEWORK_REVIEW',
            description: 'Complete Exercise 4.3 homework assigned by Tutor Sitaram.',
            status: 'COMPLETED',
            completedAt: '2026-03-04T15:00:00Z',
            adaptivePriority: 'HIGH'
          }
        ]
      },
      {
        day: 'Thursday',
        focus: 'Science Diagnostic Self-Testing',
        tasks: [
          {
            id: 'TSK-05',
            subject: 'Science',
            topic: 'Acids, Bases & Salts',
            durationMinutes: 35,
            difficulty: 'EASY',
            type: 'QUIZ',
            description: 'Take 5-question AI diagnostic assessment.',
            status: 'PENDING',
            adaptivePriority: 'NORMAL'
          }
        ]
      },
      {
        day: 'Friday',
        focus: 'Weak Topic Remediation',
        tasks: [
          {
            id: 'TSK-06',
            subject: 'Mathematics',
            topic: 'Surface Areas & Volumes - Frustum Calculations',
            durationMinutes: 45,
            difficulty: 'HARD',
            type: 'REMEDIAL',
            description: 'Practice 3 complex frustum calculations with AI hint mode.',
            status: 'PENDING',
            adaptivePriority: 'CRITICAL'
          }
        ]
      },
      {
        day: 'Saturday',
        focus: 'Weekend Tuition Consolidation',
        tasks: [
          {
            id: 'TSK-07',
            subject: 'Mathematics',
            topic: 'Board Exam Past Papers',
            durationMinutes: 30,
            difficulty: 'MEDIUM',
            type: 'PRACTICE',
            description: 'Review 2 previous year questions with home tutor.',
            status: 'PENDING',
            adaptivePriority: 'NORMAL'
          }
        ]
      },
      {
        day: 'Sunday',
        focus: 'Reflection & Rest',
        tasks: [
          {
            id: 'TSK-08',
            subject: 'General',
            topic: 'Weekly Study Progress Review',
            durationMinutes: 15,
            difficulty: 'EASY',
            type: 'SUMMARY',
            description: 'Check learning insights radar chart and celebrate milestones.',
            status: 'PENDING',
            adaptivePriority: 'LOW'
          }
        ]
      }
    ],
    updatedAt: '2026-03-04T15:30:00Z'
  }
];

export const INITIAL_AI_QUIZZES = [
  {
    quizId: 'QUIZ-SEED-101',
    title: 'Mathematics: Quadratic Equations Diagnostic Quiz',
    grade: 'Class 10',
    subject: 'Mathematics',
    topic: 'Quadratic Equations',
    difficulty: 'MEDIUM',
    estimatedMinutes: 8,
    createdAt: '2026-03-03T11:00:00Z',
    questions: [
      {
        id: 'QS-01',
        question: 'What is the value of the discriminant for $3x^2 - 5x + 2 = 0$?',
        type: 'MULTIPLE_CHOICE',
        options: ['1', '49', '-1', '25'],
        correctAnswer: '1',
        explanation: 'Discriminant $D = b^2 - 4ac = (-5)^2 - 4(3)(2) = 25 - 24 = 1$. Since $D > 0$, roots are real and distinct.',
        topic: 'Quadratic Equations'
      },
      {
        id: 'QS-02',
        question: 'True or False: If $b^2 - 4ac = 0$, the roots of $ax^2 + bx + c = 0$ are real and equal.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'When $D = 0$, both roots simplify to $-b / (2a)$, indicating coincident roots.',
        topic: 'Quadratic Equations'
      },
      {
        id: 'QS-03',
        question: 'Find the nature of the roots for the equation $x^2 + 4x + 5 = 0$.',
        type: 'MULTIPLE_CHOICE',
        options: [
          'No real roots (Complex roots)',
          'Two real and distinct roots',
          'Two real and equal roots',
          'Cannot be determined'
        ],
        correctAnswer: 'No real roots (Complex roots)',
        explanation: '$D = 4^2 - 4(1)(5) = 16 - 20 = -4 < 0$. Negative discriminant implies no real roots exist.',
        topic: 'Quadratic Equations'
      },
      {
        id: 'QS-04',
        question: 'What is the sum of roots $\\alpha + \\beta$ for $2x^2 - 8x + 6 = 0$?',
        type: 'NUMERICAL',
        options: ['4', '-4', '3', '-3'],
        correctAnswer: '4',
        explanation: 'By Vieta\'s formulas, sum of roots is $-b/a = -(-8)/2 = 8/2 = 4$.',
        topic: 'Quadratic Equations'
      }
    ]
  }
];

export const INITIAL_AI_QUIZ_ATTEMPTS = [
  {
    id: 'ATT-1001',
    quizId: 'QUIZ-SEED-101',
    studentId: 'STU-1001',
    title: 'Mathematics: Quadratic Equations Diagnostic Quiz',
    subject: 'Mathematics',
    topic: 'Quadratic Equations',
    score: 3,
    totalQuestions: 4,
    percentage: 75,
    passed: true,
    submittedAt: '2026-03-03T11:15:00Z',
    feedbackMessage: 'Solid foundation. A quick revision of the missed conceptual steps will solidify your understanding.'
  }
];

export const INITIAL_AI_FLASHCARD_DECKS = [
  {
    deckId: 'DECK-SEED-201',
    title: 'Class 10 Science: Chemical Reactions & Equations',
    subject: 'Science',
    topic: 'Chemical Reactions',
    cardCount: 4,
    createdAt: '2026-03-02T10:00:00Z',
    cards: [
      {
        id: 'FC-S-01',
        front: 'What is an exothermic reaction?',
        back: 'A chemical reaction in which energy is released in the form of light or heat (e.g. natural gas combustion, respiration).',
        explanation: 'Products have lower enthalpy than reactants.',
        mastered: true
      },
      {
        id: 'FC-S-02',
        front: 'What constitutes a redox reaction?',
        back: 'A reaction where oxidation (loss of electrons) and reduction (gain of electrons) take place simultaneously.',
        explanation: 'Example: $CuO + H_2 \\rightarrow Cu + H_2O$.',
        mastered: false
      },
      {
        id: 'FC-S-03',
        front: 'Why is respiration considered an exothermic reaction?',
        back: 'Because glucose breaks down with oxygen in cells releasing ATP energy along with carbon dioxide and water.',
        explanation: 'Formula: $C_6H_{12}O_6 + 6O_2 \\rightarrow 6CO_2 + 6H_2O + \\text{Energy}$.',
        mastered: true
      },
      {
        id: 'FC-S-04',
        front: 'What is a displacement reaction?',
        back: 'A reaction where a more reactive element replaces a less reactive element from its aqueous salt solution.',
        explanation: 'Example: $Fe + CuSO_4 \\rightarrow FeSO_4 + Cu$. Iron displaces copper.',
        mastered: false
      }
    ]
  }
];

export const INITIAL_AI_USAGE_LOGS = [
  {
    correlationId: 'req_ai_1709562000001_x8q1z',
    userId: 'STU-1001',
    userRole: 'STUDENT',
    taskType: 'TUTOR_CHAT',
    provider: 'MockDevelopmentProvider',
    model: 'mock-tutor-v2',
    latencyMs: 380,
    tokens: 284,
    estimatedCostPaise: 16,
    timestamp: '2026-03-04T14:21:00Z',
    status: 'SUCCESS'
  },
  {
    correlationId: 'req_ai_1709562000002_m4k9a',
    userId: 'STU-1001',
    userRole: 'STUDENT',
    taskType: 'QUIZ_GENERATION',
    provider: 'MockDevelopmentProvider',
    model: 'mock-tutor-v2',
    latencyMs: 590,
    tokens: 420,
    estimatedCostPaise: 24,
    timestamp: '2026-03-03T11:00:00Z',
    status: 'SUCCESS'
  },
  {
    correlationId: 'req_ai_1709562000003_p2v8w',
    userId: 'TUT-2001',
    userRole: 'TUTOR',
    taskType: 'LESSON_PLAN_GENERATION',
    provider: 'MockDevelopmentProvider',
    model: 'mock-tutor-v2',
    latencyMs: 440,
    tokens: 520,
    estimatedCostPaise: 31,
    timestamp: '2026-03-04T09:30:00Z',
    status: 'SUCCESS'
  }
];

export const INITIAL_AI_FEEDBACKS = [
  {
    id: 'FB-001',
    correlationId: 'req_ai_1709562000001_x8q1z',
    userId: 'STU-1001',
    userRole: 'STUDENT',
    rating: 'UP',
    category: 'EXCELLENT_EXPLANATION',
    comment: 'The Socratic hint helped me deduce the answer myself!',
    createdAt: '2026-03-04T14:22:00Z'
  }
];

export const INITIAL_AI_MODERATION_LOGS = [
  {
    id: 'MOD-AUDIT-001',
    userId: 'STU-1001',
    timestamp: '2026-03-01T10:14:00Z',
    type: 'ACADEMIC_INTEGRITY_GUIDANCE',
    outcome: 'ROUTED_TO_SOCRATIC_MODE',
    note: 'Student asked for direct test answer; system automatically initiated guided reasoning prompt.'
  }
];
