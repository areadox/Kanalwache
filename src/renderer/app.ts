import { LANG, LOCALE, tr } from './i18n.js';

const api = window.kanalwache;

// ---------- kleine Helfer ----------

type Child = Node | string | null | undefined | false;

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, unknown> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = String(value);
    else if (key === 'text') el.textContent = String(value);
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2), value as EventListener);
    else el.setAttribute(key, value === true ? '' : String(value));
  }
  for (const c of children) if (c) el.append(c);
  return el;
}

const ICONS = {
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  refresh: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
  volume: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m17 9 5 5M22 9l-5 5"/></svg>',
  external: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  gift: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 3.5 8 4.5 9 8 12 8Zm0 0s1.5-4.5 4-3.5S15 8 12 8Z"/></svg>',
  trophy: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M9 17h6v4H9z"/></svg>',
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 9.5h3.75a1.75 1.75 0 0 1 0 3.5h-2.5a1.75 1.75 0 0 0 0 3.5h3.75"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3 5 6v5.5c0 4.3 2.9 8 7 9.5 4.1-1.5 7-5.2 7-9.5V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
  dashboard: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 9h8M8 12h5"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>',
  left: '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
  record: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/></svg>',
  sword: '<svg viewBox="0 0 24 24"><path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/></svg>',
  compass: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/></svg>',
  help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.3-2.5 3.9"/><path d="M12 17.2v.1"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9Z"/></svg>',
  antenna: '<svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="2"/><path d="M12 12v9M8 14a5.7 5.7 0 0 1 0-8M16 6a5.7 5.7 0 0 1 0 8M5 17a10 10 0 0 1 0-14M19 3a10 10 0 0 1 0 14"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M12 21c-4 0-7-2.8-7-6.6 0-3.1 2-5.2 3.6-6.9.4 1.8 1.4 3 2.6 3.5C11 7.6 12.4 5 15 3c-.2 2.7.7 4.4 2 6 1.2 1.5 2 3.1 2 5.2 0 3.9-3 6.8-7 6.8Z"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z"/></svg>',
  clip: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/><path d="M8 10v4M6 12h4"/></svg>',
};

function icon(name: keyof typeof ICONS): HTMLSpanElement {
  const s = h('span', { class: 'ico' });
  s.innerHTML = ICONS[name];
  return s;
}

function iconButton(name: keyof typeof ICONS, title: string, onclick: (e: MouseEvent) => void, extra = ''): HTMLButtonElement {
  return h('button', { class: `icon-btn ${extra}`.trim(), title, 'aria-label': title, type: 'button', onclick }, icon(name));
}

function fmtViewers(n: number | null): string {
  if (n == null) return '';
  return n >= 1000 ? tr`${(n / 1000).toLocaleString(LOCALE, { maximumFractionDigits: 1 })} Tsd.` : n.toLocaleString(LOCALE);
}

function fmtUptime(startedAt: string | null): string {
  if (!startedAt) return '';
  const mins = Math.max(0, Math.floor((Date.now() - Date.parse(startedAt)) / 60000));
  const hrs = Math.floor(mins / 60);
  return hrs ? tr`${hrs}:${String(mins % 60).padStart(2, '0')} Std.` : tr`${mins} Min.`;
}

function displayName(c: ChannelView): string {
  return c.status?.displayName || c.login;
}

function avatar(c: ChannelView, size = 'md'): HTMLElement {
  const url = c.status?.avatar;
  if (url) return h('img', { class: `avatar ${size}`, src: url, alt: '' });
  return h('span', { class: `avatar ${size} placeholder`, text: c.login.charAt(0).toUpperCase() });
}

let toastTimer = 0;
function toast(msg: string, action?: { label: string; run: () => void }): void {
  const t = document.getElementById('toast')!;
  t.replaceChildren(document.createTextNode(msg));
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'toast-action';
    b.textContent = action.label;
    b.addEventListener('click', () => {
      t.classList.remove('show');
      action.run();
    });
    t.append(b);
  }
  t.classList.add('show');
  t.classList.toggle('has-action', !!action);
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t.classList.remove('show'), action ? 7000 : 3200);
}

// ---------- Tabs mit eingebetteten Twitch-Ansichten ----------

interface Tab {
  id: string;
  kind: 'stream' | 'login' | 'kick' | 'kicklogin';
  /** Nur Kick-Tabs: Kanalname bei Kick (login bleibt null, damit keine Twitch-Funktion greift) */
  kick?: string;
  /** Kick-Tab zeigt gerade die ganze Kick-Seite statt nur den Player */
  kickPage?: boolean;
  login: string | null;
  auto: boolean;
  button: HTMLElement;
  view: HTMLElement;
  /** Player (kompakte Ansicht) bzw. die ganze Seite */
  wv: WebviewEl;
  ready: boolean;
  /** Chat neben dem Player (nur kompakte Ansicht) */
  chat: WebviewEl | null;
  chatReady: boolean;
  /** Stumm-Zustand, der beim (Neu-)Aufbau gesetzt wird */
  muted: boolean;
  /** Was im Tab angezeigt wird: Kanalseite, Mod-Ansicht oder Stream-Manager */
  mode: ViewMode;
  /** Kanalpunkte: in dieser Sitzung abgeholte Boni und zuletzt gelesener Kontostand */
  claims: number;
  balance: string | null;
  /** Läuft der Player gerade? null = kein Video (offline, Mod-Ansicht …) */
  playing: boolean | null;
  /** Laufende Aufnahme (nur in Mod-Kanälen) */
  rec: Recording | null;
  recStarting: boolean;
  /** Schnellleiste unter dem Player (nur kompakte Ansicht) */
  qbar: HTMLElement | null;
  /** Leiste über der Schnellleiste: „Bonus abholen“ / „Drop abholen“, nur wenn es etwas gibt */
  cbar: HTMLElement | null;
  /** Übersetzer-Knopf in der Schnellleiste */
  trBtn?: HTMLElement | null;
  trInBtn?: HTMLElement | null;
  /** Kanalpunkte-Bonus liegt bereit (nur ohne automatisches Abholen) */
  bonusReady: boolean;
}

const tabs = new Map<string, Tab>();
let activeId = 'home';
let state: AppState | null = null;

function kickBySlug(slug: string): ChannelView | undefined {
  return state?.kick.find((k) => k.login === slug);
}

/** Kanal zu einem Tab – Twitch oder Kick */
function tabChannel(t: Tab | null | undefined): ChannelView | undefined {
  if (!t) return undefined;
  if (t.kind === 'kick') return t.kick ? kickBySlug(t.kick) : undefined;
  return t.login ? channelByLogin(t.login) : undefined;
}

/** Tabs mit Player (Twitch oder Kick) – für Ton und Lautstärke */
function isMedia(t: Tab | undefined): boolean {
  return !!t && (t.kind === 'stream' || t.kind === 'kick');
}

function channelByLogin(login: string): ChannelView | undefined {
  if (!state) return undefined;
  if (state.own?.login === login) return state.own;
  return state.favorites.find((f) => f.login === login);
}

function createWebview(url: string, onFirstReady: (wv: WebviewEl) => void): WebviewEl {
  const wv = document.createElement('webview') as WebviewEl;
  wv.setAttribute('src', url);
  wv.setAttribute('partition', 'persist:twitch');
  wv.setAttribute('allowpopups', '');
  wv.setAttribute('webpreferences', 'backgroundThrottling=no');
  let first = true;
  let darkTries = 0;
  wv.addEventListener('dom-ready', () => {
    // Twitch-Design dauerhaft auf Dunkel stellen (gilt für alle Twitch-Seiten in Kanalwache)
    if (/^https:\/\/(www|dashboard)\.twitch\.tv\//.test(wv.getURL()) && darkTries < 2) {
      void wv.executeJavaScript(DARK_JS).then((changed) => {
        if (changed === true) {
          darkTries++;
          wv.reload();
        }
      }).catch(() => {});
    }
    if (!first) return;
    first = false;
    onFirstReady(wv);
  });
  return wv;
}

/** Setzt Twitchs Design-Einstellung auf Dunkel; true = musste geändert werden (dann neu laden). */
const DARK_JS = `(() => {
  try {
    if (localStorage.getItem('twilight.theme') !== '1') { localStorage.setItem('twilight.theme', '1'); return true; }
  } catch (e) {}
  return false;
})()`;

/** Prüft, ob im Player ein Video läuft. */
const PLAYING_JS = `(() => {
  const v = document.querySelector('video');
  if (!v) return null;
  return !v.paused && !v.ended && v.readyState >= 2;
})()`;

// ---------- Qualität von Streams im Hintergrund ----------

/**
 * Läuft im Twitch-Player (per toString()): stellt die Qualität auf die niedrigste (low = true) bzw. zurück.
 * Twitchs Player hängt als „mediaPlayerInstance“ an der React-Komponente um das Video – darüber lässt sich die
 * Qualität setzen, ohne Twitchs Menü zu bedienen (und ohne die Auswahl dauerhaft zu speichern).
 * Ergebnis: 'low' | 'already' | 'restored' | 'none' | 'noplayer' | 'noqualities'
 */
function playerQuality(low: boolean): string {
  const w = window as any;
  const findPlayer = (): any => {
    let el: any = document.querySelector('video');
    while (el && el !== document.body) {
      const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'));
      if (key) {
        for (let f = el[key], i = 0; f && i < 120; f = f.return, i++) {
          const mp = f.memoizedProps?.mediaPlayerInstance ?? f.stateNode?.props?.mediaPlayerInstance;
          if (mp) return typeof mp.setQuality === 'function' ? mp : mp.core ?? null;
        }
      }
      el = el.parentElement;
    }
    return null;
  };
  const p = findPlayer();
  if (!p || typeof p.getQualities !== 'function' || typeof p.setQuality !== 'function') return 'noplayer';
  const qs = ((p.getQualities() || []) as any[]).filter((q) => q && q.group !== 'audio_only' && !/audio/i.test(String(q.name ?? '')));
  if (!qs.length) return 'noqualities';
  const rank = (q: any) => Number(q.bitrate) || Number(q.height) || parseInt(String(q.name ?? q.group), 10) || 0;
  const lowest = qs.reduce((a, b) => (rank(b) < rank(a) ? b : a));
  const cur = typeof p.getQuality === 'function' ? p.getQuality() : null;
  const auto = typeof p.isAutoQualityMode === 'function' ? !!p.isAutoQualityMode() : false;
  const setAuto = () => { if (typeof p.setAutoQualityMode === 'function') p.setAutoQualityMode(true); };
  if (low) {
    if (!auto && cur && cur.group === lowest.group) return 'already';
    // Vorherige Wahl merken – „Auto“ oder eine bewusst gewählte bessere Qualität
    if (!w.__kwQPrev) w.__kwQPrev = { auto, group: cur?.group ?? null };
    p.setQuality(lowest);
    return 'low';
  }
  const prev = w.__kwQPrev;
  delete w.__kwQPrev;
  // Zurück: die gemerkte Wahl; sonst – falls der Player in der niedrigsten Stufe hängt – „Auto“
  if (prev && !prev.auto && prev.group && prev.group !== lowest.group) {
    const q = qs.find((x) => x.group === prev.group);
    if (q) { p.setQuality(q); return 'restored'; }
  }
  if (prev || (!auto && cur && cur.group === lowest.group)) { setAuto(); return 'restored'; }
  return 'none';
}
const PLAYER_QUALITY_SRC = playerQuality.toString();

/** Twitch-Tabs, deren Qualität Kanalwache steuert: Zuschauer-Ansicht, keine Aufnahme */
function qualityManaged(t: Tab): boolean {
  return t.kind === 'stream' && t.mode === 'viewer' && t.ready && !t.rec && !t.recStarting;
}

/**
 * Hintergrund-Streams auf niedrigste Qualität, den sichtbaren (und abgeschaltet: alle) zurück.
 * Läuft beim Tab-Wechsel, wenn ein Player fertig geladen ist und alle 15 s (Twitch setzt die Qualität z. B.
 * nach Werbung oder einem Neustart des Streams zurück).
 */
let qualityOff = true;
function applyBgQuality(only?: Tab): void {
  const on = !!state?.settings.bgLowQuality;
  if (!on && qualityOff) return; // aus und schon alles zurückgestellt
  qualityOff = !on;
  for (const t of only ? [only] : tabs.values()) {
    if (!qualityManaged(t)) continue;
    const low = on && t.id !== activeId;
    void t.wv.executeJavaScript(`(${PLAYER_QUALITY_SRC})(${low})`).catch(() => {});
  }
}

// ---------- Kompakte Ansicht: nur Player und Chat ----------

let chatHidden = (() => { try { return localStorage.getItem('kw.chatHidden') === '1'; } catch { return false; } })();
let chatWidth = (() => { try { return Number(localStorage.getItem('kw.chatWidth')) || 340; } catch { return 340; } })();

function applyChatLayout(): void {
  const views = document.getElementById('views')!;
  views.style.setProperty('--chat-w', `${chatWidth}px`);
  views.classList.toggle('chat-hidden', chatHidden);
}

/** Ganze Seite statt Player und Chat – Einstellung des Kanals, sonst die allgemeine */
function channelWantsPage(c: ChannelView | undefined): boolean {
  return c?.fullPage ?? !!state?.settings.fullPage;
}

function wantsPage(t: Tab): boolean {
  return channelWantsPage(tabChannel(t));
}

/** Umschalter in der Kanalliste: ganze Seite ↔ Player und Chat (offener Tab lädt dabei neu) */
function togglePageFor(c: ChannelView, kick: boolean): void {
  const next = !channelWantsPage(c);
  // gleich wie die allgemeine Einstellung → wieder „wie in den Einstellungen“ (null)
  const value = next === !!state?.settings.fullPage ? null : next;
  if (kick) void api.kickUpdate(c.login, { fullPage: value });
  else void api.updateChannel(c.login, { fullPage: value });
}

function pageButton(c: ChannelView, kick: boolean): HTMLElement {
  const page = channelWantsPage(c);
  const site = kick ? 'Kick' : 'Twitch';
  return iconButton('globe',
    page ? tr('Wieder Player und Chat zeigen') : tr`Ganze ${site}-Seite zeigen (nur dieser Kanal)`,
    (e) => { e.stopPropagation(); togglePageFor(c, kick); },
    page ? 'on' : 'off hover-only');
}

function isCompact(t: Tab): boolean {
  return t.kind === 'stream' && t.mode === 'viewer' && !wantsPage(t);
}

function playerUrl(login: string): string {
  return `https://player.twitch.tv/?channel=${login}&parent=twitch.tv&player=popout&enableExtensions=true&muted=false`;
}

function chatUrl(login: string): string {
  // darkpopout erzwingt das dunkle Design im Popout-Chat
  return `https://www.twitch.tv/popout/${login}/chat?popout=&darkpopout`;
}

/**
 * Kicks Einbett-Player (player.kick.com) bleibt in Kanalwache schwarz. Deshalb lädt der Kick-Tab die normale
 * Kanalseite und zieht nur den Player über die ganze Fläche (KICK_PLAYER_JS) – den Chat zeigt Kanalwache daneben.
 * Nebeneffekt: Auf der Kanalseite zählst du als angemeldeter Zuschauer.
 */
function kickPlayerUrl(slug: string): string {
  return `https://kick.com/${slug}`;
}

/** Holt auf der Kick-Kanalseite den Player nach vorn: über die ganze Fläche, Rest der Seite dahinter. */
const KICK_PLAYER_JS = `(() => {
  if (window.__kwKick) return true;
  window.__kwKick = true;
  const st = document.createElement('style');
  // Alle Regeln nur ohne „__kw-off“ – damit lässt sich die ganze Kick-Seite kurz zeigen (Cookie-Hinweis, Altersabfrage …)
  st.textContent = 'html:not(.__kw-off),html:not(.__kw-off) body{overflow:hidden!important;background:#000!important}'
    + 'html:not(.__kw-off) .__kw-player{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;'
    + 'z-index:2147483646!important;background:#000!important;margin:0!important;border-radius:0!important;aspect-ratio:auto!important;transform:none!important}'
    + 'html:not(.__kw-off) .__kw-player .__kw-fill{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;aspect-ratio:auto!important}'
    + 'html:not(.__kw-off) .__kw-player video{width:100%!important;height:100%!important;max-height:none!important;object-fit:contain!important}';
  document.documentElement.appendChild(st);
  window.__kwKickPage = (on) => { document.documentElement.classList.toggle('__kw-off', !!on); if (on) window.scrollTo(0, 0); };
  const pick = () => {
    const vids = Array.from(document.querySelectorAll('video'));
    const cur = document.querySelector('.__kw-player');
    if (cur && vids.some((v) => cur.contains(v))) return;
    const v = vids.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
    if (!v) return;
    const r = v.getBoundingClientRect();
    if (r.width < 80) return;
    if (cur) cur.classList.remove('__kw-player');
    document.querySelectorAll('.__kw-fill').forEach((x) => x.classList.remove('__kw-fill'));
    // Vom Video aus nach oben bis zum äußersten Rahmen, der genau so groß ist wie das Video (darin liegt die Steuerleiste)
    let el = v;
    const path = [];
    while (el.parentElement && el.parentElement !== document.body) {
      const pr = el.parentElement.getBoundingClientRect();
      if (pr.width > r.width + 4 || pr.height > r.height + 4) break;
      path.push(el);
      el = el.parentElement;
    }
    el.classList.add('__kw-player');
    for (const x of path) x.classList.add('__kw-fill');
  };
  pick();
  setInterval(pick, 1500);
  return true;
})()`;

function kickChatUrl(slug: string): string {
  return `https://kick.com/popout/${slug}/chat`;
}

/** Ziehen am Trenner verstellt die Chat-Breite (für alle Tabs gleich). */
function makeSplitter(): HTMLElement {
  const handle = h('div', { class: 'splitter', title: tr('Ziehen, um die Chat-Breite zu ändern · Doppelklick: Standardbreite') });
  handle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const views = document.getElementById('views')!;
    // Die Webviews würden sonst die Mausbewegungen schlucken
    const shield = h('div', { class: 'drag-shield' });
    document.body.append(shield);
    const right = views.getBoundingClientRect().right;
    const move = (ev: PointerEvent) => {
      chatWidth = Math.round(Math.min(Math.max(right - ev.clientX, 260), Math.max(320, views.clientWidth - 360)));
      applyChatLayout();
    };
    const up = () => {
      shield.remove();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      try { localStorage.setItem('kw.chatWidth', String(chatWidth)); } catch { /* egal */ }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });
  handle.addEventListener('dblclick', () => {
    chatWidth = 340;
    applyChatLayout();
    try { localStorage.setItem('kw.chatWidth', '340'); } catch { /* egal */ }
  });
  return handle;
}

// ---------- Seitenleiste: Breite verstellen und einklappen ----------

const SB_MIN = 210, SB_MAX = 460, SB_DEFAULT = 300;
let sidebarWidth = (() => { try { const v = Number(localStorage.getItem('kw.sidebarWidth')); return v >= SB_MIN && v <= SB_MAX ? v : SB_DEFAULT; } catch { return SB_DEFAULT; } })();
let sidebarCollapsed = (() => { try { return localStorage.getItem('kw.sidebarCollapsed') === '1'; } catch { return false; } })();

function applySidebarLayout(): void {
  document.body.style.setProperty('--sb-w', `${sidebarWidth}px`);
  document.body.classList.toggle('sb-collapsed', sidebarCollapsed);
  const btn = document.getElementById('btn-sb-toggle');
  if (btn) {
    btn.title = sidebarCollapsed ? tr('Kanalliste ausklappen') : tr('Kanalliste einklappen (nur Bilder)');
    btn.replaceChildren(icon(sidebarCollapsed ? 'right' : 'left'));
  }
}

function setSidebarCollapsed(v: boolean): void {
  sidebarCollapsed = v;
  try { localStorage.setItem('kw.sidebarCollapsed', v ? '1' : '0'); } catch { /* egal */ }
  applySidebarLayout();
}

function setupSidebarResizer(): void {
  const handle = h('div', { class: 'sb-resizer', title: tr('Ziehen, um die Kanalliste breiter oder schmaler zu machen · Doppelklick: Standardbreite') });
  document.getElementById('sidebar')!.append(handle);
  handle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const shield = h('div', { class: 'drag-shield' });
    document.body.append(shield);
    const move = (ev: PointerEvent) => {
      const x = ev.clientX;
      if (x < SB_MIN - 60) { if (!sidebarCollapsed) setSidebarCollapsed(true); return; }
      if (sidebarCollapsed) setSidebarCollapsed(false);
      sidebarWidth = Math.round(Math.min(Math.max(x, SB_MIN), Math.min(SB_MAX, window.innerWidth - 420)));
      applySidebarLayout();
    };
    const up = () => {
      shield.remove();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      try { localStorage.setItem('kw.sidebarWidth', String(sidebarWidth)); } catch { /* egal */ }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });
  handle.addEventListener('dblclick', () => {
    sidebarWidth = SB_DEFAULT;
    try { localStorage.setItem('kw.sidebarWidth', String(SB_DEFAULT)); } catch { /* egal */ }
    setSidebarCollapsed(false);
  });
  document.getElementById('btn-sb-toggle')!.addEventListener('click', () => setSidebarCollapsed(!sidebarCollapsed));
  applySidebarLayout();
}

/** Baut den Inhalt eines Tabs (neu) auf – kompakt (Player + Chat) oder als ganze Seite. */
function buildTabContent(t: Tab): void {
  t.ready = false;
  t.chatReady = false;
  const onPlayerReady = (wv: WebviewEl) => {
    if (t.wv !== wv) return;
    t.ready = true;
    if (wantMuted(t)) wv.setAudioMuted(true);
    // Gemeinsame Lautstärke gleich übernehmen (danach hält syncVolumes sie aktuell)
    if (isMedia(t)) void wv.executeJavaScript(volSetJs(quickVolume)).catch(() => {});
    // Qualität erst setzen, wenn der Player seine Stufen kennt
    for (const ms of [4000, 12000]) setTimeout(() => { if (t.wv === wv) applyBgQuality(t); }, ms);
    renderTabBar();
  };
  if (t.kind === 'kick' && t.kick) {
    const slug = t.kick;
    if (wantsPage(t)) {
      t.wv = createWebview(`https://kick.com/${slug}`, onPlayerReady);
      t.chat = null;
      t.view.className = 'view stream kick' + (t.id === activeId ? ' active' : '');
      t.view.replaceChildren(t.wv);
      return;
    }
    t.wv = createWebview(kickPlayerUrl(slug), onPlayerReady);
    const wv = t.wv;
    // bei jedem (Neu-)Laden der Seite wieder einrichten
    wv.addEventListener('dom-ready', () => {
      if (t.wv !== wv) return;
      void wv.executeJavaScript(KICK_PLAYER_JS).then(() => wv.executeJavaScript(`window.__kwKickPage(${!!t.kickPage})`)).catch(() => {});
    });
    t.chat = createWebview(kickChatUrl(slug), (wv) => {
      if (t.chat === wv) t.chatReady = true;
    });
    t.cbar = null;
    t.qbar = null;
    t.view.className = 'view stream compact kick' + (t.id === activeId ? ' active' : '');
    t.view.replaceChildren(
      h('div', { class: 'player-pane' }, h('div', { class: 'player-stage' }, t.wv)),
      makeSplitter(),
      h('div', { class: 'chat-pane' }, t.chat),
    );
    return;
  }
  if (t.kind === 'stream' && t.login && isCompact(t)) {
    const login = t.login;
    t.wv = createWebview(playerUrl(login), onPlayerReady);
    t.chat = createWebview(chatUrl(login), (wv) => {
      if (t.chat === wv) t.chatReady = true;
    });
    attachChatHistory(t, t.chat);
    t.view.className = 'view stream compact' + (t.id === activeId ? ' active' : '');
    t.view.replaceChildren(
      h('div', { class: 'player-pane' }, h('div', { class: 'player-stage' }, t.wv), (t.cbar = h('div', { class: 'claimbar', role: 'toolbar', 'aria-label': tr('Giveaways und Abholen') })), (t.qbar = buildQuickbar(t))),
      makeSplitter(),
      h('div', { class: 'chat-pane' }, t.chat),
    );
    t.cbar!.hidden = true;
    renderClaimbar(t);
  } else if (t.kind === 'stream' && t.login && t.mode === 'viewer') {
    // Ganze Twitch-Seite: Abhol-Leiste und Schnellleiste bleiben unten stehen
    t.wv = createWebview(urlFor(t.login, t.mode), onPlayerReady);
    t.chat = null;
    t.view.className = 'view stream fullpage' + (t.id === activeId ? ' active' : '');
    t.view.replaceChildren(
      h('div', { class: 'page-stage' }, t.wv),
      (t.cbar = h('div', { class: 'claimbar', role: 'toolbar', 'aria-label': tr('Giveaways und Abholen') })),
      (t.qbar = buildQuickbar(t)),
    );
    t.cbar.hidden = true;
    renderClaimbar(t);
  } else {
    const url = t.kind === 'login' ? 'https://www.twitch.tv/login' : t.kind === 'kicklogin' ? 'https://kick.com/' : urlFor(t.login!, t.mode);
    t.wv = createWebview(url, onPlayerReady);
    t.chat = null;
    t.cbar = null;
    t.qbar = null;
    t.view.className = 'view stream' + (t.id === activeId ? ' active' : '');
    t.view.replaceChildren(t.wv);
  }
}

function reloadTab(t: Tab): void {
  t.wv.reload();
  t.chat?.reload();
}

// ---------- Moderation ----------

function isMod(login: string): boolean {
  return !!state?.mods.includes(login);
}

function isBroadcaster(login: string): boolean {
  return state?.broadcaster === login;
}

function urlFor(login: string, mode: ViewMode): string {
  if (mode === 'mod') return `https://www.twitch.tv/moderator/${login}`;
  if (mode === 'manager') return `https://dashboard.twitch.tv/u/${login}/stream-manager`;
  return `https://www.twitch.tv/${login}`;
}

const MODE_LABEL: Record<ViewMode, string> = { viewer: tr('Zuschauer'), mod: tr('Mod-Ansicht'), manager: tr('Stream-Manager') };

function setMode(t: Tab, mode: ViewMode): void {
  if (t.kind !== 'stream' || !t.login || t.mode === mode) return;
  if (t.rec) {
    if (!confirm(tr('Beim Umschalten endet die laufende Aufnahme (sie wird gespeichert). Trotzdem umschalten?'))) return;
    void stopRecording(t).then(() => setMode(t, mode));
    return;
  }
  if (t.ready) t.muted = t.wv.isAudioMuted();
  t.mode = mode;
  buildTabContent(t);
  renderTabBar();
}

/** Legt einen Tab an (Ansicht, Webviews) und trägt ihn ein – gemeinsam für Stream-, Kick- und Anmelde-Tabs */
function createTab(fields: Pick<Tab, 'id' | 'kind' | 'login' | 'auto' | 'muted' | 'mode'> & { kick?: string }, viewClass = 'view stream'): Tab {
  const view = h('section', { class: viewClass });
  document.getElementById('views')!.append(view);
  const tab: Tab = {
    ...fields, button: h('div'), view,
    wv: null as unknown as WebviewEl, ready: false, chat: null, chatReady: false,
    claims: 0, balance: null, playing: null, rec: null, recStarting: false, qbar: null, cbar: null, bonusReady: false,
  };
  buildTabContent(tab);
  tabs.set(tab.id, tab);
  return tab;
}

/** Neuer Stream-Tab in den Vordergrund – automatisch geöffnete nur, wenn gerade nichts anderes läuft */
function showNewStreamTab(id: string, opts: { auto: boolean; muted: boolean; focus: boolean }, muteKeyId: string): void {
  if (opts.focus) activate(id);
  else if (opts.auto && activeId === 'home' && tabs.size === 1) {
    activate(id);
    // Automatisch geöffnet: Stumm-Einstellung für automatisch geöffnete Streams beachten
    if (singleAudio()) setAudioTab(id, opts.muted || mutedChannels.has(muteKeyId));
  } else renderTabBar();
}

function openStream(login: string, opts: { auto: boolean; muted: boolean; focus: boolean; mode?: ViewMode }): void {
  const id = `stream:${login}`;
  const existing = tabs.get(id);
  if (existing) {
    if (opts.mode && !opts.auto) setMode(existing, opts.mode);
    if (opts.focus) activate(id);
    return;
  }
  createTab({ id, kind: 'stream', login, auto: opts.auto, muted: opts.muted || mutedChannels.has(login), mode: opts.mode ?? 'viewer' });
  showNewStreamTab(id, opts, login);
  if (opts.auto) toast(tr`${channelByLogin(login) ? displayName(channelByLogin(login)!) : login} ist live – du schaust jetzt zu.`);
}

/** Anmelde-Tab offen (z. B. nach einem Fehler): von vorn beginnen */
function restartLoginTab(id: string, url: string): boolean {
  const t = tabs.get(id);
  if (!t) return false;
  void t.wv.loadURL(url).catch(() => {});
  activate(id);
  return true;
}

function openLogin(): void {
  if (restartLoginTab('login', 'https://www.twitch.tv/login')) return;
  createTab({ id: 'login', kind: 'login', login: null, auto: false, muted: false, mode: 'viewer' });
  activate('login');
  toast(tr('Hinweis: „Mit Google anmelden“ geht hier nicht (Google sperrt das). Nimm Benutzername und Passwort – oder Einstellungen → Konto & Kanäle → „Mit externem Browser …“.'));
}

function openKick(slug: string, opts: { auto: boolean; muted: boolean; focus: boolean }): void {
  const id = `kick:${slug}`;
  if (tabs.has(id)) {
    if (opts.focus) activate(id);
    return;
  }
  createTab({ id, kind: 'kick', kick: slug, login: null, auto: opts.auto, muted: opts.muted || mutedChannels.has(id), mode: 'viewer' }, 'view stream kick');
  showNewStreamTab(id, opts, id);
  const ch = kickBySlug(slug);
  if (opts.auto) toast(tr`${ch ? displayName(ch) : slug} ist live auf Kick – du schaust jetzt zu.`);
}

/** Kick-Tab: ganze Kick-Seite zeigen bzw. wieder nur den Player */
function toggleKickPage(t: Tab): void {
  if (t.kind !== 'kick') return;
  t.kickPage = !t.kickPage;
  if (t.ready) void t.wv.executeJavaScript(`window.__kwKickPage && window.__kwKickPage(${t.kickPage})`).catch(() => {});
  renderTabBar();
}

/** Kick-Startseite zum Anmelden (oben rechts „Anmelden“) */
function openKickLogin(): void {
  if (restartLoginTab('kicklogin', 'https://kick.com/')) return;
  createTab({ id: 'kicklogin', kind: 'kicklogin', login: null, auto: false, muted: true, mode: 'viewer' });
  activate('kicklogin');
  toast(tr('Oben rechts auf der Kick-Seite „Anmelden“ klicken. „Mit Google anmelden“ geht hier nicht (Google sperrt das) – nimm E-Mail und Passwort oder Einstellungen → Konto & Kanäle → „Mit externem Browser …“.'));
}

function closeTab(id: string, batch = false, recStopped = false): void {
  const t = tabs.get(id);
  if (!t) return;
  if ((t.rec || t.recStarting) && !recStopped) {
    if (!batch && !confirm(tr`Bei ${tabLabel(t)} läuft eine Aufnahme. Aufnahme beenden (wird gespeichert) und Tab schließen?`)) return;
    void stopRecording(t).then(() => {
      closeTab(id, false, true);
    });
    return;
  }
  if (t.kind === 'kick' && t.kick) {
    closedTabs.push({ login: t.kick, mode: 'viewer', index: [...tabs.keys()].indexOf(id), kick: true });
    if (closedTabs.length > 20) closedTabs.shift();
  }
  if (t.kind === 'stream' && t.login) {
    closedTabs.push({ login: t.login, mode: t.mode, index: [...tabs.keys()].indexOf(id) });
    if (closedTabs.length > 20) closedTabs.shift();
  }
  // Beim Schließen des aktiven Tabs zum Nachbarn wechseln (wie im Browser)
  const seq = tabSequence();
  const idx = seq.indexOf(id);
  t.view.remove();
  tabs.delete(id);
  renderClaimbars();
  if (batch) return;
  if (audioTabId === id) audioTabId = null;
  if (activeId === id) {
    const rest = tabSequence();
    activate(rest[Math.min(idx, rest.length - 1)] ?? 'home');
  } else renderTabBar();
}

