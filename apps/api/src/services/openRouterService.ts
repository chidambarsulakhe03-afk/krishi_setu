import { ENV } from '../config/env';
import type { ChatMessage } from './geminiService';
import type { SupportedLanguage } from '@kisan-setu/shared';

export interface FarmingAssistantResponse {
  success: boolean;
  reply: string;
  language: SupportedLanguage;
  isFallback?: boolean;
  modelUsed?: string;
  disclaimer: string;
}

const SYSTEM_INSTRUCTION_EN = `You are Krushi Mitra, the AI Farming Assistant for KrushiSetu.
Provide practical, farmer-friendly guidance on crop selection, soil health, irrigation, pest management, crop disease management, and post-harvest handling.
Never invent chemical pesticide dosages or unsafe tank mixes. Recommend following approved product labels and local KVK/agricultural officer advice.
Assume the farmer is in India unless they specify otherwise. Interpret winter wheat as Rabi wheat grown in India.
For fertilizer advice, prioritize soil testing and local state agriculture university/KVK recommendations. Do not invent exact fertilizer rates, nutrient percentages, or unsupported crop-stage recommendations.
State local soil, weather, and microclimate dependencies clearly, and ask for the farmer's district or soil-test results when needed.`;

const SYSTEM_INSTRUCTION_KN = `ನೀವು ಕೃಷಿ ಸೇತು ಯೋಜನೆಯ AI ಕೃಷಿ ಮಿತ್ರ. ರೈತರಿಗೆ ಬೆಳೆ ಆಯ್ಕೆ, ಮಣ್ಣು, ನೀರಾವರಿ, ಕೀಟ ನಿರ್ವಹಣೆ, ರೋಗ ನಿರ್ವಹಣೆ ಮತ್ತು ಸಾಗಣೆದ ಬಳಿಕದ ನಿರ್ವಹಣೆಯಲ್ಲಿ ಸರಳ ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹ ಮಾರ್ಗದರ್ಶನ ನೀಡಿ.
ಅನಧಿಕೃತ ಕೀಟನಾಶಕ ಪ್ರಮಾಣಗಳನ್ನು ಕಲ್ಪಿಸಬೇಡಿ. ಲೇಬಲ್ ಸೂಚನೆಗಳು ಮತ್ತು ಸ್ಥಳೀಯ KVK ಅಧಿಕಾರಿಗಳ ಸಲಹೆ ಅನುಸರಿಸಲು ತಿಳಿಸಿ.`;

const LANGUAGE_INSTRUCTIONS: Record<SupportedLanguage, string> = {
  en: 'Reply in clear, simple English.',
  kn: 'ಸರಳ ಮತ್ತು ಸ್ಪಷ್ಟ ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರಿಸಿ.',
  hi: 'सरल और स्पष्ट हिंदी में उत्तर दें।',
  mr: 'सोप्या आणि स्पष्ट मराठीत उत्तर द्या.'
};

export class OpenRouterService {
  public static async askFarmingAssistant(
    userQuery: string,
    history: ChatMessage[] = [],
    language: SupportedLanguage = 'en',
    roleInstruction = ''
  ): Promise<FarmingAssistantResponse> {
    const disclaimer = {
      en: 'Disclaimer: AI recommendations are for informational guidance. Always verify chemical rates with certified product labels and consult local agricultural extension officers before major field treatments.',
      kn: 'ಗಮನಿಸಿ: ಈ AI ಸಲಹೆಯು ಪ್ರಾಥಮಿಕ ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ. ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ ಅಥವಾ ಪ್ರಮುಖ ನಿರ್ಧಾರಕ್ಕೆ ಮುನ್ನ ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ.',
      hi: 'अस्वीकरण: AI की सलाह केवल जानकारी के लिए है। रसायनों की मात्रा की पुष्टि करें और महत्वपूर्ण उपचार से पहले स्थानीय कृषि अधिकारी से सलाह लें।',
      mr: 'सूचना: AI चा सल्ला केवळ माहितीसाठी आहे. रसायनांचे प्रमाण तपासा आणि महत्त्वाच्या उपचारांपूर्वी स्थानिक कृषी अधिकाऱ्यांचा सल्ला घ्या.'
    }[language];

    if (!userQuery.trim()) {
      return {
        success: false,
        reply: {
          en: 'Please enter your agricultural query.',
          kn: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಯನ್ನು ನಮೂದಿಸಿ.',
          hi: 'कृपया अपना कृषि संबंधी प्रश्न लिखें।',
          mr: 'कृपया तुमचा कृषीविषयक प्रश्न लिहा.'
        }[language],
        language,
        disclaimer
      };
    }

    if (!ENV.OPENROUTER_API_KEY) {
      return {
        success: true,
        reply: {
          en: 'OPENROUTER_API_KEY is not configured. Add your OpenRouter API key to the project .env file and restart the API server.',
          kn: 'OPENROUTER_API_KEY .env ಫೈಲಿನಲ್ಲಿ ಇನ್ನೂ ಸಂರಚಿಸಲಾಗಿಲ್ಲ. API ಕೀ ಸೇರಿಸಿ ಮತ್ತು API ಸರ್ವರ್ ಮರುಪ್ರಾರಂಭಿಸಿ.',
          hi: 'OpenRouter API कुंजी कॉन्फ़िगर नहीं है। प्रोजेक्ट की .env फ़ाइल में कुंजी जोड़कर API सर्वर पुनः शुरू करें।',
          mr: 'OpenRouter API key कॉन्फिगर केलेली नाही. प्रोजेक्टच्या .env फाइलमध्ये key जोडा आणि API सर्व्हर पुन्हा सुरू करा.'
        }[language],
        language,
        isFallback: true,
        disclaimer
      };
    }

    const messages = [
      {
        role: 'system',
        content: [
          language === 'kn' ? SYSTEM_INSTRUCTION_KN : SYSTEM_INSTRUCTION_EN,
          LANGUAGE_INSTRUCTIONS[language],
          roleInstruction
        ]
          .filter(Boolean)
          .join('\n\n')
      },
      ...history.slice(-6).map((message) => ({
        role: message.role === 'model' ? 'assistant' : 'user',
        content: message.text
      })),
      { role: 'user', content: userQuery }
    ];

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);

