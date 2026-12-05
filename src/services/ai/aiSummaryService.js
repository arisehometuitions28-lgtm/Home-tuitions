// Arise Tutor — AI Educational Summary Service (Phase 6)
import { executeAIRequest } from './aiOrchestrator.js';

/**
 * Generates an educational summary of lesson notes or study materials
 */
export async function generateLearningSummary({
  user,
  content = '',
  summaryMode = 'STANDARD',
  subject = 'General',
  config = {},
  onLogUsage = null
}) {
  if (!content || content.trim().length < 10) {
    return { success: false, error: 'Please provide at least a few sentences to summarize.' };
  }

  return executeAIRequest({
    user,
    taskType: 'SUMMARY_GENERATION',
    prompt: content,
    contextParams: {
      summaryMode,
      subject
    },
    config,
    onLogUsage
  });
}
