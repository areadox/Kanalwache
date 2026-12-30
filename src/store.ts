import { safeStorage } from 'electron';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { Language, tr } from './i18n';
import { normalizeKickSlug } from './kick';
import { GiveawayRules, sanitizeRules } from './rules';

export interface ChannelConfig {
  login: string;
  /** Stream automatisch öffnen (und damit als eingeloggter Zuschauer beitreten), sobald der Kanal live geht */
  autoOpen: boolean;
  /** Windows-Benachrichtigung, wenn der Kanal live geht */
  notify: boolean;
  /** Wenn du hier Mod bist: beim automatischen Öffnen gleich die Mod-Ansicht zeigen */
  openAsMod: boolean;
  /** Dem Simulat-Streamer melden, wenn der Kanal live geht */
  server: boolean;
  /** Über den Follow-Abgleich hinzugekommen – wird beim Entfolgen wieder entfernt */
  fromFollows: boolean;
  /** Ganze Twitch-/Kick-Seite statt Player und Chat – nur für diesen Kanal (null = wie in den Einstellungen) */
  fullPage?: boolean | null;
}

export interface Settings {
  pollSeconds: number;
  closeToTray: boolean;
  startInTray: boolean;
  autostart: boolean;
  /** Sprache der Oberfläche; „auto“ = Deutsch auf deutschem Windows, sonst Englisch */
  language: Language;
  muteAutoOpened: boolean;
  /** Streams im Hintergrund in niedrigster Qualität (spart Grafikkarte, Prozessor und Internet) */
  bgLowQuality: boolean;
  closeTabWhenOffline: boolean;
  /** Chat der Live-Kanäle mitlesen und Giveaways erkennen */
  giveawayHelper: boolean;
  /** Benachrichtigung bei neuem Giveaway */
  giveawayNotify: boolean;
  /** Kanalpunkte-Bonus in offenen Streams automatisch abholen */
  autoClaimPoints: boolean;
  /** Ganze Twitch-Seite statt nur Player und Chat anzeigen */
  fullPage: boolean;
  /** Ton nur aus einem Tab: dem aktiven Stream (bzw. dem zuletzt aktiven) */
  singleAudio: boolean;
  /** Favoritenleiste unter den Tabs anzeigen */
  showFavBar: boolean;
  /** Bei Raids nachfragen: Mitraiden oder nicht */
  raidPrompt: boolean;
  /** Beim Start und alle 6 Stunden nach Updates suchen */
  autoUpdate: boolean;
  /** Aufnahmen: Zielordner (leer = Videos\\Kanalwache) und Qualität */
  recordDir: string;
  recordQuality: 'high' | 'medium' | 'low';
  /** Gefolgte Kanäle regelmäßig abgleichen (neue hinzufügen, entfolgte entfernen) */
  syncFollows: boolean;
  /** Standard für Kanäle aus dem Follow-Abgleich */
  followNotify: boolean;
  followAutoOpen: boolean;
  /** Twitch-Benachrichtigungen (Glocke) abholen und neue auch als Windows-Meldung zeigen */
  twitchNotifs: boolean;
  twitchNotifPopup: boolean;
  /** Drops: Inventar regelmäßig prüfen, fertige Drops automatisch abholen, Meldung dazu */
  dropsCheck: boolean;
  autoClaimDrops: boolean;
  dropsNotify: boolean;
  /** Zuschauerserie („Watch Streak“) an den Kanälen anzeigen */
  showStreaks: boolean;
  /** Chat-Übersetzer: eigene deutsche Nachrichten in die Sprache des Kanals übersetzen */
  translateChat: boolean;
  /** Chat übersetzen: fremdsprachige Nachrichten anderer mit deutscher Übersetzung darunter */
  translateIncoming: boolean;
  /** Zielsprache: „auto“ = Sprache des Kanals laut Twitch, sonst fester Code (z. B. „en“) */
  translateTo: string;
  /** Optional: eigener DeepL-API-Schlüssel */
  deeplKey: string;
  /** Übersetzungsdienst: mymemory, deepl, libre, ollama, openai (OpenAI-kompatibel), anthropic */
  translateService: string;
  /** Adresse (LibreTranslate, Ollama, OpenAI-kompatibel), Schlüssel und Modell für den gewählten Dienst */
  translateUrl: string;
  translateKey: string;
  translateModel: string;
  /** Eigener Dienst für „Chat übersetzen“ – „same“ = wie bei der Eingabe */
  translateInService: string;
  translateInUrl: string;
  translateInKey: string;
  translateInModel: string;
  /** Verbindung zum Simulat-Streamer: Live-Gänge ausgewählter Kanäle melden */
  serverOn: boolean;
  serverUrl: string;
  serverPassword: string;
}

