import { BrowserWindow, session } from 'electron';
import { tr } from './i18n';
import { ChannelStatus } from './twitch';

/**
 * Live-Status von Kick-Kanälen.
 * Kick hat keine offene Schnittstelle ohne eigenen App-Schlüssel; die Kick-Webseite fragt aber
 * kick.com/api/v2/channels/<name> ab. Diese Abfrage läuft hier über dieselbe Browser-Sitzung wie die
 * Tabs (Chrome-Netzwerk, Cookies). Blockt Cloudflare die direkte Abfrage, wird die Adresse in einem
 * unsichtbaren Fenster geladen – wie im Browser – und das Ergebnis von dort gelesen.
 */

export interface KickStatus extends ChannelStatus {
  /** Vorschaubild des laufenden Streams */
  thumbnail: string | null;
}

const SLUG_RE = /^[a-z0-9][a-z0-9_-]{1,29}$/;

/** Akzeptiert „Name“, „@Name“ oder eine kick.com-Adresse und liefert den Kanalnamen in Kleinbuchstaben. */
export function normalizeKickSlug(input: string): string | null {
  let s = input.trim();
  const url = s.match(/kick\.com\/(?:popout\/)?([A-Za-z0-9_-]+)/i);
  if (url) s = url[1];
  s = s.replace(/^@/, '').toLowerCase();
  return SLUG_RE.test(s) ? s : null;
}

export function isKickInput(input: string): boolean {
  return /(^|\/\/|\.)kick\.com\//i.test(input.trim()) || /^kick:/i.test(input.trim());
}

function empty(slug: string): KickStatus {
  return { login: slug, displayName: slug, avatar: null, live: false, title: null, game: null, viewers: null, startedAt: null, exists: false, thumbnail: null };
}

/** Kick schreibt Zeiten als „2025-01-10 18:22:13“ (UTC) */
function kickTime(v: unknown): string | null {
  if (typeof v !== 'string' || !v) return null;
  const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(v) ? v.replace(' ', 'T') : `${v.replace(' ', 'T')}Z`;
  return Number.isFinite(Date.parse(iso)) ? new Date(iso).toISOString() : null;
}

export function parseKickChannel(slug: string, json: any): KickStatus {
  const s = empty(slug);
  if (!json || typeof json !== 'object' || (!json.slug && !json.user)) return s;
  const ls = json.livestream && typeof json.livestream === 'object' ? json.livestream : null;
  s.exists = true;
  s.login = typeof json.slug === 'string' ? json.slug.toLowerCase() : slug;
  s.displayName = json.user?.username || json.slug || slug;
  s.avatar = json.user?.profile_pic || json.user?.profilepic || null;
  s.live = !!ls && ls.is_live !== false;
  if (ls) {
    s.title = ls.session_title || null;
    s.game = ls.categories?.[0]?.name || null;
    s.viewers = typeof ls.viewer_count === 'number' ? ls.viewer_count : typeof ls.viewers === 'number' ? ls.viewers : null;
    s.startedAt = kickTime(ls.start_time) ?? kickTime(ls.created_at);
    const thumb = ls.thumbnail;
    s.thumbnail = typeof thumb === 'string' ? thumb : thumb?.url || thumb?.src || null;
  }
  return s;
}

class NotFound extends Error {}

/** Wird von Cloudflare geblockt (Challenge-Seite statt JSON) */
class Blocked extends Error {}

export class KickClient {
  private hidden: BrowserWindow | null = null;
  private hiddenTimer: NodeJS.Timeout | null = null;
  /** Hat Cloudflare die direkte Abfrage zuletzt geblockt? Dann eine Weile gleich das unsichtbare Fenster nehmen. */
  private blockedUntil = 0;

  constructor(private partition: string) {}

