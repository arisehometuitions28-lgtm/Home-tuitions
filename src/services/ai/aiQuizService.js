// Arise Tutor — AI Quiz Generation & Quality Validation Service (Phase 6)
import { executeAIRequest } from './aiOrchestrator.js';

/**
 * Validates the structural integrity and pedagogical quality of an AI-generated quiz
 */
export function validateQuizSchema(quiz) {
  if (!quiz || typeof quiz !== 'object') {
    return { valid: false, error: 'Quiz payload must be a non-null object' };
  }

  if (!Array.isArray(quiz.questions) || quiz.questions.length === 0) {
    return { valid: false, error: 'Quiz must contain an array with at least one question' };
  }

  const seenQuestions = new Set();

  for (let i = 0; i < quiz.questions.length; i++) {
    const q = quiz.questions[i];
    const indexStr = `Question #${i + 1}`;

    if (!q.question || typeof q.question !== 'string' || q.question.trim().length < 5) {
      return { valid: false, error: `${indexStr} has missing or too short question text` };
    }

    // Check duplicate questions
    const norm = q.question.toLowerCase().trim();
    if (seenQuestions.has(norm)) {
      return { valid: false, error: `${indexStr} is a duplicate of a previous question` };
    }
    seenQuestions.add(norm);

    // Validate options
    if (q.type !== 'SHORT_ANSWER') {
      if (!Array.isArray(q.options) || q.options.length < 2) {
        return { valid: false, error: `${indexStr} must provide at least 2 options` };
      }
      if (!q.correctAnswer || !q.options.includes(q.correctAnswer)) {
        return { valid: false, error: `${indexStr} correct answer does not match any provided option` };
      }
    }

    if (!q.explanation || typeof q.explanation !== 'string') {
      return { valid: false, error: `${indexStr} must contain a conceptual explanation` };
    }
  }

  return { valid: true };
}

/**
 * Generates an AI Quiz through the Orchestrator with full schema validation
 */
export async function generateValidatedQuiz({
  user,
  subject = 'Mathematics',
  grade = 'Class 10',
  topic = 'Quadratic Equations',
  count = 5,
  difficulty = 'MEDIUM',
  config = {},
  onLogUsage = null
}) {
  const result = await executeAIRequest({
    user,
    taskType: 'QUIZ_GENERATION',
    prompt: `Generate a diagnostic quiz for ${grade} ${subject} on topic ${topic}`,
    contextParams: {
      subject,
      topic,
      count,
      difficulty
    },
    config,
    onLogUsage
  });

  if (!result.success) {
    return result;
  }

  // Schema validation
  const validation = validateQuizSchema(result.data);
  if (!validation.valid) {
    return {
      success: false,
      error: `Quiz validation failed: ${validation.error}`,
      isSchemaViolation: true
    };
  }

  return {
    success: true,
    data: result.data,
    correlationId: result.correlationId
  };
}

/**
 * Evaluates student answers and calculates detailed scorecard with pedagogical feedback
 */
export function evaluateQuizSubmission(quiz, userAnswers = {}) {
  if (!quiz || !Array.isArray(quiz.questions)) {
    return { score: 0, totalQuestions: 0, percentage: 0, results: [] };
  }

  let correctCount = 0;
  const detailedResults = quiz.questions.map(q => {
    const studentAnswer = userAnswers[q.id];
    const isCorrect = studentAnswer === q.correctAnswer;
    if (isCorrect) correctCount++;

    return {
      questionId: q.id,
      question: q.question,
      studentAnswer: studentAnswer || 'Not answered',
      correctAnswer: q.correctAnswer,
      isCorrect,
      explanation: q.explanation,
      topic: q.topic || quiz.topic
    };
  });

  const totalQuestions = quiz.questions.length;
  const percentage = Math.round((correctCount / totalQuestions) * 100);

  let feedbackMessage = '';
  if (percentage >= 80) {
    feedbackMessage = 'Outstanding conceptual mastery! You have demonstrated strong grasp of core principles.';
  } else if (percentage >= 50) {
    feedbackMessage = 'Solid foundation. A quick revision of the missed conceptual steps will solidify your understanding.';
  } else {
    feedbackMessage = 'Foundational practice recommended. Review the step-by-step explanations below before re-testing.';
  }

  return {
    quizId: quiz.quizId,
    title: quiz.title,
    subject: quiz.subject,
    topic: quiz.topic,
    score: correctCount,
    totalQuestions,
    percentage,
    passed: percentage >= 60,
    feedbackMessage,
    results: detailedResults,
    submittedAt: new Date().toISOString()
  };
}
