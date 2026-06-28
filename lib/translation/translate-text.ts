import type { Locale } from '@/lib/i18n/types';

const CHUNK_SIZE = 450;

function chunkText(text: string): string[] {
  if (text.length <= CHUNK_SIZE) return [text];
  const chunks: string[] = [];
  let rest = text;
  while (rest.length > CHUNK_SIZE) {
    let cut = rest.lastIndexOf(' ', CHUNK_SIZE);
    if (cut < CHUNK_SIZE / 2) cut = CHUNK_SIZE;
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut).trimStart();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

async function translateChunk(
  text: string,
  from: Locale,
  to: Locale
): Promise<string> {
  if (!text.trim() || from === to) return text;

  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_TRANSLATE_MODEL || 'gpt-4o-mini',
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content: `Translate the following text from ${from} to ${to}. Keep formatting, URLs, and proper nouns when appropriate. Return only the translation.`,
          },
          { role: 'user', content: text },
        ],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const translated = data.choices?.[0]?.message?.content?.trim();
      if (translated) return translated;
    }
  }

  const langpair = `${from}|${to}`;
  const url = new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q', text);
  url.searchParams.set('langpair', langpair);

  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url.toString());
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`Translation API error: ${res.status}`);
    const data = await res.json();
    if (data.responseStatus !== 200 && data.responseStatus !== '200') {
      throw new Error(data.responseDetails || 'Translation failed');
    }
    return data.responseData?.translatedText ?? text;
  }

  throw new Error('Translation API error: 429');
}

/** Dịch plain text; hỗ trợ OPENAI_API_KEY hoặc MyMemory (miễn phí). */
export async function translateText(
  text: string,
  from: Locale,
  to: Locale
): Promise<string> {
  if (!text?.trim() || from === to) return text;
  const chunks = chunkText(text);
  const parts: string[] = [];
  for (const chunk of chunks) {
    parts.push(await translateChunk(chunk, from, to));
    if (chunks.length > 1) await new Promise((r) => setTimeout(r, 400));
  }
  return parts.join(' ');
}