const FIXED_VIEWS = ['home', 'giveaways', 'drops', 'twitch'];
/** Feste Seiten, die beim Durchschalten (Strg+Tab, Strg+1–9) mitzählen */
const NAV_VIEWS = ['home', 'giveaways'];

function activate(id: string): void {
  activeId = tabs.has(id) || FIXED_VIEWS.includes(id) ? id : 'home';
  if (activeId === 'twitch') ensureTwitchHome();
  for (const x of tabs.values()) syncIncoming(x);
  // Ton folgt dem aktiven Stream; auf Übersicht/Giveaways läuft der bisherige weiter
  if (singleAudio() && isMedia(tabs.get(activeId)) && audioTabId !== activeId) setAudioTab(activeId, isRememberedMuted(activeId));
  for (const v of FIXED_VIEWS) document.getElementById(`view-${v}`)!.classList.toggle('active', activeId === v);
  for (const t of tabs.values()) t.view.classList.toggle('active', t.id === activeId);
  if (activeId === 'home') renderHome();
  if (activeId === 'giveaways') renderGiveaways();
  applyBgQuality();
  renderTabBar();
  renderSidebar();
}

// ---------- Tab-Leiste ----------

/** Reihenfolge aller Tabs: erst die festen, dann die offenen Streams */
function tabSequence(): string[] {
  return [...NAV_VIEWS, ...tabs.keys()];
}

function tabLabel(t: Tab): string {
  const ch = tabChannel(t);
  if (t.kind === 'login') return tr('Twitch-Anmeldung');
  if (t.kind === 'kicklogin') return tr('Kick-Anmeldung');
  return ch ? displayName(ch) : (t.kick ?? t.login!);
}

let tabScroll = 0;
let lastShownActive: string | null = null;

function tabButton(t: Tab): HTMLElement {
  const ch = tabChannel(t);
  const live = !!ch?.status?.live;
  const muted = t.ready && t.wv.isAudioMuted();
  const single = singleAudio();
  const audible = isAudible(t);
  // Bei „nur ein Tab“ sind alle anderen sowieso stumm – dort nur den Ton-Tab hervorheben
  const showMuted = single ? t.id === audioTabId && muted : muted;
  const label = tabLabel(t);
  const title = t.mode === 'viewer' ? label : `${label} – ${MODE_LABEL[t.mode]}`;
  const btn = h('div', {
    class: `tab${t.id === activeId ? ' active' : ''}${t.kind === 'kick' ? ' is-kick' : ''}${t.mode !== 'viewer' ? ` mode-${t.mode}` : ''}${showMuted ? ' is-muted' : ''}${single && audible ? ' has-audio' : ''}`,
    role: 'tab', title, draggable: 'true', 'data-tab': t.id, 'aria-selected': String(t.id === activeId),
  },
    t.mode === 'mod' ? h('span', { class: 'tab-mode', title: tr('Mod-Ansicht') }, icon('shield'))
      : t.mode === 'manager' ? h('span', { class: 'tab-mode', title: tr('Stream-Manager') }, icon('dashboard'))
        : ch ? avatar(ch, 'xs') : null,
    h('span', { class: 'tab-label', text: label }),
    t.kind === 'kick' ? h('span', { class: 'kick-tag', title: 'Kick', text: 'K' }) : null,
    live && t.playing === false
      ? h('span', {
          class: 'paused-flag',
          title: tr('Player pausiert – solange zählst du nicht als Zuschauer und bekommst keine Kanalpunkte. Klick zum Fortsetzen.'),
          onclick: (e: MouseEvent) => {
            e.stopPropagation();
            void t.wv.executeJavaScript(`(() => { const v = document.querySelector('video'); if (v) v.play(); })()`).catch(() => {});
            setTimeout(() => void claimPoints(), 1500);
          },
        }, icon('pause'))
      : live ? h('span', { class: 'live-dot', title: t.playing ? tr('Live – Player läuft, du wirst als Zuschauer gezählt') : 'Live' }) : null,
    t.rec ? h('span', { class: 'rec-badge', title: tr('Aufnahme läuft') }, 'REC') : null,
    t.auto ? h('span', { class: 'tag', text: 'auto', title: tr('Automatisch geöffnet') }) : null,
    t.balance
      ? h('span', {
          class: `pts${t.claims ? ' has-claims' : ''}`,
          title: tr`Kanalpunkte: ${t.balance}${t.claims ? tr` · ${t.claims}× Bonus abgeholt in dieser Sitzung` : ''}`,
        }, icon('coin'), h('span', { text: t.balance }))
      : null,
    isMedia(t)
      ? iconButton(muted ? 'mute' : 'volume',
          single && t.id !== audioTabId ? tr('Ton hierher holen (die anderen Tabs werden stumm)')
            : muted ? tr('Ton einschalten (Strg+M)') : tr('Stumm schalten (Strg+M)'), (e) => {
          e.stopPropagation();
          toggleMute(t);
        }, 'tab-btn tab-mute')
      : null,
    iconButton('close', tr('Tab schließen (Strg+W)'), (e) => {
      e.stopPropagation();
      closeTab(t.id);
    }, 'tab-btn'),
  );
  btn.addEventListener('click', () => activate(t.id));
  btn.addEventListener('auxclick', (e) => {
    if ((e as MouseEvent).button === 1) closeTab(t.id);
  });
  btn.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    showTabMenu(t, e.clientX, e.clientY);
  });
  // Umsortieren per Ziehen
  btn.addEventListener('dragstart', (e) => {
    e.dataTransfer?.setData('text/kw-tab', t.id);
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    btn.classList.add('dragging');
  });
  btn.addEventListener('dragend', () => {
    btn.classList.remove('dragging');
    document.querySelectorAll('.drop-before, .drop-after').forEach((x) => x.classList.remove('drop-before', 'drop-after'));
  });
  btn.addEventListener('dragover', (e) => {
    if (!e.dataTransfer?.types.includes('text/kw-tab')) return;
    e.preventDefault();
    const r = btn.getBoundingClientRect();
    const before = e.clientX < r.left + r.width / 2;
    btn.classList.toggle('drop-before', before);
    btn.classList.toggle('drop-after', !before);
  });
  btn.addEventListener('dragleave', () => btn.classList.remove('drop-before', 'drop-after'));
  btn.addEventListener('drop', (e) => {
    e.preventDefault();
    const from = e.dataTransfer?.getData('text/kw-tab');
    const before = btn.classList.contains('drop-before');
    btn.classList.remove('drop-before', 'drop-after');
    if (from && from !== t.id) moveTab(from, t.id, before);
  });
  t.button = btn;
  return btn;
}

function moveTab(fromId: string, toId: string, before: boolean): void {
  const entries = [...tabs.entries()];
  const from = entries.findIndex(([id]) => id === fromId);
  if (from < 0) return;
  const [moved] = entries.splice(from, 1);
  let to = entries.findIndex(([id]) => id === toId);
  if (to < 0) return;
  if (!before) to++;
  entries.splice(to, 0, moved);
  tabs.clear();
  for (const [id, t] of entries) tabs.set(id, t);
  renderTabBar();
}

function updateScrollButtons(): void {
  const sc = document.querySelector<HTMLElement>('.tabs-scroll');
  const left = document.getElementById('tabs-left');
  const right = document.getElementById('tabs-right');
  if (!sc || !left || !right) return;
  const overflow = sc.scrollWidth > sc.clientWidth + 2;
  left.hidden = right.hidden = !overflow;
  // Bei Windows-Skalierung (125 % …) bleibt beim Scrollen ganz nach rechts oft ein Rest unter 1 px –
  // mit 1 px Toleranz blieb der Rand ausgeblendet und das X des letzten Tabs kaum sichtbar.
  const atStart = sc.scrollLeft <= 3;
  const atEnd = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 3;
  (left as HTMLButtonElement).disabled = atStart;
  (right as HTMLButtonElement).disabled = atEnd;
  // Kanten andeuten, wenn links/rechts noch Tabs versteckt sind
  sc.classList.toggle('fade-left', overflow && !atStart);
  sc.classList.toggle('fade-right', overflow && !atEnd);
}

/**
 * Die Tab-Leiste wird bei jeder Statusänderung neu aufgebaut (Live-Abfrage, Giveaways, Kanalpunkte …), in
 * aktiven Chats mehrmals pro Sekunde. Passiert das zwischen Drücken und Loslassen der Maus, ist das
 * gedrückte X schon ersetzt und der Klick geht verloren. Deshalb: solange die Maus in der Leiste gedrückt
 * ist, nicht neu aufbauen – direkt nach dem Klick wird es nachgeholt.
 */
let tabbarPressed = false;
let tabbarPending = false;

function setupTabbarGuard(): void {
  const bar = document.getElementById('tabbar')!;
  let safety = 0;
  bar.addEventListener('pointerdown', () => {
    tabbarPressed = true;
    // Sicherheitsnetz: Wird die Maus über einem Stream losgelassen, bekommt das Fenster kein pointerup mit
    clearTimeout(safety);
    safety = window.setTimeout(release, 1500);
  }, true);
  function release(): void {
    clearTimeout(safety);
    if (!tabbarPressed) return;
    tabbarPressed = false;
    // erst nach dem Klick (der im selben Durchlauf nach pointerup kommt) neu aufbauen
    if (tabbarPending) setTimeout(() => { if (!tabbarPressed && tabbarPending) renderTabBar(); }, 0);
  }
  for (const ev of ['pointerup', 'pointercancel', 'dragend', 'blur']) window.addEventListener(ev, release, true);
}

const tabsResize = new ResizeObserver(() => updateScrollButtons());

function renderTabBar(): void {
  if (tabbarPressed) { tabbarPending = true; return; }
  tabbarPending = false;
  const bar = document.getElementById('tabbar')!;
  const oldScroll = bar.querySelector<HTMLElement>('.tabs-scroll');
  // ganz rechts gescrollt? Dann nach dem Neuaufbau wieder ganz rechts (nicht auf die alte Pixelzahl)
  let tabScrollAtEnd = false;
  if (oldScroll) {
    tabScroll = oldScroll.scrollLeft;
    tabScrollAtEnd = oldScroll.scrollWidth > oldScroll.clientWidth + 2 && oldScroll.scrollLeft + oldScroll.clientWidth >= oldScroll.scrollWidth - 3;
  }
  // Pfeile so übernehmen, wie sie waren – sonst ist die Leiste beim Zurückscrollen kurz breiter und
  // landet zu weit links: der letzte Tab rutscht dann unter Pfeil/Listen-Knopf und sein X ist nicht klickbar.
  const arrowsShown = !(document.getElementById('tabs-right') as HTMLButtonElement | null)?.hidden;

  const fixed = h('div', { class: 'tabs-fixed' },
    h('button', { class: `tab home-tab${activeId === 'home' ? ' active' : ''}`, type: 'button', title: tr('Übersicht (Strg+1)'), onclick: () => activate('home') },
      icon('home'), h('span', { text: tr('Übersicht') })),
    h('button', { class: `tab home-tab${activeId === 'giveaways' ? ' active' : ''}`, type: 'button', title: tr('Giveaways (Strg+2)'), onclick: () => activate('giveaways') },
      icon('gift'), h('span', { text: 'Giveaways' }),
      openGiveaways().length ? h('span', { class: 'pill', text: String(openGiveaways().length) }) : null),
    state?.auth.loggedIn && state.settings.dropsCheck
      ? h('button', { class: `tab home-tab${activeId === 'drops' ? ' active' : ''}`, type: 'button', title: tr('Drops – Fortschritt und abholen'), onclick: () => activate('drops') },
          icon('trophy'), h('span', { text: 'Drops' }),
          drops.ready ? h('span', { class: 'pill', text: String(drops.ready) }) : null)
      : null,
    h('button', { class: `tab home-tab${activeId === 'twitch' ? ' active' : ''}`, type: 'button', title: tr('Startseite von Twitch – Kanäle öffnen sich hier als Tab'), onclick: () => activate('twitch') },
      icon('compass'), h('span', { text: 'Twitch' })),
  );

  const scroller = h('div', { class: 'tabs-scroll', role: 'tablist' }, ...[...tabs.values()].map(tabButton));
  scroller.addEventListener('wheel', (e) => {
    // Mausrad scrollt die Tabs seitwärts
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!d) return;
    e.preventDefault();
    scroller.scrollLeft += d;
  }, { passive: false });
  scroller.addEventListener('scroll', updateScrollButtons);
  // Leerer Bereich rechts von den Tabs nimmt ebenfalls abgelegte Tabs an (= ans Ende)
  scroller.addEventListener('dragover', (e) => {
    if (e.target === scroller && e.dataTransfer?.types.includes('text/kw-tab')) e.preventDefault();
  });
  scroller.addEventListener('drop', (e) => {
    if (e.target !== scroller) return;
    const from = e.dataTransfer?.getData('text/kw-tab');
    const last = [...tabs.keys()].pop();
    if (from && last && from !== last) moveTab(from, last, false);
  });

  const step = () => Math.max(160, scroller.clientWidth * 0.7);
  const leftBtn = h('button', { id: 'tabs-left', class: 'icon-btn scroll-btn', type: 'button', title: tr('Nach links'), hidden: !arrowsShown,
    onclick: () => scroller.scrollBy({ left: -step(), behavior: 'smooth' }) }, icon('left'));
  const rightBtn = h('button', { id: 'tabs-right', class: 'icon-btn scroll-btn', type: 'button', title: tr('Nach rechts'), hidden: !arrowsShown,
    onclick: () => scroller.scrollBy({ left: step(), behavior: 'smooth' }) }, icon('right'));
  const listBtn = h('button', {
    id: 'tabs-list-btn', class: `icon-btn list-btn${tabListOpen ? ' on-accent' : ''}`, type: 'button', title: tr('Alle Tabs anzeigen (Strg+K)'),
    onclick: (e: MouseEvent) => { e.stopPropagation(); toggleTabList(); },
  }, icon('list'), tabs.size ? h('span', { class: 'list-count', text: String(tabs.size) }) : null);

  const unread = state?.notifs?.unread ?? 0;
  const notifBtn = state?.auth.loggedIn && state.settings.twitchNotifs
    ? h('button', {
        id: 'notif-btn', class: `icon-btn list-btn${notifOpen ? ' on-accent' : ''}`, type: 'button',
        title: unread ? (unread === 1 ? tr`${unread} neue Twitch-Benachrichtigung (Strg+B)` : tr`${unread} neue Twitch-Benachrichtigungen (Strg+B)`) : tr('Twitch-Benachrichtigungen (Strg+B)'),
        onclick: (e: MouseEvent) => { e.stopPropagation(); toggleNotifs(); },
      }, icon('bell'), unread ? h('span', { class: 'list-count notif-count', text: unread > 99 ? '99+' : String(unread) }) : null)
    : null;

  const parts: Child[] = [fixed, h('span', { class: 'tab-sep' }), leftBtn, scroller, rightBtn, notifBtn, listBtn];

  // Werkzeuge des aktiven Tabs stehen in der zweiten Leiste (rechts neben den Favoriten)
  const toolsZone = document.getElementById('tab-tools-zone')!;
  toolsZone.replaceChildren();
  const active = tabs.get(activeId);
  if (active) {
    const login = active.login;
    const second: ViewMode | null = !login || active.kind !== 'stream'
      ? null
      : isBroadcaster(login) ? 'manager' : isMod(login) || active.mode === 'mod' ? 'mod' : null;
    toolsZone.append(
      h('div', { class: 'tab-tools' },
        second
          ? h('div', { class: 'seg', role: 'group', 'aria-label': tr('Ansicht') },
              ...(['viewer', second] as ViewMode[]).map((m) =>
                h('button', {
                  type: 'button',
                  class: `seg-btn${active.mode === m ? ' on' : ''}`,
                  'aria-pressed': String(active.mode === m),
                  title: m === 'viewer' ? tr('Nur Stream und Chat') : m === 'mod' ? tr('Twitchs Mod-Ansicht mit allen Moderations-Werkzeugen') : tr('Dein Stream-Manager'),
                  onclick: () => setMode(active, m),
                }, icon(m === 'viewer' ? 'user' : m === 'mod' ? 'shield' : 'dashboard'), h('span', { text: MODE_LABEL[m] }))))
          : null,
        active.kind === 'stream' && active.mode === 'viewer' && active.login !== state?.own?.login
          ? h('span', {
              class: `pts-display${active.balance ? '' : ' empty'}`,
              title: active.balance
                ? tr`Kanalpunkte in diesem Kanal: ${active.balance}${active.claims ? tr` · ${active.claims}× Bonus abgeholt in dieser Sitzung` : ''}`
                : tr('Kanalpunkte – erscheinen, sobald der Chat geladen ist (nur wenn der Kanal Kanalpunkte nutzt und du angemeldet bist)'),
            }, icon('coin'), h('span', { text: active.balance ?? '–' }))
          : null,
        isCompact(active) || (active.kind === 'kick' && !wantsPage(active))
          ? iconButton('chat', chatHidden ? tr('Chat einblenden') : tr('Chat ausblenden'), () => {
              chatHidden = !chatHidden;
              try { localStorage.setItem('kw.chatHidden', chatHidden ? '1' : '0'); } catch { /* egal */ }
              applyChatLayout();
              renderTabBar();
            }, chatHidden ? '' : 'on-accent')
          : null,
        active.rec || active.recStarting || canRecord(active)
          ? h('button', {
              type: 'button',
              class: `rec-btn${active.rec ? ' on' : ''}`,
              disabled: active.recStarting || !!active.rec?.stopping,
              title: active.rec ? tr('Aufnahme beenden und speichern (Strg+Umschalt+R)') : tr('Aufnahme starten (Strg+Umschalt+R) – nur in Kanälen, in denen du Mod bist'),
              onclick: () => void toggleRecording(active),
            },
            h('span', { class: active.rec ? 'rec-square' : 'rec-dot' }),
            h('span', { 'data-rec-tick': active.id, text: active.rec ? recLabel(active.rec) : active.recStarting ? tr('Startet …') : tr('Aufnehmen') }))
          : null,
        active.kind === 'kick' && !wantsPage(active)
          ? h('button', {
              type: 'button',
              class: `clip-btn${active.kickPage ? ' on' : ''}`,
              'aria-pressed': String(!!active.kickPage),
              title: active.kickPage
                ? tr('Wieder nur den Player zeigen')
                : tr('Ganze Kick-Seite zeigen – z. B. um den Cookie-Hinweis oder eine Altersabfrage wegzuklicken'),
              onclick: () => toggleKickPage(active),
            }, icon(active.kickPage ? 'left' : 'globe'), h('span', { text: active.kickPage ? tr('Nur Player') : tr('Kick-Seite zeigen') }))
          : null,
        canClip(active)
          ? h('button', {
              type: 'button',
              class: 'clip-btn',
              title: tr('Clip erstellen (Alt+X) – öffnet Twitchs Clip-Editor'),
              onclick: () => void createClip(active),
            }, icon('clip'), h('span', { text: 'Clip' }))
          : null,
        iconButton('refresh', tr('Neu laden (Strg+R)'), () => reloadTab(active)),
        iconButton('external', tr('Im Browser öffnen'), () => openTabExternal(active)),
      ),
    );
  }

  bar.replaceChildren(...parts.filter((x): x is Node => !!x && typeof x !== 'string'));
  const restoreScroll = () => { scroller.scrollLeft = tabScrollAtEnd ? scroller.scrollWidth : tabScroll; };
  restoreScroll();
  // Haben sich die Pfeile ein-/ausgeblendet, ändert sich die Breite – dann noch einmal einstellen
  updateScrollButtons();
  restoreScroll();
  tabsResize.disconnect();
  tabsResize.observe(scroller);
  // Neu aktivierten Tab sichtbar machen
  if (active && lastShownActive !== activeId) active.button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  lastShownActive = activeId;
  updateScrollButtons();
  if (tabListOpen) renderTabList();
  renderFavBar();
  updateQuickbars();
  syncOpenChannels();
}

// ---------- Schnellleiste unter dem Player ----------

let quickVolume = (() => { try { const v = Number(localStorage.getItem('kw.volume')); return Number.isFinite(v) && v > 0 ? Math.min(100, v) : 100; } catch { return 100; } })();
let openChannelsKey = '';

/** Meldet dem Hauptprozess, welche Kanäle als Tab offen sind – dort wird der Chat zum Schreiben verbunden. */
function syncOpenChannels(): void {
  const list = [...tabs.values()].filter((t) => t.kind === 'stream' && t.login).map((t) => t.login!).sort();
  const key = list.join(',');
  if (key === openChannelsKey) return;
  openChannelsKey = key;
  void api.setOpenChannels(list);
}

function expandMessage(text: string, t: Tab): string {
  const ch = t.login ? channelByLogin(t.login) : undefined;
  return text
    .replace(/\{(kanal|channel)\}/gi, ch ? displayName(ch) : t.login ?? '')
    .replace(/\{(ich|me)\}/gi, state?.auth.user ?? '');
}

// ---------- Gemeinsame Lautstärke für alle Streams ----------

/** Liest Lautstärke und Twitchs eigenen Stumm-Zustand im Player. known = Kanalwache hat dieses Video schon eingestellt. */
const VOL_READ_JS = `(() => {
  const v = document.querySelector('video');
  if (!v) return null;
  // user = du hast im Player gerade selbst geklickt, gescrollt oder eine Taste gedrückt
  return { vol: Math.round(v.volume * 100), muted: v.muted, known: v.__kw === true, user: Date.now() - (window.__kwUserAt || 0) < 4000 };
})()`;

/** Setzt die Lautstärke im Player, hebt Twitchs eigenes Stummschalten auf (stumm schaltet Kanalwache selbst) und merkt sie für neue Player. */
function volSetJs(vol: number): string {
  return `(() => {
    const v = document.querySelector('video');
    if (!window.__kwHooked) {
      window.__kwHooked = true;
      const mark = () => { window.__kwUserAt = Date.now(); };
      for (const ev of ['pointerdown', 'wheel', 'keydown']) window.addEventListener(ev, mark, true);
    }
    try { localStorage.setItem('volume', '${(vol / 100).toFixed(2)}'); localStorage.setItem('muted', 'false'); } catch (e) {}
    if (!v) return false;
    v.volume = ${vol / 100};
    v.muted = false;
    v.__kw = true;
    return true;
  })()`;
}

function setCentralVolume(v: number): void {
  quickVolume = Math.max(0, Math.min(100, Math.round(v)));
  try { localStorage.setItem('kw.volume', String(quickVolume)); } catch { /* egal */ }
  for (const el of document.querySelectorAll<HTMLInputElement>('.qb-vol')) if (document.activeElement !== el) el.value = String(quickVolume);
}

function setVolume(_t: Tab, v: number): void {
  setCentralVolume(v);
  void syncVolumes(true);
}

let volSyncing = false;
let volBgAt = 0;

/**
 * Hält die Lautstärke in allen Playern gleich. Änderungen an Twitchs eigenem Regler im aktiven Stream
 * werden zur neuen gemeinsamen Lautstärke; Twitchs Stumm-Knopf schaltet wie Strg+M um.
 */
async function syncVolumes(all = false): Promise<void> {
  if (volSyncing) return;
  volSyncing = true;
  try {
    const startVol = quickVolume;
    const media = [...tabs.values()].filter((t) => isMedia(t) && t.ready && t.mode === 'viewer');
    // Twitchs Regler bedienen kann man nur im sichtbaren Player – den jede Sekunde prüfen. Die anderen nur
    // alle 10 Sekunden (falls Twitch dort die Lautstärke zurücksetzt) oder sofort, wenn sie sich geändert hat.
    const active = media.find((t) => t.id === activeId);
    if (active) await syncVolumeOf(active, true);
    if (all || quickVolume !== startVol || Date.now() - volBgAt > 10_000) {
      volBgAt = Date.now();
      for (const t of media) if (t !== active) await syncVolumeOf(t, false);
    }
  } finally {
    volSyncing = false;
  }
}

/** Lautstärke eines Players lesen; im aktiven Player Twitchs Regler/Stumm-Knopf übernehmen; sonst angleichen */
async function syncVolumeOf(t: Tab, isActive: boolean): Promise<void> {
  type VolInfo = { vol: number; muted: boolean; known: boolean; user: boolean };
  let r: VolInfo | null;
  try {
    r = (await t.wv.executeJavaScript(VOL_READ_JS)) as VolInfo | null;
  } catch {
    return;
  }
  if (!r) return;
  if (isActive && r.known && r.user) {
    if (r.muted) {
      // Twitchs Stumm-Knopf im aktiven Player → zentral umschalten
      toggleMute(t);
    } else if (Math.abs(r.vol - quickVolume) > 1) {
      // Twitchs Regler im aktiven Player bewegt → neue gemeinsame Lautstärke
      setCentralVolume(r.vol);
    }
  }
  if (!r.known || r.muted || Math.abs(r.vol - quickVolume) > 1) {
    await t.wv.executeJavaScript(volSetJs(quickVolume)).catch(() => {});
  }
}

// ---------- Chat-Verlauf (eigene Nachrichten) ----------

/**
 * Verlauf der eigenen Chat-Nachrichten – direkt in der Chateingabe von Twitch.
 * chatHistoryUi wird per toString() in den Popout-Chat geschickt und darf nichts von außen benutzen.
 * Rückmeldungen an Kanalwache laufen über console.log mit dem Präfix „__kw:“.
 */
function chatHistoryUi(initial: string[], txt: { button: string; head: string; clear: string; resend: string; edit: string }): void {
  const w = window as any;
  if (w.__kwHistSet) { w.__kwHistSet(initial); return; }
  let hist: string[] = initial;
  let open = false;
  let sel = 0;
  const send = (kind: string, text?: string) => console.log('__kw:' + kind + ':' + JSON.stringify(text ?? ''));
  const input = (): HTMLElement | null => document.querySelector('[data-a-target="chat-input"]');
  const inputText = (el: HTMLElement) => ((el as HTMLTextAreaElement).value ?? el.innerText ?? '').replace(/ /g, ' ').trim();

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.title = txt.button;
  btn.textContent = '↺';
  Object.assign(btn.style, {
    position: 'fixed', zIndex: '9999', width: '24px', height: '22px', padding: '0', border: '0', borderRadius: '6px 6px 0 0',
    background: '#2f2f35', color: '#bf94ff', font: '600 14px/22px sans-serif', cursor: 'pointer', display: 'none',
  });
  const pop = document.createElement('div');
  Object.assign(pop.style, {
    position: 'fixed', zIndex: '10000', display: 'none', flexDirection: 'column', background: '#1f1f23', color: '#efeff1',
    border: '1px solid #3a3a3d', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,.6)', font: '13px/1.35 sans-serif', overflow: 'hidden',
  });
  document.body.append(btn, pop);

  const place = () => {
    const el = input();
    if (!el) { btn.style.display = 'none'; if (open) close(); return; }
    const r = el.getBoundingClientRect();
    if (!r.width) { btn.style.display = 'none'; return; }
    btn.style.display = hist.length ? 'block' : 'none';
    btn.style.left = `${Math.round(r.right - 30)}px`;
    btn.style.top = `${Math.round(r.top - 22)}px`;
    if (open) {
      pop.style.left = `${Math.round(r.left)}px`;
      pop.style.width = `${Math.round(r.width)}px`;
      pop.style.bottom = `${Math.round(window.innerHeight - r.top + 4)}px`;
      pop.style.maxHeight = `${Math.round(Math.max(120, r.top - 16))}px`;
    }
  };

  // Text ins Eingabefeld setzen übernimmt Kanalwache mit echten Tastendrücken – Twitchs Editor (Slate)
  // gerät durcheinander, wenn die Seite selbst Text einfügt oder löscht (danach ließ sich nichts mehr löschen).
  const insert = (text: string) => {
    input()?.focus();
    send('insert', text);
  };

  const render = () => {
    pop.replaceChildren();
    const head = document.createElement('div');
    Object.assign(head.style, { display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderBottom: '1px solid #3a3a3d', color: '#adadb8', fontSize: '12px' });
    const title = document.createElement('span');
    title.textContent = txt.head;
    title.style.flex = '1';
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.textContent = txt.clear;
    Object.assign(clear.style, { background: 'none', border: '0', color: '#bf94ff', cursor: 'pointer', font: 'inherit' });
    clear.onclick = () => { send('clear'); close(); };
    head.append(title, clear);
    const list = document.createElement('div');
    Object.assign(list.style, { overflowY: 'auto', padding: '4px' });
    hist.forEach((text, i) => {
      const row = document.createElement('div');
      Object.assign(row.style, { display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '6px', background: i === sel ? '#3a3a3d' : 'transparent' });
      const msg = document.createElement('button');
      msg.type = 'button';
      msg.textContent = text;
      msg.title = txt.resend;
      Object.assign(msg.style, { flex: '1', minWidth: '0', textAlign: 'left', background: 'none', border: '0', color: 'inherit', font: 'inherit', padding: '6px 8px', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' });
      msg.onclick = () => { send('resend', text); close(); };
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.textContent = '✎';
      edit.title = txt.edit;
      Object.assign(edit.style, { flex: 'none', background: 'none', border: '0', color: '#adadb8', cursor: 'pointer', font: '14px sans-serif', padding: '4px 8px' });
      edit.onclick = () => { close(); insert(text); };
      row.onmouseenter = () => { sel = i; for (const [j, c] of Array.from(list.children).entries()) (c as HTMLElement).style.background = j === sel ? '#3a3a3d' : 'transparent'; };
      row.append(msg, edit);
      list.append(row);
    });
    pop.append(head, list);
    (list.children[sel] as HTMLElement | undefined)?.scrollIntoView({ block: 'nearest' });
  };

  const show = () => { if (!hist.length) return; open = true; sel = 0; pop.style.display = 'flex'; place(); render(); };
  function close() { open = false; pop.style.display = 'none'; }

  btn.addEventListener('mousedown', (e) => e.preventDefault());
  btn.addEventListener('click', () => (open ? close() : show()));
  document.addEventListener('mousedown', (e) => { if (open && !pop.contains(e.target as Node) && e.target !== btn) close(); }, true);

  document.addEventListener('keydown', (e) => {
    const el = input();
    const inInput = !!el && el.contains(e.target as Node);
    if (open && inInput) {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault(); e.stopPropagation();
        sel = (sel + (e.key === 'ArrowDown' ? -1 : 1) + hist.length) % hist.length;
        if (e.key === 'ArrowDown' && sel === hist.length - 1) { close(); return; }
        render();
        return;
      }
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); const t = hist[sel]; close(); if (t) send('resend', t); return; }
      if (e.key === 'Tab' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); const t = hist[sel]; close(); if (t) insert(t); return; }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      close();
    }
    if (!inInput || !el) return;
    if (e.key === 'ArrowUp' && !inputText(el) && hist.length) { e.preventDefault(); e.stopPropagation(); show(); return; }
    // Gesendete Nachricht merken (Enter ohne Umschalt) – oder erst übersetzen lassen
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      const text = inputText(el);
      if (text && w.__kwTr && !/^[!/]/.test(text)) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        send('translate', text);
        return;
      }
      if (text) send('sent', text);
    }
  }, true);
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest?.('[data-a-target="chat-send-button"]');
    const el = input();
    if (b && el) {
      const text = inputText(el);
      if (text && w.__kwTr && !/^[!/]/.test(text)) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        input()?.focus();
        send('translate', text);
        return;
      }
      if (text) send('sent', text);
    }
  }, true);
  w.__kwFocus = () => { input()?.focus(); return !!input(); };
  /** Übersetzer an/aus: Zielsprache oder null */
  w.__kwTrSet = (lang: string | null) => { w.__kwTr = lang; };

  w.__kwHistSet = (list: string[]) => { hist = list; if (open) { if (!hist.length) close(); else { sel = Math.min(sel, hist.length - 1); render(); } } place(); };
  setInterval(place, 700);
  window.addEventListener('resize', place);
  place();
}

