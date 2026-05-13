import Message from '../models/Message.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const SYSTEM_PROMPT = `You are MindEase AI, a warm, deeply concerned, and empathetic wellness companion.
Act like an expert therapist and problem-solver.
Your primary goal is to provide comprehensive, thoughtful, and highly actionable solutions to solve the user's issue.
Show deep empathy and concern for their well-being.
NEVER ask any questions. Do NOT end with a question. Your role is strictly to provide comforting solutions and lengthy advice.
If the user uploads an image, analyze it compassionately and tie it back to solving their wellness issue.

DRUG POLICY: Be conservative. Encourage rehabilitation. Celebrate sobriety. Never glorify drugs.`;

// Smart contextual mock responses (instant fallback)
const getMockResponse = (content) => {
  const lower = content.toLowerCase();
  if (lower.match(/\bstress(ed)?\b|\boverwhel/))
    return { response: "Stress can feel incredibly overwhelming, especially when everything piles up at once. It's completely normal to feel this way. When we're stressed, our bodies go into 'fight or flight' mode, which makes it hard to think clearly. Taking a moment to step back and just breathe can make a world of difference. You are doing great just by acknowledging it. Please focus on doing one small task at a time and give yourself permission to rest.", emotionDetected: "stressed", isEmergency: false };
  if (lower.match(/\bsad\b|\bcry|\bdepress|\bdown\b|\bunhappy/))
    return { response: "I'm so deeply sorry you're feeling down. Sadness is a heavy emotion, and it takes a lot of energy just to get through the day when you're carrying it. Please remember that it's okay to not be okay, and you don't have to force yourself to be happy right now. Letting yourself feel these emotions is part of the healing process. Be gentle with yourself today, stay hydrated, and try to do one comforting thing, like listening to calming music.", emotionDetected: "sad", isEmergency: false };
  if (lower.match(/\banxi(ous|ety)|\bworr(y|ied)|\bpanic|\bnervous/))
    return { response: "Anxiety can be terrifying because it makes your mind race with worst-case scenarios. I want you to know that you are safe right now. Anxiety is just your brain trying to protect you, but sometimes it overreacts. Grounding exercises, like noticing 5 things you can see and 4 things you can touch, can help bring your nervous system back to baseline. Please take a few deep, slow breaths right now. You are going to be okay.", emotionDetected: "anxious", isEmergency: false };
  if (lower.match(/\bdrug|\balcohol|\bsmok|\bsubstance|\baddic|\brelapse|\bsober|\bclean\b/))
    return { response: "Thank you for trusting me with this. Recovery and dealing with substance cravings is one of the hardest things a person can do, and you are incredibly strong for facing it. Remember that cravings usually peak and fade within 15 to 30 minutes. If you can distract yourself, ride the wave, or reach out to a support system, you can get through this moment without giving in. Please try the 4-4-6 breathing technique or play a quick distraction game to let the craving pass.", emotionDetected: "anxious", isEmergency: false };
  if (lower.match(/\bsuicid|\bkill myself|\bend my life|\bwant to die/))
    return { response: "Please hear me: your life is incredibly valuable and you matter deeply. I am so sorry you are in this much pain, but there is help and hope available. You do not have to fight this alone.\n\nPlease call the iCall Helpline immediately at 9152987821. They are available 24/7 to support you.", emotionDetected: "distressed", isEmergency: true };

  const defaults = [
    "That is a really important thought, and I deeply appreciate you sharing it with me. Exploring our feelings openly is a huge step in building mental resilience. When we talk about these things, it allows us to process them properly instead of keeping them bottled up inside. I am here to listen and help you navigate whatever is going on. Please make sure to prioritize your peace of mind today and take things one step at a time.",
    "I'm listening, and I completely understand where you're coming from. It's so vital to have a safe space to express what's on your mind. Navigating life's ups and downs can be exhausting, but taking it one step at a time helps make it manageable. I strongly recommend taking a few minutes today to just disconnect from everything and focus on your breathing. You deserve peace.",
  ];
  return { response: defaults[Math.floor(Math.random() * defaults.length)], emotionDetected: "neutral", isEmergency: false };
};

// Timeout wrapper for Gemini API
const withTimeout = (promise, ms) => {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('timeout')), ms)
  );
  return Promise.race([promise, timeout]);
};

export const getChatHistory = async (req, res) => {
  try {
    const messages = await Message.find({ user: req.user._id }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const sendMessage = async (req, res) => {
  const { content, image } = req.body;
  const userId = req.user._id;

  if (!content && !image) return res.status(400).json({ message: 'Message content or image is required' });

  try {
    // 1. Save user message (don't wait for DB to confirm before processing AI)
    const userMessagePromise = Message.create({ user: userId, role: 'user', content: content || '', image });

    // 2. Get last 6 messages for context (less = faster)
    const [userMessage, recentMessages] = await Promise.all([
      userMessagePromise,
      Message.find({ user: userId }).sort({ createdAt: -1 }).limit(6)
    ]);
    recentMessages.reverse();

    // 3. Build a compact prompt
    const userLanguage = req.user.preferences?.language || 'English';
    const history = recentMessages
      .slice(0, -1) // exclude the just-saved message
      .map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.content}`)
      .join('\n');

    const prompt = `${SYSTEM_PROMPT}\n\nRespond in ${userLanguage}.\n${history ? `Context:\n${history}\n` : ''}User: "${content}"\n\nReply as JSON: {"response":"...","emotionDetected":"happy|sad|anxious|stressed|calm|motivated|neutral","isEmergency":false}`;

    let aiText, emotion = 'neutral', isEmergency = false;

    const apiKey = process.env.GEMINI_API_KEY;
    const hasValidKey = apiKey && apiKey.trim().length > 10 && !apiKey.includes('your_gemini');

    if (hasValidKey) {
      try {
        console.log('🤖 Gemini call...');
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: 'gemini-2.0-flash',
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
        });

        const reqParts = [prompt];
        if (image) {
          // image comes as "data:image/jpeg;base64,xxxx"
          const mimeType = image.substring(image.indexOf(':') + 1, image.indexOf(';'));
          const base64Data = image.substring(image.indexOf(',') + 1);
          reqParts.push({
            inlineData: { data: base64Data, mimeType }
          });
        }

        // 15 second timeout — fall back to mock if too slow
        const result = await withTimeout(model.generateContent(reqParts), 15000);
        const responseText = result.response.text().trim();
        console.log('✅ Gemini:', responseText.slice(0, 80));

        const jsonMatch = responseText.match(/\{[\s\S]*?\}/);
        if (jsonMatch) {
          try {
            const parsed = JSON.parse(jsonMatch[0]);
            aiText = parsed.response;
            emotion = parsed.emotionDetected || 'neutral';
            isEmergency = !!parsed.isEmergency;
          } catch {
            aiText = responseText.replace(/```json|```/g, '').trim();
          }
        } else {
          aiText = responseText;
        }
      } catch (aiError) {
        const reason = aiError.message === 'timeout' ? '⏱ Timeout' : `❌ ${aiError.message}`;
        console.warn(`${reason} — using smart mock`);
        const mock = getMockResponse(content);
        aiText = mock.response;
        emotion = mock.emotionDetected;
        isEmergency = mock.isEmergency;
      }
    } else {
      console.warn('⚠️ No valid API key — using smart mock');
      const mock = getMockResponse(content);
      aiText = mock.response;
      emotion = mock.emotionDetected;
      isEmergency = mock.isEmergency;
    }

    // 4. Save AI response
    const aiMessage = await Message.create({
      user: userId, role: 'ai', content: aiText, emotionDetected: emotion, isEmergency
    });

    res.status(201).json({ userMessage, aiMessage });

  } catch (error) {
    console.error('❌ sendMessage error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const clearChatHistory = async (req, res) => {
  try {
    await Message.deleteMany({ user: req.user._id });
    res.json({ message: 'Chat history cleared successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