  private async viaFetch(slug: string): Promise<any> {
    const ses = session.fromPartition(this.partition);
    const res = await ses.fetch(`https://kick.com/api/v2/channels/${encodeURIComponent(slug)}`, {
      // Cookies der Sitzung mitschicken (u. a. Cloudflares Freigabe aus den Kick-Tabs)
      credentials: 'include',
      headers: { Accept: 'application/json', 'Accept-Language': 'de-DE,de;q=0.9,en;q=0.8' },
    });
    if (res.status === 404) throw new NotFound();
    const text = await res.text();
    if (!res.ok || !/^\s*[{[]/.test(text)) throw new Blocked(`HTTP ${res.status}`);
    return JSON.parse(text);
  }

  /** Abfragen über das (eine) unsichtbare Fenster nacheinander – gleichzeitig würden sich die Ergebnisse vertauschen */
  private windowQueue: Promise<unknown> = Promise.resolve();

  private viaWindow(slug: string): Promise<any> {
    const run = this.windowQueue.then(() => this.viaWindowNow(slug));
    this.windowQueue = run.catch(() => {});
    return run;
  }

  /** Lädt die Adresse in einem unsichtbaren Fenster (löst die Cloudflare-Prüfung wie ein Browser) */
  private async viaWindowNow(slug: string): Promise<any> {
    if (!this.hidden || this.hidden.isDestroyed()) {
      this.hidden = new BrowserWindow({
        show: false,
        width: 800,
        height: 600,
        webPreferences: { partition: this.partition, sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false },
      });
      this.hidden.webContents.setAudioMuted(true);
    }
    if (this.hiddenTimer) clearTimeout(this.hiddenTimer);
    // Fenster eine Weile offen lassen (die nächste Abfrage kommt meist in 1–2 Minuten – jedes Mal ein neues
    // Fenster zu starten kostet mehr), danach schließen, damit es keinen Speicher belegt
    this.hiddenTimer = setTimeout(() => { this.hidden?.destroy(); this.hidden = null; }, 3 * 60_000);
    const wc = this.hidden.webContents;
    const url = `https://kick.com/api/v2/channels/${encodeURIComponent(slug)}`;
    await wc.loadURL(url).catch(() => {});
    const deadline = Date.now() + 20_000;
    while (Date.now() < deadline) {
      const text = (await wc.executeJavaScript('document.body ? document.body.innerText : ""').catch(() => '')) as string;
      if (/^\s*[{[]/.test(text)) {
        const json = JSON.parse(text);
        if (json && typeof json === 'object' && !json.slug && !json.user && /not found/i.test(String(json.message ?? ''))) throw new NotFound();
        return json;
      }
      if (/not found|404/i.test(text) && text.length < 200) throw new NotFound();
      await new Promise((r) => setTimeout(r, 1000));
    }
    throw new Error(tr('Kick antwortet nicht (Cloudflare-Prüfung)'));
  }

  async fetchOne(slug: string): Promise<KickStatus> {
    let json: any;
    try {
      if (Date.now() < this.blockedUntil) {
        json = await this.viaWindow(slug);
      } else {
        try {
          json = await this.viaFetch(slug);
        } catch (e) {
          if (e instanceof NotFound) throw e;
          if (e instanceof Blocked) this.blockedUntil = Date.now() + 10 * 60_000;
          json = await this.viaWindow(slug);
        }
      }
    } catch (e) {
      if (e instanceof NotFound) return empty(slug);
      throw e;
    }
    return parseKickChannel(slug, json);
  }

  /** Fragt alle Kanäle ab; einzelne Fehler behalten den alten Stand (fehlen im Ergebnis). */
  async fetchStatuses(slugs: string[]): Promise<{ result: Map<string, KickStatus>; error: string | null }> {
    const result = new Map<string, KickStatus>();
    let error: string | null = null;
    // nacheinander in kleinen Gruppen – Kick mag keine Abfrage-Schwälle
    for (let i = 0; i < slugs.length; i += 4) {
      await Promise.all(slugs.slice(i, i + 4).map(async (slug) => {
        try {
          result.set(slug, await this.fetchOne(slug));
        } catch (e) {
          error = e instanceof Error ? e.message : String(e);
        }
      }));
    }
    return { result, error: result.size ? null : error };
  }

  /** Beim Hinzufügen: richtigen Kanalnamen herausfinden (Kick schreibt „_“ im Namen als „-“) */
  async resolve(slug: string): Promise<{ slug: string; exists: boolean | null }> {
    const tries = slug.includes('_') ? [slug, slug.replace(/_/g, '-')] : [slug];
    try {
      for (const s of tries) {
        const st = await this.fetchOne(s);
        if (st.exists) return { slug: st.login, exists: true };
      }
      return { slug, exists: false };
    } catch {
      return { slug, exists: null };
    }
  }
}