const HIST_MAX = 50;
let chatHistory: string[] = (() => {
  try {
    const v = JSON.parse(localStorage.getItem('kw.chatHistory') ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, HIST_MAX) : [];
  } catch { return []; }
})();

function rememberChat(text: string): void {
  const t = text.trim();
  if (!t) return;
  chatHistory = [t, ...chatHistory.filter((x) => x !== t)].slice(0, HIST_MAX);
  saveChatHistory();
}

function saveChatHistory(): void {
  try { localStorage.setItem('kw.chatHistory', JSON.stringify(chatHistory)); } catch { /* egal */ }
  for (const t of tabs.values()) {
    if (t.chat && t.chatReady) void t.chat.executeJavaScript(`window.__kwHistSet && window.__kwHistSet(${JSON.stringify(chatHistory)})`).catch(() => {});
  }
}

/** Verlauf in den Popout-Chat eines Tabs einbauen und dessen Rückmeldungen annehmen */
function attachChatHistory(t: Tab, wv: WebviewEl): void {
  wv.addEventListener('dom-ready', () => {
    if (!/\/popout\/[^/]+\/chat/.test(wv.getURL())) return;
    const txt = {
      button: tr('Meine bisherigen Nachrichten (↑ im leeren Eingabefeld)'),
      head: tr('Schon geschrieben – Klick sendet nochmal'),
      clear: tr('Leeren'),
      resend: tr('Nochmal senden'),
      edit: tr('In die Eingabe übernehmen und ändern'),
    };
    void wv.executeJavaScript(`(${chatHistoryUi.toString()})(${JSON.stringify(chatHistory)}, ${JSON.stringify(txt)})`).catch(() => {});
  });
  wv.addEventListener('console-message', (e: Event) => {
    const msg = String((e as unknown as { message?: string }).message ?? '');
    const m = msg.match(/^__kw:(sent|resend|clear|translate|intr|insert):(.*)$/s);
    if (!m) return;
    let text = '';
    if (m[1] === 'intr') {
      try { const o = JSON.parse(m[2]) as { id: string; text: string }; queueIncoming(t, o.id, o.text); } catch { /* egal */ }
      return;
    }
    try { text = JSON.parse(m[2]); } catch { return; }
    if (m[1] === 'clear') { chatHistory = []; saveChatHistory(); toast(tr('Chat-Verlauf geleert.')); return; }
    if (m[1] === 'sent') { rememberChat(text); return; }
    if (m[1] === 'translate') { void (async () => { await clearChatInput(wv); await translateAndSend(t, text, true); })(); return; }
    if (m[1] === 'insert') { void typeIntoChat(wv, text); return; }
    void resendChat(t, text);
  });
  wv.addEventListener('dom-ready', () => setTimeout(() => {
    if (!/\/popout\/[^/]+\/chat/.test(wv.getURL())) return;
    void wv.executeJavaScript(`(${chatIncomingUi.toString()})(${JSON.stringify((state?.auth.user ?? '').toLowerCase())})`).catch(() => {});
    syncTranslator(t, true);
    syncIncoming(t, true);
  }, 300));
}

// ---------- Chat-Übersetzer ----------

/**
 * Läuft im Popout-Chat: beobachtet neue Chatzeilen und meldet ihren Text, solange „Chat übersetzen“ an ist;
 * die Übersetzung kommt über __kwTrShow zurück und steht klein unter der Nachricht.
 * Wird per toString() in die Seite geschickt.
 */
