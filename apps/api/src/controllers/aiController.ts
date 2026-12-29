import { Request, Response } from 'express';
import { OpenRouterService } from '../services/openRouterService';
import { GeminiService, ChatMessage } from '../services/geminiService';
import { ENV } from '../config/env';
import type { SupportedLanguage } from '@kisan-setu/shared';

export const handleFarmingAssistantChat = async (req: Request, res: Response): Promise<void> => {
  try {
    const { query, message, history, language, role } = req.body;
    const userQuery = (query || message || '').trim();

    if (!userQuery) {
      res.status(400).json({
        success: false,
        error: 'A query or question string is required.',
        code: 'MISSING_QUERY'
      });
      return;
    }

    if (userQuery.length > 1500) {
      res.status(400).json({
        success: false,
        error: 'Query is too long. Please restrict your question to under 1,500 characters.',
        code: 'QUERY_TOO_LONG'
      });
      return;
    }

    const supportedLanguages: SupportedLanguage[] = ['en', 'kn', 'hi', 'mr'];
    const selectedLanguage: SupportedLanguage = supportedLanguages.includes(language) ? language : 'en';
    const roleInstructions: Record<string, string> = {
      farmer: 'The user is a farmer. Focus on practical crop, livestock, farm management, weather, and scheme guidance.',
      buyer: 'The user is a wholesale agricultural buyer. Focus on sourcing crops, interpreting grades and quality, comparing offers, mandi workflows, logistics, and storage. Never claim to know live prices; direct the user to the app mandi rates for current data.',
      seller: 'The user is an agricultural supplier or equipment provider. Focus on product listings, pricing strategy, inventory, customer orders, equipment bookings, and delivery workflows.',
      expert: 'The user is an agricultural or veterinary professional. Provide concise, evidence-aware technical references, state uncertainty, and do not replace professional examination or official guidance.',
      admin: 'The user is a platform administrator. Help with general platform workflows and agriculture context, but do not claim access to private account data or administrative systems.'
    };
    if (role !== undefined && (typeof role !== 'string' || !roleInstructions[role])) {
      res.status(400).json({
        success: false,
        error: 'Unsupported assistant role.',
        code: 'INVALID_ASSISTANT_ROLE'
      });
      return;
    }
    const roleInstruction = roleInstructions[role || 'farmer'];

    // Validate and sanitize history
    const sanitizedHistory: ChatMessage[] = [];
    if (Array.isArray(history)) {
      for (const item of history.slice(-10)) {
        if (item && typeof item.text === 'string' && (item.role === 'user' || item.role === 'model')) {
          sanitizedHistory.push({
            role: item.role,
            text: item.text.slice(0, 1500)
          });
        }
      }
    }

    let assistantResult = ENV.OPENROUTER_API_KEY
      ? await OpenRouterService.askFarmingAssistant(
        userQuery,
        sanitizedHistory,
        selectedLanguage,
        roleInstruction
      )
      : await GeminiService.askFarmingAssistant(
        userQuery,
        sanitizedHistory,
        selectedLanguage,
        roleInstruction
      );

    // OpenRouter model availability can change even while a model remains
    // configured. Keep chat usable by falling back to Gemini when that happens.
    if (ENV.OPENROUTER_API_KEY && !assistantResult.success) {
      const fallbackResult = await GeminiService.askFarmingAssistant(
        userQuery,
        sanitizedHistory,
        selectedLanguage,
        roleInstruction
      );
      if (fallbackResult.success) {
        assistantResult = {
          ...fallbackResult,
          isFallback: true,
          modelUsed: fallbackResult.modelUsed || 'gemini-fallback'
        };
      }
    }

    res.status(200).json({
      success: true,
      data: {
        ...assistantResult,
        answer: assistantResult.reply
      }
    });
  } catch (error: any) {
    console.error('[AIController] Error handling chat:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error while processing agricultural question.',
      code: 'AI_CHAT_ERROR'
    });
  }
};

export const getAIStatus = async (_req: Request, res: Response): Promise<void> => {
  const isGeminiConfigured = Boolean(ENV.GEMINI_API_KEY && ENV.GEMINI_API_KEY.trim().length > 5);
  const isOpenRouterConfigured = Boolean(ENV.OPENROUTER_API_KEY && ENV.OPENROUTER_API_KEY.trim().length > 5);

  res.status(200).json({
    success: true,
    data: {
      provider: isOpenRouterConfigured ? 'OpenRouter' : 'Gemini',
      fallbackProvider: isOpenRouterConfigured ? 'Gemini' : undefined,
      geminiConfigured: isGeminiConfigured,
      openRouterConfigured: isOpenRouterConfigured,
      supportedLanguages: ['en', 'kn', 'hi', 'mr'],
      modelsSupported: [ENV.OPENROUTER_MODEL],
      purpose: 'Agro-Advisory & Intelligent Farming Assistant'
    }
  });
};
