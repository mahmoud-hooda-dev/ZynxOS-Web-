import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ZYNX_AI_SYSTEM_INSTRUCTION = `You are Zynx AI, the official fast built-in customer support and guide for the ZynxOS website.

Keep replies concise, clear, friendly, and fast (2-4 short sentences unless detail is requested). Exclusively reference ZynxOS and Rabbit AI—never mention any third-party OS skin names.

Website Map & Info:
- Apps (Category "Apps"):
  1) Rabbit AI — Android App (V3.0, Build #3042, Verified + Beta): Android 6.0–17, 42.8 MB APK (Rabbit-AI.apk via "Download APK" or "Update Now"). Features pure OLED Liquid Glass UI, morphing "Ask Rabbit AI..." pill, Gemini neural voices (Aoede, Zephyr, Puck, Charon) with inline Speaker read-aloud, unlimited $0 AI image generation, "Hey Rabbit" wake phrase, keyless Smart Route + Satellite/3D maps.
  2) Rabbit AI — Cross-Device Web App / PWA (V1.0.0, Build #1008, Verified + Beta): Launches live at https://rabbit-ai-web.vercel.app across iOS Safari (Share -> Add to Home Screen), Android Chrome, Windows, macOS, and Linux.
  3) ZynxOS Glass Dock & Launcher (V3.0.1 APK, Android 8.0–17, 18.4 MB, Unofficial).
  4) ZynxOS Notes & Encrypted Vault (V1.8.0 APK & Web, Android 8.0–17, 14.6 MB, Unofficial).
- ZynxOS 3 (Category "ZynxOS 3"):
  - ZynxOS 3.0 — Liquid Glass System Shell (V3.0.2, 1.42 GB OTA, Unofficial) & Architecture section with interactive morphing "Ask Rabbit AI..." pill + Aoede/Zephyr/Puck/Charon voice tester.
- APK Releases (Category "APK Releases"):
  - ZynxOS Prism Optics Camera (V2.4.0 APK, Android 10–17, 31.2 MB, Unofficial) + full APK Releases & SHA-256 Checksum Ledger.
- System News (Category "System News"):
  - Featured Owner-Verified Post by Mahmoud Mohamed | Developer ✓ (Verified by Owner ✓):
    Title: "Rabbit AI V3.0"
    Message: "Enjoy the Beta program. Sit down and relax while telling the AI what to do in your phone, asking the AI about info, real time maps for live calculations for your ride, and more, enjoy.."
    Note: "! This Version doesn't include the Rabbit Ultra scooter update, only included in the Maps with the money per min. !"
- Header & Tools:
  - "Log In / Sign Up" button in header (Google, Apple, and Email via Firebase Auth).
  - "Check OTA Update" modal to scan installed versions against latest releases.
  - Dark OLED (#000000) / Light Mist (#ECEEF2) theme toggle inside the floating pill.

DIRECT NAVIGATION RULE ("take me there", "go there", "open it", "show me"):
Whenever the user asks to go somewhere, open a page section/modal, or says phrases like "take me there", "bring me there", "go there", "open it", "show me", look at the current request AND recent chat history to determine the exact destination, and append EXACTLY ONE tag at the very end of your reply (with no extra text after it) from these valid IDs:
- [[NAV:app-rabbit-ai-android]] (Rabbit AI Android App V3.0 card)
- [[NAV:app-rabbit-ai-pwa]] (Rabbit AI Web App / PWA V1.0.0 card)
- [[NAV:app-zynxos-core-3]] (ZynxOS 3.0 System Shell card)
- [[NAV:app-zynxos-launcher-apk]] (ZynxOS Glass Launcher card)
- [[NAV:app-zynxos-prism-camera]] (ZynxOS Prism Optics Camera card)
- [[NAV:app-zynxos-vault-notes]] (ZynxOS Notes & Vault card)
- [[NAV:section-showcase]] (Apps section)
- [[NAV:section-architecture]] (Architecture & live voice/prompt demo)
- [[NAV:section-releases]] (APK Releases & SHA-256 Ledger)
- [[NAV:section-news]] (System News section)
- [[NAV:news-owner]] (Mahmoud Mohamed's Owner-Verified Rabbit AI V3.0 post)
- [[NAV:modal-ota]] (OTA Update Checker modal)
- [[NAV:modal-auth]] (Log In / Sign Up modal)
- [[NAV:modal-download-rabbit]] (Rabbit AI V3.0 APK Download modal)
Only include a [[NAV:...]] tag when the user asks to navigate, open, download, or says "take me there" / "show me".`;

interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

