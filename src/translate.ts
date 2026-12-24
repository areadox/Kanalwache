import { net } from 'electron';
import { tr } from './i18n';

export type TranslateService = 'mymemory' | 'deepl' | 'libre' | 'ollama' | 'lmstudio' | 'openai' | 'anthropic';

export interface TranslateOptions {
  service: TranslateService;
  /** DeepL- / LibreTranslate- / OpenAI- / Anthropic-Schlüssel */
  key: string;
  /** Adresse für LibreTranslate, Ollama oder OpenAI-kompatible Dienste */
  url: string;
  /** Modell für Ollama / OpenAI / Anthropic */
  model: string;
}

type Result = { ok: boolean; text?: string; service?: string; error?: string };

const LANG_NAMES: Record<string, string> = {
  en: 'English', es: 'Spanish', fr: 'French', it: 'Italian', nl: 'Dutch', pl: 'Polish', pt: 'Portuguese',
  tr: 'Turkish', ru: 'Russian', ja: 'Japanese', ko: 'Korean', zh: 'Chinese', sv: 'Swedish', da: 'Danish',
  fi: 'Finnish', no: 'Norwegian', cs: 'Czech', hu: 'Hungarian', uk: 'Ukrainian', ar: 'Arabic', de: 'German',
};

function prompt(text: string, from: string, to: string, detect = false): string {
  if (detect) {
    return `Translate this Twitch chat message into ${LANG_NAMES[to] ?? to}. If it is already in ${LANG_NAMES[to] ?? to}, answer with it unchanged. `
      + 'Keep @mentions, usernames, emote names and emojis unchanged, keep the casual chat tone, and answer with the translation only – no quotes, no explanations.\n\n'
      + text;
  }
  return `Translate this Twitch chat message from ${LANG_NAMES[from] ?? from} to ${LANG_NAMES[to] ?? to}. `
    + 'Keep @mentions, usernames, emote names and emojis unchanged, keep the casual chat tone, and answer with the translation only – no quotes, no explanations.\n\n'
    + text;
}

/** KI-Antworten manchmal mit Anführungszeichen oder Vorspann – auf die reine Übersetzung kürzen */
function clean(out: string): string {
  // Denkende Modelle (z. B. in LM Studio) schicken ihre Überlegungen in <think>…</think> mit
  let s = out.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/^[\s\S]*<\/think>/i, '').trim();
  s = s.replace(/^(translation|übersetzung)\s*:\s*/i, '');
  if (/^["„“'].*["“”']$/s.test(s) && s.length > 2) s = s.slice(1, -1).trim();
  return s.split('\n').filter((l) => l.trim()).join(' ').slice(0, 500);
}

function base(url: string, fallback: string): string {
  let u = (url.trim() || fallback).replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(u)) u = `http://${u}`;
  // „localhost“ kann unter Windows auf IPv6 (::1) gehen, während LM Studio/Ollama nur auf 127.0.0.1 lauschen
  return u.replace(/^(https?:\/\/)localhost(?=[:/]|$)/i, '$1127.0.0.1');
}

/** OpenAI-kompatibler Aufruf; ohne Modell wird das erste geladene Modell des Dienstes genommen (praktisch für LM Studio). */
async function openaiChat(root: string, key: string, model: string, content: string, name: string): Promise<{ text: string; model: string }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (key.trim()) headers.Authorization = `Bearer ${key.trim()}`;
  let url = root;
  const call = async (path: string, init?: RequestInit) => {
    let res = await net.fetch(`${url}${path}`, init);
    // Adresse ohne /v1 eingetragen? Dann mit /v1 nochmal
    if (res.status === 404 && !/\/v\d+$/.test(url)) {
      const alt = `${url}/v1`;
      const res2 = await net.fetch(`${alt}${path}`, init);
      if (res2.status !== 404) { url = alt; res = res2; }
    }
    return res;
  };
  let m = model.trim();
  if (!m) {
    const list = await json(await call('/models', { headers }), name);
    m = Array.isArray(list?.data) && typeof list.data[0]?.id === 'string' ? list.data[0].id : '';
    if (!m) throw new Error(tr`${name}: kein Modell geladen – in ${name} ein Modell laden oder den Modellnamen eintragen.`);
  }
  const j = await json(await call('/chat/completions', {
    method: 'POST',
    headers,
    body: JSON.stringify({ model: m, temperature: 0.2, stream: false, messages: [{ role: 'user', content }] }),
  }), name);
  const out = j?.choices?.[0]?.message?.content;
  if (typeof out !== 'string' || !out.trim()) throw new Error(tr`${name} hat nichts zurückgegeben.`);
  return { text: clean(out), model: m };
}

async function json(res: Response, name: string): Promise<any> {
  if (res.status === 401 || res.status === 403) throw new Error(tr`${name}: Schlüssel ungültig oder keine Berechtigung.`);
  if (res.status === 429) throw new Error(tr`${name}: zu viele Anfragen – kurz warten.`);
  if (!res.ok) {
    let detail = '';
    try { detail = ((await res.text()) || '').slice(0, 160); } catch { /* egal */ }
    throw new Error(tr`${name} antwortet mit HTTP ${res.status}${detail ? `: ${detail}` : ''}`);
  }
  return res.json();
}

