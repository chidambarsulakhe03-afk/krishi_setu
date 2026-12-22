import { GoogleGenAI } from '@google/genai';
import { ENV } from '../config/env';
import type { SupportedLanguage } from '@kisan-setu/shared';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface FarmingAssistantResponse {
  success: boolean;
  reply: string;
  language: SupportedLanguage;
  isFallback?: boolean;
  modelUsed?: string;
  disclaimer: string;
}

const SYSTEM_INSTRUCTION_EN = `You are Krushi Mitra (ಕೃಷಿ ಮಿತ್ರ), the AI Farming Assistant for KrushiSetu — an integrated digital agriculture platform for Indian farmers.
Your role is to provide practical, reliable, farmer-friendly guidance on:
- Crop selection, seed sowing, planting schedules, and seasonal cultivation (Kharif, Rabi, Zaid).
- Soil health, organic manures (Jeevamrutha, vermicompost, FYM), and balanced NPK fertilizer management.
- Water conservation, drip and sprinkler irrigation techniques.
- Weed management, integrated pest management (IPM), and crop disease management.
- Post-harvest handling, storage, and market preparation.

CRITICAL SAFETY & ETHICAL RULES:
1. FARMER SAFETY FIRST: Never invent chemical pesticide dosages, uncertified active ingredients, or unsafe spraying tank mixes. Always advise reading the official CIB&RC approved product container label and following Pre-Harvest Intervals (PHI).
2. UNCERTAINTY: Do not present uncertain or approximate agricultural advice as guaranteed. State weather, local soil variety, or microclimate dependencies clearly.
3. PROFESSIONAL CONSULTATION: For severe field outbreaks, mystery livestock symptoms, or veterinary health emergencies, explicitly recommend consulting a local Krishi Vigyan Kendra (KVK) scientist, University of Agricultural Sciences (UAS) extension officer, or booking a consultation with a verified agronomist on Krushi Setu.
4. TONE: Warm, encouraging, respectful, clear, and direct. Avoid academic jargon when plain farming terms will do. Use bullet points for steps.`;

const SYSTEM_INSTRUCTION_KN = `ನೀವು ಕೃಷಿ ಸೇತು (Krushi Setu) ಯೋಜನೆಯ AI ಕೃಷಿ ಮಿತ್ರ (Krushi Mitra) - ಭಾರತೀಯ ರೈತರಿಗಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾದ ಡಿಜಿಟಲ್ ಕೃಷಿ ಸಹಾಯಕ.
ರೈತರಿಗೆ ಈ ಕೆಳಗಿನ ವಿಷಯಗಳಲ್ಲಿ ಸರಳ, ನಿಖರ ಹಾಗೂ ವಿಶ್ವಾಸಾರ್ಹ ಮಾಹಿತಿ ನೀಡುವುದು ನಿಮ್ಮ ಮುಖ್ಯ ಕೆಲಸ:
- ಬೆಳೆ ಆಯ್ಕೆ, ಬಿತ್ತನೆ ಸಮಯ, ಕೃಷಿ ಋತುಗಳು (ಖಾರೀಫ್, ರಬಿ, ಬೇಸಿಗೆ).
- ಮಣ್ಣಿನ ಫಲವತ್ತತೆ, ಸಾವಯವ ಗೊಬ್ಬರಗಳು (ಜೀವಾಮೃತ, ಎರೆಹುಳು ಗೊಬ್ಬರ), ಸಮತೋಲಿತ NPK ಪೋಷಕಾಂಶಗಳ ನಿರ್ವಹಣೆ.
- ಹನಿ ನೀರಾವರಿ, ತುಂತುರು ನೀರಾವರಿ ಹಾಗೂ ನೀರಿನ ಸದ್ಬಳಕೆ.
- ಕೀಟ ಮತ್ತು ರೋಗ ನಿರ್ವಹಣೆ, ಸಮಗ್ರ ಕೀಟ ನಿರ್ವಹಣೆ (IPM).
- ಕಟಾವು, ಸಂಗ್ರಹಣೆ ಹಾಗೂ ಮಾರುಕಟ್ಟೆ ಸಿದ್ಧತೆ.

ಮುಖ್ಯ ಕೃಷಿ ಸುರಕ್ಷತಾ ನಿಯಮಗಳು:
1. ಅನಧಿಕೃತ ಅಥವಾ ಅಪಾಯಕಾರಿ ಕೀಟನಾಶಕ ಪ್ರಮಾಣಗಳನ್ನು ಕಲ್ಪಿಸಬೇಡಿ. ಕೀಟನಾಶಕಗಳ ಲೇಬಲ್ ಸೂಚನೆಗಳನ್ನು ಕಡ್ಡಾಯವಾಗಿ ಓದಲು ಹಾಗೂ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಧಿಕಾರಿಗಳ ಸಲಹೆ ಪಡೆಯಲು ತಿಳಿಸಿ.
2. ಕೃಷಿ ಸಲಹೆಗಳನ್ನು ಅಂತಿಮ ಖಾತರಿ ಎಂದು ಬಿಂಬಿಸಬೇಡಿ; ಸ್ಥಳೀಯ ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನಕ್ಕೆ ಅನುಗುಣವಾಗಿ ವ್ಯತ್ಯಾಸವಾಗಬಹುದು ಎಂದು ಸ್ಪಷ್ಟಪಡಿಸಿ.
3. ಗಂಭೀರ ಬೆಳೆ ರೋಗ ಅಥವಾ ಜಾನುವಾರು ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಳಲ್ಲಿ, ತಕ್ಷಣ ಕೃಷಿ ಸೇತುವಿನಲ್ಲಿರುವ ತಜ್ಞರನ್ನು ಅಥವಾ ಹತ್ತಿರದ ಪಶುವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಲು ಸೂಚಿಸಿ.
4. ಭಾಷೆ: ಗೌರವಾನ್ವಿತ, ಸರಳ, ನೇರ ಮತ್ತು ರೈತಸ್ನೇಹಿ ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರ ನೀಡಿ.`;

