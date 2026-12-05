// Arise Tutor — AI Tutor & Homework Assistant Service (Phase 6)
import { executeAIRequest } from './aiOrchestrator.js';

/**
 * Sends a message to the AI Tutor with pedagogical parameters
 */
export async function sendAITutorMessage({
  user,
  prompt,
  subject = 'Mathematics',
  topic = '',
  mode = 'EXPLAIN',
  level = 'STANDARD',
  language = 'en',
  recentMessages = [],
  tuitions = [],
  classes = [],
  objectives = [],
  config = {},
  streamCallback = null,
  onLogUsage = null
}) {
  return executeAIRequest({
    user,
    taskType: 'TUTOR_CHAT',
    prompt,
    contextParams: {
      subject,
      topic,
      mode,
      level,
      language,
      recentMessages,
      tuitions,
      classes,
      objectives
    },
    streamCallback,
    config,
    onLogUsage
  });
}

/**
 * Special Homework Assistant method prioritizing understanding and hints
 */
export async function submitHomeworkProblem({
  user,
  problemText,
  studentAttempt = '',
  subject = 'Mathematics',
  topic = '',
  level = 'STANDARD',
  language = 'en',
  tuitions = [],
  classes = [],
  objectives = [],
  config = {},
  streamCallback = null,
  onLogUsage = null
}) {
  let structuredPrompt = `HOMEWORK PROBLEM:\n${problemText}`;
  if (studentAttempt) {
    structuredPrompt += `\n\nSTUDENT ATTEMPT / REASONING:\n${studentAttempt}\n\nPlease analyze my attempt: let me know where my logic is sound, gently identify any misconceptions, and provide a guided hint for the next step.`;
  } else {
    structuredPrompt += `\n\nPlease break down this homework problem: explain the core principle and provide step-by-step hints to help me solve it myself.`;
  }

  return executeAIRequest({
    user,
    taskType: 'HOMEWORK_ASSISTANCE',
    prompt: structuredPrompt,
    contextParams: {
      subject,
      topic,
      mode: 'HINT',
      level,
      language,
      tuitions,
      classes,
      objectives
    },
    streamCallback,
    config,
    onLogUsage
  });
}