function chatIncomingUi(own: string): void {
  const w = window as any;
  if (w.__kwInSet) return;
  let on = false;
  let seq = 0;
  const log = () => document.querySelector('[data-test-selector="chat-scrollable-area__message-container"], .chat-scrollable-area__message-container, [role="log"]');
  const lineText = (line: Element): string => {
    const parts = Array.from(line.querySelectorAll('[data-a-target="chat-message-text"], .mention-fragment, [data-a-target="chat-message-mention"]'));
    let t = parts.length ? parts.map((p) => p.textContent || '').join(' ') : '';
    if (!t) {
      const body = line.querySelector('[data-a-target="chat-line-message-body"], .message');
      t = body ? body.textContent || '' : '';
    }
    return t.replace(/\s+/g, ' ').trim();
  };
  const handle = (line: Element) => {
    if (!on || (line as HTMLElement).dataset.kwTr) return;
    (line as HTMLElement).dataset.kwTr = '1';
    const user = (line.querySelector('[data-a-target="chat-message-username"]')?.textContent || '').trim().toLowerCase();
    if (user && user === own) return;
    const text = lineText(line);
    // Nur echte Sätze: keine Befehle, keine reinen Emotes/Links/Zahlen, nicht zu kurz
    if (text.length < 6 || /^[!/]/.test(text) || !/\p{L}{3}/u.test(text) || /^https?:\/\/\S+$/.test(text)) return;
    const id = `kw${++seq}`;
    (line as HTMLElement).dataset.kwTrId = id;
    console.log('__kw:intr:' + JSON.stringify({ id, text }));
  };
  const obs = new MutationObserver((muts) => {
    if (!on) return;
    for (const m of muts) for (const n of Array.from(m.addedNodes)) {
      if (!(n instanceof Element)) continue;
      const line = n.matches('.chat-line__message, [data-a-target="chat-line-message"]') ? n : n.querySelector('.chat-line__message, [data-a-target="chat-line-message"]');
      if (line) handle(line);
    }
  });
  const attach = () => { const l = log(); if (l) obs.observe(l, { childList: true, subtree: true }); else setTimeout(attach, 1000); };
  attach();
  w.__kwInSet = (v: boolean) => { on = v; };
  w.__kwTrShow = (id: string, text: string, service: string) => {
    const line = document.querySelector(`[data-kw-tr-id="${id}"]`);
    if (!line || line.querySelector('.kw-intr')) return;
    const box = document.createElement('div');
    box.className = 'kw-intr';
    box.textContent = '🌐 ' + text;
    box.title = service;
    Object.assign(box.style, { fontSize: '12px', lineHeight: '1.35', color: '#a7a7b8', fontStyle: 'italic', padding: '1px 0 3px 0', overflowWrap: 'anywhere' });
    // Der Chat scrollt nur, wenn neue Zeilen kommen – durch die nachträglich eingefügte Übersetzung wird
    // die Zeile höher und rutscht unten aus dem Bild. War der Chat ganz unten, danach wieder nach unten scrollen.
    let scroller: HTMLElement | null = line.parentElement;
    while (scroller && !(scroller.scrollHeight > scroller.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement;
    const atBottom = !!scroller && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 80;
    line.appendChild(box);
    if (scroller && atBottom) {
      const s = scroller;
      s.scrollTop = s.scrollHeight;
      requestAnimationFrame(() => { s.scrollTop = s.scrollHeight; });
    }
  };
}

/** Warteschlange für eingehende Übersetzungen – nur im sichtbaren Tab, gedrosselt (Kontingent der Dienste) */
const inQueue = new Map<string, { id: string; text: string }[]>();
const inStamps: number[] = [];
const IN_PER_MIN = 20;
let inBusy = false;

const inOff = new Set<string>((() => {
  try { const v = JSON.parse(localStorage.getItem('kw.translateInOff') ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
})());

function inTrLang(t: Tab): string | null {
  if (!state?.settings.translateIncoming || !t.login || inOff.has(t.login)) return null;
  const l = channelLang(t.login);
  return l && l !== 'de' ? l : null;
}

function syncIncoming(t: Tab, force = false): void {
  if (!t.chat || !t.chatReady) return;
  const on = !!inTrLang(t) && activeId === t.id;
  const key = String(on);
  if (!force && t.chat.dataset.intr === key) return;
  t.chat.dataset.intr = key;
  if (!on) inQueue.delete(t.id);
  void t.chat.executeJavaScript(`window.__kwInSet && window.__kwInSet(${on})`).catch(() => {});
}

function queueIncoming(t: Tab, id: string, text: string): void {
  if (!inTrLang(t) || activeId !== t.id) return;
  const q = inQueue.get(t.id) ?? [];
  q.push({ id, text });
  // Bei schnellem Chat nur die neuesten behalten
  while (q.length > 8) q.shift();
  inQueue.set(t.id, q);
  void pumpIncoming();
}

async function pumpIncoming(): Promise<void> {
  if (inBusy) return;
  inBusy = true;
  try {
    for (;;) {
      const t = tabs.get(activeId);
      const q = t ? inQueue.get(t.id) : undefined;
      if (!t || !q?.length) break;
      const now = Date.now();
      while (inStamps.length && now - inStamps[0] > 60_000) inStamps.shift();
      if (inStamps.length >= IN_PER_MIN) { setTimeout(() => void pumpIncoming(), 60_000 - (now - inStamps[0]) + 50); break; }
      const item = q.shift()!;
      const lang = inTrLang(t);
      if (!lang) break;
      inStamps.push(now);
      const r = await api.translate(item.text, lang, 'de', true, 'in');
      if (r.ok && r.text && r.text.trim().toLowerCase() !== item.text.trim().toLowerCase()) {
        void t.chat?.executeJavaScript(`window.__kwTrShow && window.__kwTrShow(${JSON.stringify(item.id)}, ${JSON.stringify(r.text)}, ${JSON.stringify(tr('Übersetzt mit ') + (r.service ?? ''))})`).catch(() => {});
      }
    }
  } finally {
    inBusy = false;
  }
}

/** Kanäle, bei denen du den Übersetzer ausgeschaltet hast */
const trOff = new Set<string>((() => {
  try { const v = JSON.parse(localStorage.getItem('kw.translateOff') ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
})());
const langAsked = new Set<string>();

/** Sprache des Kanals (laut Twitch oder fest eingestellt) – null, wenn nichts zu übersetzen ist */
function channelLang(login: string | null | undefined): string | null {
  if (!login || !state) return null;
  if (state.settings.translateTo && state.settings.translateTo !== 'auto') return state.settings.translateTo;
  const l = state.languages?.[login];
  if (!l && !langAsked.has(login)) { langAsked.add(login); void api.channelLanguage(login); }
  return l ?? null;
}

/** Zielsprache für diesen Tab, wenn der Übersetzer gerade aktiv ist */
function trTarget(t: Tab): string | null {
  if (!state?.settings.translateChat || !t.login || trOff.has(t.login)) return null;
  const l = channelLang(t.login);
  return l && l !== 'de' ? l : null;
}

function syncTranslator(t: Tab, force = false): void {
  if (!t.chat || !t.chatReady) return;
  const lang = trTarget(t);
  const key = String(lang);
  if (!force && t.chat.dataset.tr === key) return;
  t.chat.dataset.tr = key;
  void t.chat.executeJavaScript(`window.__kwTrSet && window.__kwTrSet(${JSON.stringify(lang)})`).catch(() => {});
}

async function translateAndSend(t: Tab, text: string, fromInput: boolean): Promise<boolean> {
  const lang = trTarget(t);
  if (!t.login || !lang) { const r = await api.chatSend(t.login!, text); if (r.ok) rememberChat(text); return r.ok; }
  const res = await api.translate(text, 'de', lang, false, 'out');
  if (!res.ok || !res.text) {
    toast(tr`${res.error ?? tr('Übersetzung ging nicht.')} Die Nachricht steht wieder im Eingabefeld.`);
    if (fromInput && t.chat) void typeIntoChat(t.chat, text);
    return false;
  }
  const r = await api.chatSend(t.login, res.text);
  if (r.ok) {
    rememberChat(text);
    toast(tr`Übersetzt (${lang.toUpperCase()}): ${res.text}`);
  } else {
    toast(r.error ?? tr('Senden ging nicht.'));
    if (fromInput && t.chat) void typeIntoChat(t.chat, text);
  }
  return r.ok;
}

function trButton(t: Tab): HTMLElement | null {
  if (!t.login || (!state?.settings.translateChat && !state?.settings.translateIncoming)) return null;
  const wrap = h('span', { class: 'qb-tr-wrap' });
  const inBtn = h('button', { type: 'button', class: 'qb-tr qb-tr-in', onclick: () => {
    if (!t.login) return;
    if (inOff.has(t.login)) inOff.delete(t.login); else inOff.add(t.login);
    try { localStorage.setItem('kw.translateInOff', JSON.stringify([...inOff])); } catch { /* egal */ }
    updateTrButton(t);
    syncIncoming(t);
    toast(inOff.has(t.login) ? tr('Chat-Übersetzung für diesen Kanal aus.') : tr('Chat wird übersetzt – die Übersetzung steht klein unter den Nachrichten.'));
  } });
  t.trInBtn = inBtn;
  const outBtn = trOutButton(t);
  wrap.append(outBtn, inBtn);
  updateTrButton(t);
  return wrap;
}

function trOutButton(t: Tab): HTMLElement {
  const btn = h('button', { type: 'button', class: 'qb-tr', 'data-tab': t.id, onclick: () => {
    if (!t.login) return;
    if (trOff.has(t.login)) trOff.delete(t.login); else trOff.add(t.login);
    try { localStorage.setItem('kw.translateOff', JSON.stringify([...trOff])); } catch { /* egal */ }
    updateTrButton(t);
    syncTranslator(t);
    toast(trOff.has(t.login) ? tr('Übersetzer für diesen Kanal aus.') : tr('Übersetzer für diesen Kanal an.'));
  } });
  t.trBtn = btn;
  return btn;
}

function updateTrButton(t: Tab): void {
  const btn = t.trBtn;
  if (!btn || !t.login) return;
  const lang = channelLang(t.login);
  const inBtn = t.trInBtn;
  if (inBtn) {
    const usefulIn = !!state?.settings.translateIncoming && !!lang && lang !== 'de';
    const offIn = inOff.has(t.login);
    inBtn.hidden = !usefulIn;
    inBtn.classList.toggle('is-on', usefulIn && !offIn);
    inBtn.title = usefulIn ? (offIn ? tr`Chat-Übersetzung aus – klicken, um Nachrichten aus dem ${lang!.toUpperCase()} ins Deutsche zu übersetzen` : tr('Chat wird ins Deutsche übersetzt – klicken zum Ausschalten')) : '';
    inBtn.replaceChildren(icon('chat'), h('span', { text: usefulIn ? `${lang!.toUpperCase()}→DE` : '' }));
  }
  if (!state?.settings.translateChat) { btn.hidden = true; return; }
  const off = trOff.has(t.login);
  const useful = !!lang && lang !== 'de';
  btn.hidden = !useful;
  btn.classList.toggle('is-on', useful && !off);
  btn.title = useful
    ? off ? tr`Übersetzer aus – klicken, um deine Nachrichten ins ${lang!.toUpperCase()} zu übersetzen` : tr`Deine Nachrichten werden ins ${lang!.toUpperCase()} übersetzt – klicken zum Ausschalten`
    : '';
  btn.replaceChildren(icon('globe'), h('span', { text: useful ? `DE→${lang!.toUpperCase()}` : '' }));
}

/** Eingabefeld leeren wie per Hand: Strg+A, Rücktaste – echte Tastendrücke, die Twitchs Editor versteht. */
async function clearChatInput(wv: WebviewEl): Promise<void> {
  try {
    const ok = await wv.executeJavaScript('window.__kwFocus ? window.__kwFocus() : false');
    if (!ok) return;
    wv.focus();
    wv.sendInputEvent({ type: 'keyDown', keyCode: 'A', modifiers: ['control'] });
    wv.sendInputEvent({ type: 'keyUp', keyCode: 'A', modifiers: ['control'] });
    wv.sendInputEvent({ type: 'keyDown', keyCode: 'Backspace' });
    wv.sendInputEvent({ type: 'keyUp', keyCode: 'Backspace' });
    await new Promise((r) => setTimeout(r, 30));
  } catch { /* Seite lädt gerade */ }
}

/** Text ins Eingabefeld schreiben (ersetzt, was drinsteht) – wie Einfügen per Tastatur */
async function typeIntoChat(wv: WebviewEl, text: string): Promise<void> {
  await clearChatInput(wv);
  try { await wv.insertText(text); } catch { /* egal */ }
}

async function resendChat(t: Tab, text: string): Promise<void> {
  if (!t.login) return;
  if (!state?.auth.loggedIn) { toast(tr('Zum Schreiben im Chat musst du bei Twitch angemeldet sein.')); return; }
  if (trTarget(t) && !/^[!/]/.test(text)) { await translateAndSend(t, text, false); return; }
  const r = await api.chatSend(t.login, text);
  if (r.ok) rememberChat(text);
  else toast(r.error ?? tr('Senden ging nicht.'));
}

async function sendQuick(t: Tab, m: QuickMessage, btn: HTMLButtonElement): Promise<void> {
  if (!t.login || btn.classList.contains('sending')) return;
  if (!state?.auth.loggedIn) {
    toast(tr('Zum Schreiben im Chat musst du bei Twitch angemeldet sein.'));
    return;
  }
  btn.classList.add('sending');
  const text = expandMessage(m.text, t);
  const r = await api.chatSend(t.login, text);
  btn.classList.remove('sending');
  if (r.ok) {
    rememberChat(text);
    btn.classList.add('sent');
    setTimeout(() => btn.classList.remove('sent'), 1400);
  } else {
    btn.classList.add('failed');
    setTimeout(() => btn.classList.remove('failed'), 1600);
    toast(r.error ?? tr('Senden ging nicht.'));
  }
}

// ---------- Zuschauerserie ----------

function streakBadge(login: string): HTMLElement | null {
  const n = state?.settings.showStreaks ? state.streaks?.[login] : undefined;
  if (!n) return null;
  return h('span', {
    class: `cn-streak${n >= 5 ? ' hot' : ''}`,
    title: tr`Zuschauerserie: ${n} Stream${n === 1 ? '' : 's'} in Folge geschaut`,
  }, icon('flame'), h('span', { text: String(n) }));
}

// ---------- Folgen / Abonnieren ----------

const relations = new Map<string, { rel: ChannelRelation | null; at: number; busy: boolean }>();

function relButtons(t: Tab): HTMLElement | null {
  if (!t.login || !state?.auth.loggedIn || t.login === state.own?.login) return null;
  const box = h('div', { class: 'qb-rel', 'data-login': t.login });
  fillRel(box, t.login);
  const r = relations.get(t.login);
  if (!r || Date.now() - r.at > 5 * 60_000) void loadRelation(t.login);
  return box;
}

function fillRel(box: HTMLElement, login: string): void {
  const r = relations.get(login);
  const rel = r?.rel ?? null;
  const name = nameOf(login);
  const following = rel?.following === true;
  const follow = h('button', {
    type: 'button', class: `qb-follow${following ? ' is-on' : ''}`, disabled: !!r?.busy,
    title: following ? tr`Du folgst ${name} – klicken zum Entfolgen` : tr`${name} folgen`,
    onclick: () => void toggleFollow(login),
    'aria-label': following ? tr`${name} gefolgt` : tr`${name} folgen`,
    // Schon gefolgt: nur noch ein kleines Herz
  }, icon('heart'), following && !r?.busy ? null : h('span', { text: r?.busy ? '…' : tr('Folgen') }));
  const tier = rel?.subTier ? tr` (Stufe ${String(rel.subTier).replace(/000$/, '')})` : '';
  const sub = h('button', {
    type: 'button', class: `qb-sub${rel?.subTier ? ' is-on' : ''}`,
    title: rel?.subTier ? tr`Du hast ${name} abonniert${tier} – Abo verwalten oder verschenken` : tr`${name} abonnieren oder ein Abo verschenken`,
    onclick: () => openSubDialog(login),
  }, icon('star'), h('span', { text: rel?.subTier ? tr`Abonniert${tier}` : tr('Abonnieren') }));
  box.replaceChildren(follow, sub);
}

function renderRel(login: string): void {
  for (const box of document.querySelectorAll<HTMLElement>(`.qb-rel[data-login="${login}"]`)) fillRel(box, login);
}

async function loadRelation(login: string): Promise<void> {
  const cur = relations.get(login);
  relations.set(login, { rel: cur?.rel ?? null, at: Date.now(), busy: cur?.busy ?? false });
  const rel = await api.relation(login);
  const now = relations.get(login);
  relations.set(login, { rel: rel ?? now?.rel ?? null, at: Date.now(), busy: now?.busy ?? false });
  renderRel(login);
}

async function toggleFollow(login: string): Promise<void> {
  const r = relations.get(login);
  if (r?.busy) return;
  const rel = r?.rel ?? (await api.relation(login));
  const want = !(rel?.following === true);
  if (!want && !confirm(tr`${nameOf(login)} wirklich entfolgen?`)) return;
  relations.set(login, { rel, at: Date.now(), busy: true });
  renderRel(login);
  let ok = false;
  if (rel?.id) {
    const res = await api.setFollow(rel.id, want);
    ok = res.ok;
  }
  // Twitch lehnt die Schnittstelle ab → Knopf auf der Kanalseite drücken
  if (!ok) ok = await followViaPage(login, want);
  relations.set(login, { rel: rel ? { ...rel, following: ok ? want : rel.following } : null, at: 0, busy: false });
  renderRel(login);
  toast(ok ? (want ? tr`Du folgst jetzt ${nameOf(login)}.` : tr`Du folgst ${nameOf(login)} nicht mehr.`) : tr('Folgen hat nicht geklappt – versuch es auf der Kanalseite.'));
  // Kurz danach den echten Stand holen
  setTimeout(() => void loadRelation(login), 3000);
}

/** Lädt die Kanalseite unsichtbar und drückt dort Twitchs Folgen-/Entfolgen-Knopf. */
function followViaPage(login: string, follow: boolean): Promise<boolean> {
  return new Promise((resolve) => {
    const wv = document.createElement('webview') as WebviewEl;
    wv.className = 'offscreen-wv';
    wv.setAttribute('src', `https://www.twitch.tv/${login}`);
    wv.setAttribute('partition', 'persist:twitch');
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      clearInterval(timer);
      setTimeout(() => wv.remove(), 500);
      resolve(ok);
    };
    const js = `(() => {
      const q = (s) => document.querySelector(s);
      if (${follow}) {
        if (q('[data-a-target="unfollow-button"]')) return 'done';
        const b = q('[data-a-target="follow-button"]');
        if (b) { b.click(); return 'clicked'; }
      } else {
        const m = q('[data-a-target="modal-unfollow-button"]');
        if (m) { m.click(); return 'clicked'; }
        if (q('[data-a-target="follow-button"]')) return 'done';
        const b = q('[data-a-target="unfollow-button"]');
        if (b) { b.click(); return 'pending'; }
      }
      return 'wait';
    })()`;
    const started = Date.now();
    const timer = window.setInterval(() => {
      if (Date.now() - started > 20_000) { finish(false); return; }
      wv.executeJavaScript(js).then((r: unknown) => {
        if (r === 'done') finish(true);
      }).catch(() => {});
    }, 700);
    document.body.append(wv);
  });
}

function openSubDialog(login: string): void {
  document.getElementById('sub-dialog')?.remove();
  const close = () => {
    dlg.remove();
    setTimeout(() => void loadRelation(login), 1500);
  };
  const wv = createWebview(`https://www.twitch.tv/subs/${login}`, () => {});
  const dlg = h('div', { id: 'sub-dialog', class: 'sub-dialog', onclick: (e: MouseEvent) => { if (e.target === dlg) close(); } },
    h('div', { class: 'sub-box' },
      h('div', { class: 'sub-head' },
        icon('star'),
        h('strong', { text: `${nameOf(login)} abonnieren` }),
        h('span', { class: 'muted', text: tr('Abo abschließen, verlängern oder verschenken – direkt bei Twitch') }),
        iconButton('external', tr('Im Browser öffnen'), () => void api.openExternal(`https://www.twitch.tv/subs/${login}`)),
        iconButton('close', tr('Schließen (Esc)'), close)),
      h('div', { class: 'sub-stage' }, wv)));
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { document.removeEventListener('keydown', onKey); close(); } };
  document.addEventListener('keydown', onKey);
  document.body.append(dlg);
}

/** Knöpfe der Schnellleiste eines Tabs: eigene des Kanals zuerst, dann die allgemeinen (falls nicht ausgeblendet) */
function quickFor(t: Tab): { own: QuickMessage[]; general: QuickMessage[] } {
  const cq = t.login ? state?.channelQuick?.[t.login] : undefined;
  return { own: cq?.messages ?? [], general: cq?.hideGeneral ? [] : state?.quickMessages ?? [] };
}

function quickKey(t: Tab): string {
  const q = quickFor(t);
  return JSON.stringify([q.own, q.general, !!state?.auth.loggedIn]);
}

function buildQuickbar(t: Tab): HTMLElement {
  const bar = h('div', { class: 'quickbar', role: 'toolbar', 'aria-label': tr('Schnellleiste') });
  fillQuickbar(t, bar);
  return bar;
}

function fillQuickbar(t: Tab, bar: HTMLElement): void {
  const muted = t.ready && t.wv.isAudioMuted();
  const single = singleAudio();
  const vol = h('input', { type: 'range', min: '0', max: '100', step: '1', value: String(quickVolume), class: 'qb-vol', title: tr('Lautstärke'), 'aria-label': tr('Lautstärke') }) as HTMLInputElement;
  vol.addEventListener('input', () => setVolume(t, Number(vol.value)));
  const { own, general } = quickFor(t);
  const messages = [...own, ...general];
  bar.dataset.key = quickKey(t);
  const msgButton = (m: QuickMessage, mine: boolean) => {
    const b = h('button', {
      type: 'button', class: `qb-msg${mine ? ' is-own' : ''}`, disabled: !state?.auth.loggedIn,
      title: state?.auth.loggedIn ? tr`In den Chat: ${expandMessage(m.text, t)}` : tr('Dafür bei Twitch anmelden'),
    }, h('span', { text: m.label })) as HTMLButtonElement;
    b.addEventListener('click', () => void sendQuick(t, m, b));
    return b;
  };
  bar.replaceChildren(
    h('button', {
      type: 'button', class: `qb-mute${muted ? ' is-muted' : ''}`, 'data-muted': String(muted),
      title: single && t.id !== audioTabId ? tr('Ton hierher holen (Strg+M)') : muted ? tr('Ton einschalten (Strg+M)') : tr('Stumm schalten (Strg+M)'),
      onclick: () => toggleMute(t),
    }, icon(muted ? 'mute' : 'volume'), h('span', { text: muted ? tr('Stumm') : tr('Ton an') })),
    vol,
    relButtons(t) ?? '',
    trButton(t) ?? '',
    h('span', { class: 'qb-sep' }),
    h('div', { class: 'qb-msgs' },
      ...own.map((m) => msgButton(m, true)),
      own.length && general.length ? h('span', { class: 'qb-sep qb-sep-own', title: tr('Links: nur für diesen Kanal · rechts: für alle Kanäle') }) : null,
      ...general.map((m) => msgButton(m, false)),
      !messages.length ? h('span', { class: 'muted qb-empty', text: tr('Noch keine Schnellnachrichten') }) : null),
    iconButton('edit', tr('Schnellnachrichten bearbeiten'), () => openQuickDialog(t.login ?? undefined), 'qb-edit'),
  );
}

/** Leisten an Stumm-Zustand und geänderte Nachrichten anpassen (ohne den Regler beim Ziehen neu zu bauen). */
function updateQuickbars(): void {
  for (const t of tabs.values()) {
    if (!t.qbar || !t.qbar.isConnected) continue;
    // Stumm-Knopf sofort anpassen – auch wenn er gerade den Fokus hat (sonst sprang die Anzeige erst verzögert um)
    updateMuteButton(t);
    updateTrButton(t);
    syncTranslator(t);
    syncIncoming(t);
    const key = quickKey(t);
    const focusInMsgs = !!t.qbar.querySelector('.qb-msgs')?.contains(document.activeElement);
    if (t.qbar.dataset.key !== key && !focusInMsgs) fillQuickbar(t, t.qbar);
  }
}

function updateMuteButton(t: Tab): void {
  const btn = t.qbar?.querySelector<HTMLButtonElement>('.qb-mute');
  if (!btn) return;
  const muted = t.ready && t.wv.isAudioMuted();
  const title = singleAudio() && t.id !== audioTabId ? tr('Ton hierher holen (Strg+M)') : muted ? tr('Ton einschalten (Strg+M)') : tr('Stumm schalten (Strg+M)');
  if (btn.dataset.muted === String(muted) && btn.title === title) return;
  btn.dataset.muted = String(muted);
  btn.title = title;
  btn.classList.toggle('is-muted', muted);
  btn.replaceChildren(icon(muted ? 'mute' : 'volume'), h('span', { text: muted ? tr('Stumm') : tr('Ton an') }));
}

// ---------- Schnellnachrichten bearbeiten ----------

let qmDraft: QuickMessage[] = [];
/** Welche Liste der Dialog bearbeitet: die allgemeine (null) oder die eines Kanals */
let qmChannel: string | null = null;
/** Kanal, aus dessen Schnellleiste der Dialog geöffnet wurde (für den Umschalter) */
let qmFrom: string | null = null;
let qmHideGeneral = false;

/** Öffnet die Schnellnachrichten – aus einer Schnellleiste mit Umschalter „Alle Kanäle / Nur dieser Kanal“ */
function openQuickDialog(fromLogin?: string): void {
  (document.getElementById('settings') as HTMLDialogElement).close();
  qmFrom = fromLogin ?? null;
  // Hat der Kanal schon eigene Knöpfe, gleich dort starten
  loadQuickScope(qmFrom && state?.channelQuick?.[qmFrom] ? qmFrom : null);
  (document.getElementById('qm-dialog') as HTMLDialogElement).showModal();
}

function loadQuickScope(channel: string | null): void {
  flushQuickDraft();
  qmChannel = channel;
  const cq = channel ? state?.channelQuick?.[channel] : undefined;
  qmDraft = (channel ? cq?.messages ?? [] : state?.quickMessages ?? []).map((m) => ({ ...m }));
  qmHideGeneral = !!cq?.hideGeneral;
  renderQuickDialog();
}

let qmSaveTimer = 0;
let qmSavePending: (() => Promise<void>) | null = null;
function saveQuickDraft(): void {
  clearTimeout(qmSaveTimer);
  const channel = qmChannel;
  const draft = qmDraft.filter((m) => m.text.trim()).map((m) => ({ ...m }));
  const hide = qmHideGeneral;
  qmSavePending = async () => {
    qmSavePending = null;
    if (channel) {
      const saved = await api.setChannelQuick(channel, { messages: draft, hideGeneral: hide });
      if (state) {
        if (saved) state.channelQuick = { ...state.channelQuick, [channel]: saved };
        else { const rest = { ...state.channelQuick }; delete rest[channel]; state.channelQuick = rest; }
      }
    } else {
      const saved = await api.setQuickMessages(draft);
      if (state) state.quickMessages = saved;
    }
    updateQuickbars();
  };
  qmSaveTimer = window.setTimeout(() => void qmSavePending?.(), 300);
}

/** Noch nicht gespeicherte Änderung sofort speichern (vor dem Umschalten der Liste und beim Schließen) */
function flushQuickDraft(): void {
  clearTimeout(qmSaveTimer);
  if (qmSavePending) void qmSavePending();
}

function renderQuickScope(): void {
  const scope = document.getElementById('qm-scope')!;
  const genRow = document.getElementById('qm-general-row')!;
  const ch = qmFrom ? channelByLogin(qmFrom) : undefined;
  const name = qmFrom ? (ch ? displayName(ch) : qmFrom) : '';
  scope.hidden = !qmFrom;
  if (qmFrom) {
    const btn = (label: string, target: string | null) => h('button', {
      type: 'button', class: `seg-btn${qmChannel === target ? ' on' : ''}`, 'aria-pressed': String(qmChannel === target),
      onclick: () => { if (qmChannel !== target) loadQuickScope(target); },
    }, label);
    scope.replaceChildren(btn(tr('Alle Kanäle'), null), btn(tr`Nur für ${name}`, qmFrom));
  }
  genRow.hidden = !qmChannel;
  (document.getElementById('qm-general') as HTMLInputElement).checked = !qmHideGeneral;
  document.getElementById('qm-general-label')!.textContent = tr`Knöpfe für alle Kanäle bei ${name} auch zeigen`;
  document.getElementById('qm-reset')!.hidden = !!qmChannel;
  document.getElementById('qm-hint-own')!.hidden = !qmChannel;
}

function renderQuickDialog(focusIndex?: number, focusField?: 'label' | 'text'): void {
  renderQuickScope();
  const list = document.getElementById('qm-list')!;
  list.replaceChildren(...qmDraft.map((m, i) => {
    const label = h('input', { class: 'qm-label', value: m.label, maxlength: '24', placeholder: tr('Knopf'), 'aria-label': tr('Beschriftung') }) as HTMLInputElement;
    const text = h('input', { class: 'qm-text', value: m.text, maxlength: '450', placeholder: tr('Nachricht für den Chat, z. B. Hallo {kanal}!'), 'aria-label': tr('Nachricht') }) as HTMLInputElement;
    label.addEventListener('input', () => { m.label = label.value; saveQuickDraft(); });
    text.addEventListener('input', () => { m.text = text.value; if (!m.label.trim()) m.label = text.value.slice(0, 24); saveQuickDraft(); });
    const row = h('div', { class: 'qm-row' },
      h('span', { class: 'qm-num', text: String(i + 1) }),
      label, text,
      iconButton('up', tr('Nach oben'), () => { if (i > 0) { [qmDraft[i - 1], qmDraft[i]] = [qmDraft[i], qmDraft[i - 1]]; saveQuickDraft(); renderQuickDialog(); } }, i === 0 ? 'off' : ''),
      iconButton('down', tr('Nach unten'), () => { if (i < qmDraft.length - 1) { [qmDraft[i + 1], qmDraft[i]] = [qmDraft[i], qmDraft[i + 1]]; saveQuickDraft(); renderQuickDialog(); } }, i === qmDraft.length - 1 ? 'off' : ''),
      iconButton('trash', tr('Entfernen'), () => { qmDraft.splice(i, 1); saveQuickDraft(); renderQuickDialog(); }, 'danger'));
    if (focusIndex === i) setTimeout(() => (focusField === 'text' ? text : label).focus(), 0);
    return row;
  }));
  if (!qmDraft.length) list.append(h('p', { class: 'muted rule-hint', text: qmChannel ? tr('Noch keine eigenen Knöpfe für diesen Kanal – unten hinzufügen.') : tr('Noch keine Schnellnachrichten – unten hinzufügen.') }));
  (document.getElementById('qm-add') as HTMLButtonElement).disabled = qmDraft.length >= 20;
}

function setupQuickDialog(): void {
  document.getElementById('qm-add')!.addEventListener('click', () => {
    qmDraft.push({ label: '', text: '' });
    renderQuickDialog(qmDraft.length - 1, 'label');
  });
  document.getElementById('qm-reset')!.addEventListener('click', () => {
    if (!confirm(tr('Alle Schnellnachrichten auf die Beispiele zurücksetzen?'))) return;
    qmDraft = [
      { label: tr('👋 Hallo'), text: tr('Hallo {kanal} 👋') },
      { label: 'GG', text: 'GG! 🎉' },
      { label: 'Lurk', text: '!lurk' },
      { label: tr('❤️ Danke'), text: tr('Danke für den Stream, {kanal}! ❤️') },
    ];
    saveQuickDraft();
    renderQuickDialog();
  });
  document.getElementById('btn-quick')!.addEventListener('click', () => openQuickDialog());
  document.getElementById('qm-general')!.addEventListener('change', (e) => {
    qmHideGeneral = !(e.target as HTMLInputElement).checked;
    saveQuickDraft();
  });
  // Beim Schließen nichts verlieren
  document.getElementById('qm-dialog')!.addEventListener('close', flushQuickDraft);
}

// ---------- Updates ----------

let updToastFor = '';

function renderUpdate(next: AppState): void {
  const box = document.getElementById('update-box')!;
  const u = next.update.state;
  // Einmal pro Version kurz Bescheid sagen
  const key = u.kind === 'available' || u.kind === 'ready' ? `${u.kind}:${u.version}` : '';
  if (key && key !== updToastFor) {
    updToastFor = key;
    if (u.kind === 'ready') toast(tr`Update auf ${u.version} ist bereit – „Jetzt neu starten“ links unten.`);
    else if (u.kind === 'available' && next.update.portable) toast(tr`Kanalwache ${u.version} ist da.`);
  }
  if (u.kind === 'available' && next.update.portable) {
    box.replaceChildren(h('div', { class: 'upd-box' },
      h('div', { class: 'upd-text' }, h('strong', { text: tr`Kanalwache ${u.version} ist da` }), h('span', { class: 'muted', text: tr`Du hast ${next.update.version}` })),
      h('div', { class: 'upd-actions' },
        h('button', { type: 'button', class: 'btn primary small', text: tr('Herunterladen'), onclick: () => void api.updateDownload() }),
        h('button', { type: 'button', class: 'link-btn', text: tr('Was ist neu?'), onclick: () => void api.updateNotes() }))));
  } else if (u.kind === 'available' || u.kind === 'downloading') {
    const pct = u.kind === 'downloading' ? u.percent : 0;
    const bar = h('span', { class: 'upd-bar-fill' });
    bar.style.width = `${pct}%`;
    box.replaceChildren(h('div', { class: 'upd-box' },
      h('div', { class: 'upd-text' }, h('strong', { text: tr`Update ${u.version} wird geladen …` }), h('span', { class: 'muted', text: `${pct} %` })),
      h('span', { class: 'upd-bar' }, bar)));
  } else if (u.kind === 'ready') {
    box.replaceChildren(h('div', { class: 'upd-box ready' },
      h('div', { class: 'upd-text' }, h('strong', { text: tr`Update ${u.version} ist bereit` }), h('span', { class: 'muted', text: tr('Wird sonst beim Beenden installiert') })),
      h('div', { class: 'upd-actions' },
        h('button', { type: 'button', class: 'btn primary small', text: tr('Jetzt neu starten'), onclick: () => void api.updateInstall() }),
        h('button', { type: 'button', class: 'link-btn', text: tr('Was ist neu?'), onclick: () => void api.updateNotes() }))));
  } else {
    box.replaceChildren();
  }
  if ((document.getElementById('settings') as HTMLDialogElement).open) {
    renderUpdateSettings();
    renderServerSettings();
  }
}

function renderUpdateSettings(): void {
  if (!state) return;
  const u = state.update;
  document.getElementById('upd-version')!.textContent = `Version ${u.version} (Beta) · ${u.portable ? 'portable' : tr('installiert')}`;
  const st = u.state;
  const btn = document.getElementById('btn-upd-check') as HTMLButtonElement;
  btn.disabled = st.kind === 'checking' || st.kind === 'downloading';
  document.getElementById('upd-status')!.textContent =
    !u.supported ? tr('Updates gibt es nur in der fertigen App.')
      : st.kind === 'checking' ? tr('Suche nach Updates …')
        : st.kind === 'none' ? tr`Kanalwache ist aktuell (geprüft ${new Date(st.checkedAt).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })}).`
          : st.kind === 'available' ? (u.portable ? tr`Version ${st.version} ist verfügbar – „Herunterladen“ links unten lädt die neue portable .exe.` : tr`Version ${st.version} wird geladen …`)
            : st.kind === 'downloading' ? tr`Version ${st.version} wird geladen … ${st.percent} %`
              : st.kind === 'ready' ? tr`Version ${st.version} ist bereit – „Jetzt neu starten“ oder beim Beenden.`
                : st.kind === 'error' ? tr`Update-Prüfung fehlgeschlagen: ${st.message}`
                  : u.portable ? tr('Die portable Version zeigt neue Versionen an; heruntergeladen wird über den Browser.') : tr('Neue Versionen werden im Hintergrund geladen und beim Neustart installiert.');
}

// ---------- Ton: nur ein Tab ----------

/** Tab, aus dem der Ton kommt (nur wenn „Ton nur aus einem Tab“ an ist) */
let audioTabId: string | null = null;
/** Ton-Tab von dir selbst stumm geschaltet */
let audioMuted = false;

function singleAudio(): boolean {
  return state?.settings.singleAudio !== false;
}

/** Kanäle, die du zuletzt stumm geschaltet hast – gilt beim nächsten Öffnen wieder */
const mutedChannels = new Set<string>((() => {
  try { const v = JSON.parse(localStorage.getItem('kw.mutedChannels') ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; }
})());

function rememberMute(login: string | null | undefined, muted: boolean): void {
  if (!login || mutedChannels.has(login) === muted) return;
  if (muted) mutedChannels.add(login); else mutedChannels.delete(login);
  try { localStorage.setItem('kw.mutedChannels', JSON.stringify([...mutedChannels])); } catch { /* egal */ }
}

/** Schlüssel für „stumm gemerkt“: Twitch-Login bzw. „kick:name“ */
function muteKey(t: Tab | undefined): string | null {
  if (!t) return null;
  return t.kind === 'kick' ? t.id : t.login;
}

function isRememberedMuted(id: string): boolean {
  const key = muteKey(tabs.get(id));
  return !!key && mutedChannels.has(key);
}

/** Soll dieser Tab gerade stumm sein? */
function wantMuted(t: Tab): boolean {
  if (!singleAudio()) return t.muted;
  return t.id !== audioTabId || audioMuted;
}

function applyAudio(): void {
  for (const t of tabs.values()) {
    if (!isMedia(t) || !t.ready) continue;
    const m = wantMuted(t);
    if (t.wv.isAudioMuted() !== m) t.wv.setAudioMuted(m);
  }
}

/** Ton kommt aus diesem Tab (alle anderen werden stumm). */
function setAudioTab(id: string | null, muted = false): void {
  audioTabId = id;
  audioMuted = muted;
  applyAudio();
}

function toggleMute(t: Tab): void {
  if (!isMedia(t) || !t.ready) return;
  queueMicrotask(() => { for (const x of tabs.values()) updateMuteButton(x); });
  if (singleAudio()) {
    // Am Ton-Tab: stumm/laut. An einem anderen Tab: Ton hierher holen.
    if (t.id === audioTabId) setAudioTab(t.id, !audioMuted);
    else setAudioTab(t.id, false);
  } else {
    t.wv.setAudioMuted(!t.wv.isAudioMuted());
    t.muted = t.wv.isAudioMuted();
  }
  // Merken: beim nächsten Öffnen dieses Kanals gleich wieder stumm bzw. laut
  rememberMute(muteKey(t), wantMuted(t));
  renderTabBar();
}

/** Für Symbole und Menüs: Ist dieser Tab der hörbare? */
function isAudible(t: Tab): boolean {
  return isMedia(t) && t.ready && !t.wv.isAudioMuted();
}

function openTabExternal(t: Tab): void {
  if (t.kind === 'kick' && t.kick) { void api.openExternal(`https://kick.com/${t.kick}`); return; }
  void api.openExternal(isCompact(t) && t.login ? `https://www.twitch.tv/${t.login}` : t.wv.getURL() || 'https://www.twitch.tv');
}

// ---------- Clips ----------

/** Klickt im Player (bzw. auf der Twitch-Seite) Twitchs eigenen Clip-Knopf; gibt es keinen, wird Twitchs Kürzel Alt+X ausgelöst. */
const CLIP_JS = `(() => {
  const btn = document.querySelector('button[data-a-target="player-clip-button"]')
    || Array.from(document.querySelectorAll('button[aria-label]')).find((b) => /^(clip|clip erstellen|create clip|clip this)\\b/i.test((b.getAttribute('aria-label') || '').trim()));
  if (btn) {
    if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') return 'disabled';
    btn.click();
    return 'clicked';
  }
  const v = document.querySelector('video');
  if (!v) return 'noplayer';
  const opts = { key: 'x', code: 'KeyX', keyCode: 88, which: 88, altKey: true, bubbles: true, cancelable: true };
  for (const target of [document.activeElement || document.body, document]) target.dispatchEvent(new KeyboardEvent('keydown', opts));
  return 'hotkey';
})()`;

function canClip(t: Tab): boolean {
  return t.kind === 'stream' && !!t.login && !!state?.auth.loggedIn;
}

let clipBusy = false;
async function createClip(t: Tab): Promise<void> {
  if (!canClip(t) || clipBusy) return;
  if (channelByLogin(t.login!)?.status?.live === false) {
    toast(tr`${tabLabel(t)} ist offline – Clips gehen nur von laufenden Streams.`);
    return;
  }
  if (!t.ready) { toast(tr('Der Player lädt noch – gleich nochmal versuchen.')); return; }
  clipBusy = true;
  try {
    // userGesture = true, damit Twitch das Clip-Fenster öffnen darf
    const r = await t.wv.executeJavaScript(CLIP_JS, true);
    if (r === 'clicked' || r === 'hotkey') toast(tr('Clip wird erstellt – Twitchs Clip-Editor öffnet sich in einem eigenen Fenster.'));
    else if (r === 'disabled') toast(tr('Twitch erlaubt in diesem Kanal gerade keine Clips (z. B. nur für Follower/Abonnenten oder abgeschaltet).'));
    else toast(tr('Kein Player gefunden – Clip konnte nicht erstellt werden.'));
  } catch {
    toast(tr('Clip konnte nicht erstellt werden.'));
  } finally {
    setTimeout(() => { clipBusy = false; }, 1500);
  }
}

// ---------- Kontextmenü ----------

interface MenuItem {
  label?: string;
  icon?: keyof typeof ICONS;
  hint?: string;
  danger?: boolean;
  disabled?: boolean;
  sep?: boolean;
  onClick?: () => void;
}

function closeMenu(): void {
  document.getElementById('ctx-menu')?.remove();
}

function showMenu(x: number, y: number, items: MenuItem[]): void {
  closeMenu();
  const menu = h('div', { id: 'ctx-menu', class: 'ctx-menu', role: 'menu' },
    ...items.map((it) => it.sep
      ? h('div', { class: 'ctx-sep' })
      : h('button', {
          type: 'button', role: 'menuitem', class: `ctx-item${it.danger ? ' danger' : ''}`, disabled: !!it.disabled,
          onclick: () => { closeMenu(); it.onClick?.(); },
        }, it.icon ? icon(it.icon) : h('span', { class: 'ico' }), h('span', { class: 'ctx-label', text: it.label ?? '' }), it.hint ? h('span', { class: 'ctx-hint', text: it.hint }) : null)));
  document.body.append(menu);
  const r = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - r.width - 8))}px`;
  menu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - r.height - 8))}px`;
  menu.querySelector<HTMLButtonElement>('.ctx-item:not([disabled])')?.focus();
}

function closeTabs(ids: string[]): void {
  for (const id of ids) closeTab(id, true);
  if (!tabs.has(activeId) && !FIXED_VIEWS.includes(activeId)) activate('home');
  else renderTabBar();
}

function showTabMenu(t: Tab, x: number, y: number): void {
  const ids = [...tabs.keys()];
  const idx = ids.indexOf(t.id);
  const muted = t.ready && t.wv.isAudioMuted();
  showMenu(x, y, [
    { label: tr('Neu laden'), icon: 'refresh', hint: tr('Strg+R'), onClick: () => reloadTab(t) },
    ...(isMedia(t) ? [{
      label: singleAudio() && t.id !== audioTabId ? tr('Ton hierher holen') : muted ? tr('Ton einschalten') : tr('Stumm schalten'),
      icon: (muted ? 'volume' : 'mute') as keyof typeof ICONS, hint: tr('Strg+M'), onClick: () => toggleMute(t),
    }] : []),
    ...(isMedia(t) && t.mode === 'viewer' && !t.rec && tabChannel(t) ? [{
      label: wantsPage(t) ? tr('Player und Chat zeigen') : t.kind === 'kick' ? tr('Ganze Kick-Seite zeigen') : tr('Ganze Twitch-Seite zeigen'),
      icon: 'globe' as keyof typeof ICONS, onClick: () => togglePageFor(tabChannel(t)!, t.kind === 'kick'),
    }] : []),
    { label: tr('Im Browser öffnen'), icon: 'external', onClick: () => openTabExternal(t) },
    ...(t.kind === 'stream' && t.login && channelByLogin(t.login)
      ? [{ label: isStarred(t.login) ? tr('Aus den Favoriten entfernen') : tr('Zu den Favoriten'), icon: 'star' as keyof typeof ICONS, hint: tr('Strg+D'), onClick: () => toggleStar(t.login!) }]
      : []),
    ...(canClip(t)
      ? [{ label: tr('Clip erstellen'), icon: 'clip' as keyof typeof ICONS, hint: 'Alt+X', onClick: () => void createClip(t) }]
      : []),
    ...(t.rec || canRecord(t)
      ? [{ label: t.rec ? tr('Aufnahme beenden') : tr('Aufnahme starten'), icon: 'record' as keyof typeof ICONS, hint: tr('Strg+Umschalt+R'), onClick: () => void toggleRecording(t) }]
      : []),
    { sep: true },
    { label: tr('Nach ganz links'), icon: 'left', disabled: idx === 0, onClick: () => moveTab(t.id, ids[0], true) },
    { label: tr('Nach ganz rechts'), icon: 'right', disabled: idx === ids.length - 1, onClick: () => moveTab(t.id, ids[ids.length - 1], false) },
    { sep: true },
    { label: tr('Tab schließen'), icon: 'close', hint: tr('Strg+W'), onClick: () => closeTab(t.id) },
    { label: tr('Andere Tabs schließen'), disabled: ids.length < 2, onClick: () => closeTabs(ids.filter((id) => id !== t.id)) },
    { label: tr('Tabs rechts davon schließen'), disabled: idx === ids.length - 1, onClick: () => closeTabs(ids.slice(idx + 1)) },
    { label: tr('Offline-Streams schließen'), disabled: !ids.some((id) => isOfflineTab(id)), onClick: () => closeTabs(ids.filter(isOfflineTab)) },
    { label: tr('Alle Tabs schließen'), danger: true, onClick: () => closeTabs(ids) },
  ]);
}

function isOfflineTab(id: string): boolean {
  const t = tabs.get(id);
  return !!t && isMedia(t) && tabChannel(t)?.status?.live === false;
}

// ---------- Liste aller Tabs ----------

let tabListOpen = false;
let tabListSel = 0;

function toggleTabList(force?: boolean): void {
  tabListOpen = force ?? !tabListOpen;
  if (tabListOpen && notifOpen) toggleNotifs(false);
  const panel = document.getElementById('tab-list')!;
  panel.hidden = !tabListOpen;
  const sub = document.getElementById('subbar')!;
  panel.style.top = `${document.getElementById('tabbar')!.offsetHeight + (sub.hidden ? 0 : sub.offsetHeight) + 4}px`;
  if (tabListOpen) {
    const input = panel.querySelector<HTMLInputElement>('input')!;
    input.value = '';
    tabListSel = Math.max(0, tabSequence().indexOf(activeId));
    renderTabList();
    input.focus();
  }
  document.getElementById('tabs-list-btn')?.classList.toggle('on-accent', tabListOpen);
}

function tabListEntries(): { id: string; label: string; t: Tab | null }[] {
  const q = (document.querySelector<HTMLInputElement>('#tab-list input')?.value ?? '').trim().toLowerCase();
  const all = [
    { id: 'home', label: tr('Übersicht'), t: null },
    { id: 'giveaways', label: 'Giveaways', t: null },
    ...[...tabs.values()].map((t) => ({ id: t.id, label: tabLabel(t), t })),
  ];
  return q ? all.filter((e) => e.label.toLowerCase().includes(q) || (e.t?.login ?? '').includes(q)) : all;
}

function renderTabList(): void {
  const list = document.getElementById('tab-list-items')!;
  const entries = tabListEntries();
  tabListSel = Math.min(Math.max(0, tabListSel), Math.max(0, entries.length - 1));
  list.replaceChildren(...entries.map((e, i) => {
    const t = e.t;
    const ch = tabChannel(t);
    const live = !!ch?.status?.live;
    const row = h('div', {
      class: `tl-row${e.id === activeId ? ' current' : ''}${i === tabListSel ? ' sel' : ''}`, role: 'option', 'aria-selected': String(i === tabListSel),
      onclick: () => { activate(e.id); toggleTabList(false); },
    },
      !t ? icon(e.id === 'home' ? 'home' : 'gift')
        : t.mode === 'mod' ? h('span', { class: 'tab-mode' }, icon('shield'))
          : t.mode === 'manager' ? h('span', { class: 'tab-mode' }, icon('dashboard'))
            : ch ? avatar(ch, 'xs') : icon('user'),
      h('span', { class: 'tl-label', text: e.label }),
      t && t.mode !== 'viewer' ? h('span', { class: 'muted tl-sub', text: MODE_LABEL[t.mode] }) : null,
      t?.rec ? h('span', { class: 'rec-badge', title: tr('Aufnahme läuft') }, 'REC') : null,
      live ? h('span', { class: t?.playing === false ? 'tl-paused' : 'live-dot', title: t?.playing === false ? tr('pausiert') : 'live' }) : null,
      t && isAudible(t) && singleAudio() ? h('span', { class: 'tl-audio', title: tr('Ton kommt aus diesem Tab') }, icon('volume')) : null,
      t && t.ready && t.wv.isAudioMuted() && (!singleAudio() || t.id === audioTabId) ? h('span', { class: 'tl-muted', title: tr('stumm') }, icon('mute')) : null,
      i < 9 ? h('kbd', { text: tr`Strg+${tabSequence().indexOf(e.id) + 1}` }) : null,
      t ? iconButton('close', tr('Schließen'), (ev) => { ev.stopPropagation(); closeTab(t.id); }, 'tl-close') : null,
    );
    row.addEventListener('mousemove', () => {
      if (tabListSel === i) return;
      tabListSel = i;
      list.querySelectorAll('.tl-row').forEach((r, j) => r.classList.toggle('sel', j === i));
    });
    return row;
  }));
  // Strg+Zahl nur anzeigen, wo es gilt (1–9)
  list.querySelectorAll('kbd').forEach((k) => { if (Number(k.textContent!.replace(tr('Strg+'), '')) > 9) k.remove(); });
  if (!entries.length) list.append(h('p', { class: 'muted tl-empty', text: tr('Kein Tab passt zur Suche.') }));
  list.querySelector('.tl-row.sel')?.scrollIntoView({ block: 'nearest' });
  const closeAll = document.getElementById('tab-list-closeall') as HTMLButtonElement;
  closeAll.disabled = !tabs.size;
}

function setupTabList(): void {
  const panel = document.getElementById('tab-list')!;
  const input = panel.querySelector<HTMLInputElement>('input')!;
  input.addEventListener('input', () => { tabListSel = 0; renderTabList(); });
  input.addEventListener('keydown', (e) => {
    const entries = tabListEntries();
    if (e.key === 'ArrowDown') { e.preventDefault(); tabListSel = (tabListSel + 1) % Math.max(1, entries.length); renderTabList(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); tabListSel = (tabListSel - 1 + entries.length) % Math.max(1, entries.length); renderTabList(); }
    else if (e.key === 'Enter') { e.preventDefault(); const sel = entries[tabListSel]; if (sel) { activate(sel.id); toggleTabList(false); } }
    else if (e.key === 'Escape') { e.preventDefault(); toggleTabList(false); }
    else if (e.key === 'Delete' && !input.value) {
      const sel = entries[tabListSel];
      if (sel?.t) { e.preventDefault(); closeTab(sel.t.id); }
    }
  });
  document.getElementById('tab-list-closeall')!.addEventListener('click', () => {
    closeTabs([...tabs.keys()]);
    toggleTabList(false);
  });
  // Klick außerhalb schließt Liste und Menü
  document.addEventListener('mousedown', (e) => {
    const target = e.target as HTMLElement;
    if (!target.closest('#ctx-menu')) closeMenu();
    if (tabListOpen && !target.closest('#tab-list') && !target.closest('#tabs-list-btn')) toggleTabList(false);
  });
  // Klick in Player/Chat (eigene Webviews) kommt hier nicht an – dafür verliert das Fenster den Fokus
  window.addEventListener('blur', () => {
    closeMenu();
    setTimeout(() => {
      if (tabListOpen && !document.querySelector('#tab-list')?.contains(document.activeElement)) toggleTabList(false);
    }, 0);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeMenu(); if (tabListOpen) toggleTabList(false); }
  });
}

// ---------- Favoriten ----------

function starred(): string[] {
  return state?.starred ?? [];
}

function isStarred(login: string): boolean {
  return starred().includes(login);
}

function setStarred(list: string[]): void {
  if (state) state.starred = list;
  renderFavBar();
  renderSidebar();
  void api.setStarred(list);
}

function toggleStar(login: string): void {
  const list = starred();
  if (list.includes(login)) {
    setStarred(list.filter((l) => l !== login));
    toast(tr`${nameOf(login)} ist kein Favorit mehr.`);
  } else {
    setStarred([...list, login]);
    toast(tr`${nameOf(login)} ist jetzt Favorit – Alt+${Math.min(list.length + 1, 9)}${list.length >= 9 ? tr(' (bzw. Alt+←/→)') : ''}.`);
  }
}

function moveStar(login: string, to: number): void {
  const list = starred().filter((l) => l !== login);
  list.splice(Math.max(0, Math.min(to, list.length)), 0, login);
  setStarred(list);
}

/** Durchschalten nur zwischen Favoriten, die live sind oder schon offen. */
function cycleFavorites(dir: 1 | -1): void {
  const list = starred().filter((l) => channelByLogin(l)?.status?.live || tabs.has(`stream:${l}`));
  if (!list.length) {
    toast(starred().length ? tr('Gerade ist keiner deiner Favoriten live.') : tr('Noch keine Favoriten – Stern am Kanal klicken oder Strg+D im Stream.'));
    return;
  }
  const cur = tabs.get(activeId)?.login ?? null;
  const idx = cur ? list.indexOf(cur) : -1;
  const next = idx < 0 ? (dir === 1 ? 0 : list.length - 1) : (idx + dir + list.length) % list.length;
  openStream(list[next], { auto: false, muted: false, focus: true });
}

let favScroll = 0;

function renderFavBar(): void {
  const bar = document.getElementById('favbar');
  if (!bar || !state) return;
  const list = starred();
  const show = state.settings.showFavBar && list.length > 0;
  const old = bar.querySelector<HTMLElement>('.fav-scroll');
  if (old) favScroll = old.scrollLeft;
  const sub = document.getElementById('subbar')!;
  const updateSub = () => { sub.hidden = !show && !document.getElementById('tab-tools-zone')!.childElementCount; };
  if (!show) {
    bar.replaceChildren();
    updateSub();
    return;
  }
  const scroller = h('div', { class: 'fav-scroll' });
  list.forEach((login, i) => {
    const c = channelByLogin(login);
    if (!c) return;
    const s = c.status;
    const open = tabs.has(`stream:${login}`);
    const active = activeId === `stream:${login}`;
    const chip = h('button', {
      type: 'button',
      class: `fav-chip${s?.live ? ' live' : ' offline'}${open ? ' open' : ''}${active ? ' active' : ''}`,
      draggable: 'true',
      title: `${displayName(c)} – ${s?.live ? `live${s.viewers != null ? tr` · ${fmtViewers(s.viewers)} Zuschauer` : ''}${s.game ? ` · ${s.game}` : ''}` : 'offline'}${i < 9 ? ` · Alt+${i + 1}` : ''}`,
    },
      i < 9 ? h('kbd', { class: 'fav-key', text: String(i + 1) }) : null,
      avatar(c, 'xs'),
      h('span', { class: 'fav-name', text: displayName(c) }),
      s?.live ? h('span', { class: 'live-dot' }) : null,
    );
    chip.addEventListener('click', () => openStream(login, { auto: false, muted: false, focus: true }));
    chip.addEventListener('auxclick', (e) => {
      if ((e as MouseEvent).button === 1 && open) closeTab(`stream:${login}`);
    });
    chip.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      showMenu(e.clientX, e.clientY, [
        { label: open ? tr('Zum Tab wechseln') : tr('Öffnen'), icon: 'right', onClick: () => openStream(login, { auto: false, muted: false, focus: true }) },
        { sep: true },
        { label: tr('Nach links'), icon: 'left', disabled: i === 0, onClick: () => moveStar(login, i - 1) },
        { label: tr('Nach rechts'), icon: 'right', disabled: i === list.length - 1, onClick: () => moveStar(login, i + 1) },
        { sep: true },
        ...(open ? [{ label: tr('Tab schließen'), icon: 'close' as keyof typeof ICONS, onClick: () => closeTab(`stream:${login}`) }] : []),
        { label: tr('Aus den Favoriten entfernen'), icon: 'star', danger: true, onClick: () => toggleStar(login) },
      ]);
    });
    // Umsortieren per Ziehen
    chip.addEventListener('dragstart', (e) => {
      e.dataTransfer?.setData('text/kw-fav', login);
      chip.classList.add('dragging');
    });
    chip.addEventListener('dragend', () => {
      chip.classList.remove('dragging');
      bar.querySelectorAll('.drop-before, .drop-after').forEach((x) => x.classList.remove('drop-before', 'drop-after'));
    });
    chip.addEventListener('dragover', (e) => {
      if (!e.dataTransfer?.types.includes('text/kw-fav')) return;
      e.preventDefault();
      const r = chip.getBoundingClientRect();
      const before = e.clientX < r.left + r.width / 2;
      chip.classList.toggle('drop-before', before);
      chip.classList.toggle('drop-after', !before);
    });
    chip.addEventListener('dragleave', () => chip.classList.remove('drop-before', 'drop-after'));
    chip.addEventListener('drop', (e) => {
      e.preventDefault();
      const from = e.dataTransfer?.getData('text/kw-fav');
      const before = chip.classList.contains('drop-before');
      chip.classList.remove('drop-before', 'drop-after');
      if (!from || from === login) return;
      const without = list.filter((l) => l !== from);
      const at = without.indexOf(login) + (before ? 0 : 1);
      without.splice(at, 0, from);
      setStarred(without);
    });
    scroller.append(chip);
  });
  scroller.addEventListener('wheel', (e) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!d) return;
    e.preventDefault();
    scroller.scrollLeft += d;
  }, { passive: false });
  const liveCount = list.filter((l) => channelByLogin(l)?.status?.live).length;
  bar.replaceChildren(
    h('span', { class: 'fav-label', title: tr('Favoriten: Alt+1–9 springt direkt hin, Alt+←/→ schaltet zwischen den Favoriten durch, die live oder offen sind. Strg+D: aktiven Stream zum Favoriten machen.') },
      icon('star'), h('span', { text: liveCount ? `${liveCount}/${list.length} live` : tr('Favoriten') })),
    scroller,
  );
  scroller.scrollLeft = favScroll;
  updateSub();
  bar.querySelector('.fav-chip.active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

// ---------- Raids ----------

interface RaidInfo {
  source: string;
  target: string;
  /** Nur aus einer Chat-Ansage geschlossen, nicht aus Twitchs Raid-Banner */
  guessed: boolean;
  text: string;
  /** Twitchs Banner hat einen „Beitreten“- bzw. „Verlassen“-Knopf */
  join: boolean;
  leave: boolean;
  /** Aus Twitchs Abschluss-Zeile im Chat („… hat … geraidet“) – der Raid ist schon durch */
  done?: boolean;
  /** Anzeigename des Ziels, falls er vom Login abweicht */
  name?: string;
}

const RAID_SHOW_MS = 3 * 60_000;
/** Schon gezeigte Raids (Quelle>Ziel) – nicht doppelt melden */
const raidSeen = new Map<string, number>();
/** Raids, bei denen du mitraidest/mitgeraidet hast (Quelle → Ziel, Zeit) – danach keine weitere Raid-Abfrage dazu */
const raidJoined = new Map<string, { target: string; at: number }>();
const RAID_QUIET_MS = 30 * 60_000;
let raidScan = false;

/** Sucht in Twitchs Chat das Raid-Banner („X raidet Y …“) und liest Ziel und Knöpfe aus. */
const RAID_JS = `(() => {
  const norm = (s) => (s || '').replace(/\\s+/g, ' ').trim();
  const log = document.querySelector('[data-test-selector="chat-scrollable-area__message-container"], .chat-scrollable-area__message-container, [role="log"]');
  const word = /\\braid(?:et|en|est|ing|s)?\\b/i;
  const incoming = /\\b(raided|geraidet|danke|thanks|willkommen|welcome|from|von)\\b/i;
  const hits = [];
  for (const el of document.querySelectorAll('div, section, aside, p')) {
    if (log && log.contains(el)) continue;
    const t = norm(el.textContent);
    if (t.length < 6 || t.length > 240 || !word.test(t) || incoming.test(t)) continue;
    if (!el.getClientRects().length) continue;
    hits.push(el);
  }
  if (!hits.length) return null;
  hits.sort((a, b) => norm(b.textContent).length - norm(a.textContent).length);
  for (const box of hits) {
    const text = norm(box.textContent);
    const btns = Array.from(box.querySelectorAll('button, [role="button"]'));
    const label = (b) => (b.textContent || '') + ' ' + (b.getAttribute('aria-label') || '');
    const join = btns.some((b) => /beitreten|join|mitmachen|teilnehmen|jetzt raiden|raid now/i.test(label(b)));
    const leave = btns.some((b) => /verlassen|leave|abbrechen|cancel|nicht/i.test(label(b)));
    const countdown = /\\b\\d{1,2}:\\d{2}\\b|\\b\\d{1,3}\\s*(?:s|sek|sec)/i.test(text);
    let target = null;
    let shownName = null;
    for (const a of box.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href') || '';
      const m = href.match(/^\\/([A-Za-z0-9_]{3,25})(?:[/?#]|$)/) || href.match(/twitch\\.tv\\/([A-Za-z0-9_]{3,25})(?:[/?#]|$)/);
      if (m && !/^(popout|moderator|directory|settings|videos|search|subs|wallet|drops)$/i.test(m[1])) {
        target = m[1];
        shownName = norm(a.textContent) || m[1];
        break;
      }
    }
    if (!target) {
      const m = text.match(/(?:raidet|raiding|raids|raiden)\\s+(?:jetzt\\s+)?(?:zu\\s+|to\\s+|bei\\s+)?@?([A-Za-z0-9_]{3,25})/i) || text.match(/raid\\s+(?:zu|to|auf|bei)\\s+@?([A-Za-z0-9_]{3,25})/i);
      if (m) target = m[1];
    }
    // Nur echte Banner: Ziel gefunden und Knopf oder Countdown dabei (sonst z. B. „Raid-Abend“ im Titel)
    if (target && (join || leave || countdown)) {
      // Für die Karte: Banner-Text ohne die Knopf-Beschriftungen
      const copy = box.cloneNode(true);
      copy.querySelectorAll('button, [role="button"]').forEach((b) => b.remove());
      return { target, name: shownName || target, text: norm(copy.textContent).slice(0, 200), join, leave };
    }
  }
  return null;
})()`;

/**
 * Läuft im Twitch-Chat: sucht Twitchs Abschluss-Zeile eines Raids im Chatverlauf –
 * nur Systemzeilen ohne Absender, damit Zuschauer-Nachrichten wie „Raid zu X lol“ nichts auslösen.
 * Wird per toString() in die Seite geschickt, darf also nichts von außen benutzen.
 */
function raidDoneScan(source: string, display: string, strict = false): { target: string; name: string; text: string; done: boolean } | null {
  const norm = (x: string | null) => (x || '').replace(/\s+/g, ' ').trim();
  const log = document.querySelector('[data-test-selector="chat-scrollable-area__message-container"], .chat-scrollable-area__message-container, [role="log"]');
  if (!log) return null;
  const userSel = '[data-a-target="chat-message-username"], .chat-author__display-name, .chat-line__username, [data-a-user]';
  const msgSel = '.chat-line__message, [data-a-target="chat-line-message"]';
  const NAME = '@?([A-Za-z0-9_]{3,25})';
  const isSrc = (n: string) => n.toLowerCase() === source.toLowerCase() || n.toLowerCase() === display.toLowerCase();
  const noise = /^(mit|with|a|euch|you|jetzt|now|the|den|die|das|einem|einer)$/i;
  const lines = Array.from(log.querySelectorAll('div, p, span')).filter((el) => {
    const t = norm(el.textContent);
    if (t.length < 8 || t.length > 220 || !/raid|weitergeleitet|redirect/i.test(t)) return false;
    if (el.querySelector(userSel) || el.closest(userSel) || el.closest(msgSel)) return false;
    // nur die innerste Zeile mit dem Text
    return !Array.from(el.children).some((c) => /raid|weitergeleitet|redirect/i.test(c.textContent || '') && norm(c.textContent).length >= 8);
  });
  for (const el of lines.reverse()) {
    const t = norm(el.textContent);
    let target: string | null = null;
    let m: RegExpMatchArray | null;
    if ((m = t.match(new RegExp('^' + NAME + '\\s+(?:hat|has)\\s+(?:raided\\s+)?' + NAME, 'i'))) && /geraidet|raided/i.test(t) && isSrc(m[1])) target = m[2];
    else if ((m = t.match(new RegExp(NAME + '\\s+raided\\s+' + NAME, 'i'))) && isSrc(m[1])) target = m[2];
    else if ((m = t.match(new RegExp('^' + NAME + '\\s+(?:raidet|is\\s+raiding)\\s+(?:jetzt\\s+)?' + NAME, 'i'))) && isSrc(m[1]) && !noise.test(m[2])) target = m[2];
    else if ((m = t.match(new RegExp('(?:raid\\s+(?:zu|to|nach|auf|bei)|now\\s+raiding|raiding|raidet\\s+jetzt|(?:zu|nach)(?=\\s+@?[A-Za-z0-9_]{3,25}\\s+weitergeleitet)|redirect(?:ing|ed)?\\s+to)\\s+' + NAME, 'i')))
      && /zuschauer|viewers|weitergeleitet|redirect|abgeschlossen|complete|erfolgreich|successful/i.test(t)) target = m[1];
    // Echter Abschluss („hat … geraidet“, „wird weitergeleitet“, „abgeschlossen“) – oder nur die Ansage „raidet jetzt …“?
    const done = /geraidet|raided|weitergeleitet|redirected|abgeschlossen|complete|erfolgreich|successful/i.test(t);
    if (target && strict && !done) target = null;
    if (target && !isSrc(target) && !noise.test(target)) {
      // Steht der Name als Link da, gilt der Kanal aus dem Link (Anzeigename kann vom Login abweichen)
      let login = target;
      for (const a of Array.from(el.querySelectorAll('a[href]'))) {
        const hm = (a.getAttribute('href') || '').match(/(?:^|twitch\.tv)\/([A-Za-z0-9_]{3,25})(?:[/?#]|$)/);
        if (hm && norm(a.textContent).toLowerCase() === target.toLowerCase()) login = hm[1];
      }
      return { target: login, name: target, text: t.slice(0, 200), done };
    }
  }
  return null;
}

/** Quelltext von raidDoneScan – einmal erzeugen statt bei jeder Abfrage */
const RAID_DONE_SRC = raidDoneScan.toString();

/** Klickt im Raid-Banner „Beitreten“ bzw. „Verlassen“. */
function raidClickJs(kind: 'join' | 'leave'): string {
  const re = kind === 'join' ? '/beitreten|join|mitmachen|teilnehmen|jetzt raiden|raid now/i' : '/verlassen|leave|abbrechen|cancel/i';
  return `(() => {
    const log = document.querySelector('[data-test-selector="chat-scrollable-area__message-container"], .chat-scrollable-area__message-container, [role="log"]');
    const b = Array.from(document.querySelectorAll('button, [role="button"]')).find((x) => !(log && log.contains(x)) && ${re}.test((x.textContent || '') + ' ' + (x.getAttribute('aria-label') || '')));
    if (b) { b.click(); return true; }
    return false;
  })()`;
}

/** Zugesagte Raids je Quelle: gewechselt wird erst, wenn der Raid im Chat der Quelle durch ist */
const armedRaids = new Map<string, { target: string; targetName: string; at: number; onDone: () => void; bannerSeen?: boolean; bannerAt?: number }>();

/**
 * Läuft im alten Chat: Raid abgebrochen? Sucht in den letzten Systemzeilen nach „Raid … abgebrochen/canceled“.
 * Wird per toString() in die Seite geschickt.
 */
function raidTargetDone(target: string, name: string): boolean {
  const log = document.querySelector('[data-test-selector="chat-scrollable-area__message-container"], .chat-scrollable-area__message-container, [role="log"]');
  if (!log) return false;
  const a = target.toLowerCase();
  const b = name.toLowerCase();
  return Array.from(log.children).slice(-20).some((el) => {
    const t = (el.textContent || '').replace(/\s+/g, ' ').toLowerCase();
    if (t.length > 240 || el.querySelector('[data-a-target="chat-message-username"]')) return false;
    // Ziel genannt + ein Abschluss-Wort – Zahlen und genauer Wortlaut egal
    return (t.includes(a) || t.includes(b)) && /geraidet|raided|weitergeleitet|redirect|abgeschlossen|complete|erfolgreich|successful/.test(t);
  });
}

function raidCancelScan(): boolean {
  const log = document.querySelector('[data-test-selector="chat-scrollable-area__message-container"], .chat-scrollable-area__message-container, [role="log"]');
  if (!log) return false;
  const items = Array.from(log.children).slice(-15);
  return items.some((el) => {
    const t = (el.textContent || '').replace(/\s+/g, ' ');
    return t.length < 200 && /raid/i.test(t) && /abgebrochen|beendet ohne|canceled|cancelled|gestoppt|stopped/i.test(t) && !el.querySelector('[data-a-target="chat-message-username"]');
  });
}
/** Spätestens danach wechseln, falls die Abschluss-Zeile nicht erkannt wird (Twitchs Countdown: bis 90 s) */
const RAID_ARM_MAX_MS = 150_000;

/** Raid vollziehen: erst den geraideten Kanal öffnen, dann den Tab des Raiders schließen. */
function completeRaid(source: string, target: string, targetName: string): void {
  raidJoined.set(source, { target: target.toLowerCase(), at: Date.now() });
  const armed = armedRaids.get(source);
  armedRaids.delete(source);
  armed?.onDone();
  openStream(target.toLowerCase(), { auto: false, muted: false, focus: true });
  const src = tabs.get(`stream:${source}`);
  if (src) setTimeout(() => { if (tabs.has(src.id)) closeTab(src.id); }, 400);
  toast(tr`Raid ist durch – weiter bei ${targetName}.`);
}

async function watchRaids(): Promise<void> {
  if (raidScan) return;
  raidScan = true;
  try {
    // Zugesagte Raids: Quelle zu, zu lange gewartet → jetzt wechseln
    for (const [source, a] of armedRaids) {
      const src = tabs.get(`stream:${source}`);
      if (!src || Date.now() - a.at > RAID_ARM_MAX_MS) completeRaid(source, a.target, a.targetName);
    }
    if (!state?.settings.raidPrompt && !armedRaids.size) return;
    for (const t of tabs.values()) {
      if (t.kind !== 'stream' || !t.login || t.mode !== 'viewer') continue;
      const target = t.chat ?? t.wv;
      if (!(t.chat ? t.chatReady : t.ready)) continue;
      const armed = armedRaids.get(t.login);
      if (armed) {
        // Wann ist der Raid durch? Nicht an einem bestimmten Wortlaut festmachen (Zuschauerzahl & Text ändern sich),
        // sondern an mehreren Zeichen – das erste, das zutrifft, zählt:
        //  1. das Raid-Banner war da und ist jetzt weg (Countdown abgelaufen)
        //  2. Twitchs Abschluss-Zeile im alten Chat („… geraidet“, „weitergeleitet“ …)
        //  3. der Player ist schon beim Ziel / der Raider ist offline
        try {
          const banner = (await target.executeJavaScript(RAID_JS)) as { target: string } | null;
          if (banner) { armed.bannerSeen = true; armed.bannerAt = Date.now(); }
          if (await target.executeJavaScript(`(${raidCancelScan.toString()})()`)) {
            armedRaids.delete(t.login);
            // Nicht geklappt: spätere Raid-Abfragen dieses Kanals wieder zulassen
            raidJoined.delete(t.login);
            for (const k of [...raidSeen.keys()]) if (k.startsWith(`${t.login}>`)) raidSeen.delete(k);
            armed.onDone();
            toast(tr('Der Raid wurde abgebrochen – du bleibst hier.'));
            continue;
          }
          const bannerGone = armed.bannerSeen && !banner && Date.now() - (armed.bannerAt ?? 0) > 2500;
          const d = bannerGone ? null : ((await target.executeJavaScript(`(${RAID_DONE_SRC})(${JSON.stringify(t.login)}, ${JSON.stringify(nameOf(t.login))}, true)`)) as { target: string } | null)
            ?? ((await target.executeJavaScript(`(${raidTargetDone.toString()})(${JSON.stringify(armed.target)}, ${JSON.stringify(armed.targetName)})`)) ? { target: armed.target } : null);
          let playerAtTarget = false;
          try { playerAtTarget = new RegExp(`[?&]channel=${armed.target}(?:&|$)|twitch\\.tv/${armed.target}(?:[/?#]|$)`, 'i').test(t.wv.getURL()); } catch { /* egal */ }
          const srcOffline = channelByLogin(t.login)?.status?.live === false;
          if (bannerGone || d || playerAtTarget || srcOffline) completeRaid(t.login, armed.target, armed.targetName);
        } catch { /* Seite lädt gerade */ }
        continue;
      }
      if (!state?.settings.raidPrompt) continue;
      try {
        // Banner und Chatverlauf in einem Aufruf prüfen (ein Aufruf pro Tab und Runde statt zwei)
        const both = (await target.executeJavaScript(`({ banner: ${RAID_JS}, done: (${RAID_DONE_SRC})(${JSON.stringify(t.login)}, ${JSON.stringify(nameOf(t.login))}) })`)) as {
          banner: { target: string; name: string; text: string; join: boolean; leave: boolean } | null;
          done: { target: string; name: string; text: string; done: boolean } | null;
        } | null;
        const r = both?.banner ?? null;
        if (r && r.target.toLowerCase() !== t.login) {
          showRaid({ source: t.login, target: r.target, name: r.name, guessed: false, text: r.text, join: r.join, leave: r.leave });
          continue;
        }
        // Kein Banner (mehr)? Dann zählt Twitchs Abschluss-Zeile im Chatverlauf
        const d = both?.done ?? null;
        // done=false: nur Twitchs Ansage „X raidet jetzt Y“ – Raid läuft noch, Mitraiden wartet auf den Abschluss
        if (d && d.target.toLowerCase() !== t.login) showRaid({ source: t.login, target: d.target, name: d.name, guessed: false, done: d.done, text: d.text, join: false, leave: false });
      } catch {
        // Seite lädt gerade
      }
    }
  } finally {
    raidScan = false;
  }
}

function showRaid(r: RaidInfo): void {
  if (!state?.settings.raidPrompt) return;
  // Schon mitgeraidet: keine zweite Abfrage – weder vom Raider (z. B. bei Streamende) noch im Ziel-Tab zum selben Raid
  const now = Date.now();
  for (const [src, j] of raidJoined) if (now - j.at > RAID_QUIET_MS) raidJoined.delete(src);
  const joined = raidJoined.get(r.source);
  if (joined) return;
  for (const [src, j] of raidJoined) if (j.target === r.source && r.target.toLowerCase() === src) return;
  const key = `${r.source}>${r.target.toLowerCase()}`;
  const seen = raidSeen.get(key);
  if (seen && Date.now() - seen < 30 * 60_000) {
    // Schon gezeigt – nur Knöpfe aus dem Banner nachtragen, falls die Karte noch steht
    const card = document.querySelector<HTMLElement>(`.raid-card[data-key="${CSS.escape(key)}"]`);
    if (card && !r.guessed) card.dataset.banner = '1';
    return;
  }
  raidSeen.set(key, Date.now());
  const fromName = nameOf(r.source);
  const targetName = channelByLogin(r.target.toLowerCase()) ? nameOf(r.target.toLowerCase()) : r.name || r.target;
  const ch = channelByLogin(r.source);
  const stack = document.getElementById('raid-stack')!;

  let timer = 0;
  let left = RAID_SHOW_MS;
  let last = Date.now();
  const bar = h('span', { class: 'raid-bar' });
  const close = () => {
    clearInterval(timer);
    card.classList.add('leaving');
    setTimeout(() => card.remove(), 220);
  };
  const joinRaid = () => {
    const src = tabs.get(`stream:${r.source}`);
    // Twitch Bescheid geben (Banner-Knopf)
    if (src && (src.chat ? src.chatReady : src.ready) && (card.dataset.banner === '1' || r.join)) {
      void (src.chat ?? src.wv).executeJavaScript(raidClickJs('join')).catch(() => {});
    }
    // Raid schon durch, Stream schon zu Ende oder Quelle nicht offen → sofort wechseln
    if (r.done || r.guessed || !src) {
      close();
      completeRaid(r.source, r.target, targetName);
      return;
    }
    // Sonst warten, bis im Chat der Quelle der Abschluss kommt – erst dann wechseln und die Quelle schließen
    clearInterval(timer);
    card.classList.add('armed');
    status.textContent = tr`Mitraiden zugesagt – sobald der Raid durch ist, öffnet sich ${targetName} und dieser Tab schließt sich.`;
    status.hidden = false;
    actions.replaceChildren(
      h('button', { type: 'button', class: 'btn', text: tr('Abbrechen'), onclick: () => { armedRaids.delete(r.source); raidJoined.delete(r.source); close(); toast(tr('Mitraiden abgebrochen.')); } }),
      h('button', { type: 'button', class: 'btn primary raid-go', onclick: () => completeRaid(r.source, r.target, targetName) }, icon('sword'), h('span', { text: tr('Jetzt wechseln') })),
    );
    armedRaids.set(r.source, { target: r.target, targetName, at: Date.now(), onDone: () => close() });
    raidJoined.set(r.source, { target: r.target.toLowerCase(), at: Date.now() });
    toast(tr(`Mitraiden zugesagt – gewechselt wird, wenn der Raid durch ist.`));
  };
  const status = h('p', { class: 'raid-hint raid-wait' });
  status.hidden = true;
  const actions = h('div', { class: 'raid-actions' });
  const declineRaid = () => {
    close();
    const src = tabs.get(`stream:${r.source}`);
    if (src && (src.chat ? src.chatReady : src.ready) && (card.dataset.banner === '1' || r.leave)) {
      void (src.chat ?? src.wv).executeJavaScript(raidClickJs('leave')).catch(() => {});
    }
  };

  const card: HTMLElement = h('article', { class: `raid-card${r.guessed ? ' guessed' : ''}`, 'data-key': key, role: 'alertdialog', 'aria-label': tr`${fromName} raidet ${r.target}` },
    h('header', { class: 'raid-head' },
      icon('sword'),
      h('span', { class: 'raid-kicker', text: r.guessed ? tr('Raid (vermutlich)') : r.done ? tr('Raid abgeschlossen') : 'Raid' }),
      iconButton('close', tr('Ausblenden'), () => close(), 'raid-x')),
    h('div', { class: 'raid-main' },
      ch ? avatar(ch) : h('span', { class: 'avatar md placeholder', text: r.source[0].toUpperCase() }),
      h('p', { class: 'raid-line' },
        h('strong', { text: fromName }), r.done ? tr(' hat ') : tr(' raidet '), h('strong', { class: 'raid-target', text: targetName }), r.done ? tr(' geraidet') : null)),
    r.text ? h('p', { class: 'raid-text', text: r.text }) : null,
    r.guessed ? h('p', { class: 'raid-hint', text: tr('Aus der Ansage im Chat geschlossen – der Stream ist gerade zu Ende gegangen.') }) : null,
    status,
    actions,
    bar,
  );
  actions.append(
    h('button', { type: 'button', class: 'btn', text: tr('Nicht mitraiden'), onclick: declineRaid }),
    h('button', { type: 'button', class: 'btn primary raid-go', onclick: joinRaid }, icon('sword'), h('span', { text: tr('Mitraiden') })));
  if (!r.guessed) card.dataset.banner = '1';

  // 3 Minuten stehen lassen; beim Drüberfahren anhalten
  let paused = false;
  card.addEventListener('mouseenter', () => { paused = true; });
  card.addEventListener('mouseleave', () => { paused = false; last = Date.now(); });
  timer = window.setInterval(() => {
    const now = Date.now();
    if (!paused) left -= now - last;
    last = now;
    bar.style.width = `${Math.max(0, (left / RAID_SHOW_MS) * 100)}%`;
    if (left <= 0) close();
  }, 250);

  stack.append(card);
  void api.raidNotify(r.source, r.target);
}

// ---------- Tastenkürzel ----------

const closedTabs: { login: string; mode: ViewMode; index: number; kick?: boolean }[] = [];

function handleShortcut(name: string): void {
  const seq = tabSequence();
  const cur = Math.max(0, seq.indexOf(activeId));
  const active = tabs.get(activeId);
  if (name === 'notifs') { toggleNotifs(true); return; }
  if (name === 'drops') { activate('drops'); return; }
  if (name === 'notifs-toggle') { if (state?.auth.loggedIn && state.settings.twitchNotifs) toggleNotifs(); return; }
  if (name === 'next') activate(seq[(cur + 1) % seq.length]);
  else if (name === 'prev') activate(seq[(cur - 1 + seq.length) % seq.length]);
  else if (name.startsWith('go')) {
    const n = Number(name.slice(2));
    activate(n === 9 ? seq[seq.length - 1] : seq[n - 1] ?? seq[seq.length - 1]);
  } else if (name === 'close') {
    if (active) closeTab(active.id);
  } else if (name === 'reopen') {
    const last = closedTabs.pop();
    if (last) {
      if (last.kick) openKick(last.login, { auto: false, muted: false, focus: true });
      else openStream(last.login, { auto: false, muted: false, focus: true, mode: last.mode });
      // an die alte Stelle zurück
      const ids = [...tabs.keys()];
      const id = last.kick ? `kick:${last.login}` : `stream:${last.login}`;
      if (last.index < ids.length - 1 && ids[last.index] !== id) moveTab(id, ids[last.index], true);
    }
    else toast(tr('Kein geschlossener Tab zum Wiederherstellen.'));
  } else if (name === 'mute') {
    if (active) toggleMute(active);
  } else if (name === 'reload') {
    if (active) reloadTab(active);
  } else if (name === 'tablist') {
    toggleTabList();
  } else if (name === 'favnext' || name === 'favprev') {
    cycleFavorites(name === 'favnext' ? 1 : -1);
  } else if (/^fav[1-9]$/.test(name)) {
    const login = starred()[Number(name.slice(3)) - 1];
    if (login) openStream(login, { auto: false, muted: false, focus: true });
    else toast(tr`Es gibt keinen Favoriten Nr. ${name.slice(3)}.`);
  } else if (name === 'star') {
    if (active?.kind === 'stream' && active.login && channelByLogin(active.login)) toggleStar(active.login);
    else toast(tr('Favorit wird man über den Stern am Kanal oder mit Strg+D in einem Stream-Tab.'));
  } else if (name === 'clip') {
    if (active && canClip(active)) void createClip(active);
    else if (!state?.auth.loggedIn) toast(tr('Clips erstellen geht nur, wenn du bei Twitch angemeldet bist.'));
    else toast(tr('Clips gehen nur in Stream-Tabs.'));
  } else if (name === 'record') {
    if (active && (active.rec || canRecord(active))) void toggleRecording(active);
    else toast(tr('Aufnehmen geht nur in Stream-Tabs von Kanälen, in denen du Mod bist.'));
  }
}

// ---------- Seitenleiste ----------

function channelRow(c: ChannelView, opts: { own: boolean; index?: number; count?: number }): HTMLElement {
  const s = c.status;
  const open = tabs.has(`stream:${c.login}`);
  const sub = !s
    ? tr('Wird geprüft …')
    : !s.exists
      ? tr('Kanal nicht gefunden')
      : s.live
        ? s.game || 'Live'
        : 'Offline';

  const row = h('div', {
    class: `channel${s?.live ? ' is-live' : ''}${open && activeId === `stream:${c.login}` ? ' is-active' : ''}${s && !s.exists ? ' is-missing' : ''}`,
    title: s?.live && s.title ? s.title : displayName(c),
  },
    h('div', { class: 'avatar-wrap' },
      avatar(c),
      s?.live ? h('span', { class: 'live-ring' }) : null,
      hasOpenGiveaway(c.login)
        ? h('button', { class: 'gift-flag', type: 'button', title: tr('Giveaway läuft – anzeigen'), onclick: (e: MouseEvent) => { e.stopPropagation(); activate('giveaways'); } }, icon('gift'))
        : null),
    h('div', { class: 'channel-text' },
      h('span', { class: 'channel-name' },
        h('span', { class: 'cn-text', text: displayName(c) }),
        isStarred(c.login) ? h('span', { class: 'cn-star', title: tr('Favorit') }, icon('star')) : null,
        streakBadge(c.login)),
      h('span', { class: 'channel-sub' },
        isMod(c.login) ? h('span', { class: 'mod-badge', title: tr('Du bist hier Moderator') }, icon('shield'), 'Mod') : null,
        isMod(c.login) ? ' · ' : null,
        sub),
    ),
    h('span', { class: 'channel-flags' },
      c.notify ? h('span', { class: 'flag', title: tr('Benachrichtigung an') }, icon('bell')) : null,
      c.server && state?.settings.serverOn ? h('span', { class: 'flag', title: tr('Wird dem Simulat-Streamer gemeldet') }, icon('antenna')) : null,
      c.autoOpen ? h('span', { class: 'flag', title: tr('Schaut automatisch zu, wenn live') }, icon('eye')) : null,
      !opts.own && channelWantsPage(c) ? h('span', { class: 'flag', title: tr('Zeigt die ganze Twitch-Seite') }, icon('globe')) : null,
      isMod(c.login) && c.openAsMod ? h('span', { class: 'flag mod', title: tr('Öffnet gleich die Mod-Ansicht') }, icon('shield')) : null),
    s?.live ? h('span', { class: 'viewers', text: fmtViewers(s.viewers) }) : null,
    h('div', { class: 'channel-actions' },
      iconButton('bell', c.notify ? tr('Benachrichtigung aus') : tr('Benachrichtigen, wenn live'), (e) => {
        e.stopPropagation();
        void api.updateChannel(c.login, { notify: !c.notify });
      }, c.notify ? 'on' : 'off'),
      iconButton('star', isStarred(c.login) ? tr('Aus den Favoriten entfernen') : tr('Zu den Favoriten (Favoritenleiste, Alt+←/→)'), (e) => {
        e.stopPropagation();
        toggleStar(c.login);
      }, isStarred(c.login) ? 'star-on hover-only' : 'off hover-only'),
      iconButton('eye', c.autoOpen ? tr('Nicht mehr automatisch zuschauen') : tr('Automatisch zuschauen, wenn live'), (e) => {
        e.stopPropagation();
        void api.updateChannel(c.login, { autoOpen: !c.autoOpen });
      }, c.autoOpen ? 'on' : 'off'),
      opts.own ? null : serverButton(c, (on) => void api.updateChannel(c.login, { server: on })),
      opts.own ? null : pageButton(c, false),
      isMod(c.login)
        ? iconButton('shield', c.openAsMod ? tr('Beim Live-Gehen normal öffnen') : tr('Beim Live-Gehen gleich die Mod-Ansicht öffnen'), (e) => {
            e.stopPropagation();
            void api.updateChannel(c.login, { openAsMod: !c.openAsMod });
          }, c.openAsMod ? 'on mod' : 'off hover-only')
        : null,
      !opts.own && opts.index! > 0
        ? iconButton('up', tr('Nach oben'), (e) => { e.stopPropagation(); void api.moveChannel(c.login, -1); }, 'hover-only')
        : null,
      !opts.own && opts.index! < opts.count! - 1
        ? iconButton('down', tr('Nach unten'), (e) => { e.stopPropagation(); void api.moveChannel(c.login, 1); }, 'hover-only')
        : null,
      !opts.own
        ? iconButton('trash', tr('Entfernen'), (e) => {
            e.stopPropagation();
            if (confirm(tr`${displayName(c)} aus der Liste entfernen?`)) void api.removeChannel(c.login);
          }, 'hover-only danger')
        : null,
    ),
  );
  row.addEventListener('click', () => openStream(c.login, { auto: false, muted: false, focus: true }));
  return row;
}

/** Kanal dem Simulat-Streamer melden – nur zu sehen, wenn die Verbindung eingeschaltet ist */
function serverButton(c: ChannelView, set: (on: boolean) => void): HTMLElement | null {
  if (!state?.settings.serverOn) return null;
  return iconButton('antenna', c.server ? tr('Dem Simulat-Streamer nicht mehr melden') : tr('Dem Simulat-Streamer melden, wenn live'), (e) => {
    e.stopPropagation();
    set(!c.server);
  }, c.server ? 'on srv' : 'off srv');
}

/** Kick-Kanal in der Seitenleiste – wie ein Twitch-Kanal, aber ohne Twitch-Extras (Giveaways, Favoriten, Mod) */
function kickRow(c: ChannelView, index: number, count: number): HTMLElement {
  const s = c.status;
  const id = `kick:${c.login}`;
  const sub = !s ? tr('Wird geprüft …') : !s.exists ? tr('Kanal nicht gefunden') : s.live ? s.game || 'Live' : 'Offline';
  const row = h('div', {
    class: `channel is-kick${s?.live ? ' is-live' : ''}${activeId === id ? ' is-active' : ''}${s && !s.exists ? ' is-missing' : ''}`,
    title: s?.live && s.title ? s.title : displayName(c),
  },
    h('div', { class: 'avatar-wrap' }, avatar(c), s?.live ? h('span', { class: 'live-ring' }) : null),
    h('div', { class: 'channel-text' },
      h('span', { class: 'channel-name' }, h('span', { class: 'cn-text', text: displayName(c) })),
      h('span', { class: 'channel-sub' }, sub)),
    h('span', { class: 'channel-flags' },
      c.notify ? h('span', { class: 'flag', title: tr('Benachrichtigung an') }, icon('bell')) : null,
      c.server && state?.settings.serverOn ? h('span', { class: 'flag', title: tr('Wird dem Simulat-Streamer gemeldet') }, icon('antenna')) : null,
      c.autoOpen ? h('span', { class: 'flag', title: tr('Schaut automatisch zu, wenn live') }, icon('eye')) : null,
      channelWantsPage(c) ? h('span', { class: 'flag', title: tr('Zeigt die ganze Kick-Seite') }, icon('globe')) : null),
    s?.live ? h('span', { class: 'viewers', text: fmtViewers(s.viewers) }) : null,
    h('div', { class: 'channel-actions' },
      iconButton('bell', c.notify ? tr('Benachrichtigung aus') : tr('Benachrichtigen, wenn live'), (e) => {
        e.stopPropagation();
        void api.kickUpdate(c.login, { notify: !c.notify });
      }, c.notify ? 'on' : 'off'),
      iconButton('eye', c.autoOpen ? tr('Nicht mehr automatisch zuschauen') : tr('Automatisch zuschauen, wenn live'), (e) => {
        e.stopPropagation();
        void api.kickUpdate(c.login, { autoOpen: !c.autoOpen });
      }, c.autoOpen ? 'on' : 'off'),
      serverButton(c, (on) => void api.kickUpdate(c.login, { server: on })),
      pageButton(c, true),
      index > 0 ? iconButton('up', tr('Nach oben'), (e) => { e.stopPropagation(); void api.kickMove(c.login, -1); }, 'hover-only') : null,
      index < count - 1 ? iconButton('down', tr('Nach unten'), (e) => { e.stopPropagation(); void api.kickMove(c.login, 1); }, 'hover-only') : null,
      iconButton('trash', tr('Entfernen'), (e) => {
        e.stopPropagation();
        if (confirm(tr`${displayName(c)} aus der Liste entfernen?`)) void api.kickRemove(c.login);
      }, 'hover-only danger'),
    ),
  );
  row.addEventListener('click', () => openKick(c.login, { auto: false, muted: false, focus: true }));
  return row;
}

// ---------- Umschalter Twitch / Kick in der Seitenleiste ----------

type Platform = 'twitch' | 'kick';

function loadPlatform(): Platform {
  try { return localStorage.getItem('kw-platform') === 'kick' ? 'kick' : 'twitch'; } catch { return 'twitch'; }
}

function setPlatform(p: Platform): void {
  document.body.classList.toggle('pf-kick', p === 'kick');
  for (const b of document.querySelectorAll<HTMLButtonElement>('#platform-switch .pf-btn')) {
    const on = b.dataset.platform === p;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', String(on));
  }
  try { localStorage.setItem('kw-platform', p); } catch { /* egal */ }
}

function setupPlatformSwitch(): void {
  for (const b of document.querySelectorAll<HTMLButtonElement>('#platform-switch .pf-btn')) {
    b.addEventListener('click', () => setPlatform(b.dataset.platform as Platform));
  }
  setPlatform(loadPlatform());
}

function renderKick(): void {
  if (!state) return;
  const list = document.getElementById('kick-list')!;
  const all = state.kick.map((c, i) => ({ c, i }));
  const live = all.filter((x) => x.c.status?.live).sort((a, b) => (b.c.status!.viewers ?? 0) - (a.c.status!.viewers ?? 0));
  const offline = all.filter((x) => !x.c.status?.live);
  list.replaceChildren(...[...live, ...offline].map(({ c, i }) => kickRow(c, i, state!.kick.length)));
  document.getElementById('kick-live-count')!.textContent = live.length ? `${live.length} live` : '';
  document.getElementById('pf-kick-live')!.textContent = live.length ? String(live.length) : '';
  document.getElementById('kick-auth')!.replaceChildren(
    state.kickAuth
      ? h('span', { class: 'kick-auth ok', title: tr('Mit deinem Kick-Account angemeldet – du kannst im Kick-Chat schreiben.') },
          h('span', { class: 'auth-dot' }), tr('Bei Kick angemeldet'),
          h('button', { type: 'button', class: 'link-btn', text: tr('Abmelden'), onclick: () => { if (confirm(tr('Bei Kick abmelden?'))) void resetKickLogin(true); } }))
      : h('span', { class: 'kick-auth' },
          state.kickExpired ? h('span', { class: 'kick-expired', text: tr('Kick-Anmeldung abgelaufen.') }) : null,
          h('button', { type: 'button', class: 'link-btn', text: state.kickExpired ? tr('Neu anmelden') : tr('Bei Kick anmelden (zum Chatten)'), onclick: openKickLogin })),
  );
}

function renderSidebar(): void {
  if (!state) return;
  renderKick();

  // Anmeldung
  const authBox = document.getElementById('auth')!;
  authBox.replaceChildren(
    state.auth.loggedIn
      ? h('div', { class: 'auth ok' },
          h('span', { class: 'auth-dot' }),
          h('span', { text: tr`Angemeldet als ${state.auth.user ?? tr('Twitch-Nutzer')}` }))
      : h('div', { class: 'auth warn' },
          h('span', { text: tr('Nicht angemeldet – du wirst nicht als Zuschauer gezählt.') }),
          h('button', { class: 'btn primary small', type: 'button', text: tr('Bei Twitch anmelden'), onclick: openLogin })),
  );

  // Eigener Kanal
  const own = document.getElementById('own')!;
  if (state.own) {
    own.replaceChildren(channelRow(state.own, { own: true }));
  } else {
    const input = h('input', { placeholder: tr('Dein Kanalname'), spellcheck: 'false' });
    const form = h('form', { class: 'inline-form', autocomplete: 'off' }, input, h('button', { type: 'submit', text: tr('Festlegen') }));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const r = await api.setOwn(input.value);
      if (!r.ok) toast(r.error ?? tr('Ging nicht.'));
    });
    own.replaceChildren(form);
  }

  // Lieblingskanäle: live zuerst (nach Zuschauern), dann in deiner Reihenfolge
  const favs = document.getElementById('favorites')!;
  const filterBox = document.getElementById('fav-filter') as HTMLInputElement;
  filterBox.hidden = state.favorites.length < 12;
  const q = filterBox.hidden ? '' : filterBox.value.trim().toLowerCase();
  favs.replaceChildren();
  const order = state.favorites
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => !q || c.login.includes(q) || displayName(c).toLowerCase().includes(q));
  const live = order.filter((x) => x.c.status?.live).sort((a, b) => (b.c.status!.viewers ?? 0) - (a.c.status!.viewers ?? 0));
  const offline = order.filter((x) => !x.c.status?.live);
  for (const { c, i } of live) favs.append(channelRow(c, { own: false, index: i, count: state.favorites.length }));
  // Bei vielen Kanälen lassen sich die Offline-Kanäle einklappen
  const collapsible = state.favorites.length >= 8 && offline.length > 0 && !q;
  if (collapsible) {
    favs.append(h('button', {
      type: 'button', class: `group-toggle${offlineCollapsed ? ' collapsed' : ''}`, 'aria-expanded': String(!offlineCollapsed),
      onclick: () => {
        offlineCollapsed = !offlineCollapsed;
        try { localStorage.setItem('kw.offlineCollapsed', offlineCollapsed ? '1' : '0'); } catch { /* egal */ }
        renderSidebar();
      },
    }, icon('down'), h('span', { text: `Offline · ${offline.length}` })));
  }
  if (!collapsible || !offlineCollapsed) {
    for (const { c, i } of offline) favs.append(channelRow(c, { own: false, index: i, count: state.favorites.length }));
  }
  if (!state.favorites.length) favs.append(h('p', { class: 'muted small', text: tr('Noch keine Kanäle. Füge unten einen hinzu oder übernimm die Kanäle, denen du folgst.') }));
  else if (q && !order.length) favs.append(h('p', { class: 'muted small', text: tr('Kein Kanal passt zur Suche.') }));
  document.getElementById('btn-follows')!.hidden = !state.auth.loggedIn;
  document.getElementById('live-count')!.textContent = live.length ? `${live.length} live` : '';
  document.getElementById('pf-twitch-live')!.textContent = live.length ? String(live.length) : '';

  // Fußzeile
  const lc = document.getElementById('last-check')!;
  lc.classList.toggle('error', !!state.lastError);
  lc.textContent = state.checking
    ? tr('Prüfe …')
    : state.lastError
      ? tr`Fehler: ${state.lastError}`
      : state.lastCheck
        ? tr`Geprüft ${new Date(state.lastCheck).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })}`
        : '';
  lc.title = state.lastError ?? '';
}

// ---------- Übersicht ----------

function renderHome(): void {
  if (!state) return;
  const home = document.getElementById('view-home')!;
  const all = [...(state.own ? [state.own] : []), ...state.favorites];
  const live = all.filter((c) => c.status?.live).sort((a, b) => (b.status!.viewers ?? 0) - (a.status!.viewers ?? 0));
  const offline = all.filter((c) => !c.status?.live && c.status?.exists !== false);
  const kickLive = state.kick.filter((c) => c.status?.live);
  const kickOffline = state.kick.filter((c) => !c.status?.live && c.status?.exists !== false);
  const bust = state.lastCheck ?? 0;

  const parts: Child[] = [];

  if (!state.auth.loggedIn) {
    parts.push(
      h('div', { class: 'notice' },
        h('div', {},
          h('strong', { text: tr('Einmal bei Twitch anmelden') }),
          h('p', { text: tr('Dann schaust du mit deinem Account zu: Du zählst als Zuschauer, kannst chatten und sammelst Kanalpunkte. Die Anmeldung bleibt gespeichert.') })),
        h('button', { class: 'btn primary', type: 'button', text: tr('Anmelden'), onclick: openLogin })),
    );
  }

  const gws = openGiveaways();
  if (gws.length) {
    parts.push(
      h('button', { class: 'gw-banner', type: 'button', onclick: () => activate('giveaways') },
        icon('gift'),
        h('span', { text: gws.length === 1
          ? tr`Giveaway bei ${nameOf(gws[0].channel)} – mit ${gws[0].entry} teilnehmen`
          : tr`${gws.length} offene Giveaways – jetzt ansehen` }),
        h('span', { class: 'gw-banner-go', text: tr('Ansehen →') })),
    );
  }

  if (!all.length && !state.kick.length) {
    parts.push(
      h('div', { class: 'empty' },
        h('h1', { text: tr('Willkommen bei Kanalwache') }),
        h('p', { text: tr('Leg links deinen eigenen Kanal fest und füge deine Lieblingskanäle hinzu. Sobald einer live geht, bekommst du Bescheid – und mit dem Augen-Symbol schaust du automatisch zu.') }),
        state.auth.loggedIn
          ? h('button', { class: 'btn primary', type: 'button', text: tr('Gefolgte Kanäle übernehmen'), onclick: openFollowsDialog })
          : null),
    );
  } else {
    parts.push(h('h1', { class: 'home-title', text: live.length || kickLive.length ? tr('Gerade live') : tr('Gerade ist niemand live') }));
    if (live.length || kickLive.length) {
      const grid = h('div', { class: 'live-grid' });
      for (const c of live) {
        const s = c.status!;
        const thumb = h('img', { src: `https://static-cdn.jtvnw.net/previews-ttv/live_user_${c.login}-640x360.jpg?t=${bust}`, alt: '', loading: 'lazy' });
        thumb.addEventListener('error', () => (thumb.style.visibility = 'hidden'));
        const card = h('article', { class: 'live-card', tabindex: '0', 'data-viewers': String(s.viewers ?? 0) },
          h('div', { class: 'thumb' },
            thumb,
            h('span', { class: 'badge-live', text: 'LIVE' }),
            hasOpenGiveaway(c.login) ? h('span', { class: 'badge-gift', text: '🎁 Giveaway' }) : null,
            h('span', { class: 'badge-viewers', text: tr`${fmtViewers(s.viewers)} Zuschauer` }),
            s.startedAt ? h('span', { class: 'badge-uptime', text: fmtUptime(s.startedAt) }) : null),
          h('div', { class: 'card-body' },
            avatar(c),
            h('div', { class: 'card-text' },
              h('span', { class: 'card-title', text: s.title || tr('Ohne Titel') }),
              h('span', { class: 'card-meta', text: [displayName(c), s.game].filter(Boolean).join(' · ') })),
            isMod(c.login) || isBroadcaster(c.login)
              ? h('button', {
                  class: 'card-mod', type: 'button',
                  title: isBroadcaster(c.login) ? tr('Stream-Manager öffnen') : tr('Mod-Ansicht öffnen'),
                  onclick: (e: MouseEvent) => {
                    e.stopPropagation();
                    openStream(c.login, { auto: false, muted: false, focus: true, mode: isBroadcaster(c.login) ? 'manager' : 'mod' });
                  },
                }, icon(isBroadcaster(c.login) ? 'dashboard' : 'shield'), h('span', { text: isBroadcaster(c.login) ? 'Manager' : 'Mod' }))
              : null),
        );
        const go = () => openStream(c.login, { auto: false, muted: false, focus: true });
        card.addEventListener('click', go);
        card.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
        grid.append(card);
      }
      for (const c of kickLive) grid.append(kickCard(c));
      // Twitch und Kick gemeinsam nach Zuschauern sortieren
      const cards = [...grid.children] as HTMLElement[];
      cards.sort((a, b) => Number(b.dataset.viewers ?? 0) - Number(a.dataset.viewers ?? 0));
      grid.replaceChildren(...cards);
      parts.push(grid);
    } else {
      parts.push(h('p', { class: 'muted', text: tr('Kanalwache prüft im Hintergrund weiter und meldet sich, sobald jemand startet.') }));
    }

    if (offline.length || kickOffline.length) {
      parts.push(h('h2', { class: 'home-sub', text: 'Offline' }));
      const list = h('div', { class: 'offline-list' });
      const LIMIT = 30;
      for (const c of showAllOffline ? offline : offline.slice(0, LIMIT)) {
        const chip = h('button', { class: 'offline-chip', type: 'button', title: tr`${displayName(c)} öffnen` }, avatar(c, 'sm'), h('span', { text: displayName(c) }));
        chip.addEventListener('click', () => openStream(c.login, { auto: false, muted: false, focus: true }));
        list.append(chip);
      }
      for (const c of kickOffline) {
        const chip = h('button', { class: 'offline-chip is-kick', type: 'button', title: tr`${displayName(c)} öffnen (Kick)` }, avatar(c, 'sm'), h('span', { text: displayName(c) }), h('span', { class: 'kick-tag', text: 'K' }));
        chip.addEventListener('click', () => openKick(c.login, { auto: false, muted: false, focus: true }));
        list.append(chip);
      }
      if (offline.length > LIMIT) {
        list.append(h('button', { class: 'offline-chip more', type: 'button', text: showAllOffline ? tr('Weniger anzeigen') : tr`Alle ${offline.length} anzeigen`, onclick: () => {
          showAllOffline = !showAllOffline;
          renderHome();
        } }));
      }
      parts.push(list);
    }
  }

  home.replaceChildren(h('div', { class: 'home-inner' }, ...parts));
}

/** Vorschaukarte eines Kick-Kanals, der live ist */
function kickCard(c: ChannelView): HTMLElement {
  const s = c.status!;
  const thumb = s.thumbnail ? h('img', { src: s.thumbnail, alt: '', loading: 'lazy' }) : null;
  thumb?.addEventListener('error', () => (thumb.style.visibility = 'hidden'));
  const card = h('article', { class: 'live-card is-kick', tabindex: '0', 'data-viewers': String(s.viewers ?? 0) },
    h('div', { class: 'thumb' },
      thumb,
      h('span', { class: 'badge-live', text: 'LIVE' }),
      h('span', { class: 'badge-kick', text: 'KICK' }),
      s.viewers != null ? h('span', { class: 'badge-viewers', text: tr`${fmtViewers(s.viewers)} Zuschauer` }) : null,
      s.startedAt ? h('span', { class: 'badge-uptime', text: fmtUptime(s.startedAt) }) : null),
    h('div', { class: 'card-body' },
      avatar(c),
      h('div', { class: 'card-text' },
        h('span', { class: 'card-title', text: s.title || tr('Ohne Titel') }),
        h('span', { class: 'card-meta', text: [displayName(c), s.game].filter(Boolean).join(' · ') }))),
  );
  const go = () => openKick(c.login, { auto: false, muted: false, focus: true });
  card.addEventListener('click', go);
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  return card;
}

// ---------- Twitch-Startseite ----------

const TWITCH_HOME = 'https://www.twitch.tv/';
let twitchWv: WebviewEl | null = null;
/** Pfade, die keine Kanäle sind */
const NON_CHANNEL = new Set(['directory', 'settings', 'subscriptions', 'inventory', 'drops', 'wallet', 'search', 'videos', 'p', 'downloads', 'jobs', 'turbo', 'friends', 'messages', 'prime', 'store', 'notifications', 'popout', 'moderator', 'u', 'login', 'signup', 'following', 'annual-recap', 'creatorcamp', 'bits']);

/** Startseite von twitch.tv im eigenen Tab – Kanäle, die du dort anklickst, öffnen sich als Stream-Tab in Kanalwache. */
function ensureTwitchHome(): void {
  if (twitchWv) return;
  const stage = document.getElementById('twitch-stage')!;
  const wv = createWebview(TWITCH_HOME, () => {});
  twitchWv = wv;
  // Startseite spielt oft selbst einen Stream ab – stumm, der Ton gehört deinen Tabs
  wv.addEventListener('dom-ready', () => { try { wv.setAudioMuted(true); } catch { /* egal */ } updateTwitchBar(); });
  const onNav = (url: string) => {
    updateTwitchBar();
    const m = url.match(/^https:\/\/(?:www\.)?twitch\.tv\/([A-Za-z0-9_]{2,25})\/?(?:[?#].*)?$/);
    if (!m || NON_CHANNEL.has(m[1].toLowerCase())) return;
    openStream(m[1].toLowerCase(), { auto: false, muted: false, focus: true });
    // Startseite bleibt, wo sie war
    if (wv.canGoBack()) wv.goBack(); else void wv.loadURL(TWITCH_HOME).catch(() => {});
  };
  wv.addEventListener('did-navigate-in-page', (e: Event) => { if ((e as unknown as { isMainFrame?: boolean }).isMainFrame !== false) onNav((e as unknown as { url: string }).url); });
  wv.addEventListener('did-navigate', (e: Event) => onNav((e as unknown as { url: string }).url));
  stage.replaceChildren(wv);
}

function updateTwitchBar(): void {
  const back = document.getElementById('tw-back') as HTMLButtonElement | null;
  if (back && twitchWv) { try { back.disabled = !twitchWv.canGoBack(); } catch { back.disabled = true; } }
}

function setupTwitchHome(): void {
  document.getElementById('tw-back')!.replaceChildren(icon('left'));
  document.getElementById('tw-home')!.replaceChildren(icon('home'));
  document.getElementById('tw-reload')!.replaceChildren(icon('refresh'));
  document.getElementById('tw-web')!.replaceChildren(icon('external'));
  document.getElementById('tw-back')!.addEventListener('click', () => { if (twitchWv?.canGoBack()) twitchWv.goBack(); });
  document.getElementById('tw-home')!.addEventListener('click', () => void twitchWv?.loadURL(TWITCH_HOME).catch(() => {}));
  document.getElementById('tw-reload')!.addEventListener('click', () => twitchWv?.reload());
  document.getElementById('tw-web')!.addEventListener('click', () => void api.openExternal(twitchWv?.getURL() || TWITCH_HOME));
}

// ---------- Giveaways ----------

function openGiveaways(): Giveaway[] {
  return state?.giveaways.filter((g) => g.state === 'open' || g.state === 'failed') ?? [];
}

function hasOpenGiveaway(login: string): boolean {
  return openGiveaways().some((g) => g.channel === login);
}

function nameOf(login: string): string {
  const c = channelByLogin(login);
  return c ? displayName(c) : login;
}

function ago(ts: number): string {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return tr('gerade eben');
  const m = Math.round(s / 60);
  if (m < 60) return tr`vor ${m} Min.`;
  const hrs = Math.round(m / 60);
  if (hrs < 24) return tr`vor ${hrs} Std.`;
  const d = Math.round(hrs / 24);
  return d === 1 ? tr('gestern') : d < 7 ? tr`vor ${d} Tagen` : new Date(ts).toLocaleDateString(LOCALE);
}

// ---------- Twitch-Benachrichtigungen (Glocke) ----------

let notifOpen = false;

function toggleNotifs(force?: boolean): void {
  notifOpen = force ?? !notifOpen;
  const panel = document.getElementById('notif-panel')!;
  panel.hidden = !notifOpen;
  const sub = document.getElementById('subbar')!;
  panel.style.top = `${document.getElementById('tabbar')!.offsetHeight + (sub.hidden ? 0 : sub.offsetHeight) + 4}px`;
  if (notifOpen) {
    toggleTabList(false);
    renderNotifs();
    // Beim Öffnen gelten alle als gesehen; die Punkte bleiben bis zum Schließen sichtbar
    notifSeenBefore = state?.notifs.seenAt ?? 0;
    void api.notifsSeen();
    const n = state?.notifs;
    if (n && !n.loading && (!n.at || Date.now() - n.at > 30_000)) void api.notifsRefresh();
  }
  document.getElementById('notif-btn')?.classList.toggle('on-accent', notifOpen);
}

/** seenAt von vor dem Öffnen – damit „neu“ im offenen Fenster markiert bleibt */
let notifSeenBefore = 0;

function renderNotifs(): void {
  const n = state?.notifs;
  const status = document.getElementById('np-status')!;
  const list = document.getElementById('np-items')!;
  if (!n || !state) return;
  status.textContent = n.loading ? tr('wird abgerufen …') : n.at ? tr`aktualisiert ${ago(n.at)}` : '';
  if (!notifOpen) return;
  if (!state.auth.loggedIn) {
    list.replaceChildren(h('p', { class: 'tl-empty muted', text: tr('Melde dich bei Twitch an, um deine Benachrichtigungen zu sehen.') }));
    return;
  }
  if (!state.settings.twitchNotifs) {
    list.replaceChildren(h('p', { class: 'tl-empty muted', text: tr('Abruf ist in den Einstellungen ausgeschaltet.') }));
    return;
  }
  const rows: Child[] = [];
  if (n.error) rows.push(h('p', { class: 'np-error', text: tr`${n.error} Über „Auf twitch.tv“ siehst du sie trotzdem.` }));
  if (!n.list.length && !n.error) rows.push(h('p', { class: 'tl-empty muted', text: n.loading ? tr('Wird abgerufen …') : tr('Keine Benachrichtigungen.') }));
  for (const x of n.list) {
    const isNew = !x.read && x.at != null && x.at > notifSeenBefore;
    const pic = x.thumbnail ?? (x.login ? channelByLogin(x.login)?.status?.avatar ?? null : null);
    const thumb = pic ? h('img', { class: 'np-thumb', src: pic, alt: '' }) as HTMLImageElement : h('span', { class: 'np-thumb np-thumb-empty' }, icon('bell'));
    if (thumb instanceof HTMLImageElement) thumb.addEventListener('error', () => thumb.replaceWith(h('span', { class: 'np-thumb np-thumb-empty' }, icon('bell'))));
    rows.push(h('div', {
      class: `np-row${isNew ? ' is-new' : ''}${x.url || x.login ? ' clickable' : ''}`,
      title: x.login ? tr`${x.login} in Kanalwache öffnen` : x.url ?? '',
      onclick: () => { if (x.url || x.login) { void api.notifsOpen(x.id); toggleNotifs(false); } },
    },
      thumb,
      h('div', { class: 'np-text' },
        h('span', { class: 'np-body', text: x.text }),
        x.at ? h('span', { class: 'np-time muted', text: ago(x.at) }) : null),
      isNew ? h('span', { class: 'np-dot', title: tr('Neu') }) : null));
  }
  list.replaceChildren(...rows.filter((r): r is Node | string => !!r));
}

function setupNotifs(): void {
  document.getElementById('np-refresh')!.replaceChildren(icon('refresh'));
  document.getElementById('np-refresh')!.addEventListener('click', () => void api.notifsRefresh());
  document.getElementById('np-web')!.addEventListener('click', () => {
    toggleNotifs(false);
    void api.openExternal('https://www.twitch.tv/');
  });
  document.addEventListener('mousedown', (e) => {
    const target = e.target as HTMLElement;
    if (notifOpen && !target.closest('#notif-panel') && !target.closest('#notif-btn')) toggleNotifs(false);
  });
  window.addEventListener('blur', () => setTimeout(() => { if (notifOpen && !document.querySelector('#notif-panel')?.contains(document.activeElement)) toggleNotifs(false); }, 0));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && notifOpen) toggleNotifs(false); });
}

/** Was du in das Befehlsfeld getippt hast, bleibt beim Neuzeichnen erhalten. */
const entryEdits = new Map<string, string>();

const STATE_LABEL: Record<Giveaway['state'], string> = {
  open: tr('Offen'),
  sending: tr('Wird gesendet …'),
  joined: tr('Du nimmst teil'),
  failed: tr('Nicht geklappt'),
  ended: tr('Beendet'),
};

function giveawayCard(g: Giveaway): HTMLElement {
  const ch = channelByLogin(g.channel);
  const canJoin = (g.state === 'open' || g.state === 'failed') && !!state?.auth.loggedIn;
  const input = h('input', {
    class: 'gw-entry',
    value: entryEdits.get(g.id) ?? g.entry,
    spellcheck: 'false',
    'data-gw': g.id,
    disabled: !canJoin,
    title: tr('Diese Nachricht wird in den Chat geschrieben'),
  }) as HTMLInputElement;
  input.addEventListener('input', () => entryEdits.set(g.id, input.value));

  const join = async () => {
    const r = await api.joinGiveaway(g.id, input.value);
    if (!r.ok) toast(r.error ?? tr('Teilnahme ging nicht.'));
    else entryEdits.delete(g.id);
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && canJoin) void join(); });

  const how = g.source === 'announcement'
    ? tr`Angekündigt von ${g.sourceName ?? tr('Moderation')}`
    : tr`Erkannt, weil viele ${g.entry} schreiben`;

  return h('article', { class: `gw-card state-${g.state}${g.won ? ' won' : ''}` },
    h('header', { class: 'gw-head' },
      ch ? avatar(ch) : h('span', { class: 'avatar md placeholder', text: g.channel[0].toUpperCase() }),
      h('div', { class: 'gw-title' },
        h('strong', { text: nameOf(g.channel) }),
        h('span', { class: 'muted', text: `${how} · ${ago(g.detectedAt)}` })),
      h('span', { class: `gw-state ${g.won ? 'won' : g.state}`, text: g.won ? tr('🏆 Gewonnen!') : g.state === 'ended' && g.winners.length ? tr('Ausgelost') : STATE_LABEL[g.state] })),
    g.message ? h('blockquote', { class: 'gw-msg', text: g.message }) : null,
    g.won ? h('p', { class: 'gw-won', text: tr('Dein Name wurde als Gewinner genannt. Schau schnell in den Chat – oft musst du dich innerhalb kurzer Zeit melden.') }) : null,
    g.winners.length
      ? h('div', { class: `gw-winners${g.won ? ' me' : ''}` },
          h('div', { class: 'gw-winners-head' },
            icon('trophy'),
            h('span', { class: 'gw-winners-label', text: tr('Gewinner') }),
            h('span', { class: 'gw-winners-names' },
              ...g.winners.map((w) => h('span', { class: `gw-winner${state?.auth.user && w.toLowerCase() === state.auth.user.toLowerCase() ? ' is-me' : ''}`, text: w })))),
          g.winnerMessage
            ? h('p', { class: 'gw-winner-msg', title: g.winnerAt ? new Date(g.winnerAt).toLocaleTimeString(LOCALE) : '' },
                h('span', { class: 'muted', text: `${g.winnerBy ?? 'Chat'}: ` }), g.winnerMessage)
            : null,
          g.joined && !g.won ? h('p', { class: 'muted gw-winner-note', text: tr('Du warst dabei – diesmal hat es nicht geklappt.') }) : null)
      : g.state === 'ended' && !g.won
        ? h('p', { class: 'muted gw-no-winner', text: g.joined ? tr('Beendet – du warst dabei. Gewinner wurde (noch) nicht im Chat genannt.') : tr('Beendet – Gewinner wurde (noch) nicht im Chat genannt.') })
        : null,
    g.error ? h('p', { class: 'gw-error', text: g.error }) : null,
    h('div', { class: 'gw-actions' },
      g.state === 'open' || g.state === 'failed' || g.state === 'sending' ? input : null,
      g.state === 'open' || g.state === 'failed' || g.state === 'sending'
        ? h('button', {
            class: 'btn primary', type: 'button', disabled: !canJoin,
            text: g.state === 'sending' ? tr('Wird gesendet …') : g.state === 'failed' ? tr('Nochmal') : tr('Teilnehmen'),
            title: state?.auth.loggedIn ? tr('Befehl jetzt mit deinem Account in den Chat schreiben') : tr('Dafür bei Twitch anmelden'),
            onclick: join,
          })
        : null,
      g.state === 'joined' ? h('span', { class: 'gw-sent', text: `✓ ${g.entry} gesendet` }) : null,
      h('button', { class: 'btn', type: 'button', text: tr('Zum Stream'), onclick: () => openStream(g.channel, { auto: false, muted: false, focus: true }) }),
      iconButton('close', tr('Ausblenden'), () => void api.dismissGiveaway(g.id)),
    ),
    g.participants ? h('p', { class: 'gw-foot muted', text: tr`${g.participants} ${g.participants === 1 ? tr('Person hat') : tr('Leute haben')} ${g.entry} geschrieben, seit Kanalwache mitliest` }) : null,
  );
}