export interface QuickMessage {
  /** Beschriftung des Knopfs */
  label: string;
  /** Was in den Chat geschrieben wird; {kanal} und {ich} werden ersetzt */
  text: string;
}

export const DEFAULT_QUICK_MESSAGES: QuickMessage[] = [
  { label: '👋 Hallo', text: 'Hallo {kanal} 👋' },
  { label: 'GG', text: 'GG! 🎉' },
  { label: 'Lurk', text: '!lurk' },
  { label: '❤️ Danke', text: 'Danke für den Stream, {kanal}! ❤️' },
];

export function sanitizeQuickMessages(raw: unknown): QuickMessage[] {
  if (!Array.isArray(raw)) return DEFAULT_QUICK_MESSAGES.map((m) => ({ label: tr(m.label), text: tr(m.text) }));
  const out: QuickMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const text = typeof r.text === 'string' ? r.text.replace(/[\r\n]+/g, ' ').trim().slice(0, 450) : '';
    if (!text) continue;
    const label = (typeof r.label === 'string' && r.label.trim() ? r.label.trim() : text).slice(0, 24);
    out.push({ label, text });
    if (out.length >= 20) break;
  }
  return out;
}

/** Eigene Schnellnachrichten eines Kanals */
export interface ChannelQuick {
  messages: QuickMessage[];
  /** Die allgemeinen Knöpfe in diesem Kanal ausblenden */
  hideGeneral: boolean;
}

export function sanitizeChannelQuick(raw: unknown): ChannelQuick | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const messages = Array.isArray(r.messages) ? sanitizeQuickMessages(r.messages) : [];
  const hideGeneral = r.hideGeneral === true;
  return messages.length || hideGeneral ? { messages, hideGeneral } : null;
}

/**
 * Schlüssel der Übersetzungsdienste und das Server-Passwort liegen verschlüsselt in kanalwache.json
 * (Windows-Datenschutz DPAPI über Electrons safeStorage, an dein Windows-Konto gebunden). Kopierst du die Datei
 * auf einen anderen PC oder ein anderes Konto, müssen sie neu eingetragen werden.
 */
const SECRET_KEYS = ['deeplKey', 'translateKey', 'translateInKey', 'serverPassword'] as const;
const SECRET_PREFIX = 'enc:v1:';

function canEncrypt(): boolean {
  try { return safeStorage.isEncryptionAvailable(); } catch { return false; }
}

function encryptSecret(value: string): string {
  if (!value || !canEncrypt()) return value;
  try { return SECRET_PREFIX + safeStorage.encryptString(value).toString('base64'); } catch { return value; }
}

function decryptSecret(value: string): string {
  if (!value.startsWith(SECRET_PREFIX)) return value;
  try { return safeStorage.decryptString(Buffer.from(value.slice(SECRET_PREFIX.length), 'base64')); } catch { return ''; }
}

export interface Config {
  own: ChannelConfig | null;
  favorites: ChannelConfig[];
  /** Kick-Kanäle (login = Kanalname bei Kick) */
  kick: ChannelConfig[];
  settings: Settings;
  giveawayRules: GiveawayRules;
  /** Gefolgte Kanäle, die du nicht übernehmen wolltest oder entfernt hast – der Abgleich lässt sie weg */
  ignoredFollows: string[];
  /** Favoriten (★) in deiner Reihenfolge – erscheinen in der Favoritenleiste */
  starred: string[];
  /** Schnellnachrichten für die Leiste unter dem Player */
  quickMessages: QuickMessage[];
  /** Eigene Schnellnachrichten pro Kanal (Twitch-Login) – stehen vor den allgemeinen */
  channelQuick: Record<string, ChannelQuick>;
  /** Bis wann die Twitch-Benachrichtigungen angesehen wurden (ms) – neuere zählen als ungelesen */
  notifSeenAt: number;
  /** Stand der Einstellungs-Umstellungen (1 = Auto-Abholen standardmäßig aus) */
  settingsRev: number;
}

