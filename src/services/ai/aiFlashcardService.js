// Arise Tutor — AI Flashcards Generation & Active Recall Service (Phase 6)
import { executeAIRequest } from './aiOrchestrator.js';

/**
 * Validates flashcard deck structure
 */
export function validateFlashcardSchema(deck) {
  if (!deck || !Array.isArray(deck.cards) || deck.cards.length === 0) {
    return { valid: false, error: 'Flashcard deck must contain an array of cards' };
  }

  for (let i = 0; i < deck.cards.length; i++) {
    const card = deck.cards[i];
    if (!card.front || !card.back) {
      return { valid: false, error: `Card #${i + 1} must have both front (question/term) and back (answer/definition)` };
    }
  }

  return { valid: true };
}

/**
 * Generates AI Flashcards
 */
export async function generateFlashcardDeck({
  user,
  subject = 'Science',
  topic = 'Chemical Reactions',
  count = 4,
  difficulty = 'MEDIUM',
  config = {},
  onLogUsage = null
}) {
  const result = await executeAIRequest({
    user,
    taskType: 'FLASHCARD_GENERATION',
    prompt: `Generate flashcards for ${subject} on ${topic}`,
    contextParams: {
      subject,
      topic,
      count,
      difficulty
    },
    config,
    onLogUsage
  });

  if (!result.success) return result;

  const validation = validateFlashcardSchema(result.data);
  if (!validation.valid) {
    return {
      success: false,
      error: `Flashcard deck validation failed: ${validation.error}`
    };
  }

  return {
    success: true,
    data: result.data,
    correlationId: result.correlationId
  };
}