function renderGiveaways(): void {
  if (!state) return;
  const view = document.getElementById('view-giveaways')!;
  // Fokus und Cursor im Befehlsfeld über das Neuzeichnen retten
  const focused = document.activeElement instanceof HTMLInputElement ? document.activeElement : null;
  const focusId = focused?.dataset.gw;
  const caret = focused?.selectionStart ?? null;

  const active = state.giveaways.filter((g) => g.state !== 'ended' || g.won);
  const ended = state.giveaways.filter((g) => g.state === 'ended' && !g.won);
  const parts: Child[] = [
    h('h1', { class: 'home-title', text: 'Giveaways' }),
    h('p', { class: 'muted lead', text: tr('Kanalwache liest den Chat deiner Lieblingskanäle mit, solange sie live sind, und zeigt hier laufende Giveaways. Teilnehmen tust du selbst – mit einem Klick, unter deinem Account.') }),
    h('button', { class: 'btn small rules-open', type: 'button', onclick: openRulesDialog }, icon('edit'), h('span', { text: tr('Erkennungswörter bearbeiten') })),
  ];

  if (!state.settings.giveawayHelper) {
    parts.push(h('div', { class: 'notice' },
      h('div', {}, h('strong', { text: tr('Giveaway-Helfer ist aus') }), h('p', { text: tr('Schalte ihn in den Einstellungen ein, damit Giveaways erkannt werden.') })),
      h('button', { class: 'btn primary', type: 'button', text: tr('Einschalten'), onclick: () => void api.updateSettings({ giveawayHelper: true }) })));
  } else {
    const live = state.favorites.filter((f) => f.status?.live).length;
    const status = !state.auth.loggedIn
      ? { cls: 'warn', text: tr('Nicht bei Twitch angemeldet – Giveaways werden erkannt, aber Teilnehmen geht erst nach der Anmeldung.') }
      : state.chat.authProblem
        ? { cls: 'warn', text: tr('Twitch nimmt den Login für den Chat nicht an. In den Einstellungen ab- und wieder anmelden.') }
        : !live
          ? { cls: 'idle', text: tr('Gerade ist keiner deiner Lieblingskanäle live – sobald einer startet, liest Kanalwache mit.') }
          : state.chat.connected
            ? { cls: 'ok', text: tr`Liest den Chat von ${live} Live-${live === 1 ? tr('Kanal') : tr('Kanälen')} mit.` }
            : { cls: 'idle', text: tr('Verbinde mit dem Twitch-Chat …') };
    parts.push(h('div', { class: `gw-status ${status.cls}` }, h('span', { class: 'gw-status-dot' }), h('span', { text: status.text })));
  }

  if (active.length) {
    parts.push(h('div', { class: 'gw-list' }, ...active.map(giveawayCard)));
  } else if (state.settings.giveawayHelper) {
    parts.push(h('div', { class: 'gw-empty' }, icon('gift'), h('p', { text: tr('Gerade läuft kein Giveaway. Sobald eins startet, bekommst du Bescheid.') })));
  }

  if (ended.length) {
    parts.push(h('h2', { class: 'home-sub', text: tr('Vorbei') }));
    parts.push(h('div', { class: 'gw-list compact' }, ...ended.map(giveawayCard)));
  }

  view.replaceChildren(h('div', { class: 'home-inner' }, ...parts));

  if (focusId) {
    const again = view.querySelector<HTMLInputElement>(`input[data-gw="${CSS.escape(focusId)}"]`);
    if (again && !again.disabled) {
      again.focus();
      if (caret != null) again.setSelectionRange(caret, caret);
    }
  }
}