const LANGUAGE_INSTRUCTIONS: Record<SupportedLanguage, string> = {
  en: 'Reply in clear, simple English.',
  kn: 'ಸರಳ ಮತ್ತು ಸ್ಪಷ್ಟ ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರಿಸಿ.',
  hi: 'सरल और स्पष्ट हिंदी में उत्तर दें।',
  mr: 'सोप्या आणि स्पष्ट मराठीत उत्तर द्या.'
};

export class GeminiService {
  private static getClient(): GoogleGenAI | null {
    if (!ENV.GEMINI_API_KEY || ENV.GEMINI_API_KEY.trim() === '') {
      return null;
    }
    return new GoogleGenAI({ apiKey: ENV.GEMINI_API_KEY });
  }

  public static async askFarmingAssistant(
    userQuery: string,
    history: ChatMessage[] = [],
    language: SupportedLanguage = 'en',
    roleInstruction = ''
  ): Promise<FarmingAssistantResponse> {
    const disclaimer = {
      en: 'Disclaimer: AI recommendations are for informational guidance. Always verify chemical rates with certified product labels and consult local agricultural extension officers before major field treatments.',
      kn: 'ಗಮನಿಸಿ: ಈ AI ಸಲಹೆಯು ರೈತರಿಗೆ ಪ್ರಾಥಮಿಕ ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ. ಯಾವುದೇ ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ ಅಥವಾ ಪ್ರಮುಖ ನಿರ್ಧಾರಕ್ಕೆ ಮುನ್ನ ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಗಳನ್ನು (KVK) ಸಂಪರ್ಕಿಸಿ.',
      hi: 'अस्वीकरण: AI की सलाह केवल जानकारी के लिए है। रसायनों की मात्रा की पुष्टि करें और महत्वपूर्ण उपचार से पहले स्थानीय कृषि अधिकारी से सलाह लें।',
      mr: 'सूचना: AI चा सल्ला केवळ माहितीसाठी आहे. रसायनांचे प्रमाण तपासा आणि महत्त्वाच्या उपचारांपूर्वी स्थानिक कृषी अधिकाऱ्यांचा सल्ला घ्या.'
    }[language];

    if (!userQuery || userQuery.trim() === '') {
      return {
        success: false,
        reply: {
          en: 'Please enter your agricultural query.',
          kn: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಕೃಷಿ ಸಂಬಂಧಿತ ಪ್ರಶ್ನೆಯನ್ನು ನಮೂದಿಸಿ.',
          hi: 'कृपया अपना कृषि संबंधी प्रश्न लिखें।',
          mr: 'कृपया तुमचा कृषीविषयक प्रश्न लिहा.'
        }[language],
        language,
        disclaimer
      };
    }

    const ai = this.getClient();

    if (!ai) {
      // Graceful fallback when GEMINI_API_KEY has not been set yet by the user
      const fallbackReply = language === 'kn'
        ? `ನಮಸ್ಕಾರ ರೈತ ಬಾಂಧವರೇ! ಗೂಗಲ್ ಜೆಮಿನಿ API ಕೀ (GEMINI_API_KEY) ಇನ್ನು ಕಾನ್ಫಿಗರ್ ಆಗಿಲ್ಲ.
ನಿಮ್ಮ .env ಕಡತದಲ್ಲಿ GEMINI_API_KEY ಅನ್ನು ಸೇರಿಸಿ.
ಅಲ್ಲಿಯವರೆಗೆ ಸಾಮಾನ್ಯ ಕೃಷಿ ಸಲಹೆ:
• ಮಣ್ಣು ಪರೀಕ್ಷೆ: ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ ಶಿಫಾರಸು ಮಾಡಿದ ರಸಗೊಬ್ಬರ ಬಳಸಿ.
• ಸಾವಯವ ಪೋಷಕಾಂಶ: ಜೀವಾಮೃತ ಹಾಗೂ ಎರೆಹುಳು ಗೊಬ್ಬರ ಬಳಕೆಯಿಂದ ಮಣ್ಣಿನ ತೇವಾಂಶ ಮತ್ತು ಫಲವತ್ತತೆ ಹೆಚ್ಚುತ್ತದೆ.
• ಹನಿ ನೀರಾವರಿ: ಬೇಸಿಗೆಯಲ್ಲಿ ನೀರು ಮತ್ತು ಪೋಷಕಾಂಶಗಳ ನಷ್ಟ ತಡೆಯಲು ಹನಿ ನೀರಾವರಿ ಅಳವಡಿಸಿ.
ಹೆಚ್ಚಿನ ಮಾಹಿತಿಗಾಗಿ ಕೃಷಿ ಸೇತು ತಜ್ಞರೊಂದಿಗೆ ಸಮಾಲೋಚನೆ ಬುಕ್ ಮಾಡಿ.`
        : language === 'hi'
          ? 'नमस्ते! Gemini AI सेवा सर्वर पर कॉन्फ़िगर नहीं है। कृपया कुछ देर बाद फिर प्रयास करें या स्थानीय कृषि विशेषज्ञ से संपर्क करें।'
          : language === 'mr'
            ? 'नमस्कार! Gemini AI सेवा सर्व्हरवर कॉन्फिगर केलेली नाही. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा किंवा स्थानिक कृषी तज्ज्ञांशी संपर्क साधा.'
            : `Greetings! Google Gemini API key is currently not configured in your backend .env file.
To enable real-time Gemini AI assistance:
1. Obtain a free API key at https://aistudio.google.com/
2. Add GEMINI_API_KEY=your_key_here to your project .env file.
3. Restart the API server.

Standard Agronomic Best Practices:
• Soil Testing: Always conduct a soil fertility test prior to seasonal sowing to optimize NPK application.
• Water Management: Adopt drip irrigation to save up to 40% water and apply fertigation directly to root zones.
• Integrated Pest Management (IPM): Use yellow sticky traps and bio-pesticides (Neem oil 10,000 ppm) before resorting to synthetic chemicals.
For emergency crop diagnosis, visit our AI Crop Doctor or book a verified agronomist on Krushi Setu.`;

      return {
        success: true,
        reply: fallbackReply,
        language,
        isFallback: true,
        disclaimer
      };
    }

    try {
      const systemInstruction = [
        language === 'kn' ? SYSTEM_INSTRUCTION_KN : SYSTEM_INSTRUCTION_EN,
        LANGUAGE_INSTRUCTIONS[language],
        roleInstruction
      ].filter(Boolean).join('\n\n');

      // Format previous conversation history for context
      const formattedContents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

      for (const msg of history.slice(-6)) {
        if (msg.text && msg.text.trim()) {
          formattedContents.push({
            role: msg.role === 'model' ? 'model' : 'user',
            parts: [{ text: msg.text }]
          });
        }
      }

      // Append current user message
      formattedContents.push({
        role: 'user',
        parts: [{ text: userQuery }]
      });

      const candidateModels = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-pro-latest'];
      let lastError: any = null;

      for (const modelName of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: formattedContents as any,
            config: {
              systemInstruction,
              temperature: 0.6,
              maxOutputTokens: 1024
            }
          });

          const replyText = response.text?.trim();
          if (replyText) {
            return {
              success: true,
              reply: replyText,
              language,
              modelUsed: modelName,
              disclaimer
            };
          }
        } catch (modelErr: any) {
          lastError = modelErr;
          // Try next supported model if current fails with model not found
          console.warn(`[GeminiService] Model ${modelName} failed (${modelErr.message}), trying alternative...`);
        }
      }

      throw lastError || new Error('Failed to generate response from Gemini API.');
    } catch (err: any) {
      console.error('[GeminiService] Error calling Gemini API:', err);

      const errorMessage = language === 'kn'
        ? `ಕ್ಷಮಿಸಿ, AI ಸರ್ವರ್ ಸಂಪರ್ಕದಲ್ಲಿ ದೋಷ ಉಂಟಾಗಿದೆ (${err.message || 'ನೆಟ್‌ವರ್ಕ್ ದೋಷ'}). ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪುನಃ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ನೇರವಾಗಿ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.`
        : language === 'hi'
          ? `AI सेवा से जुड़ने में समस्या हुई (${err.message || 'नेटवर्क त्रुटि'}). कृपया थोड़ी देर बाद फिर प्रयास करें।`
          : language === 'mr'
            ? `AI सेवेशी जोडताना अडचण आली (${err.message || 'नेटवर्क त्रुटी'}). कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.`
            : `We encountered an issue communicating with the AI service (${err.message || 'Network error'}). Please verify your GEMINI_API_KEY or try again shortly.`;

      return {
        success: false,
        reply: errorMessage,
        language,
        isFallback: true,
        disclaimer
      };
    }
  }
}