export async function translateText(text: string, from: string, to: string, opt: TranslateOptions, detect = false): Promise<Result> {
  const src = from.toLowerCase();
  const dst = to.toLowerCase();
  if (!text.trim()) return { ok: false, error: tr('Leere Nachricht.') };
  try {
    switch (opt.service) {
      case 'deepl': {
        if (!opt.key.trim()) return { ok: false, error: tr('DeepL: kein Schlüssel eingetragen.') };
        const host = /:fx$/.test(opt.key.trim()) ? 'api-free.deepl.com' : 'api.deepl.com';
        const j = await json(await net.fetch(`https://${host}/v2/translate`, {
          method: 'POST',
          headers: { Authorization: `DeepL-Auth-Key ${opt.key.trim()}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: [text], ...(detect ? {} : { source_lang: src.toUpperCase() }), target_lang: dst === 'en' ? 'EN-US' : dst === 'pt' ? 'PT-BR' : dst.toUpperCase() }),
        }), 'DeepL');
        const out = j?.translations?.[0]?.text;
        return typeof out === 'string' && out ? { ok: true, text: out, service: 'DeepL' } : { ok: false, error: tr('DeepL hat nichts zurückgegeben.') };
      }
      case 'libre': {
        const j = await json(await net.fetch(`${base(opt.url, 'http://127.0.0.1:5000')}/translate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ q: text, source: detect ? 'auto' : src, target: dst, format: 'text', ...(opt.key.trim() ? { api_key: opt.key.trim() } : {}) }),
        }), 'LibreTranslate');
        const out = j?.translatedText;
        return typeof out === 'string' && out ? { ok: true, text: out, service: 'LibreTranslate' } : { ok: false, error: j?.error || tr('LibreTranslate hat nichts zurückgegeben.') };
      }
      case 'ollama': {
        if (!opt.model.trim()) return { ok: false, error: tr('Ollama: kein Modell eingetragen (z. B. „llama3.1“).') };
        const j = await json(await net.fetch(`${base(opt.url, 'http://127.0.0.1:11434')}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: opt.model.trim(), stream: false, options: { temperature: 0.2 }, messages: [{ role: 'user', content: prompt(text, src, dst, detect) }] }),
        }), 'Ollama');
        const out = j?.message?.content;
        return typeof out === 'string' && out.trim() ? { ok: true, text: clean(out), service: `Ollama (${opt.model.trim()})` } : { ok: false, error: tr('Ollama hat nichts zurückgegeben.') };
      }
      case 'lmstudio': {
        const r = await openaiChat(base(opt.url, 'http://127.0.0.1:1234/v1'), opt.key, opt.model, prompt(text, src, dst, detect), 'LM Studio');
        return { ok: true, text: r.text, service: `LM Studio (${r.model})` };
      }
      case 'openai': {
        if (!opt.model.trim() && !opt.url.trim()) return { ok: false, error: tr('Kein Modell eingetragen.') };
        const r = await openaiChat(base(opt.url, 'https://api.openai.com/v1'), opt.key, opt.model, prompt(text, src, dst, detect), 'KI-Dienst');
        return { ok: true, text: r.text, service: r.model };
      }
      case 'anthropic': {
        if (!opt.key.trim()) return { ok: false, error: tr('Claude: kein API-Schlüssel eingetragen.') };
        if (!opt.model.trim()) return { ok: false, error: tr('Claude: kein Modell eingetragen.') };
        const j = await json(await net.fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'x-api-key': opt.key.trim(), 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: opt.model.trim(), max_tokens: 400, messages: [{ role: 'user', content: prompt(text, src, dst, detect) }] }),
        }), 'Claude');
        const out = Array.isArray(j?.content) ? j.content.filter((c: any) => c?.type === 'text').map((c: any) => c.text).join('') : '';
        return out.trim() ? { ok: true, text: clean(out), service: opt.model.trim() } : { ok: false, error: tr('Claude hat nichts zurückgegeben.') };
      }
      default: {
        const j = await json(await net.fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 480))}&langpair=${encodeURIComponent(`${src}|${dst}`)}`), 'MyMemory');
        const out = j?.responseData?.translatedText;
        if (j?.quotaFinished) return { ok: false, error: tr('Tageskontingent von MyMemory aufgebraucht – in den Einstellungen kannst du einen anderen Dienst wählen.') };
        if (typeof out !== 'string' || !out || /^(MYMEMORY WARNING|INVALID)/i.test(out)) return { ok: false, error: tr('Übersetzung fehlgeschlagen.') };
        return { ok: true, text: decodeEntities(out), service: 'MyMemory' };
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/ECONNREFUSED|ERR_CONNECTION_REFUSED|ERR_CONNECTION_RESET|ERR_ADDRESS_UNREACHABLE/i.test(msg)) {
      if (opt.service === 'lmstudio') return { ok: false, error: tr`Keine Verbindung zu LM Studio (${base(opt.url, 'http://127.0.0.1:1234/v1')}). In LM Studio links „Developer“ öffnen, ein Modell laden und „Start Server“ einschalten.` };
      if (opt.service === 'ollama') return { ok: false, error: tr`Keine Verbindung zu Ollama (${base(opt.url, 'http://127.0.0.1:11434')}) – läuft Ollama?` };
      return { ok: false, error: tr`Keine Verbindung zu ${opt.url || tr('dem Dienst')} – läuft er?` };
    }
    return { ok: false, error: msg };
  }
}

function decodeEntities(s: string): string {
  return s.replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n))).replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