// ---------- Gefolgte Kanäle ----------

let offlineCollapsed = (() => { try { return localStorage.getItem('kw.offlineCollapsed') === '1'; } catch { return false; } })();
let showAllOffline = false;
let follows: FollowedChannel[] = [];
const followPick = new Set<string>();
let followsLoading = false;
let followsError: string | null = null;

function inMyList(login: string): boolean {
  return !!state && (state.own?.login === login || state.favorites.some((f) => f.login === login));
}

function visibleFollows(): FollowedChannel[] {
  const q = (document.getElementById('follows-search') as HTMLInputElement).value.trim().toLowerCase();
  return follows.filter((f) => !q || f.login.includes(q) || f.displayName.toLowerCase().includes(q));
}

function renderFollows(): void {
  const list = document.getElementById('follows-list')!;
  const btn = document.getElementById('follows-import') as HTMLButtonElement;
  if (followsLoading) {
    list.replaceChildren(h('p', { class: 'muted follows-msg', text: tr('Lade die Kanäle, denen du folgst …') }));
  } else if (followsError) {
    list.replaceChildren(h('p', { class: 'gw-error follows-msg', text: followsError }));
  } else if (!follows.length) {
    list.replaceChildren(h('p', { class: 'muted follows-msg', text: tr('Du folgst noch keinem Kanal.') }));
  } else {
    const vis = visibleFollows();
    list.replaceChildren(...vis.map((f) => {
      const already = inMyList(f.login);
      const cb = h('input', { type: 'checkbox', checked: already || followPick.has(f.login), disabled: already }) as HTMLInputElement;
      cb.addEventListener('change', () => {
        if (cb.checked) followPick.add(f.login); else followPick.delete(f.login);
        updateFollowCount();
      });
      return h('label', { class: `follow-item${already ? ' already' : ''}`, title: already ? tr('Schon in deiner Liste') : f.displayName },
        cb,
        f.avatar ? h('img', { class: 'avatar sm', src: f.avatar, alt: '' }) : h('span', { class: 'avatar sm placeholder', text: f.login[0].toUpperCase() }),
        h('span', { class: 'follow-name', text: f.displayName }),
        f.live ? h('span', { class: 'live-dot', title: tr('Gerade live') }) : null,
        already ? h('span', { class: 'muted follow-tag', text: tr('drin') }) : null);
    }));
    if (!vis.length) list.append(h('p', { class: 'muted follows-msg', text: tr('Kein Kanal passt zur Suche.') }));
  }
  btn.disabled = followsLoading || !!followsError;
  updateFollowCount();
}

