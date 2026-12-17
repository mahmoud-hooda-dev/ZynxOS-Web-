import { GoogleGenAI } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'node:http';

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

interface ParsedBody {
  message?: unknown;
  history?: unknown;
  languageCode?: unknown;
  languageName?: unknown;
}

async function readJsonBody(
  req: IncomingMessage & { body?: unknown }
): Promise<ParsedBody> {
  if (req.body && typeof req.body === 'object') {
    return req.body as ParsedBody;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as ParsedBody;
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw) as ParsedBody;
  } catch {
    return {};
  }
}

function sendJson(res: ServerResponse, status: number, payload: Record<string, string>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return sendJson(res, 503, {
      error:
        'Zynx AI service key (GEMINI_API_KEY) is not configured in Environment Variables yet.',
    });
  }

  const body = await readJsonBody(req);
  const rawMessage = body.message;
  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const languageCode =
    typeof body.languageCode === 'string' ? body.languageCode.trim().slice(0, 24) : 'en';
  const languageName =
    typeof body.languageName === 'string' ? body.languageName.trim().slice(0, 80) : 'English';

  if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
    return sendJson(res, 400, { error: 'Please enter a message for Zynx AI.' });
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

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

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
        res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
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
          'Zynx AI could not reach the Gemini service right now. Please verify GEMINI_API_KEY and try again.',
      })}\n\n`
    );
    res.end();
  }
}
