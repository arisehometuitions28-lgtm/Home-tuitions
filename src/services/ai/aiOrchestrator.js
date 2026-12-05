// Arise Tutor — Central AI Orchestrator (Phase 6)
// Coordinates authorization, safety filtering, context building, provider dispatch, validation, usage tracking and audit logging

import { sanitizeAndModerateInput, moderateAIOutput } from './aiSafetyService.js';
import { buildPedagogicalContext, buildSystemPrompt, validateAccessAuthorization } from './aiContextEngine.js';
import { createAIProvider } from './aiProvider.js';

// In-memory rate limiting state
const USER_RATE_LIMIT_STORE = new Map();

/**
 * Checks and updates rate limits for a given user
 */
export function checkUserRateLimit(userId, role, limits = {}) {
  const now = Date.now();
  const maxDaily = role === 'TUTOR' ? (limits.tutorDailyRequests ?? 100) : (limits.studentDailyRequests ?? 50);
  const cooldownMs = (limits.requestCooldownSeconds ?? 2) * 1000;

  const userRecord = USER_RATE_LIMIT_STORE.get(userId) || {
    lastRequestTime: 0,
    dailyRequests: 0,
    resetTime: now + 86400000 // 24 hours
  };

  // Reset daily count if day passed
  if (now > userRecord.resetTime) {
    userRecord.dailyRequests = 0;
    userRecord.resetTime = now + 86400000;
  }

  // Check cooldown
  if (now - userRecord.lastRequestTime < cooldownMs) {
    return {
      allowed: false,
      reason: 'COOLDOWN',
      message: 'Please pause a moment between queries for the best pedagogical experience.'
    };
  }

  // Check daily limit
  if (userRecord.dailyRequests >= maxDaily) {
    return {
      allowed: false,
      reason: 'DAILY_LIMIT_REACHED',
      message: `You have reached your daily AI learning limit (${maxDaily} requests). Your allowance resets tomorrow.`
    };
  }

  // Update records
  userRecord.lastRequestTime = now;
  userRecord.dailyRequests += 1;
  USER_RATE_LIMIT_STORE.set(userId, userRecord);

  return {
    allowed: true,
    remainingToday: maxDaily - userRecord.dailyRequests
  };
}

/**
 * Core AI Orchestrator execution function
 */