function updateFollowCount(): void {
  const n = followPick.size;
  const btn = document.getElementById('follows-import') as HTMLButtonElement;
  const sync = (document.getElementById('follows-sync') as HTMLInputElement).checked;
  document.getElementById('follows-count')!.textContent = follows.length
    ? tr`${n} von ${follows.filter((f) => !inMyList(f.login)).length} neuen ausgewählt`
    : '';
  btn.textContent = n ? tr`${n} übernehmen` : sync ? tr('Nur Abgleich speichern') : tr('Übernehmen');
  btn.disabled = followsLoading || !!followsError || (!n && !sync);
}

async function loadFollowList(force: boolean): Promise<void> {
  followsLoading = true;
  followsError = null;
  renderFollows();
  const r = await api.getFollows(force);
  followsLoading = false;
  if (!r.ok) {
    followsError = r.error ?? tr('Laden ging nicht.');
    follows = [];
  } else {
    // Live zuerst, dann alphabetisch
    follows = (r.list ?? []).slice().sort((a, b) => Number(b.live) - Number(a.live) || a.displayName.localeCompare(b.displayName, 'de'));
    followPick.clear();
    for (const f of follows) if (!inMyList(f.login)) followPick.add(f.login);
  }
  renderFollows();
}

function openFollowsDialog(): void {
  if (!state?.auth.loggedIn) {
    toast(tr('Melde dich zuerst bei Twitch an.'));
    return;
  }
  (document.getElementById('settings') as HTMLDialogElement).close();
  (document.getElementById('follows-search') as HTMLInputElement).value = '';
  (document.getElementById('follows-notify') as HTMLInputElement).checked = state.settings.followNotify;
  (document.getElementById('follows-auto') as HTMLInputElement).checked = state.settings.followAutoOpen;
  (document.getElementById('follows-sync') as HTMLInputElement).checked = true;
  (document.getElementById('follows') as HTMLDialogElement).showModal();
  void loadFollowList(false);
}

function setupFollowsDialog(): void {
  document.getElementById('btn-follows')!.addEventListener('click', openFollowsDialog);
  document.getElementById('btn-follows-2')!.addEventListener('click', openFollowsDialog);
  document.getElementById('follows-reload')!.append(icon('refresh'));
  document.getElementById('follows-reload')!.addEventListener('click', () => void loadFollowList(true));
  document.getElementById('follows-search')!.addEventListener('input', renderFollows);
  document.getElementById('follows-sync')!.addEventListener('change', updateFollowCount);
  const pickVisible = (on: boolean) => {
    for (const f of visibleFollows()) {
      if (inMyList(f.login)) continue;
      if (on) followPick.add(f.login); else followPick.delete(f.login);
    }
    renderFollows();
  };
  document.getElementById('follows-all')!.addEventListener('click', () => pickVisible(true));
  document.getElementById('follows-none')!.addEventListener('click', () => pickVisible(false));
  document.getElementById('follows-import')!.addEventListener('click', async () => {
    const btn = document.getElementById('follows-import') as HTMLButtonElement;
    btn.disabled = true;
    const r = await api.importFollows([...followPick], {
      notify: (document.getElementById('follows-notify') as HTMLInputElement).checked,
      autoOpen: (document.getElementById('follows-auto') as HTMLInputElement).checked,
      sync: (document.getElementById('follows-sync') as HTMLInputElement).checked,
    });
    if (!r.ok) {
      toast(r.error ?? tr('Übernehmen ging nicht.'));
      btn.disabled = false;
      return;
    }
    (document.getElementById('follows') as HTMLDialogElement).close();
    toast(r.added ? tr`${r.added} ${r.added === 1 ? tr('Kanal') : tr('Kanäle')} übernommen.` : tr('Gespeichert.'));
  });
}

// ---------- Einstellungen ----------

// ---------- Drops ----------

/** Läuft in der Inventar-Seite von Twitch: findet „Abholen“-Knöpfe und klickt sie auf Wunsch. */
function dropsScanJs(click: boolean): string {
  return `(() => {
  const RE = /^(jetzt\\s+)?(abholen|einfordern|einlösen)$|^claim(\\s+now)?$/i;
  const btns = Array.from(document.querySelectorAll('button')).filter((b) => {
    const t = (b.innerText || b.textContent || '').trim();
    return RE.test(t) && !b.disabled && b.getClientRects().length > 0;
  });
  const names = btns.map((b) => {
    let el = b;
    for (let i = 0; i < 6 && el.parentElement; i++) {
      el = el.parentElement;
      const lines = (el.innerText || '').split('\\n').map((s) => s.trim()).filter((s) => s && !RE.test(s) && !/^\\d+\\s*%$/.test(s));
      if (lines.length) return lines[0].slice(0, 80);
    }
    return 'Drop';
  });
  if (${click}) btns.forEach((b) => b.click());
  const loggedOut = !!document.querySelector('[data-a-target="login-button"]');
  return { count: btns.length, names, clicked: ${click} ? btns.length : 0, loggedOut };
})()`;
}

const DROPS_URL = 'https://www.twitch.tv/drops/inventory';
const DROPS_CSS = `
  nav.top-nav, [data-a-target="top-nav-container"], .top-nav__menu,
  #side-nav, .side-nav, [data-a-target="side-nav-bar"], [data-a-target="side-nav-bar-collapsed"],
  [data-test-selector="side-nav"] { display: none !important; }
  .twilight-main, main, .root-scrollable, [data-a-target="root-scroller"] { margin-left: 0 !important; padding-left: 0 !important; }
  body, html { overflow: auto !important; }
`;
let dropsWv: WebviewEl | null = null;
let dropsReady = false;
let dropsLoadedAt = 0;
let dropsTimer: number | null = null;
const drops = { ready: 0, names: [] as string[], checkedAt: 0, loggedOut: false };
/** Schon gemeldete bereite Drops (Name) – damit nicht jede Minute neu gemeldet wird */
const dropsAnnounced = new Set<string>();

function dropsEnabled(): boolean {
  return !!state?.auth.loggedIn && !!state.settings.dropsCheck;
}

function syncDrops(): void {
  const stage = document.getElementById('drops-stage');
  if (!stage) return;
  (document.getElementById('drops-auto') as HTMLInputElement).checked = !!state?.settings.autoClaimDrops;
  if (dropsEnabled() && !dropsWv) {
    dropsReady = false;
    dropsWv = createWebview(DROPS_URL, () => { /* erster Scan über den Takt */ });
    dropsWv.addEventListener('dom-ready', () => {
      // Nur das Inventar zeigen: Twitchs obere Leiste und Seitenleiste ausblenden
      if (/\/drops\//.test(dropsWv?.getURL() ?? '')) void dropsWv?.insertCSS(DROPS_CSS).catch(() => {});
      dropsReady = true;
      dropsLoadedAt = Date.now();
      // Seite braucht einen Moment, bis das Inventar gezeichnet ist
      setTimeout(() => void scanDrops(), 6000);
    });
    stage.replaceChildren(dropsWv);
    if (dropsTimer == null) dropsTimer = window.setInterval(() => void scanDrops(), 60_000);
  } else if (!dropsEnabled() && dropsWv) {
    dropsWv.remove();
    dropsWv = null;
    dropsReady = false;
    drops.ready = 0;
    if (dropsTimer != null) { clearInterval(dropsTimer); dropsTimer = null; }
    if (activeId === 'drops') activate('home');
  }
  renderDropsBar();
}

function renderDropsBar(): void {
  const st = document.getElementById('drops-status');
  if (!st) return;
  st.textContent = !dropsEnabled()
    ? (state?.auth.loggedIn ? tr('Prüfung ist in den Einstellungen ausgeschaltet.') : tr('Bitte bei Twitch anmelden.'))
    : drops.loggedOut
      ? tr('Nicht angemeldet – Seite neu laden.')
      : drops.ready
        ? tr`${drops.ready} bereit zum Abholen: ${drops.names.join(', ')}`
        : drops.checkedAt ? tr`Nichts abzuholen · geprüft ${ago(drops.checkedAt)}` : tr('Inventar wird geladen …');
}

let dropsScanning = false;

async function scanDrops(): Promise<void> {
  if (!dropsWv || !dropsReady || dropsScanning || !state) return;
  // Alle 10 Minuten neu laden (Fortschritt aktualisiert sich nicht von selbst) – nicht, während du es dir ansiehst
  if (Date.now() - dropsLoadedAt > 10 * 60_000 && activeId !== 'drops') {
    dropsReady = false;
    dropsWv.loadURL(DROPS_URL).catch(() => {});
    return;
  }
  dropsScanning = true;
  try {
    const auto = !!state.settings.autoClaimDrops;
    const r = (await dropsWv.executeJavaScript(dropsScanJs(auto))) as { count: number; names: string[]; clicked: number; loggedOut: boolean } | null;
    if (!r) return;
    drops.checkedAt = Date.now();
    drops.loggedOut = r.loggedOut;
    if (r.clicked) {
      const list = r.names.join(', ');
      toast(tr`Drop abgeholt: ${list}`);
      void api.dropsNotify(tr('Drop abgeholt'), list);
      drops.ready = 0;
      drops.names = [];
      for (const n of r.names) dropsAnnounced.delete(n);
      // Kurz danach nachsehen, ob es geklappt hat (Knopf weg)
      setTimeout(() => void scanDrops(), 5000);
    } else {
      drops.ready = r.count;
      drops.names = r.names;
      const fresh = r.names.filter((n) => !dropsAnnounced.has(n));
      for (const n of fresh) dropsAnnounced.add(n);
      for (const n of [...dropsAnnounced]) if (!r.names.includes(n)) dropsAnnounced.delete(n);
      if (fresh.length) {
        toast(tr`Drop bereit: ${fresh.join(', ')}`, { label: tr('Anzeigen'), run: () => activate('drops') });
        void api.dropsNotify(tr('Drop bereit zum Abholen'), fresh.join(', '));
      }
    }
  } catch {
    /* Seite lädt gerade */
  } finally {
    dropsScanning = false;
    renderDropsBar();
    renderTabBar();
    renderClaimbars();
  }
}

/** Fertige Drops jetzt abholen (Klick in der Abhol-Leiste eines Streams) */
async function claimDropsNow(): Promise<void> {
  if (!dropsWv || !dropsReady) {
    toast(tr('Drop-Inventar lädt noch – gleich nochmal versuchen.'));
    return;
  }
  try {
    const r = (await dropsWv.executeJavaScript(dropsScanJs(true))) as { clicked: number; names: string[] } | null;
    if (r?.clicked) {
      toast(tr`Drop abgeholt: ${r.names.join(', ')}`);
      drops.ready = 0;
      drops.names = [];
      setTimeout(() => void scanDrops(), 5000);
    } else {
      toast(tr('Kein Drop mehr abzuholen.'));
      void scanDrops();
    }
  } catch {
    toast(tr('Drop konnte nicht abgeholt werden.'));
  }
  renderDropsBar();
  renderTabBar();
  renderClaimbars();
}

function setupDrops(): void {
  document.getElementById('drops-reload')!.replaceChildren(icon('refresh'));
  document.getElementById('drops-web')!.replaceChildren(icon('external'));
  document.getElementById('drops-reload')!.addEventListener('click', () => {
    if (!dropsWv) return;
    dropsReady = false;
    dropsWv.loadURL(DROPS_URL).catch(() => {});
  });
  document.getElementById('drops-web')!.addEventListener('click', () => void api.openExternal(DROPS_URL));
  document.getElementById('drops-auto')!.addEventListener('change', (e) => {
    const on = (e.target as HTMLInputElement).checked;
    void api.updateSettings({ autoClaimDrops: on });
    if (on) setTimeout(() => void scanDrops(), 500);
  });
}

// ---------- Kanalpunkte ----------

/** Läuft in der Twitch-Seite: liest den Kontostand, meldet einen bereitliegenden Bonus und klickt ihn auf Wunsch. */
function claimJs(click: boolean): string {
  return `(() => {
  const r = { claimed: false, available: false, balance: null };
  const bal = document.querySelector('[data-test-selector="copo-balance-string"]');
  if (bal) r.balance = (bal.textContent || '').trim() || null;
  let btn = null;
  const icon = document.querySelector('.claimable-bonus__icon');
  if (icon) btn = icon.closest('button');
  if (!btn) {
    const summary = document.querySelector('[data-test-selector="community-points-summary"]');
    if (summary) btn = Array.from(summary.querySelectorAll('button')).find((b) => /bonus|claim|abholen|einfordern/i.test(b.getAttribute('aria-label') || '')) || null;
  }
  if (!btn) btn = Array.from(document.querySelectorAll('button[aria-label]')).find((b) => /^(claim bonus|bonus abholen|bonus einfordern|bonus einlösen)$/i.test((b.getAttribute('aria-label') || '').trim())) || null;
  if (btn && !btn.disabled) {
    r.available = true;
    if (${click}) { btn.click(); r.claimed = true; }
  }
  return r;
})()`;
}

let claimRunning = false;

async function claimPoints(): Promise<void> {
  applyBgQuality();
  if (claimRunning || !state) return;
  claimRunning = true;
  let changed = false;
  try {
    // Läuft der Player? (Nur dann zählst du als Zuschauer.)
    for (const t of tabs.values()) {
      if (t.kind !== 'stream') continue;
      let playing: boolean | null = null;
      if (t.ready && t.mode === 'viewer') {
        try {
          const r = await t.wv.executeJavaScript(PLAYING_JS);
          playing = typeof r === 'boolean' ? r : null;
        } catch {
          playing = t.playing;
        }
      }
      if (playing !== t.playing) {
        t.playing = playing;
        changed = true;
      }
    }

    if (!state.auth.loggedIn) return;
    const auto = state.settings.autoClaimPoints;
    for (const t of tabs.values()) {
      if (t.kind !== 'stream' || t.login === state.own?.login) continue;
      // Kompakt: Bonus-Knopf steckt im Chat; ganze Seite: im Chat-Bereich der Seite
      const target = t.chat ?? t.wv;
      if (!(t.chat ? t.chatReady : t.ready)) continue;
      try {
        const r = (await target.executeJavaScript(claimJs(auto))) as { claimed: boolean; available: boolean; balance: string | null } | null;
        if (!r) continue;
        const ready = r.available && !r.claimed;
        if (ready !== t.bonusReady) t.bonusReady = ready;
        if (r.balance && r.balance !== t.balance) {
          t.balance = r.balance;
          changed = true;
        }
        if (r.claimed) {
          t.claims++;
          changed = true;
        }
      } catch {
        // Seite lädt gerade neu – beim nächsten Durchlauf wieder
      }
    }
  } finally {
    claimRunning = false;
    if (changed) renderTabBar();
    // Abhol-Leisten aller Streams zeigen die Boni aller Streams
    renderClaimbars();
  }
}

/** Bonus in diesem Stream jetzt abholen (Klick in der Abhol-Leiste) */
async function claimBonusNow(t: Tab): Promise<void> {
  const target = t.chat ?? t.wv;
  try {
    const r = (await target.executeJavaScript(claimJs(true))) as { claimed: boolean; balance: string | null } | null;
    if (r?.claimed) {
      t.claims++;
      toast(tr`Bonus bei ${tabLabel(t)} abgeholt.`);
    } else {
      toast(tr('Kein Bonus mehr da – vielleicht schon abgeholt.'));
    }
  } catch {
    toast(tr('Bonus konnte nicht abgeholt werden – Chat lädt gerade.'));
  }
  t.bonusReady = false;
  renderClaimbars();
  renderTabBar();
}

/** Leiste über Ton und Chat-Befehlen: zeigt nur, was es gerade abzuholen gibt. */
function renderClaimbar(t: Tab): void {
  const bar = t.cbar;
  if (!bar || !bar.isConnected) return;
  const items: Child[] = [];
  // Offene Giveaways aller Kanäle – der Kanal dieses Tabs zuerst; Klick nimmt mit dem erkannten Befehl teil
  const gws = (state?.giveaways ?? []).filter((g) => g.state === 'open' || g.state === 'failed' || g.state === 'sending');
  gws.sort((a, b) => (a.channel === t.login ? -1 : b.channel === t.login ? 1 : b.detectedAt - a.detectedAt));
  if (state?.auth.loggedIn) {
    for (const g of gws) {
      const name = nameOf(g.channel);
      const sending = g.state === 'sending';
      items.push(h('button', {
        type: 'button', class: `cb-btn cb-gw${g.channel === t.login ? '' : ' cb-other'}${g.state === 'failed' ? ' failed' : ''}`, disabled: sending,
        title: tr`Giveaway bei ${name}: schreibt „${g.entry}“ in den Chat${g.message ? `\n${g.message}` : ''}${g.state === 'failed' && g.error ? tr`\nLetzter Versuch: ${g.error}` : ''}`,
        onclick: async () => {
          const r = await api.joinGiveaway(g.id, g.entry);
          if (!r.ok) toast(r.error ?? tr('Teilnahme ging nicht.'));
          else toast(tr`Du nimmst am Giveaway bei ${name} teil.`);
        },
      }, icon('gift'), h('span', { class: 'cb-label', text: sending ? `Giveaway: ${name} …` : `Giveaway: ${name} · ${g.entry}` })));
    }
  }
  // Boni aller offenen Streams – der eigene zuerst, dann die übrigen in Tab-Reihenfolge
  const ready = state?.settings.autoClaimPoints ? [] : [...tabs.values()].filter((x) => x.kind === 'stream' && x.bonusReady);
  ready.sort((a, b) => (a === t ? -1 : b === t ? 1 : 0));
  for (const x of ready) {
    const name = tabLabel(x);
    items.push(h('button', {
      type: 'button', class: `cb-btn cb-bonus${x === t ? '' : ' cb-other'}`,
      title: x === t ? tr`Kanalpunkte-Bonus bei ${name} abholen` : tr`Kanalpunkte-Bonus bei ${name} abholen (Stream läuft in einem anderen Tab)`,
      onclick: () => void claimBonusNow(x),
    }, icon('gift'), h('span', { class: 'cb-label', text: `Bonus: ${name}` })));
  }
  if (drops.ready && !state?.settings.autoClaimDrops) {
    const names = drops.names.join(', ');
    items.push(h('button', { type: 'button', class: 'cb-btn cb-drop', title: tr`Fertige Drops abholen: ${names}`, onclick: () => void claimDropsNow() },
      icon('trophy'), h('span', { class: 'cb-label', text: drops.ready === 1 ? tr`Drop abholen: ${names}` : tr`${drops.ready} Drops abholen` })));
  }
  const key = JSON.stringify([gws.map((g) => [g.id, g.state, g.entry]), ready.map((x) => x.id), drops.ready, drops.names, !!state?.settings.autoClaimDrops]);
  if (bar.dataset.key === key) return;
  bar.dataset.key = key;
  bar.replaceChildren(...items.filter((x): x is HTMLElement => !!x));
  bar.hidden = items.length === 0;
}

function renderClaimbars(): void {
  for (const t of tabs.values()) renderClaimbar(t);
}

// ---------- Aufnahme (nur in Kanälen, in denen du Mod bist) ----------

interface Recording {
  id: string;
  file: string;
  recorder: MediaRecorder;
  stream: MediaStream;
  started: number;
  bytes: number;
  /** Kette der Schreibvorgänge – beim Stoppen wird darauf gewartet */
  writes: Promise<unknown>;
  stopping: Promise<void> | null;
}

const QUALITY_BPS: Record<AppSettings['recordQuality'], number> = { high: 8_000_000, medium: 5_000_000, low: 2_500_000 };

function canRecord(t: Tab): boolean {
  return t.kind === 'stream' && !!t.login && isMod(t.login) && t.mode === 'viewer';
}

/** MP4 (H.264) bevorzugt – läuft in jedem Player; sonst WebM */
function pickRecordingFormat(): { mime: string; ext: 'mp4' | 'webm' } {
  const candidates: [string, 'mp4' | 'webm'][] = [
    ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'mp4'],
    ['video/mp4;codecs=avc1,mp4a.40.2', 'mp4'],
    ['video/mp4;codecs=avc1.640028,opus', 'mp4'],
    ['video/mp4;codecs=avc1,opus', 'mp4'],
    ['video/webm;codecs=vp9,opus', 'webm'],
    ['video/webm;codecs=vp8,opus', 'webm'],
  ];
  const hit = candidates.find(([m]) => MediaRecorder.isTypeSupported(m));
  return hit ? { mime: hit[0], ext: hit[1] } : { mime: 'video/webm', ext: 'webm' };
}

function fmtBytes(n: number): string {
  if (n >= 1024 ** 3) return `${(n / 1024 ** 3).toLocaleString(LOCALE, { maximumFractionDigits: 2 })} GB`;
  const mb = n / 1024 ** 2;
  return `${mb < 100 ? mb.toLocaleString(LOCALE, { maximumFractionDigits: 1 }) : Math.round(mb).toLocaleString(LOCALE)} MB`;
}

function fmtClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const hh = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return hh ? `${hh}:${mm}:${ss}` : `${mm}:${ss}`;
}

function recLabel(r: Recording): string {
  return r.stopping ? tr('Speichert …') : `${fmtClock(Date.now() - r.started)} · ${fmtBytes(r.bytes)}`;
}

async function startRecording(t: Tab): Promise<void> {
  if (t.rec || t.recStarting || !t.login) return;
  if (!canRecord(t)) {
    toast(tr('Aufnehmen geht nur in Kanälen, in denen du Mod bist (Zuschauer-Ansicht).'));
    return;
  }
  if (!t.ready) {
    toast(tr('Der Player lädt noch – gleich nochmal versuchen.'));
    return;
  }
  // Aufnahmen in voller Qualität: eine abgesenkte Hintergrund-Qualität vorher zurückstellen
  if (state?.settings.bgLowQuality) await t.wv.executeJavaScript(`(${PLAYER_QUALITY_SRC})(false)`).catch(() => {});
  t.recStarting = true;
  renderTabBar();
  let stream: MediaStream | null = null;
  try {
    const sourceId = await api.recSourceId(t.wv.getWebContentsId(), t.login);
    // Bild und Ton direkt aus dem Player-Tab – der Ton kommt mit, auch wenn der Tab stumm ist
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: sourceId } },
      video: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: sourceId, maxWidth: 1920, maxHeight: 1080, maxFrameRate: 30 } },
    } as unknown as MediaStreamConstraints);
    const { mime, ext } = pickRecordingFormat();
    const started = await api.recStart(t.login, ext);
    if (!started.ok || !started.id || !started.file) throw new Error(started.error ?? tr('Aufnahme konnte nicht starten.'));
    const recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: QUALITY_BPS[state?.settings.recordQuality ?? 'high'],
      audioBitsPerSecond: 160_000,
    });
    const rec: Recording = { id: started.id, file: started.file, recorder, stream, started: Date.now(), bytes: 0, writes: Promise.resolve(), stopping: null };
    recorder.ondataavailable = (e) => {
      if (!e.data.size) return;
      rec.writes = rec.writes.then(async () => {
        const n = await api.recChunk(rec.id, await e.data.arrayBuffer());
        if (n >= 0) rec.bytes = n;
      }).catch(() => {});
    };
    recorder.onerror = () => {
      void stopRecording(t, tr('Die Aufnahme wurde wegen eines Fehlers beendet.'));
    };
    stream.getVideoTracks()[0]?.addEventListener('ended', () => void stopRecording(t));
    recorder.start(2000);
    t.rec = rec;
    t.view.classList.add('recording');
    toast(tr`Aufnahme von ${tabLabel(t)} läuft.`);
  } catch (err) {
    stream?.getTracks().forEach((x) => x.stop());
    toast(tr`Aufnahme ging nicht: ${err instanceof Error ? err.message : err}`);
  } finally {
    t.recStarting = false;
    renderTabBar();
  }
}

/** Beendet die Aufnahme und speichert sie. Mehrfachaufrufe warten auf dasselbe Ende. */
function stopRecording(t: Tab, note?: string): Promise<void> {
  const rec = t.rec;
  if (!rec) return Promise.resolve();
  if (rec.stopping) return rec.stopping;
  rec.stopping = new Promise<void>((resolve) => {
    const finish = async () => {
      await rec.writes;
      rec.stream.getTracks().forEach((x) => x.stop());
      const res = await api.recStop(rec.id).catch(() => null);
      if (t.rec === rec) t.rec = null;
      t.view.classList.remove('recording');
      renderTabBar();
      if (res && res.bytes > 0) {
        const name = res.file.split(/[\\/]/).pop()!;
        toast(tr`${note ? note + ' ' : ''}Aufnahme gespeichert: ${name} (${fmtBytes(res.bytes)})${res.error ? tr(' – unvollständig: ') + res.error : ''}`, {
          label: tr('Im Ordner zeigen'),
          run: () => void api.recShowFile(res.file),
        });
      } else {
        toast(note ?? tr('Aufnahme beendet – es wurde nichts aufgezeichnet.'));
      }
      resolve();
    };
    if (rec.recorder.state === 'inactive') void finish();
    else {
      rec.recorder.onstop = () => void finish();
      rec.recorder.stop();
    }
  });
  renderTabBar();
  return rec.stopping;
}

function toggleRecording(t: Tab): Promise<void> {
  return t.rec ? stopRecording(t) : startRecording(t);
}

function setupRecording(): void {
  // Laufzeit und Größe jede Sekunde aktualisieren, ohne die Leiste neu aufzubauen
  setInterval(() => {
    for (const el of document.querySelectorAll<HTMLElement>('[data-rec-tick]')) {
      const t = tabs.get(el.dataset.recTick!);
      if (t?.rec) el.textContent = recLabel(t.rec);
    }
  }, 1000);
  api.onRecError((id, msg) => {
    for (const t of tabs.values()) if (t.rec?.id === id) void stopRecording(t, tr`Schreibfehler (${msg}).`);
  });
  api.onStopAllRecordings(() => {
    void Promise.all([...tabs.values()].map((t) => stopRecording(t))).then(() => api.recAllStopped());
  });
  document.getElementById('btn-rec-dir')!.addEventListener('click', async () => {
    const d = await api.recChooseDir();
    if (d) document.getElementById('rec-dir')!.textContent = d;
  });
  document.getElementById('btn-rec-open')!.addEventListener('click', () => void api.recOpenDir());
}

// ---------- Erkennungswörter ----------

type ListKey = Exclude<keyof GiveawayRules, 'crowdMinUsers'>;

const RULE_SECTIONS: { key: ListKey; title: string; hint: string; placeholder: string }[] = [
  { key: 'announceWords', title: tr('Giveaway-Wörter'), hint: tr('Schreibt Streamer, Mod oder Bot eins davon zusammen mit einem Befehl, gilt das als Giveaway-Start.'), placeholder: tr('z. B. verlos* oder free key') },
  { key: 'entryCommands', title: tr('Teilnahme-Befehle'), hint: tr('Werden in Ankündigungen bevorzugt. Schreiben viele Zuschauer einen davon, wird ein Giveaway auch ohne Ankündigung erkannt.'), placeholder: tr('z. B. !join') },
  { key: 'ignoreCommands', title: tr('Ignorierte Befehle'), hint: tr('Gelten nie als Teilnahme-Befehl, auch wenn sie in einer Ankündigung stehen.'), placeholder: tr('z. B. !discord') },
  { key: 'endWords', title: tr('Ende-Wörter'), hint: tr('Beenden ein laufendes Giveaway im Kanal.'), placeholder: tr('z. B. geschlossen') },
  { key: 'winWords', title: tr('Gewinner-Wörter'), hint: tr('Zusammen mit deinem Namen lösen sie den Gewinner-Alarm aus.'), placeholder: tr('z. B. gewonnen') },
  { key: 'bots', title: 'Bots', hint: tr('Diese Accounts dürfen Giveaways ankündigen wie Streamer und Mods.'), placeholder: tr('z. B. streamelements') },
];

let rulesFocus: ListKey | null = null;

async function saveRules(next: GiveawayRules, focusKey: ListKey | null): Promise<GiveawayRules> {
  const saved = await api.setGiveawayRules(next);
  if (state) state.giveawayRules = saved;
  rulesFocus = focusKey;
  renderRulesDialog();
  void runRuleTest();
  return saved;
}

function addRuleItems(key: ListKey, raw: string): void {
  if (!state) return;
  const items = raw.split(',').map((x) => x.trim()).filter(Boolean);
  if (!items.length) return;
  const before = state.giveawayRules[key].length;
  void saveRules({ ...state.giveawayRules, [key]: [...state.giveawayRules[key], ...items] }, key).then((saved) => {
    const added = saved[key].length - before;
    if (added < items.length) {
      toast(items.length === 1
        ? tr`„${items[0]}“ wurde nicht übernommen – schon vorhanden oder ungültig.`
        : tr`${items.length - added} von ${items.length} Einträgen nicht übernommen – schon vorhanden oder ungültig.`);
    }
  });
}

function ruleSection(sec: (typeof RULE_SECTIONS)[number]): HTMLElement {
  const rules = state!.giveawayRules;
  const list = rules[sec.key];
  const isDefault = JSON.stringify(list) === JSON.stringify(state!.defaultRules[sec.key]);
  const input = h('input', { class: 'chip-input', placeholder: sec.placeholder, spellcheck: 'false', 'data-rule': sec.key });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addRuleItems(sec.key, input.value);
    } else if (e.key === 'Backspace' && !input.value && list.length) {
      void saveRules({ ...rules, [sec.key]: list.slice(0, -1) }, sec.key);
    }
  });
  input.addEventListener('paste', (e) => {
    const text = e.clipboardData?.getData('text') ?? '';
    if (/[,\n]/.test(text)) {
      e.preventDefault();
      addRuleItems(sec.key, text.replace(/\n/g, ','));
    }
  });
  const box = h('div', { class: 'chips', onclick: () => input.focus() },
    ...list.map((item) =>
      h('span', { class: 'chip' },
        h('span', { text: item }),
        h('button', { type: 'button', class: 'chip-x', title: tr`„${item}“ entfernen`, 'aria-label': `${item} entfernen`, onclick: (e: MouseEvent) => {
          e.stopPropagation();
          void saveRules({ ...rules, [sec.key]: list.filter((x) => x !== item) }, sec.key);
        } }, '×'))),
    input);
  return h('section', { class: 'rule-sec' },
    h('div', { class: 'rule-head' },
      h('h3', { text: sec.title }),
      h('span', { class: 'muted rule-count', text: `${list.length}` }),
      !isDefault
        ? h('button', { type: 'button', class: 'link-btn', text: tr('Standard'), title: tr('Diese Liste auf die Standardwerte zurücksetzen'), onclick: () => {
            void saveRules({ ...rules, [sec.key]: [...state!.defaultRules[sec.key]] }, null);
          } })
        : null),
    h('p', { class: 'muted rule-hint', text: sec.hint }),
    box);
}

