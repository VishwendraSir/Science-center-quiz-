import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const hasGemini = Boolean(
      process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY.trim() !== '' &&
      process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY'
    );
    res.json({ status: 'ok', aiConfigured: hasGemini });
  });

  app.post('/api/tutor', async (req, res) => {
    const { question, level = 'Intermediate', language = 'en', subject = 'General', mode = 'explain' } = req.body ?? {};
    if (typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Question text is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({ available: false, reason: 'no_api_key' });
      return;
    }

    try {
      const langInstruction =
        language === 'hi'
          ? 'Respond primarily in clear, natural Hindi (Devanagari script) with key NCERT English scientific/math terms in brackets.'
          : 'Respond in clear, encouraging English suitable for a CBSE Class 8 student.';

      const levelInstruction =
        level === 'Basic'
          ? 'Use very simple analogies, short sentences, and foundational steps.'
          : level === 'Advanced'
          ? 'Include Olympiad/HOTS depth, formal NCERT definitions, and rigorous justification.'
          : 'Balance clarity with complete NCERT Class 8 conceptual coverage.';

      const systemInstruction = `You are a dedicated CBSE Class 8 Personal Tutor at "Science Centre Learning Hub" guided by Vishwendra Sir.
Subject focus: ${subject}.
Learning level: ${level}. ${levelInstruction}
${langInstruction}
Mode: ${mode}.
Always structure your answer cleanly with:
1) Direct Concept Explanation (like a real teacher)
2) Step-by-step breakdown (if math/problem)
3) A relatable Daily-Life Example
4) One Hint before full reveal (if mode is hint)
5) Two short Follow-Up Questions to check understanding.
Write math expressions using clean Unicode symbols (×, ÷, ², ³, √, ≠, ≤, ≥) rather than LaTeX $ or $$ delimiters. Never invent fake NCERT chapter numbers.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: question.trim(),
        system_instruction: systemInstruction,
        store: false,
      });

      res.json({
        available: true,
        source: 'gemini',
        answer: interaction.output_text ?? '',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI service error';
      res.status(502).json({ available: false, error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Science Centre Learning Hub running on http://localhost:${PORT}`);
  });
}

startServer();