export async function executeAIRequest({
  user,
  taskType = 'TUTOR_CHAT',
  prompt = '',
  contextParams = {},
  streamCallback = null,
  config = {},
  onLogUsage = null
}) {
  const correlationId = `req_ai_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const startTime = Date.now();

  try {
    // 1. Authorization & Role Validation
    if (!user) {
      throw new Error('Authentication required to access Arise Tutor AI platform.');
    }

    if (contextParams.targetEntity && !validateAccessAuthorization(user, contextParams.targetEntity)) {
      throw new Error('Unauthorized: You do not have permissions to access learning data for this profile.');
    }

    // 2. Rate Limiting & Abuse Prevention
    const rateCheck = checkUserRateLimit(user.id, user.role, config.rateLimits);
    if (!rateCheck.allowed) {
      return {
        success: false,
        correlationId,
        error: rateCheck.message,
        isRateLimited: true,
        latencyMs: Date.now() - startTime
      };
    }

    // 3. Input Safety & Prompt Injection Check
    const safetyResult = sanitizeAndModerateInput(prompt, user.role);
    if (!safetyResult.safe) {
      return {
        success: false,
        correlationId,
        error: safetyResult.userMessage || 'Your message could not be processed due to content safety policies.',
        isBlocked: true,
        latencyMs: Date.now() - startTime
      };
    }

    // Adjust mode if student asked for direct answers
    const effectiveMode = safetyResult.requiresSocraticGuidance ? 'SOCRATIC' : (contextParams.mode || 'EXPLAIN');

    // 4. Build Pedagogical Context & System Prompt
    const pedagogicalContext = buildPedagogicalContext({
      user,
      student: contextParams.student,
      tuitions: contextParams.tuitions || [],
      classes: contextParams.classes || [],
      objectives: contextParams.objectives || [],
      subject: contextParams.subject,
      topic: contextParams.topic,
      mode: effectiveMode,
      level: contextParams.level || 'STANDARD',
      language: contextParams.language || 'en',
      recentMessages: contextParams.recentMessages || []
    });

    const systemPrompt = buildSystemPrompt(pedagogicalContext);

    // 5. Select Provider and Dispatch
    const provider = createAIProvider(config);
    let providerResponse = null;

    if (taskType === 'QUIZ_GENERATION') {
      providerResponse = await provider.generateQuiz({
        subject: pedagogicalContext.studentProfile.targetSubject,
        grade: pedagogicalContext.studentProfile.grade,
        topic: contextParams.topic || 'General Practice',
        count: contextParams.count || 5,
        difficulty: contextParams.difficulty || 'MEDIUM'
      });
    } else if (taskType === 'FLASHCARD_GENERATION') {
      providerResponse = await provider.generateFlashcards({
        subject: pedagogicalContext.studentProfile.targetSubject,
        topic: contextParams.topic || 'Core Curriculum',
        count: contextParams.count || 4,
        difficulty: contextParams.difficulty || 'MEDIUM'
      });
    } else if (taskType === 'SUMMARY_GENERATION') {
      providerResponse = await provider.generateSummary({
        content: prompt,
        mode: contextParams.summaryMode || 'STANDARD',
        subject: pedagogicalContext.studentProfile.targetSubject
      });
    } else {
      // Default conversational / tutor assistance dispatch
      providerResponse = await provider.generateText({
        prompt: safetyResult.sanitizedText,
        systemPrompt,
        streamCallback,
        mode: effectiveMode,
        language: contextParams.language || 'en',
        temperature: config.temperature || 0.3,
        maxTokens: config.maxOutputTokens || 1200
      });
    }

    // 6. Output Moderation & Validation
    let finalOutput = providerResponse;
    if (providerResponse.text) {
      const outputMod = moderateAIOutput(providerResponse.text);
      if (!outputMod.safe) {
        finalOutput.text = outputMod.sanitizedOutput;
      }
    }

    const latencyMs = Date.now() - startTime;
    const tokens = providerResponse.usage?.totalTokens || 150;
    const estimatedCostPaise = Math.ceil(
      ((providerResponse.usage?.promptTokens || 70) * (config.costPer1kTokensPaise?.input || 12) +
        (providerResponse.usage?.completionTokens || 80) * (config.costPer1kTokensPaise?.output || 48)) / 1000
    );

    // 7. Observability Logging
    const usageRecord = {
      correlationId,
      userId: user.id,
      userRole: user.role,
      taskType,
      provider: provider.name,
      model: config.model || 'mock-tutor-v2',
      latencyMs,
      tokens,
      estimatedCostPaise,
      timestamp: new Date().toISOString(),
      status: 'SUCCESS'
    };

    if (typeof onLogUsage === 'function') {
      onLogUsage(usageRecord);
    }

    return {
      success: true,
      correlationId,
      data: finalOutput,
      latencyMs,
      usage: usageRecord
    };

  } catch (error) {
    const latencyMs = Date.now() - startTime;
    const userSafeMessage = error.message?.includes('timed out')
      ? 'The AI Tutor connection timed out. Please verify your internet connection and try again.'
      : 'The AI Tutor is temporarily unavailable. Your learning records are completely safe. Please try again in a few moments.';

    // Log failure
    if (typeof onLogUsage === 'function' && user) {
      onLogUsage({
        correlationId,
        userId: user.id,
        userRole: user.role,
        taskType,
        provider: config.provider || 'mock',
        latencyMs,
        tokens: 0,
        estimatedCostPaise: 0,
        timestamp: new Date().toISOString(),
        status: 'FAILED',
        error: error.message
      });
    }

    return {
      success: false,
      correlationId,
      error: userSafeMessage,
      latencyMs
    };
  }
}