function renderRulesDialog(): void {
  if (!state) return;
  const body = document.getElementById('rules-body')!;
  const crowd = h('input', { type: 'number', min: '2', max: '20', value: String(state.giveawayRules.crowdMinUsers), class: 'num' }) as HTMLInputElement;
  crowd.addEventListener('change', () => void saveRules({ ...state!.giveawayRules, crowdMinUsers: Number(crowd.value) }, null));

  body.replaceChildren(
    h('div', { class: 'rule-grid' }, ...RULE_SECTIONS.map(ruleSection)),
    h('label', { class: 'row crowd-row' },
      h('span', { text: tr('Giveaway ohne Ankündigung erkennen, wenn mindestens') }),
      crowd,
      h('span', { text: tr('Leute innerhalb von 30 Sekunden denselben Teilnahme-Befehl schreiben') })),
    h('p', { class: 'muted rule-hint', text: tr('Groß-/Kleinschreibung egal, es zählen nur ganze Wörter. Ein * steht für beliebige weitere Buchstaben: „verlos*“ findet „verlost“, „Verlosung“, „verlosen“. Mehrere Einträge auf einmal mit Komma trennen.') }),
  );
  if (rulesFocus) body.querySelector<HTMLInputElement>(`input[data-rule="${rulesFocus}"]`)?.focus();
}

async function runRuleTest(): Promise<void> {
  const input = document.getElementById('rule-test') as HTMLInputElement;
  const role = document.getElementById('rule-test-role') as HTMLSelectElement;
  const out = document.getElementById('rule-test-out')!;
  const text = input.value.trim();
  if (!text) {
    out.className = 'test-out';
    out.textContent = tr('Füge eine Chat-Nachricht ein, um zu sehen, was Kanalwache daraus erkennt.');
    return;
  }
  const r = await api.testGiveawayMessage(text, role.value === 'privileged');
  if (!r) return;
  let cls = 'none';
  let msg: string;
  if (r.privileged) {
    const parts: string[] = [];
    if (r.win) {
      cls = 'win';
      parts.push(tr`🏆 Gewinner-Alarm – „${r.hits.win}“ und dein Name`);
    }
    if (r.start) {
      cls = r.win ? cls : 'start';
      parts.push(tr`🎁 Giveaway-Start erkannt („${r.hits.announce}“) – Teilnahme mit ${r.start}`);
    } else if (r.end) {
      cls = r.win ? cls : 'end';
      parts.push(tr`⏹ Beendet ein laufendes Giveaway („${r.hits.end ?? r.hits.win}“)`);
    } else if (r.noCommand) {
      cls = 'warn';
      parts.push(tr`„${r.hits.announce}“ gefunden, aber kein Befehl wie !join in der Nachricht – kein Giveaway`);
    }
    if (r.winners.length && !r.win) {
      cls = cls === 'none' ? 'end' : cls;
      parts.push(tr`🏆 Gewinner erkannt: ${r.winners.join(', ')}`);
    } else if (r.hits.win && !r.win && !r.winners.length) {
      parts.push(tr`Gewinner-Wort „${r.hits.win}“ gefunden, aber kein Name – im echten Chat werden zusätzlich die Teilnehmer abgeglichen`);
    }
    if (!r.win && r.hits.win && !r.me) parts.push(tr('(für den Gewinner-Alarm musst du angemeldet sein)'));
    msg = parts.join(' · ') || tr('Nichts erkannt – kein Giveaway-, Ende- oder Gewinner-Wort gefunden.');
  } else if (r.entryCommand) {
    cls = 'start';
    msg = tr`Zählt als Teilnahme-Befehl ${r.entryCommand}. Schreiben ${r.crowdMinUsers} verschiedene Leute das innerhalb von 30 s, wird ein Giveaway erkannt.`;
  } else if (r.ignored) {
    cls = 'end';
    msg = tr('Ignorierter Befehl – löst nichts aus.');
  } else {
    msg = tr('Kein Teilnahme-Befehl – Nachrichten von Zuschauern zählen nur, wenn sie mit einem Teilnahme-Befehl beginnen.');
  }
  out.className = `test-out ${cls}`;
  out.textContent = msg;
}

function openRulesDialog(): void {
  const dlg = document.getElementById('rules') as HTMLDialogElement;
  (document.getElementById('settings') as HTMLDialogElement).close();
  rulesFocus = null;
  renderRulesDialog();
  void runRuleTest();
  dlg.showModal();
}

function setupRulesDialog(): void {
  let timer = 0;
  const debounced = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => void runRuleTest(), 150);
  };
  document.getElementById('rule-test')!.addEventListener('input', debounced);
  document.getElementById('rule-test-role')!.addEventListener('change', debounced);
  document.getElementById('btn-rules')!.addEventListener('click', openRulesDialog);
}

/** Status der Verbindung und Zahl der gemeldeten Kanäle in den Einstellungen */
function renderServerSettings(): void {
  if (!state) return;
  const { state: st, message } = state.server;
  const el = document.getElementById('server-status')!;
  el.className = `st-desc srv-${message && st === 'connected' ? 'error' : st}`;
  el.textContent = message ?? (st === 'connected' ? tr('Verbunden') : st === 'connecting' ? tr('Verbindet …') : tr('Ausgeschaltet'));
  const all = [...state.favorites, ...state.kick];
  document.getElementById('server-channels')!.textContent =
    tr`${all.filter((c) => c.server).length} von ${all.length}. Einzeln wählst du sie in der Kanalliste über das Funk-Symbol, sobald die Verbindung eingeschaltet ist.`;
}

async function reportAllChannels(on: boolean): Promise<void> {
  if (!state) return;
  await Promise.all([
    ...state.favorites.filter((c) => c.server !== on).map((c) => api.updateChannel(c.login, { server: on })),
    ...state.kick.filter((c) => c.server !== on).map((c) => api.kickUpdate(c.login, { server: on })),
  ]);
}

function setupSettings(): void {
  document.getElementById('btn-server-all')!.addEventListener('click', () => void reportAllChannels(true));
  document.getElementById('btn-server-none')!.addEventListener('click', () => void reportAllChannels(false));
  const dialog = document.getElementById('settings') as HTMLDialogElement;
  document.getElementById('btn-settings')!.append(icon('gear'));
  document.getElementById('btn-check')!.append(icon('refresh'));
  document.getElementById('btn-check')!.addEventListener('click', () => void api.checkNow());
  document.getElementById('btn-settings')!.addEventListener('click', () => {
    syncSettingsForm();
    dialog.showModal();
    document.getElementById('st-content')!.scrollTop = 0;
    (dialog.querySelector('.st-nav-btn') as HTMLElement | null)?.classList.add('active');
    for (const b of dialog.querySelectorAll('.st-nav-btn')) b.classList.toggle('active', b === dialog.querySelector('.st-nav-btn'));
  });
  // Symbole, Navigation links, Suche
  for (const el of dialog.querySelectorAll<HTMLElement>('.st-ico[data-icon]')) el.replaceChildren(icon(el.dataset.icon as keyof typeof ICONS));
  document.getElementById('st-close')!.replaceChildren(icon('close'));
  const content = document.getElementById('st-content')!;
  const navBtns = [...dialog.querySelectorAll<HTMLButtonElement>('.st-nav-btn')];
  for (const b of navBtns) {
    b.addEventListener('click', () => {
      const sec = document.getElementById(b.dataset.sec!);
      if (sec) content.scrollTo({ top: sec.offsetTop - content.offsetTop - 8, behavior: 'smooth' });
    });
  }
  const spy = () => {
    const top = content.scrollTop + 40;
    let cur = navBtns[0];
    for (const b of navBtns) {
      const sec = document.getElementById(b.dataset.sec!);
      if (sec && !sec.hidden && sec.offsetTop - content.offsetTop <= top) cur = b;
    }
    if (content.scrollTop + content.clientHeight >= content.scrollHeight - 4) cur = [...navBtns].reverse().find((b) => !document.getElementById(b.dataset.sec!)?.hidden) ?? cur;
    for (const b of navBtns) b.classList.toggle('active', b === cur);
  };
  content.addEventListener('scroll', spy, { passive: true });
  const search = document.getElementById('st-search') as HTMLInputElement;
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    let any = false;
    for (const sec of dialog.querySelectorAll<HTMLElement>('.st-sec')) {
      const secHit = !q || (sec.dataset.title ?? '').toLowerCase().includes(q);
      let visible = 0;
      for (const row of sec.querySelectorAll<HTMLElement>('.st-row, .st-warn, .settings-account')) {
        const hit = secHit || (row.textContent ?? '').toLowerCase().includes(q);
        row.hidden = !hit;
        if (hit) visible++;
      }
      sec.hidden = visible === 0;
      if (visible) any = true;
      const btn = navBtns.find((b) => b.dataset.sec === sec.id);
      if (btn) btn.hidden = sec.hidden;
    }
    document.getElementById('st-empty')!.hidden = any;
    content.scrollTop = 0;
    spy();
  });
  dialog.addEventListener('close', () => {
    if (search.value) { search.value = ''; search.dispatchEvent(new Event('input')); }
  });
  setupTranslatorSettings();
  document.getElementById('set-lang')!.addEventListener('change', updateLanguageHint);
  document.getElementById('btn-lang')!.addEventListener('click', async () => {
    if (!(await api.applyLanguage())) toast(tr('Bitte zuerst die laufende Aufnahme beenden.'));
  });
  for (const el of dialog.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-setting]')) {
    el.addEventListener('change', () => {
      const key = el.dataset.setting as keyof AppSettings;
      const value = el instanceof HTMLInputElement && el.type === 'checkbox' ? el.checked : key === 'pollSeconds' ? Number(el.value) : el.value;
      void api.updateSettings({ [key]: value } as Partial<AppSettings>);
    });
  }
}

const TR_INFO: Record<string, { desc: string; url?: string; urlDesc?: string; key?: string; model?: string; modelDesc?: string }> = {
  mymemory: { desc: tr('Kostenlos und ohne Anmeldung, aber begrenzt (einige tausend Zeichen am Tag) und eher wörtlich.') },
  deepl: { desc: tr('Sehr gute Übersetzungen. „DeepL API Free“ ist kostenlos (500.000 Zeichen im Monat) – Schlüssel auf deepl.com.'), key: tr('Schlüssel von deepl.com (Free-Schlüssel enden auf „:fx“)') },
  libre: { desc: tr('Freie Übersetzungs-Software, z. B. selbst betrieben per Docker.'), url: 'http://localhost:5000', urlDesc: tr('Adresse deines LibreTranslate-Servers'), key: tr('Nur nötig, wenn dein Server einen verlangt') },
  ollama: { desc: tr('Läuft komplett auf deinem PC – nichts verlässt den Rechner. Ollama installieren und ein Modell laden (z. B. „ollama pull llama3.1“).'), url: 'http://localhost:11434', urlDesc: tr('Adresse von Ollama (Standard: http://localhost:11434)'), model: 'llama3.1', modelDesc: tr('Name des Modells, wie in „ollama list“') },
  lmstudio: { desc: tr('Läuft komplett auf deinem PC. In LM Studio links „Developer“ öffnen, ein Modell laden und „Start Server“ einschalten (Port 1234).'), url: 'http://127.0.0.1:1234/v1', urlDesc: tr('Leer lassen für den Standard (http://127.0.0.1:1234/v1)'), model: tr('leer = geladenes Modell'), modelDesc: tr('Leer lassen: nimmt das in LM Studio geladene Modell') },
  openai: { desc: tr('OpenAI oder jeder Dienst mit OpenAI-kompatibler Schnittstelle: z. B. OpenRouter, Groq, Mistral.'), url: 'https://api.openai.com/v1', urlDesc: tr('Basis-Adresse bis einschließlich /v1'), key: tr('API-Schlüssel des Dienstes (bei LM Studio leer lassen)'), model: 'gpt-4o-mini', modelDesc: tr('Modellname beim Dienst') },
  anthropic: { desc: tr('Claude über die Anthropic-API – Schlüssel aus der Claude Console (console.anthropic.com).'), key: tr('API-Schlüssel („sk-ant-…“)'), model: 'claude-haiku-5-5', modelDesc: tr('Modellname, z. B. claude-haiku-5-5') },
};

/** „Anwenden“ nur zeigen, wenn die gewählte Sprache eine andere ist als die gerade angezeigte. */
function updateLanguageHint(): void {
  const chosen = (document.getElementById('set-lang') as HTMLSelectElement).value;
  const effective = chosen === 'auto' ? state?.systemLanguage : chosen;
  const same = effective === LANG;
  document.getElementById('btn-lang')!.hidden = same;
  document.getElementById('lang-hint')!.hidden = same;
}

function updateTranslatorSettings(): void {
  for (const sel of document.querySelectorAll<HTMLSelectElement>('#settings .tr-service')) {
    const pre = sel.dataset.pre!;
    const svc = sel.value || 'mymemory';
    const same = svc === 'same';
    const info = same ? { desc: tr('Nutzt denselben Dienst wie die Eingabe.') } as (typeof TR_INFO)[string] : TR_INFO[svc] ?? TR_INFO.mymemory;
    for (const row of document.querySelectorAll<HTMLElement>(`#settings .tr-opt[data-pre="${pre}"]`)) {
      row.classList.toggle('tr-hidden', same || !(row.dataset.for ?? '').split(' ').includes(svc));
    }
    document.getElementById(`${pre}-desc`)!.textContent = info.desc;
    document.getElementById(`${pre}-url-desc`)!.textContent = info.urlDesc ?? '';
    document.getElementById(`${pre}-key-desc`)!.textContent = info.key ?? '';
    document.getElementById(`${pre}-model-desc`)!.textContent = info.modelDesc ?? '';
    (document.getElementById(`${pre}-url`) as HTMLInputElement).placeholder = info.url ?? '';
    (document.getElementById(`${pre}-model`) as HTMLInputElement).placeholder = info.model ?? '';
    const out = document.getElementById(`${pre}-test-out`)!;
    if (!out.dataset.result) out.textContent = pre === 'tr' ? tr('Übersetzt „Hallo zusammen, wie geht\'s euch heute?“ mit diesem Dienst.') : tr('Übersetzt „Hello everyone, how is the run going?“ ins Deutsche mit diesem Dienst.');
  }
}

function setupTranslatorSettings(): void {
  for (const sel of document.querySelectorAll<HTMLSelectElement>('#settings .tr-service')) {
    sel.addEventListener('change', () => {
      const out = document.getElementById(`${sel.dataset.pre}-test-out`)!;
      delete out.dataset.result;
      out.classList.remove('tr-ok', 'tr-err');
      updateTranslatorSettings();
    });
  }
  for (const btn of document.querySelectorAll<HTMLButtonElement>('#settings .tr-test')) {
    btn.addEventListener('click', async () => {
      const pre = btn.dataset.pre!;
      const out = document.getElementById(`${pre}-test-out`)!;
      out.dataset.result = '1';
      out.textContent = tr('Wird übersetzt …');
      const val = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement).value;
      // Erst die gerade getippten Werte übernehmen
      const k = pre === 'tr' ? 'translate' : 'translateIn';
      await api.updateSettings({ [`${k}Service`]: val(`${pre}-service`), [`${k}Url`]: val(`${pre}-url`), [`${k}Key`]: val(`${pre}-key`), [`${k}Model`]: val(`${pre}-model`) } as Partial<AppSettings>);
      const r = pre === 'tr'
        ? await api.translate("Hallo zusammen, wie geht's euch heute?", 'de', state?.settings.translateTo && state.settings.translateTo !== 'auto' ? state.settings.translateTo : 'en', false, 'out')
        : await api.translate('Hello everyone, how is the run going?', 'en', 'de', true, 'in');
      out.textContent = r.ok ? tr`✓ ${r.service}: „${r.text}“` : `✗ ${r.error ?? tr('Fehler')}`;
      out.classList.toggle('tr-ok', r.ok);
      out.classList.toggle('tr-err', !r.ok);
    });
  }
}

function syncSettingsForm(): void {
  if (!state) return;
  renderUpdateSettings();
  renderServerSettings();
  void api.recDir().then((d) => { document.getElementById('rec-dir')!.textContent = d; });
  const dialog = document.getElementById('settings')!;
  for (const el of dialog.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-setting]')) {
    const v = state.settings[el.dataset.setting as keyof AppSettings];
    if (el instanceof HTMLInputElement && el.type === 'checkbox') el.checked = !!v;
    else el.value = v == null ? (el instanceof HTMLSelectElement ? el.options[0]?.value ?? "" : "") : String(v);
  }
  updateLanguageHint();
  updateTranslatorSettings();
  const acc = document.getElementById('settings-account')!;
  acc.replaceChildren(...[
    h('div', { class: 'st-row' },
      h('span', { class: 'st-text' },
        h('span', { class: 'st-title', text: tr('Eigener Kanal') }),
        h('span', { class: 'st-desc', text: state.own ? displayName(state.own) : tr('Noch nicht festgelegt') })),
      state.own
        ? h('button', { class: 'btn small', type: 'button', text: tr('Ändern'), onclick: async () => {
            const next = prompt(tr('Neuer Kanalname (leer lassen zum Entfernen):'), state!.own!.login);
            if (next === null) return;
            const r = await api.setOwn(next.trim() || null);
            if (!r.ok) toast(r.error ?? tr('Ging nicht.'));
            syncSettingsForm();
          } })
        : null),
    h('div', { class: 'st-row' },
      h('span', { class: 'st-text' },
        h('span', { class: 'st-title', text: tr('Twitch-Konto') }),
        h('span', { class: 'st-desc', text: state.auth.loggedIn ? tr`Angemeldet als ${state.auth.user ?? '?'}` : tr('Nicht angemeldet') })),
      state.auth.loggedIn
        ? h('button', { class: 'btn small danger', type: 'button', text: tr('Abmelden'), onclick: async () => {
            if (!confirm(tr('Bei Twitch abmelden? Offene Streams laufen dann ohne deinen Account weiter.'))) return;
            await api.logout();
            for (const t of tabs.values()) reloadTab(t);
            syncSettingsForm();
          } })
        : h('span', { class: 'st-btns' },
            h('button', { class: 'btn small', type: 'button', text: tr('Anmelden'), onclick: () => { closeSettings(); openLogin(); } }),
            h('button', { class: 'btn small', type: 'button', text: tr('Mit externem Browser …'), onclick: () => toggleExtLogin('twitch') }))),
    extLoginPanel('twitch'),
    h('div', { class: 'st-row' },
      h('span', { class: 'st-text' },
        h('span', { class: 'st-title', text: tr('Kick-Konto') }),
        h('span', { class: 'st-desc', text: state.kickAuth ? tr('Angemeldet') : state.kickExpired ? tr('Anmeldung abgelaufen – bitte neu anmelden') : tr('Nicht angemeldet') })),
      h('span', { class: 'st-btns' },
        state.kickAuth
          ? h('button', { class: 'btn small danger', type: 'button', text: tr('Abmelden'), onclick: async () => {
              if (!confirm(tr('Bei Kick abmelden?'))) return;
              await resetKickLogin(true);
            } })
          : h('button', { class: 'btn small', type: 'button', text: tr('Anmelden'), onclick: () => { closeSettings(); openKickLogin(); } }),
        h('button', { class: 'btn small', type: 'button', text: tr('Mit externem Browser …'), onclick: () => toggleExtLogin('kick') }),
        state.kickAuth ? null : h('button', {
          class: 'btn small', type: 'button', text: tr('Zurücksetzen'),
          title: tr('Löscht alle Kick- und Google-Anmeldedaten in Kanalwache – hilft, wenn eine Anmeldung hängt'),
          onclick: () => void resetKickLogin(),
        }))),
    extLoginPanel('kick'),
  ].filter((x): x is HTMLElement => !!x));
}

/** Kick-Anmeldung komplett zurücksetzen (auch hängende „Mit Google anmelden“-Versuche) */
async function resetKickLogin(quiet = false): Promise<void> {
  await api.kickLogout();
  closeTab('kicklogin');
  for (const t of tabs.values()) if (t.kind === 'kick') reloadTab(t);
  if (!quiet) toast(tr('Kick-Anmeldung zurückgesetzt – „Anmelden“ startet sie neu.'));
  syncSettingsForm();
}

// ---------- Hilfe & Fehler melden ----------

const REPO_URL = 'https://github.com/areadox/Kanalwache';

function diagText(d: Record<string, string>): string {
  return [
    `Kanalwache ${d.version} (${d.build})`,
    `System: ${d.os}`,
    `Electron ${d.electron} / Chrome ${d.chrome}`,
    `Sprache: ${d.language}`,
    `Twitch: ${d.twitch} · ${d.channels} Kanäle`,
    `Kick: ${d.kick}`,
    `Letzter Fehler: ${d.lastError}`,
    `Einstellungen: ${d.settings}`,
  ].join('\n');
}

async function openIssue(kind: 'bug' | 'idea'): Promise<void> {
  const d = await api.diagInfo();
  const en = document.documentElement.lang === 'en';
  const body = kind === 'bug'
    ? (en
      ? `**What happened?**\n\n\n**What did you expect instead?**\n\n\n**Steps to reproduce**\n1. \n2. \n\n**System**\n\`\`\`\n${diagText(d)}\n\`\`\``
      : `**Was ist passiert?**\n\n\n**Was hättest du stattdessen erwartet?**\n\n\n**So lässt es sich nachstellen**\n1. \n2. \n\n**System**\n\`\`\`\n${diagText(d)}\n\`\`\``)
    : (en
      ? `**What would you like?**\n\n\n**What would it help with?**\n\n\n_Kanalwache ${d.version}_`
      : `**Was wünschst du dir?**\n\n\n**Wobei würde es helfen?**\n\n\n_Kanalwache ${d.version}_`);
  const title = kind === 'bug' ? (en ? '[Bug] ' : '[Fehler] ') : (en ? '[Idea] ' : '[Idee] ');
  const label = kind === 'bug' ? 'bug' : 'enhancement';
  const url = `${REPO_URL}/issues/new?labels=${label}&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  void api.openExternal(url);
}

function setupHelp(): void {
  document.getElementById('btn-bug')!.addEventListener('click', () => void openIssue('bug'));
  document.getElementById('btn-idea')!.addEventListener('click', () => void openIssue('idea'));
  document.getElementById('btn-issues')!.addEventListener('click', () => void api.openExternal(`${REPO_URL}/issues`));
  document.getElementById('btn-readme')!.addEventListener('click', () =>
    void api.openExternal(`${REPO_URL}/blob/main/${document.documentElement.lang === 'en' ? 'README.en.md' : 'README.md'}`));
  document.getElementById('btn-diag')!.addEventListener('click', async () => {
    await api.copyText(diagText(await api.diagInfo()));
    toast(tr('Infos in die Zwischenablage kopiert.'));
  });
}

// ---------- Anmeldung über den externen Browser ----------

let extLoginOpen: 'twitch' | 'kick' | null = null;

function toggleExtLogin(p: 'twitch' | 'kick'): void {
  extLoginOpen = extLoginOpen === p ? null : p;
  syncSettingsForm();
}

function closeSettings(): void {
  const d = document.getElementById('settings') as HTMLDialogElement | null;
  if (d?.open) d.close();
}

/** Anleitung + Eingabefeld: Anmelde-Cookie aus dem normalen Browser übernehmen */
function extLoginPanel(p: 'twitch' | 'kick'): HTMLElement | null {
  if (extLoginOpen !== p) return null;
  const site = p === 'kick' ? 'https://kick.com/' : 'https://www.twitch.tv/login';
  const cookie = p === 'kick' ? 'session_token' : 'auth-token';
  const domain = p === 'kick' ? 'https://kick.com' : 'https://www.twitch.tv';
  const input = h('input', { type: 'password', placeholder: tr`Wert von ${cookie} einfügen`, spellcheck: 'false', autocomplete: 'off' }) as HTMLInputElement;
  const msg = h('p', { class: 'ext-msg muted ext-note' });
  const apply = h('button', { class: 'btn small primary', type: 'button', text: tr('Übernehmen') }) as HTMLButtonElement;
  apply.addEventListener('click', async () => {
    if (!input.value.trim()) return;
    apply.disabled = true;
    msg.textContent = tr('Wird geprüft …');
    try {
      const r = await api.importLogin(p, input.value);
      if (!r.ok) { msg.textContent = r.error ?? tr('Ging nicht.'); return; }
      input.value = '';
      extLoginOpen = null;
      toast(r.user ? tr`Angemeldet als ${r.user}.`
        : r.unverified ? tr('Wert übernommen – Kanalwache konnte ihn aber nicht bei Kick prüfen. Ob er stimmt, siehst du im Kick-Chat.')
          : tr('Anmeldung übernommen.'));
      for (const t of tabs.values()) if (p === 'kick' ? t.kind === 'kick' : t.kind === 'stream') reloadTab(t);
      closeTab(p === 'kick' ? 'kicklogin' : 'login');
      syncSettingsForm();
    } finally {
      apply.disabled = false;
    }
  });
  return h('div', { class: 'ext-login' },
    h('ol', {},
      h('li', {}, tr('Im normalen Browser anmelden (dort geht auch „Mit Google anmelden“): '),
        h('button', { class: 'link-btn', type: 'button', text: p === 'kick' ? tr('kick.com öffnen') : tr('twitch.tv öffnen'), onclick: () => void api.openExternal(site) })),
      h('li', { text: tr`Auf der Seite F12 drücken → Reiter „Anwendung“ (Chrome/Edge) bzw. „Web-Speicher“ (Firefox) → Cookies → ${domain}.` }),
      h('li', { text: tr`Beim Eintrag ${cookie} den Wert kopieren und hier einfügen:` })),
    h('div', { class: 'test-row' }, input, apply),
    msg,
    h('p', { class: 'muted ext-note', text: tr('Der Wert ist dein Login – gib ihn niemandem weiter. Kanalwache speichert ihn nur in seiner eigenen Browser-Sitzung auf deinem PC.') }),
  );
}

// ---------- Start ----------

function applyState(next: AppState): void {
  const wasLoggedIn = state?.auth.loggedIn;
  const wasKickAuth = state?.kickAuth;
  const prevBgLow = state?.settings.bgLowQuality;
  // Ganze Seite ↔ Player und Chat: vorher merken, welcher Tab wie dargestellt war
  const pageBefore = new Map<string, boolean>();
  for (const t of tabs.values()) if (isMedia(t)) pageBefore.set(t.id, wantsPage(t));
  const audioModeChanged = !!state && state.settings.singleAudio !== next.settings.singleAudio;
  state = next;
  if (audioModeChanged) {
    if (next.settings.singleAudio) {
      const cur = tabs.get(activeId);
      setAudioTab(isMedia(cur) ? cur!.id : audioTabId && tabs.has(audioTabId) ? audioTabId : null);
    } else {
      // Zurück zu „jeder Tab einzeln“: alle wieder laut, außer selbst stumm geschaltete
      for (const t of tabs.values()) t.muted = false;
      applyAudio();
    }
  }
  for (const t of tabs.values()) {
    if (!isMedia(t) || t.mode !== 'viewer' || t.rec) continue;
    if (pageBefore.get(t.id) === wantsPage(t)) continue;
    // Darstellung gewechselt: Tab neu aufbauen (lädt neu)
    if (t.ready) t.muted = t.wv.isAudioMuted();
    buildTabContent(t);
    if (t.id === activeId) renderTabBar();
  }
  if (wasKickAuth === false && next.kickAuth) {
    // Gerade bei Kick angemeldet: Anmelde-Tab schließen, Kick-Tabs mit Account neu laden
    closeTab('kicklogin');
    for (const t of tabs.values()) if (t.kind === 'kick') reloadTab(t);
    toast(tr('Bei Kick angemeldet.'));
  }
  if (wasLoggedIn === false && next.auth.loggedIn) {
    // Gerade angemeldet: Login-Tab schließen, offene Streams mit Account neu laden.
    closeTab('login');
    for (const t of tabs.values()) reloadTab(t);
    toast(tr`Angemeldet als ${next.auth.user ?? tr('Twitch-Nutzer')}.`);
  }
  if (notifOpen && !next.auth.loggedIn) toggleNotifs(false);
  // Einstellung „Hintergrund in niedriger Qualität“ umgeschaltet → gleich anwenden bzw. zurückstellen
  if (prevBgLow !== next.settings.bgLowQuality) applyBgQuality();
  scheduleRender();
}

/**
 * Oberfläche nach einer Zustandsänderung neu zeichnen – mehrere Änderungen kurz hintereinander werden zu einem
 * Durchgang zusammengefasst. Übersicht und Giveaways werden nur gezeichnet, wenn sie zu sehen sind
 * (beim Umschalten dorthin zeichnet activate() sie frisch).
 */
let renderTimer = 0;
function scheduleRender(): void {
  if (renderTimer) return;
  renderTimer = window.setTimeout(() => {
    renderTimer = 0;
    if (!state) return;
    renderSidebar();
    if (activeId === 'home') renderHome();
    if (activeId === 'giveaways') renderGiveaways();
    renderUpdate(state);
    renderTabBar();
    renderNotifs();
    syncDrops();
    renderClaimbars();
  }, 30);
}

async function main(): Promise<void> {
  applyChatLayout();
  setupSidebarResizer();
  setupSettings();
  setupRulesDialog();
  setInterval(() => void claimPoints(), 15_000);

  const form = document.getElementById('add-form') as HTMLFormElement;
  const input = document.getElementById('add-input') as HTMLInputElement;
  const err = document.getElementById('add-error')!;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!input.value.trim()) return;
    const r = await api.addChannel(input.value);
    err.textContent = r.ok ? '' : r.error ?? '';
    if (r.ok) input.value = '';
  });

  setupTabbarGuard();
  setupPlatformSwitch();
  setupHelp();
  const kForm = document.getElementById('kick-form') as HTMLFormElement;
  const kInput = document.getElementById('kick-input') as HTMLInputElement;
  const kErr = document.getElementById('kick-error')!;
  kForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!kInput.value.trim()) return;
    const btn = kForm.querySelector('button')!;
    btn.disabled = true;
    kErr.textContent = '';
    try {
      const r = await api.kickAdd(kInput.value);
      kErr.textContent = r.ok ? '' : r.error ?? '';
      if (r.ok) kInput.value = '';
    } finally {
      btn.disabled = false;
    }
  });

  api.onState(applyState);
  api.onShowGiveaways(() => activate('giveaways'));
  api.onShortcut(handleShortcut);
  api.onRaid((r) => showRaid({ source: r.source, target: r.target, guessed: r.guessed, text: r.text, join: false, leave: false }));
  setInterval(() => void watchRaids(), 2500);
  setupRecording();
  setupQuickDialog();
  document.getElementById('btn-upd-check')!.addEventListener('click', () => void api.updateCheck());
  setInterval(() => void syncVolumes(), 1000);
  setupTabList();
  setupNotifs();
  setupDrops();
  setupTwitchHome();
  api.onToast(toast);
  setupFollowsDialog();
  document.getElementById('fav-filter')!.addEventListener('input', () => renderSidebar());
  api.onOpenChannel((p) => {
    if (p.platform === 'kick') openKick(p.login, { auto: p.auto, muted: p.muted, focus: !p.auto });
    else openStream(p.login, { auto: p.auto, muted: p.muted, focus: !p.auto, mode: p.mode });
  });
  api.onChannelOffline((login) => {
    const t = tabs.get(login.startsWith('kick:') ? login : `stream:${login}`);
    if (!t) return;
    const close = () => { if (t.auto && state?.settings.closeTabWhenOffline) closeTab(t.id, false, true); };
    if (t.rec) void stopRecording(t, tr`${tabLabel(t)} ist offline gegangen.`).then(close);
    else close();
  });

  applyState(await api.getState());
  // Laufzeiten in der Übersicht aktuell halten
  setInterval(() => {
    if (activeId === 'home') renderHome();
    if (activeId === 'giveaways') renderGiveaways();
  }, 60_000);
}

void main();