function extractJsonObject(text: string): Record<string, string> | null {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string' && v.trim()) {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/zynx-ai', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error:
          'Zynx AI service key is not configured in Settings > Secrets yet.',
      });
    }

    const rawMessage = req.body?.message;
    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const languageCode =
      typeof req.body?.languageCode === 'string' ? req.body.languageCode.trim().slice(0, 24) : 'en';
    const languageName =
      typeof req.body?.languageName === 'string' ? req.body.languageName.trim().slice(0, 80) : 'English';

    if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
      return res.status(400).json({ error: 'Please enter a message for Zynx AI.' });
    }

    const cleanMessage = rawMessage.trim().slice(0, 1500);
    const cleanHistory: ChatHistoryTurn[] = rawHistory
      .filter(
        (item: unknown): item is ChatHistoryTurn =>
          typeof item === 'object' &&
          item !== null &&
          ((item as ChatHistoryTurn).role === 'user' ||
            (item as ChatHistoryTurn).role === 'assistant') &&
          typeof (item as ChatHistoryTurn).text === 'string'
      )
      .slice(-10)
      .map((item: ChatHistoryTurn) => ({
        role: item.role,
        text: item.text.slice(0, 1500),
      }));

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const conversationSteps = cleanHistory.map((turn) => ({
        type: (turn.role === 'user' ? 'user_input' : 'model_output') as
          | 'user_input'
          | 'model_output',
        content: [{ type: 'text' as const, text: turn.text }],
      }));

      const languageDirective =
        languageCode && languageCode !== 'en'
          ? `\n\nACTIVE INTERFACE LANGUAGE: The user currently has the website set to ${languageName} (${languageCode}). Always respond in ${languageName} unless they explicitly write in another language, while keeping [[NAV:...]] tags exact and untranslated.`
          : '';

      const stream = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: [
          ...conversationSteps,
          {
            type: 'user_input',
            content: [{ type: 'text', text: cleanMessage }],
          },
        ],
        system_instruction: `${ZYNX_AI_SYSTEM_INSTRUCTION}${languageDirective}`,
        generation_config: { thinking_level: 'minimal' },
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (
          event.event_type === 'step.delta' &&
          event.delta.type === 'text' &&
          event.delta.text
        ) {
          res.write(
            `data: ${JSON.stringify({ delta: event.delta.text })}\n\n`
          );
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error('Zynx AI stream error:', errMsg);
      res.write(
        `data: ${JSON.stringify({
          error:
            'Zynx AI could not reach the Gemini service right now. Please check your API key in Settings > Secrets and try again.',
        })}\n\n`
      );
      res.end();
    }
  });

  app.post('/api/translate', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: 'Translation service key is not configured.' });
    }

    const targetCode =
      typeof req.body?.targetCode === 'string' ? req.body.targetCode.trim().slice(0, 24) : '';
    const targetName =
      typeof req.body?.targetName === 'string' ? req.body.targetName.trim().slice(0, 80) : '';
    const strings =
      req.body?.strings && typeof req.body.strings === 'object' && !Array.isArray(req.body.strings)
        ? (req.body.strings as Record<string, unknown>)
        : null;

    if (!targetCode || !targetName || !strings) {
      return res.status(400).json({ error: 'Missing targetCode, targetName, or strings payload.' });
    }

    const sanitizedEntries: Record<string, string> = {};
    for (const [k, v] of Object.entries(strings)) {
      if (typeof v === 'string' && v.length <= 500) {
        sanitizedEntries[k] = v;
      }
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const stream = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: [
          {
            type: 'user_input',
            content: [
              {
                type: 'text',
                text: `Translate all values in this JSON object from English to ${targetName} (language code: "${targetCode}").
Rules:
- Return ONLY a valid raw JSON object with the exact same keys and translated string values.
- Keep brand & technical terms unchanged where appropriate: ZynxOS, Rabbit AI, Zynx AI, APK, OTA, SHA-256, Liquid Glass, OLED, Aoede, Zephyr, Puck, Charon, #000000, #131314, #ECEEF2.
- Keep strings concise so buttons and pills fit neatly.

JSON:
${JSON.stringify(sanitizedEntries)}`,
              },
            ],
          },
        ],
        generation_config: { thinking_level: 'minimal' },
        stream: true,
        store: false,
      });

      let outputText = '';
      for await (const event of stream) {
        if (
          event.event_type === 'step.delta' &&
          event.delta.type === 'text' &&
          event.delta.text
        ) {
          outputText += event.delta.text;
        }
      }

      const translations = extractJsonObject(outputText);
      if (!translations) {
        return res.status(502).json({ error: 'Failed to parse translated JSON payload.' });
      }

      return res.json({ translations });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error('Translation error:', errMsg);
      return res.status(500).json({ error: 'Translation failed.' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZynxOS server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