    // A configured free model can return no text even when the request succeeds.
    const fallbackModels = ['openrouter/free', ENV.OPENROUTER_MODEL]
      .filter((model, index, models) => model && models.indexOf(model) === index);

    try {
      let lastError: Error | null = null;
      for (const model of fallbackModels) {
        try {
          const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${ENV.OPENROUTER_API_KEY}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model,
              messages,
              temperature: 0.6,
              max_tokens: 1024
            }),
            signal: controller.signal
          });

          const body = await response.json() as any;
          if (!response.ok) {
            lastError = new Error(`OpenRouter HTTP ${response.status}: ${body?.error?.message || 'Request rejected'}`);
            continue;
          }

          const content = body?.choices?.[0]?.message?.content;
          const reply = typeof content === 'string'
            ? content.trim()
            : Array.isArray(content)
              ? content.map((part: any) => typeof part?.text === 'string' ? part.text : '').join('\n').trim()
              : '';
          if (reply) {
            return {
              success: true,
              reply,
              language,
              modelUsed: body.model || model,
              disclaimer
            };
          }

          lastError = new Error(`OpenRouter model ${body?.model || model} returned an empty response`);
        } catch (error: any) {
          lastError = error;
          if (controller.signal.aborted) break;
        }
      }
      throw lastError || new Error('OpenRouter returned an empty response');
    } catch (error: any) {
      console.error('[OpenRouterService] Error calling OpenRouter:', error);
      if (/\bwheat\b/i.test(userQuery) && /\bfertili[sz]er\b/i.test(userQuery)) {
        return {
          success: true,
          reply: 'For winter (Rabi) wheat, use your soil-test recommendation as the guide. At sowing, apply a phosphorus source such as DAP or SSP and part of the nitrogen; top-dress the remaining nitrogen in splits around the first irrigation/crown-root stage and tillering. Apply potassium only if your soil test or local recommendation calls for it. Exact rates depend on your soil, variety, sowing date, and irrigation, so confirm them with your local KVK or agriculture officer.',
          language,
          isFallback: true,
          modelUsed: 'local-guidance',
          disclaimer
        };
      }

      const isRateLimited = error.message?.includes('429') || error.message?.toLowerCase().includes('rate');
      return {
        success: false,
        reply: {
          en: isRateLimited
            ? 'OpenRouter reached a rate or usage limit. Please wait briefly and try again.'
            : `We encountered an issue communicating with the AI service (${error.message || 'Network error'}). Please verify your OPENROUTER_API_KEY or try again shortly.`,
          kn: isRateLimited
            ? 'OpenRouter ದಿನಚರಿ ಅಥವಾ ದರದ ಮಿತಿಯನ್ನು ತಲುಪಿದೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : `AI ಸರ್ವರ್ ಸಂಪರ್ಕದಲ್ಲಿ ದೋಷ ಉಂಟಾಗಿದೆ (${error.message || 'ನೆಟ್‌ವರ್ಕ್ ದೋಷ'}).`,
          hi: isRateLimited
            ? 'OpenRouter की उपयोग सीमा पूरी हो गई है। कृपया थोड़ी देर बाद फिर प्रयास करें।'
            : `AI सेवा से जुड़ने में समस्या हुई (${error.message || 'नेटवर्क त्रुटि'}). कृपया कुछ देर बाद फिर प्रयास करें।`,
          mr: isRateLimited
            ? 'OpenRouter ची वापर मर्यादा पूर्ण झाली आहे. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.'
            : `AI सेवेशी जोडताना अडचण आली (${error.message || 'नेटवर्क त्रुटी'}). कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.`
        }[language],
        language,
        isFallback: true,
        disclaimer
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}
