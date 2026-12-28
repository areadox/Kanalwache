import { createHash } from 'node:crypto';
import { tr } from './i18n';
import type { RemoteGroup } from './remoteSettings';

/**
 * Verbindung zum Simulat-Streamer (areadox/simulat-streamer): Kanalwache meldet dort, wenn ein ausgewählter
 * Kanal live geht. Gleiches WebSocket-Protokoll wie Streamer.bot (Hello, Authenticate, Requests mit „id“).
 * Zum Server gehen nur Name, Titel, Spiel und Zuschauerzahl des Kanals und die Einstellungen aus
 * remoteSettings.ts – nie etwas vom Twitch-Login.
 */
export interface ServerSettings {
  on: boolean;
  url: string;
  password: string;
}

export interface LiveMessage {
  platform: 'twitch' | 'kick';
  login: string;
  displayName: string;
  title: string | null;
  game: string | null;
  viewers: number | null;
}

export type ServerState = 'off' | 'connecting' | 'connected' | 'error';

/** Ohne Verbindung aufgehobene Meldungen: danach ist „gerade live gegangen“ nicht mehr wahr */
const KEEP_MS = 5 * 60_000;
const PING_MS = 30_000;
const SILENCE_MS = 75_000;

/** Ergänzt ws:// und macht aus http(s) ws(s); null = keine brauchbare Adresse */
export function normalizeServerUrl(input: string): string | null {
  let s = input.trim();
  if (!s) return null;
  s = s.replace(/^http(s?):\/\//i, 'ws$1://');
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = `ws://${s}`;
  try {
    const u = new URL(s);
    return /^wss?:$/.test(u.protocol) && u.hostname ? u.href.replace(/#.*$/, '') : null;
  } catch {
    return null;
  }
}

const sha = (s: string) => createHash('sha256').update(s, 'utf8').digest('base64');

/** Antwort auf die Passwort-Frage wie bei Streamer.bot */
export function authAnswer(password: string, salt: string, challenge: string): string {
  return sha(sha(password + salt) + challenge);
}

export class ServerLink {
  state: ServerState = 'off';
  /** Grund bei „error“ bzw. Hinweis bei bestehender Verbindung */
  message: string | null = null;

  private cfg: ServerSettings = { on: false, url: '', password: '' };
  private ws: WebSocket | null = null;
  private retryTimer: NodeJS.Timeout | null = null;
  private pingTimer: NodeJS.Timeout | null = null;
  private retry = 0;
  private lastData = 0;
  private nextId = 0;
  private info = '';
  private settings = '';
  private queue: { at: number; msg: LiveMessage }[] = [];

  constructor(
    private version: string,
    private onStatus: () => void,
    /** Einstellungen vom Server übernehmen; wirft, wenn etwas nicht geht */
    private onChange: (werte: unknown) => void,
  ) {}

  configure(cfg: ServerSettings): void {
    if (cfg.on === this.cfg.on && cfg.url === this.cfg.url && cfg.password === this.cfg.password) return;
    this.cfg = { ...cfg };
    this.retry = 0;
    this.drop();
    if (cfg.on) this.connect();
    else {
      this.queue = [];
      this.set('off', null);
    }
  }

  /** Kurzer Text für die Karte unter „Dienste“ */
  setInfo(info: string): void {
    if (info === this.info) return;
    this.info = info;
    if (this.state === 'connected') this.register();
  }

  /** Aktueller Stand der Einstellungen, die man auf dem Server ändern kann */
  setSettings(groups: RemoteGroup[]): void {
    const json = JSON.stringify(groups);
    if (json === this.settings) return;
    this.settings = json;
    if (this.state === 'connected') this.sendSettings();
  }

  reportLive(msg: LiveMessage): void {
    if (!this.cfg.on) return;
    this.queue.push({ at: Date.now(), msg });
    if (this.state === 'connected') this.flush();
  }

  stop(): void {
    this.cfg.on = false;
    this.drop();
  }

  private set(state: ServerState, message: string | null): void {
    if (state === this.state && message === this.message) return;
    this.state = state;
    this.message = message;
    this.onStatus();
  }

  private drop(): void {
    if (this.retryTimer) clearTimeout(this.retryTimer);
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.retryTimer = null;
    this.pingTimer = null;
    const ws = this.ws;
    this.ws = null;
    ws?.close();
  }

  private fail(message: string): void {
    this.drop();
    this.set('error', message);
    if (!this.cfg.on) return;
    this.retryTimer = setTimeout(() => this.connect(), Math.min(60_000, 3000 * 2 ** this.retry++));
  }

  private connect(): void {
    this.retryTimer = null;
    const url = normalizeServerUrl(this.cfg.url);
    if (!url) {
      this.set('error', this.cfg.url.trim() ? tr('Die Adresse ist ungültig.') : tr('Bitte die Adresse des Servers eintragen.'));
      return;
    }
    // Beim erneuten Versuch bleibt der Grund des letzten Fehlers stehen
    if (this.state !== 'error') this.set('connecting', null);
    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      this.set('error', tr('Die Adresse ist ungültig.'));
      return;
    }
    this.ws = ws;
    this.lastData = Date.now();
    this.pingTimer = setInterval(() => {
      if (Date.now() - this.lastData > SILENCE_MS) this.fail(tr('Der Server antwortet nicht.'));
      else if (this.state === 'connected') this.send({ request: 'GetInfo', id: 'ping' });
    }, PING_MS);
    ws.onmessage = (ev) => {
      if (this.ws !== ws) return;
      this.lastData = Date.now();
      let v: any;
      try {
        v = JSON.parse(String(ev.data));
      } catch {
        return;
      }
      if (v && typeof v === 'object') this.handle(v);
    };
    ws.onclose = () => {
      if (this.ws === ws) this.fail(this.state === 'connected' ? tr('Die Verbindung wurde getrennt.') : tr('Der Server ist nicht erreichbar.'));
    };
    ws.onerror = () => {
      /* onclose folgt */
    };
  }

  /** Ältere Server antworten mit einem Fehler, der nicht stört */
  private sendSettings(extra: { antwort?: unknown; fehler?: string } = {}): void {
    this.send({ request: 'ToolEinstellungen', id: 'einstellungen', aenderbar: true, gruppen: JSON.parse(this.settings || '[]'), ...extra });
  }

  private change(data: any): void {
    let fehler: string | undefined;
    try {
      this.onChange(data?.werte);
    } catch (err) {
      fehler = tr`Ungültige Einstellung: ${err instanceof Error ? err.message : err}`;
    }
    this.sendSettings({ antwort: data?.nr, fehler });
  }

  private handle(v: any): void {
    if (this.state === 'connected' && v.event?.source === 'Tools' && v.event.type === 'EinstellungenAendern') this.change(v.data);
    else if (v.request === 'Hello') {
      const a = v.authentication;
      if (!a) this.ready();
      else if (!this.cfg.password) this.fail(tr('Der Server verlangt das WebSocket-Passwort.'));
      else this.send({ request: 'Authenticate', id: 'auth', authentication: authAnswer(this.cfg.password, String(a.salt), String(a.challenge)) });
    } else if (v.id === 'auth') {
      if (v.status === 'ok') this.ready();
      else this.fail(tr('Das WebSocket-Passwort stimmt nicht.'));
    } else if (typeof v.id === 'string' && v.id.startsWith('live')) {
      this.set('connected', v.status === 'ok' ? null : tr('Der Server nimmt die Meldung nicht an. Bitte den Simulat-Streamer aktualisieren.'));
    } else if (v.id === undefined && v.status === 'error') {
      // z. B. unbekannter Benutzer in der Adresse; Antworten auf eigene Anfragen haben eine id
      this.fail(String(v.error ?? tr('Der Server hat die Verbindung abgelehnt.')).slice(0, 200));
    }
  }

  private ready(): void {
    this.retry = 0;
    this.set('connected', null);
    this.register();
    this.sendSettings();
    this.flush();
  }

  /** Anmelden für die Karte „Kanalwache“ unter „Dienste“; ältere Server antworten mit einem Fehler, der nicht stört */
  private register(): void {
    this.send({ request: 'ToolAnmelden', id: 'tool', tool: 'kanalwache', name: 'Kanalwache', version: this.version, stand: this.info });
  }

  private flush(): void {
    const list = this.queue.filter((q) => Date.now() - q.at < KEEP_MS);
    this.queue = [];
    for (const q of list) this.send({ request: 'KanalwacheLive', id: `live${++this.nextId}`, ...q.msg });
  }

  private send(v: object): void {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(v));
  }
}