export const DEFAULT_SETTINGS: Settings = {
  pollSeconds: 60,
  closeToTray: true,
  startInTray: false,
  autostart: false,
  language: 'auto',
  muteAutoOpened: true,
  bgLowQuality: false,
  closeTabWhenOffline: true,
  giveawayHelper: true,
  giveawayNotify: true,
  autoClaimPoints: false,
  syncFollows: false,
  fullPage: false,
  singleAudio: true,
  showFavBar: true,
  raidPrompt: true,
  autoUpdate: true,
  recordDir: '',
  recordQuality: 'high',
  followNotify: true,
  followAutoOpen: false,
  twitchNotifs: true,
  twitchNotifPopup: false,
  dropsCheck: true,
  autoClaimDrops: false,
  dropsNotify: true,
  showStreaks: true,
  translateChat: true,
  translateIncoming: false,
  translateTo: 'auto',
  deeplKey: '',
  translateService: 'mymemory',
  translateUrl: '',
  translateKey: '',
  translateModel: '',
  translateInService: 'same',
  translateInUrl: '',
  translateInKey: '',
  translateInModel: '',
  serverOn: false,
  serverUrl: '',
  serverPassword: '',
};

const LOGIN_RE = /^[a-z0-9_]{2,25}$/;

/** Akzeptiert „Name“, „@Name“ oder eine twitch.tv-Adresse und liefert den Login in Kleinbuchstaben. */
export function normalizeLogin(input: string): string | null {
  let s = input.trim();
  const url = s.match(/twitch\.tv\/(?:popout\/)?([A-Za-z0-9_]+)/i);
  if (url) s = url[1];
  s = s.replace(/^@/, '').toLowerCase();
  return LOGIN_RE.test(s) ? s : null;
}

function sanitizeChannel(raw: unknown, defaults: Omit<ChannelConfig, 'login' | 'server'>): ChannelConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const login = typeof r.login === 'string' ? normalizeLogin(r.login) : null;
  if (!login) return null;
  return {
    login,
    autoOpen: typeof r.autoOpen === 'boolean' ? r.autoOpen : defaults.autoOpen,
    notify: typeof r.notify === 'boolean' ? r.notify : defaults.notify,
    openAsMod: typeof r.openAsMod === 'boolean' ? r.openAsMod : defaults.openAsMod,
    server: r.server === true,
    fromFollows: typeof r.fromFollows === 'boolean' ? r.fromFollows : defaults.fromFollows,
    fullPage: typeof r.fullPage === 'boolean' ? r.fullPage : null,
  };
}

export class Store {
  private file: string;
  config: Config;

  constructor(userDataDir: string) {
    this.file = path.join(userDataDir, 'kanalwache.json');
    this.config = this.load();
    // Alte Klartext-Einträge gleich verschlüsselt zurückschreiben
    if (this.plainSecrets && canEncrypt()) {
      try { this.save(); } catch { /* beim nächsten Speichern */ }
    }
  }

  private plainSecrets = false;

