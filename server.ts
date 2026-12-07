import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

async function startServer() {
  const app = express();
  app.use(express.json());

  // API endpoint for Gemini ISO & Chromebook Assistant
  app.post('/api/gemini/assist', async (req, res) => {
    try {
      const { prompt, context } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      const systemInstruction = `You are FlashForge AI, an expert systems engineer specializing in Chromebook firmware (MrChromebox / UEFI / RW_LEGACY / Full ROM), Linux distribution ISOs, USB flashing safety, checksum verification (SHA-256), and low-level block storage writing (Chromebook Recovery Utility / dd). Provide clear, precise, authoritative technical advice.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Context: ${JSON.stringify(context || {})}\n\nUser Question: ${prompt}`,
        config: {
          systemInstruction,
        },
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error('Gemini API error:', err);
      res.status(500).json({ error: err.message || 'Internal server error' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
