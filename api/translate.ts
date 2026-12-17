import { GoogleGenAI } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface TranslateRequestBody {
  targetCode?: unknown;
  targetName?: unknown;
  strings?: unknown;
}

async function readJsonBody(
  req: IncomingMessage & { body?: unknown }
): Promise<TranslateRequestBody> {
  if (req.body && typeof req.body === 'object') {
    return req.body as TranslateRequestBody;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as TranslateRequestBody;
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
    return JSON.parse(raw) as TranslateRequestBody;
  } catch {
    return {};
  }
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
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

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return sendJson(res, 503, { error: 'Translation service key is not configured.' });
  }

  const body = await readJsonBody(req);
  const targetCode = typeof body.targetCode === 'string' ? body.targetCode.trim().slice(0, 24) : '';
  const targetName = typeof body.targetName === 'string' ? body.targetName.trim().slice(0, 80) : '';
  const strings =
    body.strings && typeof body.strings === 'object' && !Array.isArray(body.strings)
      ? (body.strings as Record<string, unknown>)
      : null;

  if (!targetCode || !targetName || !strings) {
    return sendJson(res, 400, { error: 'Missing targetCode, targetName, or strings payload.' });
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
      return sendJson(res, 502, { error: 'Failed to parse translated JSON payload.' });
    }

    return sendJson(res, 200, { translations });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error('Translation error:', errMsg);
    return sendJson(res, 500, { error: 'Translation failed.' });
  }
}