  private load(): Config {
    let raw: Record<string, unknown> = {};
    try {
      raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
    } catch {
      // Erster Start oder kaputte Datei: mit Standardwerten weitermachen.
    }
    const favorites: ChannelConfig[] = [];
    if (Array.isArray(raw.favorites)) {
      for (const f of raw.favorites) {
        const c = sanitizeChannel(f, { autoOpen: true, notify: true, openAsMod: false, fromFollows: false });
        if (c && !favorites.some((x) => x.login === c.login)) favorites.push(c);
      }
    }
    const kick: ChannelConfig[] = [];
    if (Array.isArray(raw.kick)) {
      for (const f of raw.kick) {
        const slug = f && typeof f === 'object' && typeof (f as any).login === 'string' ? normalizeKickSlug((f as any).login) : null;
        if (!slug || kick.some((x) => x.login === slug)) continue;
        const r = f as Record<string, unknown>;
        kick.push({
          login: slug,
          autoOpen: typeof r.autoOpen === 'boolean' ? r.autoOpen : false,
          notify: typeof r.notify === 'boolean' ? r.notify : true,
          openAsMod: false,
          server: r.server === true,
          fromFollows: false,
          fullPage: typeof r.fullPage === 'boolean' ? r.fullPage : null,
        });
      }
    }
    const settingsRaw = (raw.settings && typeof raw.settings === 'object' ? raw.settings : {}) as Record<string, unknown>;
    const settings = { ...DEFAULT_SETTINGS };
    for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
      if (typeof settingsRaw[key] === typeof DEFAULT_SETTINGS[key]) (settings as any)[key] = settingsRaw[key];
    }
    for (const key of SECRET_KEYS) {
      if (settings[key] && !settings[key].startsWith(SECRET_PREFIX)) this.plainSecrets = true;
      settings[key] = decryptSecret(settings[key]);
    }
    settings.pollSeconds = clampPoll(settings.pollSeconds);
    // Einmalige Umstellung: automatisches Abholen (Kanalpunkte, Drops) aus – Twitch verbietet Automatik.
    // Wer es danach bewusst wieder einschaltet, behält es.
    const settingsRev = typeof raw.settingsRev === 'number' ? raw.settingsRev : 0;
    if (settingsRev < 1) {
      settings.autoClaimPoints = false;
      settings.autoClaimDrops = false;
    }
    if (!['high', 'medium', 'low'].includes(settings.recordQuality)) settings.recordQuality = 'high';
    if (!['auto', 'de', 'en'].includes(settings.language)) settings.language = 'auto';
    return {
      own: sanitizeChannel(raw.own, { autoOpen: false, notify: false, openAsMod: false, fromFollows: false }),
      favorites,
      kick,
      settings,
      giveawayRules: sanitizeRules(raw.giveawayRules),
      quickMessages: sanitizeQuickMessages(raw.quickMessages),
      channelQuick: (() => {
        const out: Record<string, ChannelQuick> = {};
        if (raw.channelQuick && typeof raw.channelQuick === 'object') {
          for (const [k, v] of Object.entries(raw.channelQuick as Record<string, unknown>)) {
            const login = normalizeLogin(k);
            const q = sanitizeChannelQuick(v);
            if (login && q) out[login] = q;
          }
        }
        return out;
      })(),
      starred: Array.isArray(raw.starred)
        ? [...new Set((raw.starred as unknown[]).map((x) => (typeof x === 'string' ? normalizeLogin(x) : null)).filter((x): x is string => !!x))]
        : [],
      settingsRev: 1,
      notifSeenAt: typeof raw.notifSeenAt === 'number' && Number.isFinite(raw.notifSeenAt) ? raw.notifSeenAt : 0,
      ignoredFollows: Array.isArray(raw.ignoredFollows)
        ? [...new Set((raw.ignoredFollows as unknown[]).map((x) => (typeof x === 'string' ? normalizeLogin(x) : null)).filter((x): x is string => !!x))]
        : [],
    };
  }

  save(): void {
    const tmp = this.file + '.tmp';
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    // Schlüssel und Passwörter nicht im Klartext ablegen
    const settings = { ...this.config.settings };
    for (const key of SECRET_KEYS) settings[key] = encryptSecret(settings[key]);
    fs.writeFileSync(tmp, JSON.stringify({ ...this.config, settings }, null, 2), 'utf8');
    fs.renameSync(tmp, this.file);
  }

  allLogins(): string[] {
    const set = new Set<string>();
    if (this.config.own) set.add(this.config.own.login);
    for (const f of this.config.favorites) set.add(f.login);
    return [...set];
  }

  kickChannel(slug: string): ChannelConfig | undefined {
    return this.config.kick.find((k) => k.login === slug);
  }

  channel(login: string): ChannelConfig | undefined {
    if (this.config.own?.login === login) return this.config.own;
    return this.config.favorites.find((f) => f.login === login);
  }
}

export function clampPoll(n: number): number {
  if (!Number.isFinite(n)) return DEFAULT_SETTINGS.pollSeconds;
  return Math.min(900, Math.max(30, Math.round(n)));
}
