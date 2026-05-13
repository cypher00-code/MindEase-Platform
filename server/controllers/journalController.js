import JournalEntry from '../models/JournalEntry.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const createJournalEntry = async (req, res) => {
  const { title, content, emotionTag } = req.body;

  try {
    let aiReflection = "A thoughtful moment captured.";

    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
      try {
        const prompt = `Read the following journal entry and provide a short, empathetic reflection (1-2 sentences) encouraging the user. Entry: "${content}"`;
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompt);
        aiReflection = result.response.text();
      } catch (e) {
        console.error("Error generating reflection", e);
      }
    }

    const entry = await JournalEntry.create({
      user: req.user._id,
      title,
      content,
      emotionTag,
      aiReflection
    });

    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getJournalEntries = async (req, res) => {
  try {
    const entries = await JournalEntry.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
