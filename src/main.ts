import { app, BrowserWindow, clipboard, dialog, ipcMain, Menu, nativeImage, nativeTheme, net, Notification, session, shell, Tray, webContents } from 'electron';
import { RecordingFiles } from './recorder';
import { currentLanguage, locale, setLanguage, tr } from './i18n';
import { extractRaidTarget } from './raid';
import { Updater } from './updater';
import { execFile } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import { clampPoll, normalizeLogin, QuickMessage, sanitizeChannelQuick, sanitizeQuickMessages, Settings, Store } from './store';
import { isKickInput, KickClient, KickStatus, normalizeKickSlug } from './kick';
import { ChannelStatus, fetchFollows, fetchModChannels, fetchStatuses, FollowedChannel } from './twitch';
import { fetchTwitchNotifications, TwitchNotification } from './notifications';
import { fetchRelation, setFollow } from './relation';
import { fetchLanguages, fetchStreaks } from './streaks';
import { translateText, TranslateService } from './translate';
import { TwitchChat } from './chat';
import { readRemoteChanges, remoteGroups } from './remoteSettings';
import { ServerLink } from './server';
import { analyzeAnnouncement, ENTRY_RE, Giveaway, GiveawayDetector } from './giveaway';
import { compileRules, CompiledRules, DEFAULT_RULES, sanitizeRules } from './rules';

/** Gemeinsame, dauerhafte Sitzung für alle Twitch-Ansichten: hier liegt dein Login. */
const PARTITION = 'persist:twitch';
const TWITCH_URL_RE = /^https:\/\/([a-z0-9-]+\.)*twitch\.tv(\/|$)/i;
const KICK_URL_RE = /^https:\/\/([a-z0-9-]+\.)*kick\.com(\/|$)/i;
/** Seiten, die in Kanalwache selbst angezeigt werden dürfen */
const allowedUrl = (url: string) => TWITCH_URL_RE.test(url) || KICK_URL_RE.test(url);

/** Googles Anmeldeseiten – Google sperrt „Mit Google anmelden“ in eingebetteten Browsern; Weg: externer Browser */
const GOOGLE_AUTH_RE = /^https:\/\/accounts\.google\.[a-z.]+(\/|$)/i;

const startHidden = process.argv.includes('--hidden');

let win: BrowserWindow | null = null;
let tray: Tray | null = null;
let quitting = false;
let store: Store;
let statuses = new Map<string, ChannelStatus>();
let kickStatuses = new Map<string, KickStatus>();
let kickError: string | null = null;
let kickAuth = false;
/** Cookie ist da, aber Kick nimmt ihn nicht mehr an (Sitzung abgelaufen oder im Browser abgemeldet) */
let kickExpired = false;
const kick = new KickClient(PARTITION);
let lastCheck: number | null = null;
let lastError: string | null = null;
let checking = false;
let firstPoll = true;
let pollTimer: NodeJS.Timeout | null = null;
let trayHintShown = false;
let auth = { loggedIn: false, user: null as string | null };
let authToken: string | null = null;

// ---------- Gefolgte Kanäle ----------

let followsCache: { at: number; token: string; list: FollowedChannel[] } | null = null;

async function loadFollows(force: boolean): Promise<FollowedChannel[]> {
  if (!authToken) throw new Error(tr('Dafür musst du bei Twitch angemeldet sein.'));
  if (!force && followsCache && followsCache.token === authToken && Date.now() - followsCache.at < 2 * 60_000) return followsCache.list;
  const list = await fetchFollows(authToken);
  followsCache = { at: Date.now(), token: authToken, list };
  return list;
}

/** Fügt gefolgte Kanäle mit den Follow-Standardwerten hinzu; liefert die Anzahl neuer Kanäle. */
function addFollowed(logins: string[]): number {
  const s = store.config.settings;
  const have = new Set(store.allLogins());
  let added = 0;
  for (const login of logins) {
    if (have.has(login)) continue;
    store.config.favorites.push({ login, autoOpen: s.followAutoOpen, notify: s.followNotify, openAsMod: false, server: false, fromFollows: true });
    have.add(login);
    added++;
  }
  return added;
}

let syncingFollows = false;

/** Abgleich: neue Follows hinzufügen, entfolgte (nur die aus dem Abgleich) entfernen. */
async function syncFollows(): Promise<void> {
  if (syncingFollows || !store.config.settings.syncFollows || !authToken) return;
  syncingFollows = true;
  try {
    const list = await loadFollows(true);
    const followed = new Set(list.map((f) => f.login));
    const ignored = new Set(store.config.ignoredFollows);
    const added = addFollowed(list.map((f) => f.login).filter((l) => !ignored.has(l)));
    const auto = store.config.favorites.filter((f) => f.fromFollows);
    // Leere Liste trotz vieler Follow-Kanäle: eher ein Fehler bei Twitch – dann nichts entfernen
    const trustRemoval = list.length > 0 || auto.length <= 5;
    const before = store.config.favorites.length;
    if (trustRemoval) store.config.favorites = store.config.favorites.filter((f) => !f.fromFollows || followed.has(f.login));
    const removed = before - store.config.favorites.length;
    store.config.ignoredFollows = store.config.ignoredFollows.filter((l) => followed.has(l));
    if (added || removed) {
      syncChat();
      saveAndPush(true);
      win?.webContents.send('toast', [
        added ? tr`${added} neue${added === 1 ? tr('r gefolgter Kanal') : tr(' gefolgte Kanäle')} hinzugefügt` : '',
        removed ? tr`${removed} entfolgte${removed === 1 ? tr('r Kanal') : tr(' Kanäle')} entfernt` : '',
      ].filter(Boolean).join(', ') + '.');
    }
  } catch {
    // Nächster Versuch beim nächsten Durchlauf
  } finally {
    syncingFollows = false;
  }
}

/** Favoriten, die noch in deiner Kanalliste stehen (entfernte Kanäle fallen raus) */
function starredList(): string[] {
  const have = new Set(store.allLogins());
  return store.config.starred.filter((l) => have.has(l));
}

/** Angekündigte Raids je Kanal (aus dem Chat) */
const pendingRaids = new Map<string, { target: string; at: number; text: string; by: string }>();

// ---------- Moderation ----------

/** Mod-Status laut Twitch-Abfrage (null = Abfrage hat nicht geklappt) */
let gqlMods: Set<string> | null = null;
/** Mod-Status laut Chat (USERSTATE); ergänzt die Abfrage */
const ircMods = new Map<string, boolean>();

function isModOn(login: string): boolean {
  if (ircMods.has(login)) return ircMods.get(login)!;
  return !!gqlMods?.has(login);
}

function modChannels(): string[] {
  return store.allLogins().filter((l) => l !== ownBroadcasterLogin() && isModOn(l));
}

/** Dein eigener Kanal – nur, wenn du auch mit diesem Account angemeldet bist */
function ownBroadcasterLogin(): string | null {
  const own = store?.config.own?.login;
  return own && auth.user?.toLowerCase() === own ? own : null;
}

// ---------- Twitch-Benachrichtigungen (Glocke) ----------

let notifs: { list: TwitchNotification[]; error: string | null; loading: boolean; at: number | null } = { list: [], error: null, loading: false, at: null };
let notifTimer: NodeJS.Timeout | null = null;
/** IDs, die beim letzten Abruf schon da waren – nur wirklich neue gehen als Windows-Meldung raus */
let notifKnown: Set<string> | null = null;
const NOTIF_EVERY = 2 * 60_000;

function notifUnread(): number {
  const seen = store.config.notifSeenAt;
  return notifs.list.filter((n) => !n.read && (n.at == null ? false : n.at > seen)).length;
}

function scheduleNotifs(delay = NOTIF_EVERY): void {
  if (notifTimer) clearTimeout(notifTimer);
  notifTimer = setTimeout(() => void refreshNotifs(), delay);
}

async function refreshNotifs(): Promise<void> {
  if (notifTimer) clearTimeout(notifTimer);
  notifTimer = null;
  if (!authToken || !store.config.settings.twitchNotifs) {
    if (notifs.list.length || notifs.error) {
      notifs = { list: [], error: null, loading: false, at: null };
      notifKnown = null;
      pushState();
      updateTrayMenu();
    }
    return;
  }
  notifs.loading = true;
  pushState();
  try {
    const list = await fetchTwitchNotifications(authToken);
    // Ohne Link: steht ein bekannter Kanal am Anfang des Texts („KanalEins ist jetzt live …“), diesen öffnen
    for (const n of list) {
      if (n.login || n.url) continue;
      const lower = n.text.toLowerCase();
      for (const login of store.allLogins()) {
        const name = (statuses.get(login)?.displayName ?? login).toLowerCase();
        if (lower.startsWith(name + ' ') || lower.startsWith(login + ' ')) { n.login = login; break; }
      }
    }
    const prevKnown = notifKnown;
    notifKnown = new Set(list.map((n) => n.id));
    notifs = { list, error: null, loading: false, at: Date.now() };
    if (prevKnown && store.config.settings.twitchNotifPopup && Notification.isSupported()) {
      const fresh = list.filter((n) => !prevKnown.has(n.id) && !n.read).slice(0, 3);
      for (const f of fresh) {
        const note = new Notification({ title: 'Twitch', body: f.text, icon: iconPath() });
        note.on('click', () => {
          showWindow();
          openNotif(f);
        });
        note.show();
      }
    }
  } catch (err) {
    notifs = { ...notifs, loading: false, error: err instanceof Error ? err.message : String(err), at: Date.now() };
  } finally {
    pushState();
    updateTrayMenu();
    scheduleNotifs();
  }
}

function openNotif(n: TwitchNotification): void {
  if (n.login) openChannel(n.login, false);
  else if (n.url && /^https:\/\//i.test(n.url)) void shell.openExternal(n.url);
}

// ---------- Zuschauerserien ----------

const streaks = new Map<string, number>();
/** Sprache der Kanäle laut Twitch – für den Chat-Übersetzer */
const languages = new Map<string, string>();
let streakTimer: NodeJS.Timeout | null = null;
let streakRunning = false;

async function refreshStreaks(): Promise<void> {
  if (streakTimer) clearTimeout(streakTimer);
  streakTimer = setTimeout(() => void refreshStreaks(), 20 * 60_000);
  if (!authToken || streakRunning || !store.config.settings.showStreaks) {
    if (streaks.size && (!authToken || !store.config.settings.showStreaks)) { streaks.clear(); pushState(); }
    return;
  }
  streakRunning = true;
  try {
    const own = store.config.own?.login;
    const logins = store.allLogins().filter((l) => l !== own);
    try {
      for (const [l, lang] of await fetchLanguages(authToken, logins)) languages.set(l, lang);
    } catch { /* Sprache bleibt unbekannt */ }
    const res = await fetchStreaks(authToken, logins);
    for (const [login, s] of res) {
      if (s && s.count >= 1) streaks.set(login, s.count);
      else streaks.delete(login);
    }
    pushState();
  } catch {
    /* nächster Versuch beim nächsten Takt */
  } finally {
    streakRunning = false;
  }
}

/** Mod-Kanäle ändern sich selten – nur alle 10 Minuten oder wenn sich die Kanalliste ändert neu holen */
let modsCheckedAt = 0;
let modsKey = '';

async function refreshMods(force = false): Promise<void> {
  if (!authToken) {
    modsCheckedAt = 0;
    if (gqlMods) {
      gqlMods = null;
      ircMods.clear();
      pushState();
    }
    return;
  }
  const key = store.allLogins().join(',');
  if (!force && key === modsKey && Date.now() - modsCheckedAt < 10 * 60_000) return;
  try {
    const next = await fetchModChannels(store.allLogins(), authToken);
    modsCheckedAt = Date.now();
    modsKey = key;
    const changed = !gqlMods || next.size !== gqlMods.size || [...next].some((l) => !gqlMods!.has(l));
    gqlMods = next;
    if (changed) pushState();
  } catch {
    // Erkennung über den Chat bleibt
  }
}

// ---------- Giveaway-Helfer ----------

/** Gesendete Teilnahmen, auf deren Bestätigung durch Twitch gewartet wird (Kanal → Giveaway-ID) */
const pendingJoins = new Map<string, { id: string; timer: NodeJS.Timeout }>();

const chat = new TwitchChat({
  onMessage: (m) => {
    detector.handle(m);
    // Raid-Ansage („wir raiden jetzt @xyz“) merken – geht der Kanal danach offline, kommt die Raid-Karte
    if (m.isBroadcaster || m.isMod || rules().bots.has(m.login)) {
      const target = extractRaidTarget(m.text, m.channel);
      if (target) pendingRaids.set(m.channel, { target, at: Date.now(), text: m.text, by: m.displayName });
    }
  },
  onUserState: (channel, isMod) => {
    finishJoin(channel, null);
    finishSend(channel, null);
    if (!chat.canSend) return;
    if (ircMods.get(channel) !== isMod) {
      ircMods.set(channel, isMod);
      pushState();
    }
  },
  onNotice: (channel, msgId, text) => {
    if (pendingJoins.has(channel) && /^(msg_|unrecognized_cmd|no_permission)/.test(msgId)) finishJoin(channel, noticeText(msgId, text));
    if (pendingSends.has(channel) && /^(msg_|unrecognized_cmd|no_permission)/.test(msgId)) finishSend(channel, noticeText(msgId, text));
  },
  onStatus: () => pushState(),
});

let compiledRules: CompiledRules | null = null;
function rules(): CompiledRules {
  if (!compiledRules) compiledRules = compileRules(store.config.giveawayRules);
  return compiledRules;
}

const detector = new GiveawayDetector(() => auth.user?.toLowerCase() ?? null, rules, {
  onNew: (g) => {
    if (!store.config.settings.giveawayNotify || !Notification.isSupported()) return;
    const name = statuses.get(g.channel)?.displayName ?? g.channel;
    const n = new Notification({
      title: tr`🎁 Giveaway bei ${name}`,
      body: tr`Teilnahme mit ${g.entry}${g.sourceName ? tr` – angekündigt von ${g.sourceName}` : ''}. Klicken zum Teilnehmen.`,
      icon: iconPath(),
    });
    n.on('click', () => {
      showWindow();
      win?.webContents.send('show-giveaways');
    });
    n.show();
  },
  onWinners: (g, winners) => {
    // Nur melden, wenn du mitgemacht hast – sonst steht der Gewinner einfach im Giveaways-Tab
    if (!g.joined || !store.config.settings.giveawayNotify || !Notification.isSupported()) return;
    const name = statuses.get(g.channel)?.displayName ?? g.channel;
    const n = new Notification({
      title: tr`Giveaway bei ${name} ist ausgelost`,
      body: tr`Gewonnen ${winners.length === 1 ? 'hat' : 'haben'} ${winners.join(', ')} – diesmal leider nicht du.`,
      icon: iconPath(),
      silent: true,
    });
    n.on('click', () => {
      showWindow();
      win?.webContents.send('show-giveaways');
    });
    n.show();
  },
  onWin: (_g, channel, announcement, by) => {
    const name = statuses.get(channel)?.displayName ?? channel;
    if (Notification.isSupported()) {
      const n = new Notification({
        title: tr`🏆 Du hast bei ${name} gewonnen!`,
        body: `${by}: ${announcement}`.slice(0, 220),
        icon: iconPath(),
        urgency: 'critical',
        timeoutType: 'never',
      });
      n.on('click', () => {
        showWindow();
        openChannel(channel, false);
      });
      n.show();
    }
    showWindow();
    win?.flashFrame(true);
    openChannel(channel, false);
  },
  onChange: () => {
    pushState();
    updateTrayMenu();
  },
});

// ---------- Nachrichten in den Chat (Schnellleiste) ----------

/** Gesendete Nachrichten, auf deren Bestätigung durch Twitch gewartet wird (Kanal → Rückmeldung) */
const pendingSends = new Map<string, { resolve: (error: string | null) => void; timer: NodeJS.Timeout }>();
const lastSend = new Map<string, number>();

function finishSend(channel: string, error: string | null): void {
  const p = pendingSends.get(channel);
  if (!p) return;
  clearTimeout(p.timer);
  pendingSends.delete(channel);
  p.resolve(error);
}

async function sendChat(channelRaw: unknown, textRaw: unknown): Promise<{ ok: boolean; error?: string }> {
  const channel = typeof channelRaw === 'string' ? normalizeLogin(channelRaw) : null;
  const text = typeof textRaw === 'string' ? textRaw.replace(/[\r\n]+/g, ' ').trim().slice(0, 500) : '';
  if (!channel || !text) return { ok: false, error: tr('Leere Nachricht.') };
  if (/^[/.]/.test(text)) return { ok: false, error: tr('Befehle mit / oder . gehen über die Schnellleiste nicht – nur normale Nachrichten und !befehle.') };
  if (!auth.loggedIn) return { ok: false, error: tr('Zum Schreiben musst du bei Twitch angemeldet sein.') };
  if (pendingSends.has(channel)) return { ok: false, error: tr('Die letzte Nachricht wird noch gesendet.') };
  const since = Date.now() - (lastSend.get(channel) ?? 0);
  if (since < 1500) return { ok: false, error: tr('Nicht so schnell – kurz warten.') };
  // Kanal ggf. erst betreten
  if (!chat.isJoined(channel)) {
    openTabChannels.add(channel);
    syncChat();
    for (let i = 0; i < 30 && !(chat.canSend && chat.isJoined(channel)); i++) await new Promise((r) => setTimeout(r, 200));
  }
  if (!chat.canSend) {
    return {
      ok: false,
      error: chat.authProblem
        ? tr('Twitch nimmt den Login für den Chat nicht an. In den Einstellungen ab- und wieder anmelden.')
        : tr('Der Chat ist gerade nicht verbunden – gleich nochmal versuchen.'),
    };
  }
  if (!chat.send(channel, text)) return { ok: false, error: tr('Senden ging nicht – Chat noch nicht bereit.') };
  lastSend.set(channel, Date.now());
  // Twitch bestätigt mit USERSTATE oder lehnt mit NOTICE ab (z. B. Follower-only, Slow-Mode)
  const error = await new Promise<string | null>((resolve) => {
    const timer = setTimeout(() => finishSend(channel, null), 4000);
    pendingSends.set(channel, { resolve, timer });
  });
  return error ? { ok: false, error } : { ok: true };
}

function noticeText(msgId: string, fallback: string): string {
  if (msgId.startsWith('msg_followersonly')) return tr('In diesem Chat dürfen nur Follower schreiben.');
  if (msgId === 'msg_subsonly') return tr('In diesem Chat dürfen nur Abonnenten schreiben.');
  if (msgId === 'msg_emoteonly') return tr('Der Chat ist im Emote-Modus.');
  if (msgId === 'msg_duplicate') return tr('Dieselbe Nachricht wurde gerade schon gesendet – kurz warten.');
  if (msgId === 'msg_slowmode' || msgId === 'msg_ratelimit') return tr('Slow-Mode – bitte kurz warten und nochmal.');
  if (msgId === 'msg_banned' || msgId === 'msg_channel_blocked') return tr('Du bist in diesem Kanal gebannt.');
  if (msgId === 'msg_timedout') return tr('Du hast gerade einen Timeout in diesem Kanal.');
  if (msgId.startsWith('msg_verified_email') || msgId.includes('verified_phone')) return tr('Der Kanal verlangt eine bestätigte E-Mail oder Telefonnummer.');
  return fallback || tr('Twitch hat die Nachricht abgelehnt.');
}

function finishJoin(channel: string, error: string | null): void {
  const p = pendingJoins.get(channel);
  if (!p) return;
  clearTimeout(p.timer);
  pendingJoins.delete(channel);
  detector.update(p.id, error ? { state: 'failed', error } : { state: 'joined', error: null });
}

function joinGiveaway(id: string, entryInput: string): { ok: boolean; error?: string } {
  const g = detector.get(id);
  if (!g || g.state === 'ended') return { ok: false, error: tr('Das Giveaway ist schon vorbei.') };
  const entry = entryInput.trim().replace(/\s+/g, ' ');
  if (!ENTRY_RE.test(entry)) return { ok: false, error: tr('Nur Befehle wie „!join“ oder „!ticket 5“ sind erlaubt.') };
  if (!auth.loggedIn) return { ok: false, error: tr('Zum Teilnehmen musst du bei Twitch angemeldet sein.') };
  if (!chat.canSend) {
    return {
      ok: false,
      error: chat.authProblem
        ? tr('Twitch nimmt den Login für den Chat nicht an. Melde dich in den Einstellungen ab und wieder an.')
        : tr('Der Chat ist gerade nicht verbunden – gleich nochmal versuchen.'),
    };
  }
  if (pendingJoins.has(g.channel)) return { ok: false, error: tr('In diesem Kanal wird gerade schon gesendet.') };
  if (!chat.send(g.channel, entry)) return { ok: false, error: tr('Senden ging nicht – Chat noch nicht bereit.') };
  // Twitch bestätigt eine angenommene Nachricht mit USERSTATE, eine abgelehnte mit NOTICE.
  const timer = setTimeout(() => finishJoin(g.channel, null), 5000);
  pendingJoins.set(g.channel, { id, timer });
  detector.update(id, { state: 'sending', entry, error: null });
  return { ok: true };
}

/** Welche Chats mitgelesen werden: alle Lieblingskanäle, die gerade live sind (dein eigener nicht). */
/** Kanäle, die gerade als Stream-Tab offen sind (für Schnellnachrichten) */
let openTabChannels = new Set<string>();

function syncChat(): void {
  const wanted = store.config.settings.giveawayHelper
    ? store.config.favorites.map((f) => f.login).filter((l) => statuses.get(l)?.live)
    : [];
  for (const l of openTabChannels) if (!wanted.includes(l)) wanted.push(l);
  for (const g of detector.list()) if (!wanted.includes(g.channel)) detector.endChannel(g.channel);
  chat.setChannels(wanted);
}

// Player sollen ohne Klick starten (auch automatisch geöffnete Streams).
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// Verdeckte Fenster weiter zeichnen lassen – sonst bleibt bei Aufnahmen im Hintergrund das Bild stehen
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => showWindow());
  app.whenReady().then(init);
}

// ---------- Updates ----------

const updater = new Updater(() => {
  pushState();
  updateTrayMenu();
});

// ---------- Simulat-Streamer ----------

const serverLink = new ServerLink(app.getVersion(), () => pushState(), applyRemoteSettings);

/** Einstellungen und Zahl der gemeldeten Kanäle übernehmen */
function syncServer(): void {
  const s = store.config.settings;
  const count = [...store.config.favorites, ...store.config.kick].filter((c) => c.server).length;
  serverLink.setInfo(count === 1 ? tr('meldet 1 Kanal') : tr`meldet ${count} Kanäle`);
  serverLink.setSettings(remoteGroups(store.config));
  serverLink.configure({ on: s.serverOn, url: s.serverUrl, password: s.serverPassword });
}

// ---------- Aufnahmen ----------

const recordings = new RecordingFiles((id, message) => win?.webContents.send('rec-error', id, message));
let quitAfterRecordings = false;

function recordDir(): string {
  return store.config.settings.recordDir || path.join(app.getPath('videos'), 'Kanalwache');
}

app.on('before-quit', (e) => {
  quitting = true;
  // Laufende Aufnahmen erst sauber beenden lassen, dann schließen
  if (recordings.count && !quitAfterRecordings) {
    e.preventDefault();
    quitAfterRecordings = true;
    win?.webContents.send('stop-all-recordings');
    setTimeout(() => void recordings.closeAll().then(() => app.quit()), 8000);
  }
});
app.on('window-all-closed', () => {
  // Bleibt im Infobereich aktiv; beendet wird über das Tray-Menü.
  if (!store?.config.settings.closeToTray) app.quit();
});

/**
 * Pfad zu einem Icon. In der installierten Version liegen die Icons zusätzlich entpackt neben dem App-Archiv
 * (app.asar.unpacked, siehe „asarUnpack“ in package.json): Windows selbst kann nicht in app.asar hineinschauen –
 * Taskleisten-/Fenster-Icon (.ico) und Symbole in Windows-Benachrichtigungen blieben sonst leer.
 */
function assetPath(name: string): string {
  const p = path.join(__dirname, name);
  const unpacked = p.replace(`app.asar${path.sep}`, `app.asar.unpacked${path.sep}`);
  return unpacked !== p && fs.existsSync(unpacked) ? unpacked : p;
}

function iconPath(): string {
  return assetPath('icon.png');
}

const APP_ID = 'de.areadox.kanalwache';

/**
 * Windows 11 nimmt Name und Symbol für Taskleiste, Alt+Tab und das Rechtsklick-Menü der Taskleiste aus dem
 * Registry-Eintrag zur App-Kennung (HKCU\Software\Classes\AppUserModelId\<Kennung>), wenn es ihn gibt.
 * Den legt Electron für Benachrichtigungen an – bei Kanalwache mit dem Namen „Electron“ und ohne gültiges
 * Symbol. Deshalb bei jedem Start richtigstellen: Name „Kanalwache“, Symbol = entpackte Icon-Datei.
 */
function fixAppIdRegistration(): void {
  if (process.platform !== 'win32') return;
  const key = `HKCU\\Software\\Classes\\AppUserModelId\\${APP_ID}`;
  const set = (name: string, value: string) =>
    new Promise<void>((resolve) => {
      execFile('reg', ['add', key, '/v', name, '/t', 'REG_SZ', '/d', value, '/f'], { windowsHide: true }, () => resolve());
    });
  void set('DisplayName', 'Kanalwache').then(() => set('IconUri', iconPath()));
}

/**
 * Verwaiste Verknüpfungen mit der App-Kennung von Kanalwache entfernen. Frühe portable Versionen (deren .exe
 * intern noch „Electron“ hieß und aus einem Temp-Ordner lief) haben z. B. „Electron.lnk“ im Startmenü
 * hinterlassen. Windows nimmt diese Verknüpfung für Name und Symbol in Taskleiste und Alt+Tab – mit
 * gelöschtem Ziel: „Electron“ und das Standard-Symbol. Gelöscht wird nur, was die Kennung von Kanalwache
 * trägt und auf eine nicht mehr vorhandene Datei zeigt.
 */
function removeStaleShortcuts(): void {
  if (process.platform !== 'win32') return;
  const appData = process.env.APPDATA;
  if (!appData) return;
  const dirs = [
    path.join(appData, 'Microsoft', 'Windows', 'Start Menu', 'Programs'),
    path.join(appData, 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar'),
  ];
  let removed = 0;
  for (const dir of dirs) {
    let names: string[] = [];
    try { names = fs.readdirSync(dir).filter((n) => n.toLowerCase().endsWith('.lnk')); } catch { continue; }
    for (const name of names) {
      const file = path.join(dir, name);
      try {
        const link = shell.readShortcutLink(file);
        const ours = link.appUserModelId === APP_ID
          || (name.toLowerCase() === 'electron.lnk' && path.basename(link.target ?? '').toLowerCase() === 'kanalwache.exe');
        if (ours && link.target && !fs.existsSync(link.target)) {
          fs.unlinkSync(file);
          removed++;
        }
      } catch {
        // keine lesbare Verknüpfung – liegen lassen
      }
    }
  }
  // Explorer anweisen, Symbole/Verknüpfungen neu einzulesen
  if (removed) execFile('ie4uinit.exe', ['-show'], { windowsHide: true }, () => {});
}

/**
 * Windows 11 holt das Symbol für Taskleiste und Alt+Tab über die App-Kennung (AppUserModelID) – und hatte dafür
 * noch ein leeres Symbol aus alten Versionen im Zwischenspeicher. Deshalb dem Fenster ausdrücklich sagen, welche
 * Icon-Datei es zeigen soll (die entpackte .ico, eine echte Datei), dazu das Fenster-Icon als Bild.
 */
function setTaskbarIcon(w: BrowserWindow): void {
  if (process.platform !== 'win32') return;
  try {
    const ico = windowIcon();
    const portable = !!process.env.PORTABLE_EXECUTABLE_FILE;
    w.setAppDetails({
      ...(portable ? {} : { appId: APP_ID }),
      appIconPath: ico,
      appIconIndex: 0,
      relaunchCommand: `"${process.env.PORTABLE_EXECUTABLE_FILE || process.execPath}"`,
      relaunchDisplayName: 'Kanalwache',
    });
    let img = nativeImage.createFromPath(ico);
    if (img.isEmpty()) img = nativeImage.createFromPath(iconPath());
    if (!img.isEmpty()) w.setIcon(img);
  } catch {
    // ohne eigenes Symbol geht es auch
  }
}

/** Fenster-Icon: unter Windows die .ico mit allen Größen (scharf in Taskleiste und Alt+Tab) */
function windowIcon(): string {
  return assetPath(process.platform === 'win32' ? 'icon.ico' : 'icon.png');
}

async function init(): Promise<void> {
  // Installiert: gleiche App-ID wie die Startmenü-Verknüpfung des Installers → Taskleiste zeigt deren Icon.
  // Portable: keine Verknüpfung mit dieser ID → ohne eigene ID nimmt Windows das Icon aus der .exe.
  if (!process.env.PORTABLE_EXECUTABLE_FILE) {
    app.setAppUserModelId(APP_ID);
    fixAppIdRegistration();
    removeStaleShortcuts();
  }
  Menu.setApplicationMenu(null);
  // Twitch-Seiten sollen immer dunkel erscheinen
  nativeTheme.themeSource = 'dark';
  setLanguage('auto', app.getLocale());
  store = new Store(app.getPath('userData'));
  setLanguage(store.config.settings.language, app.getLocale());

  const ses = session.fromPartition(PARTITION);
  // Twitch soll einen normalen Chrome sehen, nicht „Electron“.
  ses.setUserAgent(
    ses
      .getUserAgent()
      .replace(/\sElectron\/\S+/i, '')
      .replace(/\sKanalwache\/\S+/i, '')
      .replace(/\skanalwache\/\S+/i, ''),
  );
  ses.setPermissionRequestHandler((_wc, permission, cb) => {
    cb(['fullscreen', 'notifications', 'clipboard-sanitized-write'].includes(permission));
  });
  ses.cookies.on('changed', (_e, cookie) => {
    if (cookie.domain?.includes('twitch.tv') && (cookie.name === 'auth-token' || cookie.name === 'login')) {
      void refreshAuth();
    }
    if (cookie.domain?.includes('kick.com') && KICK_AUTH_COOKIES.includes(cookie.name)) void refreshKickAuth();
  });

  app.on('web-contents-created', (_e, contents) => {
    // Popup-Fenster (Twitch/Kick/Google): weitere Fenster nur für dieselben Seiten, alles andere in den Browser
    if (contents.getType() === 'window' && contents !== win?.webContents) {
      contents.setWindowOpenHandler(({ url }) => {
        if (allowedUrl(url) || GOOGLE_AUTH_RE.test(url)) {
          return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, icon: iconPath(), webPreferences: { partition: PARTITION, sandbox: true, contextIsolation: true } } };
        }
        if (/^https?:\/\//i.test(url)) void shell.openExternal(url);
        return { action: 'deny' };
      });
    }
    if (contents.getType() !== 'webview') return;
    // Tastenkürzel auch dann, wenn Player oder Chat den Fokus haben
    contents.on('before-input-event', (e, input) => {
      const name = shortcutFor(input);
      if (!name) return;
      e.preventDefault();
      win?.webContents.send('shortcut', name);
    });
    attachContextMenu(contents);
    contents.setWindowOpenHandler(({ url }) => {
      if (allowedUrl(url) || GOOGLE_AUTH_RE.test(url)) {
        // Twitch-/Kick-Popups und Googles Anmeldefenster (z. B. Chat-Popout) im selben Login-Kontext öffnen.
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            autoHideMenuBar: true,
            icon: iconPath(),
            webPreferences: { partition: PARTITION, sandbox: true, contextIsolation: true },
          },
        };
      }
      if (/^https?:\/\//i.test(url)) void shell.openExternal(url);
      return { action: 'deny' };
    });
  });

  createWindow();
  createTray();
  applyAutostart();
  registerIpc();
  syncServer();
  await refreshAuth();
  await refreshKickAuth();
  schedulePoll(0);
  updater.start(store.config.settings.autoUpdate);
  setInterval(() => detector.sweep(), 60_000);
  setInterval(() => void syncFollows(), 10 * 60_000);
  setInterval(() => void refreshKickAuth(), 30 * 60_000);
}

function createWindow(): void {
  win = new BrowserWindow({
    width: 1440,
    height: 880,
    minWidth: 960,
    minHeight: 580,
    show: false,
    backgroundColor: '#0d0d10',
    title: 'Kanalwache',
    icon: windowIcon(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true,
      backgroundThrottling: false,
    },
  });
  setTaskbarIcon(win);
  // Das Kanalwache-Fenster selbst darf nie eine andere Seite laden (z. B. wenn ein Link oder eine Datei
  // hineingezogen wird) – die Seite hätte sonst Zugriff auf alle internen Befehle.
  const ownPage = pathToFileURL(path.join(__dirname, 'renderer', 'index.html')).href;
  win.webContents.on('will-navigate', (e, url) => {
    if (url.split(/[?#]/)[0] !== ownPage) e.preventDefault();
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  // Rechtsklick (Einfügen usw.) auch im Kanalwache-Fenster selbst, z. B. in den Einstellungen
  attachContextMenu(win.webContents);
  loadPage();
  win.webContents.on('before-input-event', (e, input) => {
    const name = shortcutFor(input);
    if (!name) return;
    e.preventDefault();
    win?.webContents.send('shortcut', name);
  });
  win.once('ready-to-show', () => {
    if (!(startHidden || store.config.settings.startInTray)) win?.show();
  });
  win.on('close', (e) => {
    if (!quitting && store.config.settings.closeToTray) {
      e.preventDefault();
      win?.hide();
      if (!trayHintShown && Notification.isSupported()) {
        trayHintShown = true;
        new Notification({
          title: tr('Kanalwache läuft weiter'),
          body: tr('Die App wartet im Infobereich auf Live-Kanäle. Beenden über das Symbol unten rechts.'),
          icon: iconPath(),
          silent: true,
        }).show();
      }
    }
  });
  win.webContents.on('will-attach-webview', (e, webPreferences, params) => {
    // Eingebettete Ansichten dürfen nur Twitch laden und bekommen keine Node-Rechte.
    delete (webPreferences as any).preload;
    webPreferences.nodeIntegration = false;
    webPreferences.contextIsolation = true;
    webPreferences.sandbox = true;
    webPreferences.backgroundThrottling = false;
    params.partition = PARTITION;
    if (!allowedUrl(params.src)) e.preventDefault();
  });
}

/** Rechtsklick-Menü – Electron bringt keins mit: in eingebetteten Seiten und im Kanalwache-Fenster selbst (z. B. Einstellungen) */
function attachContextMenu(contents: Electron.WebContents): void {
  contents.on('context-menu', (_ev, p) => {
    const items: Electron.MenuItemConstructorOptions[] = [];
    if (p.isEditable) {
      if (p.misspelledWord && p.dictionarySuggestions.length) {
        for (const sug of p.dictionarySuggestions.slice(0, 5)) items.push({ label: sug, click: () => contents.replaceMisspelling(sug) });
        items.push({ type: 'separator' });
      }
      items.push(
        { label: tr('Rückgängig'), role: 'undo', enabled: p.editFlags.canUndo },
        { label: tr('Wiederholen'), role: 'redo', enabled: p.editFlags.canRedo },
        { type: 'separator' },
        { label: tr('Ausschneiden'), role: 'cut', enabled: p.editFlags.canCut },
        { label: tr('Kopieren'), role: 'copy', enabled: p.editFlags.canCopy },
        { label: tr('Einfügen'), role: 'paste', enabled: p.editFlags.canPaste },
        { label: tr('Löschen'), role: 'delete', enabled: p.editFlags.canDelete },
        { type: 'separator' },
        { label: tr('Alles markieren'), role: 'selectAll' },
      );
    } else if (p.selectionText.trim()) {
      items.push({ label: tr('Kopieren'), role: 'copy' });
    }
    if (p.linkURL) {
      if (items.length) items.push({ type: 'separator' });
      items.push(
        { label: tr('Link im Browser öffnen'), click: () => { if (/^https?:\/\//.test(p.linkURL)) void shell.openExternal(p.linkURL); } },
        { label: tr('Link kopieren'), click: () => clipboard.writeText(p.linkURL) },
      );
    }
    if (p.mediaType === 'image' && p.srcURL) {
      if (items.length) items.push({ type: 'separator' });
      items.push({ label: tr('Bild kopieren'), click: () => contents.copyImageAt(p.x, p.y) });
    }
    if (!items.length) return;
    Menu.buildFromTemplate(items).popup({ window: win ?? undefined });
  });
}

/** Tastenkürzel für die Tab-Navigation (wie im Browser) */
function shortcutFor(input: Electron.Input): string | null {
  if (input.type !== 'keyDown') return null;
  const ctrl = input.control || input.meta;
  // Alt + Pfeil / Zahl: nur durch die Favoriten schalten
  if (input.alt) {
    if (ctrl || input.shift) return null;
    if (input.code === 'ArrowRight') return 'favnext';
    if (input.code === 'ArrowLeft') return 'favprev';
    if (input.code === 'KeyX') return 'clip';
    const fav = input.code.match(/^(?:Digit|Numpad)([1-9])$/);
    return fav ? `fav${fav[1]}` : null;
  }
  if (!ctrl) return input.code === 'F5' ? 'reload' : null;
  const c = input.code;
  if (c === 'Tab') return input.shift ? 'prev' : 'next';
  if (c === 'PageDown') return 'next';
  if (c === 'PageUp') return 'prev';
  if (input.shift) {
    if (c === 'KeyT') return 'reopen';
    if (c === 'KeyA') return 'tablist';
    if (c === 'KeyR') return 'record';
    return null;
  }
  const digit = c.match(/^(?:Digit|Numpad)([1-9])$/);
  if (digit) return `go${digit[1]}`;
  if (c === 'KeyW') return 'close';
  if (c === 'KeyD') return 'star';
  if (c === 'KeyM') return 'mute';
  if (c === 'KeyK') return 'tablist';
  if (c === 'KeyB') return 'notifs-toggle';
  if (c === 'KeyR') return 'reload';
  return null;
}

function showWindow(): void {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

/** Lädt die Oberfläche in der eingestellten Sprache. */
function loadPage(): void {
  void win?.loadFile(path.join(__dirname, 'renderer', 'index.html'), { query: { lang: currentLanguage() } });
}

function createTray(): void {
  const img = nativeImage.createFromPath(iconPath()).resize({ width: 16, height: 16 });
  tray = new Tray(img);
  tray.setToolTip('Kanalwache');
  tray.on('click', showWindow);
  updateTrayMenu();
}

function updateTrayMenu(): void {
  if (!tray) return;
  const live = store
    .allLogins()
    .map((l) => statuses.get(l))
    .filter((s): s is ChannelStatus => !!s && s.live);
  const kickLive = store.config.kick
    .map((k) => kickStatuses.get(k.login))
    .filter((s): s is KickStatus => !!s && s.live);
  const items: Electron.MenuItemConstructorOptions[] = [];
  if (live.length || kickLive.length) {
    items.push({ label: tr('Gerade live'), enabled: false });
    for (const s of live) {
      items.push({
        label: `${s.displayName}${s.viewers != null ? `  (${s.viewers.toLocaleString(locale())})` : ''}`,
        click: () => {
          showWindow();
          openChannel(s.login, false);
        },
      });
    }
    for (const s of kickLive) {
      items.push({
        label: `${s.displayName} (Kick)${s.viewers != null ? `  (${s.viewers.toLocaleString(locale())})` : ''}`,
        click: () => {
          showWindow();
          openKick(s.login, false);
        },
      });
    }
    items.push({ type: 'separator' });
  }
  const openGiveaways = detector.list().filter((g: Giveaway) => g.state === 'open');
  if (openGiveaways.length) {
    items.push({
      label: openGiveaways.length === 1 ? tr`🎁 ${openGiveaways.length} offenes Giveaway` : tr`🎁 ${openGiveaways.length} offene Giveaways`,
      click: () => {
        showWindow();
        win?.webContents.send('show-giveaways');
      },
    });
    items.push({ type: 'separator' });
  }
  const unread = notifs ? notifUnread() : 0;
  if (unread) {
    items.push({
      label: unread === 1 ? tr`🔔 ${unread} neue Twitch-Benachrichtigung` : tr`🔔 ${unread} neue Twitch-Benachrichtigungen`,
      click: () => {
        showWindow();
        win?.webContents.send('shortcut', 'notifs');
      },
    }, { type: 'separator' });
  }
  if (updater?.state.kind === 'ready') {
    items.push({ label: tr`⬆ Update auf ${updater.state.version} installieren`, click: () => updater.installNow() }, { type: 'separator' });
  }
  items.push(
    { label: tr('Kanalwache öffnen'), click: showWindow },
    { label: tr('Jetzt prüfen'), click: () => schedulePoll(0) },
    { type: 'separator' },
    {
      label: tr('Beenden'),
      click: () => {
        quitting = true;
        app.quit();
      },
    },
  );
  tray.setContextMenu(Menu.buildFromTemplate(items));
  const liveCount = live.length + kickLive.length;
  tray.setToolTip(liveCount ? tr`Kanalwache – ${liveCount} live` : tr('Kanalwache – niemand live'));
}

function applyAutostart(): void {
  if (!app.isPackaged) return;
  // Die portable .exe entpackt sich bei jedem Start in einen Temp-Ordner;
  // für den Autostart muss die eigentliche .exe eingetragen werden.
  const exe = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
  // Versteckt (nur im Infobereich) nur dann, wenn „Versteckt im Infobereich starten“ an ist –
  // sonst öffnet sich beim Windows-Start ganz normal das Fenster.
  app.setLoginItemSettings({
    openAtLogin: store.config.settings.autostart,
    path: exe,
    args: store.config.settings.startInTray ? ['--hidden'] : [],
  });
}

async function refreshAuth(): Promise<void> {
  const ses = session.fromPartition(PARTITION);
  const [token] = await ses.cookies.get({ url: 'https://www.twitch.tv', name: 'auth-token' });
  const [login] = await ses.cookies.get({ url: 'https://www.twitch.tv', name: 'login' });
  const next = { loggedIn: !!token?.value, user: login?.value ? decodeURIComponent(login.value) : null };
  chat.setAuth(token?.value && next.user ? { token: token.value, login: next.user.toLowerCase() } : null);
  const tokenChanged = (token?.value ?? null) !== authToken;
  authToken = token?.value ?? null;
  if (next.loggedIn !== auth.loggedIn || next.user !== auth.user) {
    auth = next;
    pushState();
  }
  if (tokenChanged) {
    ircMods.clear();
    followsCache = null;
    void refreshMods(true);
    void syncFollows();
    notifKnown = null;
    void refreshNotifs();
    void refreshStreaks();
  }
}

/** Kick merkt sich die Anmeldung in diesem Cookie */
const KICK_AUTH_COOKIES = ['session_token', 'kick_session_token'];

/**
 * Fragt Kick, ob die Sitzung noch gilt. 'unknown' = nicht prüfbar (z. B. Cloudflare blockt) – dann zählt der Cookie.
 */
async function checkKickSession(value: string): Promise<{ result: 'ok' | 'invalid' | 'unknown'; user?: string }> {
  try {
    let bearer = value;
    try { bearer = decodeURIComponent(value); } catch { /* Wert unverändert nehmen */ }
    const res = await session.fromPartition(PARTITION).fetch('https://kick.com/api/v1/user', {
      credentials: 'include',
      headers: { Accept: 'application/json', Authorization: `Bearer ${bearer}` },
    });
    if (res.status === 401) return { result: 'invalid' };
    const text = await res.text();
    if (res.ok && /^\s*\{/.test(text)) {
      const user = JSON.parse(text)?.username;
      return { result: 'ok', user: typeof user === 'string' ? user : undefined };
    }
  } catch {
    // nicht erreichbar
  }
  return { result: 'unknown' };
}

let kickCheckedValue = '';
let kickCheckedAt = 0;

async function refreshKickAuth(force = false): Promise<void> {
  const cookies = await session.fromPartition(PARTITION).cookies.get({ url: 'https://kick.com' }).catch(() => [] as Electron.Cookie[]);
  const cookie = cookies.find((c) => KICK_AUTH_COOKIES.includes(c.name) && !!c.value);
  let next = !!cookie;
  let expired = false;
  if (cookie) {
    // Nicht bei jeder Cookie-Änderung fragen: nur bei neuem Wert oder alle 30 Minuten
    if (force || cookie.value !== kickCheckedValue || Date.now() - kickCheckedAt > 30 * 60_000) {
      kickCheckedValue = cookie.value;
      kickCheckedAt = Date.now();
      kickLastResult = (await checkKickSession(cookie.value)).result;
    }
    if (kickLastResult === 'invalid') { next = false; expired = true; }
  } else {
    kickCheckedValue = '';
  }
  if (next !== kickAuth || expired !== kickExpired) {
    kickAuth = next;
    kickExpired = expired;
    pushState();
  }
}
let kickLastResult: 'ok' | 'invalid' | 'unknown' = 'unknown';

// ---------- Live-Abfrage ----------

function schedulePoll(delayMs: number): void {
  if (pollTimer) clearTimeout(pollTimer);
  pollTimer = setTimeout(async () => {
    await poll();
    schedulePoll(store.config.settings.pollSeconds * 1000);
  }, delayMs);
}

async function poll(): Promise<void> {
  if (checking) return;
  const logins = store.allLogins();
  const kickSlugs = store.config.kick.map((k) => k.login);
  if (!logins.length && !kickSlugs.length) {
    lastCheck = Date.now();
    pushState();
    return;
  }
  checking = true;
  pushState();
  const kickDone = kickSlugs.length ? pollKick(kickSlugs) : Promise.resolve();
  try {
    // Nur Kick-Kanäle: Twitch-Teil überspringen (null = kein Fehler)
    if (!logins.length) throw null;
    const result = await fetchStatuses(logins);
    const next = new Map<string, ChannelStatus>();
    for (const login of logins) {
      const prev = statuses.get(login);
      const now = result.get(login) ?? prev;
      if (!now) continue;
      next.set(login, now);
      if (now.live && !prev?.live) onWentLive(now, firstPoll);
      if (!now.live && prev?.live) {
        win?.webContents.send('channel-offline', login);
        // Kurz vorher einen Raid angekündigt? → „vermutlich“-Raid-Karte
        const pending = pendingRaids.get(login);
        if (pending && Date.now() - pending.at < 20 * 60_000 && store.config.settings.raidPrompt) {
          win?.webContents.send('raid', { source: login, target: pending.target, guessed: true, text: `${pending.by}: ${pending.text}` });
        }
        pendingRaids.delete(login);
      }
    }
    statuses = next;
    lastError = null;
    firstPoll = false;
    await refreshMods();
  } catch (err) {
    if (err !== null) lastError = err instanceof Error ? err.message : String(err);
    else lastError = null;
  } finally {
    await kickDone;
    checking = false;
    lastCheck = Date.now();
    syncChat();
    pushState();
    updateTrayMenu();
  }
}

let kickFirstPoll = true;

async function pollKick(slugs: string[]): Promise<void> {
  const atStartup = kickFirstPoll;
  try {
    const { result, error } = await kick.fetchStatuses(slugs);
    const next = new Map<string, KickStatus>();
    for (const slug of slugs) {
      const prev = kickStatuses.get(slug);
      const now = result.get(slug) ?? prev;
      if (!now) continue;
      next.set(slug, now);
      if (now.live && !prev?.live) onKickWentLive(slug, now, atStartup);
      if (!now.live && prev?.live) win?.webContents.send('channel-offline', `kick:${slug}`);
    }
    kickStatuses = next;
    kickError = error ? tr`Kick: ${error}` : null;
    if (result.size) kickFirstPoll = false;
  } catch (err) {
    kickError = tr`Kick: ${err instanceof Error ? err.message : String(err)}`;
  }
}

function onKickWentLive(slug: string, s: KickStatus, atStartup: boolean): void {
  const cfg = store.kickChannel(slug);
  if (!cfg) return;
  if (cfg.server && !atStartup) serverLink.reportLive({ platform: 'kick', login: slug, displayName: s.displayName, title: s.title, game: s.game, viewers: s.viewers });
  if (cfg.notify && !atStartup && Notification.isSupported()) {
    const n = new Notification({
      title: tr`${s.displayName} ist live auf Kick`,
      body: [s.title, s.game].filter(Boolean).join(' · ') || tr('Jetzt reinschauen'),
      icon: iconPath(),
    });
    n.on('click', () => {
      showWindow();
      openKick(slug, false);
    });
    n.show();
  }
  if (cfg.autoOpen) openKick(slug, true);
}

function openKick(slug: string, auto: boolean): void {
  win?.webContents.send('open-channel', { login: slug, platform: 'kick', auto, muted: auto && store.config.settings.muteAutoOpened, mode: 'viewer' });
}

function onWentLive(s: ChannelStatus, atStartup: boolean): void {
  const cfg = store.channel(s.login);
  if (!cfg) return;
  if (cfg.server && !atStartup) serverLink.reportLive({ platform: 'twitch', login: s.login, displayName: s.displayName, title: s.title, game: s.game, viewers: s.viewers });
  if (cfg.notify && !atStartup && Notification.isSupported()) {
    const n = new Notification({
      title: tr`${s.displayName} ist live`,
      body: [s.title, s.game].filter(Boolean).join(' · ') || tr('Jetzt reinschauen'),
      icon: iconPath(),
    });
    n.on('click', () => {
      showWindow();
      openChannel(s.login, false);
    });
    n.show();
  }
  if (cfg.autoOpen) openChannel(s.login, true);
}

function openChannel(login: string, auto: boolean): void {
  const cfg = store.channel(login);
  win?.webContents.send('open-channel', {
    login,
    auto,
    muted: auto && store.config.settings.muteAutoOpened,
    mode: auto && cfg?.openAsMod && isModOn(login) ? 'mod' : 'viewer',
  });
}

// ---------- Zustand für die Oberfläche ----------

function view(cfg: { login: string; autoOpen: boolean; notify: boolean; openAsMod: boolean; server: boolean; fromFollows: boolean; fullPage?: boolean | null }) {
  return { ...cfg, status: statuses.get(cfg.login) ?? null };
}

function buildState() {
  const c = store.config;
  return {
    own: c.own ? view(c.own) : null,
    favorites: c.favorites.map(view),
    kick: c.kick.map((k) => ({ ...k, status: kickStatuses.get(k.login) ?? null })),
    kickAuth,
    kickExpired,
    server: { state: serverLink.state, message: serverLink.message },
    settings: c.settings,
    auth,
    lastCheck,
    lastError: lastError ?? kickError,
    checking,
    giveaways: detector.list(),
    mods: modChannels(),
    starred: starredList(),
    quickMessages: store.config.quickMessages,
    channelQuick: store.config.channelQuick,
    update: { state: updater.state, version: app.getVersion(), portable: updater.portable, supported: updater.supported },
    broadcaster: ownBroadcasterLogin(),
    systemLanguage: app.getLocale().toLowerCase().startsWith('de') ? 'de' : 'en',
    giveawayRules: store.config.giveawayRules,
    defaultRules: DEFAULT_RULES,
    chat: { connected: chat.connected, canSend: chat.canSend, authProblem: chat.authProblem },
    notifs: { ...notifs, unread: notifUnread(), seenAt: store.config.notifSeenAt },
    streaks: Object.fromEntries(streaks),
    languages: Object.fromEntries(languages),
  };
}

/**
 * Zustand ans Fenster schicken – höchstens etwa 6× pro Sekunde. Bei laufenden Giveaways kommt sonst pro
 * Chatzeile („!join“) ein kompletter Neuaufbau der Oberfläche, in aktiven Chats viele pro Sekunde.
 */
let pushTimer: NodeJS.Timeout | null = null;
let lastPush = 0;
function pushState(): void {
  if (pushTimer) return;
  pushTimer = setTimeout(() => {
    pushTimer = null;
    lastPush = Date.now();
    win?.webContents.send('state', buildState());
  }, Math.max(0, 150 - (Date.now() - lastPush)));
}

function saveAndPush(repoll: boolean): void {
  store.save();
  syncServer();
  pushState();
  updateTrayMenu();
  if (repoll) schedulePoll(300);
}

function updateSettings(patch: unknown): void {
  if (!patch || typeof patch !== 'object') return;
  const p = patch as Partial<Settings>;
  const s = store.config.settings;
  for (const key of ['closeToTray', 'startInTray', 'autostart', 'muteAutoOpened', 'bgLowQuality', 'closeTabWhenOffline', 'giveawayHelper', 'giveawayNotify', 'autoClaimPoints', 'syncFollows', 'followNotify', 'followAutoOpen', 'fullPage', 'singleAudio', 'showFavBar', 'raidPrompt', 'autoUpdate', 'twitchNotifs', 'twitchNotifPopup', 'dropsCheck', 'autoClaimDrops', 'dropsNotify', 'showStreaks', 'translateChat', 'translateIncoming', 'serverOn'] as const) {
    if (typeof p[key] === 'boolean') s[key] = p[key] as boolean;
  }
  if (p.language === 'auto' || p.language === 'de' || p.language === 'en') s.language = p.language;
  if (typeof p.pollSeconds === 'number') s.pollSeconds = clampPoll(p.pollSeconds);
  if (p.recordQuality === 'high' || p.recordQuality === 'medium' || p.recordQuality === 'low') s.recordQuality = p.recordQuality;
  if (typeof p.deeplKey === 'string') s.deeplKey = p.deeplKey.trim().slice(0, 100);
  if (typeof p.translateService === 'string' && /^(mymemory|deepl|libre|ollama|lmstudio|openai|anthropic)$/.test(p.translateService)) s.translateService = p.translateService;
  if (typeof p.translateUrl === 'string') s.translateUrl = p.translateUrl.trim().slice(0, 300);
  if (typeof p.translateKey === 'string') s.translateKey = p.translateKey.trim().slice(0, 300);
  if (typeof p.translateModel === 'string') s.translateModel = p.translateModel.trim().slice(0, 120);
  if (typeof p.translateInService === 'string' && /^(same|mymemory|deepl|libre|ollama|lmstudio|openai|anthropic)$/.test(p.translateInService)) s.translateInService = p.translateInService;
  if (typeof p.translateInUrl === 'string') s.translateInUrl = p.translateInUrl.trim().slice(0, 300);
  if (typeof p.translateInKey === 'string') s.translateInKey = p.translateInKey.trim().slice(0, 300);
  if (typeof p.translateInModel === 'string') s.translateInModel = p.translateInModel.trim().slice(0, 120);
  if (typeof p.serverUrl === 'string') s.serverUrl = p.serverUrl.trim().slice(0, 300);
  if (typeof p.serverPassword === 'string') s.serverPassword = p.serverPassword.trim().slice(0, 300);
  if (typeof p.translateTo === 'string' && /^(auto|[a-z]{2})$/.test(p.translateTo)) s.translateTo = p.translateTo;
  applyAutostart();
  if (p.syncFollows === true) void syncFollows();
  if (typeof p.autoUpdate === 'boolean') updater.setAuto(p.autoUpdate);
  if (typeof p.twitchNotifs === 'boolean') void refreshNotifs();
  if (typeof p.showStreaks === 'boolean') void refreshStreaks();
  syncChat();
  saveAndPush(typeof p.pollSeconds === 'number');
}

function updateChannel(login: unknown, patch: unknown): void {
  const cfg = typeof login === 'string' ? store.channel(login) : undefined;
  if (!cfg || !patch || typeof patch !== 'object') return;
  const p = patch as Record<string, unknown>;
  if (typeof p.autoOpen === 'boolean') cfg.autoOpen = p.autoOpen;
  if (typeof p.notify === 'boolean') cfg.notify = p.notify;
  if (typeof p.server === 'boolean') cfg.server = p.server;
  if (typeof p.openAsMod === 'boolean') cfg.openAsMod = p.openAsMod;
  if (typeof p.fullPage === 'boolean' || p.fullPage === null) cfg.fullPage = p.fullPage;
  saveAndPush(false);
  // Neu auf „automatisch zuschauen“ gestellt und der Kanal ist gerade live: sofort öffnen.
  if (p.autoOpen === true && statuses.get(cfg.login)?.live) openChannel(cfg.login, true);
}

function updateKick(slug: unknown, patch: unknown): void {
  const cfg = typeof slug === 'string' ? store.kickChannel(slug) : undefined;
  if (!cfg || !patch || typeof patch !== 'object') return;
  const p = patch as Record<string, unknown>;
  if (typeof p.autoOpen === 'boolean') cfg.autoOpen = p.autoOpen;
  if (typeof p.notify === 'boolean') cfg.notify = p.notify;
  if (typeof p.server === 'boolean') cfg.server = p.server;
  if (typeof p.fullPage === 'boolean' || p.fullPage === null) cfg.fullPage = p.fullPage;
  saveAndPush(false);
  if (p.autoOpen === true && kickStatuses.get(cfg.login)?.live) openKick(cfg.login, true);
}

/** Nachfragen nacheinander zeigen, nie zwei gleichzeitig */
let quickAsk: Promise<void> = Promise.resolve();

/** Fragt im Kanalwache-Fenster nach, ob die Schnellnachrichten vom Server übernommen werden sollen */
async function confirmRemoteQuick(list: QuickMessage[]): Promise<void> {
  if (JSON.stringify(list) === JSON.stringify(store.config.quickMessages)) return;
  const lines = list.slice(0, 20).map((q) => `${q.label}  →  ${q.text.length > 80 ? `${q.text.slice(0, 80)}…` : q.text}`);
  const options: Electron.MessageBoxOptions = {
    type: 'question',
    title: 'Kanalwache',
    message: tr('Der Simulat-Streamer möchte deine Schnellnachrichten ändern'),
    detail: `${tr('Diese Texte gehen beim Klick mit deinem Account in den Chat. Nur übernehmen, wenn du das gerade selbst im Server geändert hast.')}\n\n${lines.length ? lines.join('\n') : tr('(alle Schnellnachrichten entfernen)')}`,
    buttons: [tr('Ablehnen'), tr('Übernehmen')],
    defaultId: 0,
    cancelId: 0,
    noLink: true,
  };
  const visible = !!win && win.isVisible() && !win.isMinimized();
  const r = visible && win ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options);
  if (r.response === 1) store.config.quickMessages = list;
  // In beiden Fällen den gültigen Stand zurück an den Server
  saveAndPush(false);
}

/** Änderungen aus dem Simulat-Streamer (Dienste → Kanalwache) übernehmen, wie aus dem Einstellungsfenster */
function applyRemoteSettings(werte: unknown): void {
  const c = readRemoteChanges(store.config, werte);
  if (c.rules) {
    store.config.giveawayRules = c.rules;
    compiledRules = null;
  }
  // Schnellnachrichten gehen mit deinem Account in den Chat – vom Server nur nach Bestätigung übernehmen
  if (c.quickMessages && JSON.stringify(c.quickMessages) !== JSON.stringify(store.config.quickMessages)) {
    const list = c.quickMessages;
    quickAsk = quickAsk.then(() => confirmRemoteQuick(list)).catch(() => {});
  }
  for (const { kick: isKick, login, patch } of c.channels) (isKick ? updateKick : updateChannel)(login, patch);
  if (Object.keys(c.settings).length) updateSettings(c.settings);
  else saveAndPush(false);
}

async function addKick(input: unknown): Promise<{ ok: boolean; error?: string }> {
  const typed = typeof input === 'string' ? normalizeKickSlug(input) : null;
  if (!typed) return { ok: false, error: tr('Das sieht nicht nach einem Kick-Kanalnamen aus.') };
  if (store.kickChannel(typed)) return { ok: false, error: tr('Der Kanal ist schon in der Liste.') };
  const r = await kick.resolve(typed);
  if (r.exists === false) return { ok: false, error: tr('Diesen Kanal gibt es bei Kick nicht.') };
  if (store.kickChannel(r.slug)) return { ok: false, error: tr('Der Kanal ist schon in der Liste.') };
  store.config.kick.push({ login: r.slug, autoOpen: true, notify: true, openAsMod: false, server: false, fromFollows: false });
  saveAndPush(true);
  return { ok: true };
}

/**
 * Anmeldung über den externen Browser: Du meldest dich in deinem normalen Browser an (dort klappt auch
 * „Mit Google anmelden“) und kopierst den Anmelde-Cookie in Kanalwache. Kanalwache prüft ihn und legt ihn
 * in seiner eigenen Sitzung ab – danach bist du in Kanalwache genauso angemeldet.
 */
/** Den kopierten Anmelde-Wert nicht in der Zwischenablage liegen lassen */
function forgetClipboard(value: string): void {
  void Promise.resolve()
    .then(() => clipboard.readText())
    .then((text) => { if (String(text).includes(value)) clipboard.clear(); })
    .catch(() => {});
}

async function importLogin(platform: unknown, raw: unknown): Promise<{ ok: boolean; error?: string; user?: string; unverified?: boolean }> {
  const value = typeof raw === 'string' ? raw.trim().replace(/^["']|["']$/g, '').replace(/^(session_token|auth-token)\s*[=:]\s*/i, '') : '';
  if (!value || /\s/.test(value) || value.length > 4096) return { ok: false, error: tr('Bitte nur den Wert des Cookies einfügen.') };
  const ses = session.fromPartition(PARTITION);
  const expirationDate = Math.floor(Date.now() / 1000) + 180 * 24 * 3600;

  if (platform === 'twitch') {
    // Token bei Twitch prüfen und den Benutzernamen holen
    let info: { login?: string; user_id?: string } | null = null;
    try {
      const res = await net.fetch('https://id.twitch.tv/oauth2/validate', { headers: { Authorization: `OAuth ${value}` } });
      if (res.status === 401) return { ok: false, error: tr('Twitch nimmt diesen Wert nicht an – richtigen Cookie (auth-token) kopiert?') };
      if (!res.ok) return { ok: false, error: tr`Twitch antwortet mit HTTP ${res.status}` };
      info = (await res.json()) as { login?: string; user_id?: string };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
    const login = (info?.login ?? '').toLowerCase();
    if (!login) return { ok: false, error: tr('Twitch nimmt diesen Wert nicht an – richtigen Cookie (auth-token) kopiert?') };
    const base = { url: 'https://www.twitch.tv', domain: '.twitch.tv', path: '/', secure: true, sameSite: 'no_restriction' as const, expirationDate };
    const twilight = { authToken: value, displayName: login, id: info?.user_id ?? '', login, roles: { isStaff: false }, version: 2 };
    for (const [name, v] of [['auth-token', value], ['login', login], ['name', login], ['persistent', `${info?.user_id ?? ''}%3A%3A${value}`], ['twilight-user', encodeURIComponent(JSON.stringify(twilight))]] as const) {
      await ses.cookies.set({ ...base, name, value: v }).catch(() => {});
    }
    forgetClipboard(value);
    await refreshAuth();
    return { ok: true, user: login };
  }

  if (platform === 'kick') {
    await ses.cookies.set({ url: 'https://kick.com', domain: '.kick.com', path: '/', name: 'session_token', value, secure: true, sameSite: 'lax', expirationDate }).catch(() => {});
    // Prüfen, ob Kick den Wert annimmt (Kicks Webseite schickt ihn als Bearer-Token)
    const check = await checkKickSession(value);
    if (check.result === 'invalid') {
      await ses.cookies.remove('https://kick.com/', 'session_token').catch(() => {});
      await refreshKickAuth(true);
      return { ok: false, error: tr('Kick nimmt diesen Wert nicht an – richtigen Cookie (session_token) kopiert?') };
    }
    kickCheckedValue = value;
    kickCheckedAt = Date.now();
    kickLastResult = check.result;
    forgetClipboard(value);
    await refreshKickAuth();
    // 'unknown': Prüfung war nicht möglich (z. B. Cloudflare) – ehrlich sagen statt Erfolg melden
    return { ok: true, user: check.user, unverified: check.result === 'unknown' };
  }
  return { ok: false, error: tr('Ungültige Anfrage.') };
}

/** Infos für Fehlerberichte – ohne Anmeldedaten, Kanäle oder Tokens */
function diagInfo(): Record<string, string> {
  const s = store.config.settings as unknown as Record<string, unknown>;
  const settings = Object.entries(s)
    // nur Schalter und Zahlen – keine Ordnerpfade oder Texte
    .filter(([, v]) => typeof v === 'boolean' || typeof v === 'number')
    .map(([k, v]) => `${k}=${v}`)
    .join(', ');
  return {
    version: app.getVersion(),
    build: updater.portable ? 'portable' : 'installiert',
    os: `${process.platform} ${process.getSystemVersion()} (${process.arch})`,
    electron: process.versions.electron ?? '',
    chrome: process.versions.chrome ?? '',
    language: currentLanguage(),
    twitch: auth.loggedIn ? 'angemeldet' : 'nicht angemeldet',
    kick: `${kickAuth ? 'angemeldet' : 'nicht angemeldet'}, ${store.config.kick.length} Kanäle`,
    channels: String(store.config.favorites.length),
    lastError: lastError ?? kickError ?? '–',
    settings,
  };
}

function registerIpc(): void {
  ipcMain.handle('diag-info', () => diagInfo());
  ipcMain.handle('copy-text', (_e, text: unknown) => { if (typeof text === 'string') clipboard.writeText(text); });
  ipcMain.handle('import-login', (_e, platform: unknown, value: unknown) => importLogin(platform, value));

  ipcMain.handle('get-state', () => buildState());

  ipcMain.handle('add-channel', async (_e, input: unknown) => {
    // Eine kick.com-Adresse im Twitch-Feld landet bei den Kick-Kanälen
    if (typeof input === 'string' && isKickInput(input)) return addKick(input.replace(/^kick:/i, ''));
    const login = typeof input === 'string' ? normalizeLogin(input) : null;
    if (!login) return { ok: false, error: tr('Das sieht nicht nach einem Twitch-Kanalnamen aus.') };
    if (store.config.own?.login === login) return { ok: false, error: tr('Das ist schon dein eigener Kanal.') };
    if (store.config.favorites.some((f) => f.login === login)) return { ok: false, error: tr('Der Kanal ist schon in der Liste.') };
    store.config.favorites.push({ login, autoOpen: true, notify: true, openAsMod: false, server: false, fromFollows: false });
    store.config.ignoredFollows = store.config.ignoredFollows.filter((l) => l !== login);
    saveAndPush(true);
    return { ok: true };
  });

  ipcMain.handle('kick-add', (_e, input: unknown) => addKick(input));

  ipcMain.handle('kick-remove', (_e, slug: unknown) => {
    store.config.kick = store.config.kick.filter((k) => k.login !== slug);
    if (typeof slug === 'string') kickStatuses.delete(slug);
    saveAndPush(false);
  });

  ipcMain.handle('kick-update', (_e, slug: unknown, patch: unknown) => updateKick(slug, patch));

  ipcMain.handle('kick-move', (_e, slug: unknown, dir: unknown) => {
    const list = store.config.kick;
    const i = list.findIndex((k) => k.login === slug);
    const j = i + (dir === -1 ? -1 : 1);
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    saveAndPush(false);
  });

  // Kick-Anmeldung komplett zurücksetzen: alle Daten von kick.com (Cookies, Speicher, Cache) und die
  // Google-Anmeldedaten in Kanalwache – sonst hängt ein abgebrochenes „Mit Google anmelden“ fest.
  ipcMain.handle('kick-logout', async () => {
    const ses = session.fromPartition(PARTITION);
    // offene Anmelde-Fenster (Kick/Google) schließen
    for (const w of BrowserWindow.getAllWindows()) {
      if (w === win || w.isDestroyed()) continue;
      const u = w.webContents.getURL();
      if (GOOGLE_AUTH_RE.test(u) || KICK_URL_RE.test(u) || /google\./i.test(u)) w.destroy();
    }
    for (const origin of ['https://kick.com', 'https://www.kick.com', 'https://player.kick.com', 'https://id.kick.com', 'https://accounts.google.com', 'https://accounts.google.de']) {
      await ses.clearStorageData({ origin }).catch(() => {});
    }
    const cookies = await ses.cookies.get({}).catch(() => [] as Electron.Cookie[]);
    for (const c of cookies) {
      const host = (c.domain ?? '').replace(/^\./, '');
      if (!/(^|\.)kick\.com$/i.test(host) && !/(^|\.)google\.[a-z.]+$/i.test(host)) continue;
      await ses.cookies.remove(`https://${host}${c.path ?? '/'}`, c.name).catch(() => {});
    }
    await ses.cookies.flushStore().catch(() => {});
    await refreshKickAuth();
  });

  ipcMain.handle('get-follows', async (_e, force: unknown) => {
    try {
      const list = await loadFollows(force === true);
      return { ok: true, list };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  });

  ipcMain.handle('import-follows', async (_e, logins: unknown, opts: unknown) => {
    if (!Array.isArray(logins)) return { ok: false, error: tr('Ungültige Anfrage.') };
    const o = (opts && typeof opts === 'object' ? opts : {}) as Record<string, unknown>;
    const s = store.config.settings;
    s.followNotify = o.notify !== false;
    s.followAutoOpen = o.autoOpen === true;
    s.syncFollows = o.sync === true;
    let follows: FollowedChannel[] = [];
    try {
      follows = await loadFollows(false);
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
    const followed = new Set(follows.map((f) => f.login));
    const chosen = new Set(logins.filter((l): l is string => typeof l === 'string' && followed.has(l)));
    const added = addFollowed([...chosen]);
    // Nicht ausgewählte merken, damit der Abgleich sie nicht doch hinzufügt
    const inList = new Set(store.allLogins());
    const ignored = new Set(store.config.ignoredFollows.filter((l) => !chosen.has(l)));
    for (const f of follows) if (!chosen.has(f.login) && !inList.has(f.login)) ignored.add(f.login);
    store.config.ignoredFollows = [...ignored];
    syncChat();
    saveAndPush(true);
    return { ok: true, added };
  });

  ipcMain.handle('remove-channel', (_e, login: unknown) => {
    const removed = store.config.favorites.find((f) => f.login === login);
    if (removed?.fromFollows && !store.config.ignoredFollows.includes(removed.login)) store.config.ignoredFollows.push(removed.login);
    store.config.favorites = store.config.favorites.filter((f) => f.login !== login);
    syncChat();
    saveAndPush(false);
  });

  ipcMain.handle('update-channel', (_e, login: unknown, patch: unknown) => updateChannel(login, patch));

  ipcMain.handle('set-starred', (_e, list: unknown) => {
    if (!Array.isArray(list)) return;
    const have = new Set(store.allLogins());
    store.config.starred = [...new Set(list.map((x) => (typeof x === 'string' ? normalizeLogin(x) : null)).filter((x): x is string => !!x && have.has(x)))];
    saveAndPush(false);
  });

  ipcMain.handle('move-channel', (_e, login: unknown, dir: unknown) => {
    const list = store.config.favorites;
    const i = list.findIndex((f) => f.login === login);
    const j = i + (dir === -1 ? -1 : 1);
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    saveAndPush(false);
  });

  ipcMain.handle('set-own', (_e, input: unknown) => {
    if (input === null || input === '') {
      store.config.own = null;
      saveAndPush(false);
      return { ok: true };
    }
    const login = typeof input === 'string' ? normalizeLogin(input) : null;
    if (!login) return { ok: false, error: tr('Das sieht nicht nach einem Twitch-Kanalnamen aus.') };
    store.config.favorites = store.config.favorites.filter((f) => f.login !== login);
    store.config.own = { login, autoOpen: false, notify: false, openAsMod: false, server: false, fromFollows: false };
    saveAndPush(true);
    return { ok: true };
  });

  // Neue Sprache übernehmen: Fenster in der eingestellten Sprache neu laden
  ipcMain.handle('apply-language', () => {
    if (recordings.count) return false;
    setLanguage(store.config.settings.language, app.getLocale());
    updateTrayMenu();
    loadPage();
    return true;
  });

  ipcMain.handle('update-settings', (_e, patch: unknown) => updateSettings(patch));

  ipcMain.handle('giveaway-join', (_e, id: unknown, entry: unknown) => {
    if (typeof id !== 'string' || typeof entry !== 'string') return { ok: false, error: tr('Ungültige Anfrage.') };
    return joinGiveaway(id, entry);
  });

  ipcMain.handle('set-giveaway-rules', (_e, raw: unknown) => {
    store.config.giveawayRules = sanitizeRules(raw);
    compiledRules = null;
    saveAndPush(false);
    return store.config.giveawayRules;
  });

  ipcMain.handle('test-giveaway-message', (_e, text: unknown, privileged: unknown) => {
    const t = typeof text === 'string' ? text.slice(0, 500).trim() : '';
    const r = rules();
    const me = auth.user?.toLowerCase() ?? null;
    if (!t) return null;
    if (privileged) return { privileged: true, me, ...analyzeAnnouncement(t, r, me) };
    const token = t.split(/\s+/)[0].toLowerCase();
    return {
      privileged: false,
      me,
      entryCommand: r.entry.has(token) && !r.ignore.has(token) && ENTRY_RE.test(t) ? token : null,
      ignored: r.ignore.has(token),
      crowdMinUsers: r.crowdMinUsers,
    };
  });

  ipcMain.handle('giveaway-dismiss', (_e, id: unknown) => {
    if (typeof id === 'string') detector.dismiss(id);
  });

  ipcMain.handle('check-now', () => schedulePoll(0));

  ipcMain.handle('logout', async () => {
    const ses = session.fromPartition(PARTITION);
    // Kick-Anmeldung soll die Twitch-Abmeldung überstehen: Kick-Cookies merken und danach zurückschreiben
    const kickCookies = await ses.cookies.get({ url: 'https://kick.com' }).catch(() => [] as Electron.Cookie[]);
    await ses.clearStorageData();
    for (const c of kickCookies) {
      const host = (c.domain ?? 'kick.com').replace(/^\./, '');
      await ses.cookies.set({
        url: `https://${host}${c.path ?? '/'}`,
        name: c.name,
        value: c.value,
        domain: c.hostOnly ? undefined : c.domain,
        path: c.path,
        secure: c.secure,
        httpOnly: c.httpOnly,
        expirationDate: c.expirationDate,
        sameSite: c.sameSite,
      }).catch(() => {});
    }
    await refreshAuth();
    await refreshKickAuth();
  });

  // Aufnahmen – nur in Kanälen, in denen du Moderator bist
  ipcMain.handle('rec-source-id', (e, wcId: unknown, login: unknown) => {
    if (typeof login !== 'string' || !isModOn(login)) throw new Error(tr('Aufnehmen geht nur in Kanälen, in denen du Mod bist.'));
    const wc = typeof wcId === 'number' ? webContents.fromId(wcId) : undefined;
    if (!wc || wc.getType() !== 'webview') throw new Error(tr('Player nicht gefunden.'));
    return wc.getMediaSourceId(e.sender);
  });

  ipcMain.handle('rec-start', (_e, login: unknown, ext: unknown) => {
    if (typeof login !== 'string' || !isModOn(login)) return { ok: false, error: tr('Aufnehmen geht nur in Kanälen, in denen du Mod bist.') };
    try {
      const r = recordings.start(recordDir(), login, ext === 'webm' ? 'webm' : 'mp4');
      return { ok: true, ...r };
    } catch (err) {
      return { ok: false, error: tr`Datei konnte nicht angelegt werden: ${err instanceof Error ? err.message : err}` };
    }
  });

  ipcMain.handle('rec-chunk', (_e, id: unknown, data: unknown) => {
    if (typeof id !== 'string' || !(data instanceof ArrayBuffer || data instanceof Uint8Array)) return -1;
    return recordings.write(id, data);
  });

  ipcMain.handle('rec-stop', (_e, id: unknown) => (typeof id === 'string' ? recordings.stop(id) : null));

  ipcMain.handle('rec-all-stopped', async () => {
    await recordings.closeAll();
    if (quitAfterRecordings) app.quit();
  });

  ipcMain.handle('rec-dir', () => recordDir());

  ipcMain.handle('rec-choose-dir', async () => {
    if (!win) return null;
    const r = await dialog.showOpenDialog(win, {
      title: tr('Ordner für Aufnahmen wählen'),
      defaultPath: recordDir(),
      properties: ['openDirectory', 'createDirectory'],
    });
    if (r.canceled || !r.filePaths[0]) return null;
    store.config.settings.recordDir = r.filePaths[0];
    saveAndPush(false);
    return r.filePaths[0];
  });

  ipcMain.handle('rec-open-dir', async () => {
    const dir = recordDir();
    try {
      require('node:fs').mkdirSync(dir, { recursive: true });
    } catch {
      /* egal */
    }
    await shell.openPath(dir);
  });

  ipcMain.handle('rec-show-file', (_e, file: unknown) => {
    if (typeof file === 'string' && file.startsWith(recordDir())) shell.showItemInFolder(file);
  });

  ipcMain.handle('raid-notify', (_e, source: unknown, target: unknown) => {
    if (typeof source !== 'string' || typeof target !== 'string' || !Notification.isSupported()) return;
    if (win?.isVisible() && win.isFocused()) return;
    const from = statuses.get(source)?.displayName ?? source;
    const n = new Notification({
      title: tr`⚔ ${from} raidet ${target}`,
      body: tr('Klicken, um mitzuraiden oder abzulehnen.'),
      icon: iconPath(),
      timeoutType: 'never',
    });
    n.on('click', () => showWindow());
    n.show();
  });

  ipcMain.handle('update-check', () => updater.check(true));
  ipcMain.handle('update-download', () => updater.download());
  ipcMain.handle('update-install', () => updater.installNow());
  ipcMain.handle('update-notes', () => updater.openReleaseNotes());

  ipcMain.handle('set-open-channels', (_e, list: unknown) => {
    if (!Array.isArray(list)) return;
    openTabChannels = new Set(list.map((x) => (typeof x === 'string' ? normalizeLogin(x) : null)).filter((x): x is string => !!x));
    syncChat();
  });

  ipcMain.handle('chat-send', (_e, channel: unknown, text: unknown) => sendChat(channel, text));

  ipcMain.handle('set-quick-messages', (_e, list: unknown) => {
    store.config.quickMessages = sanitizeQuickMessages(list);
    saveAndPush(false);
    return store.config.quickMessages;
  });

  // Eigene Schnellnachrichten eines Kanals (leer und ohne Ausblenden = Eintrag entfernen)
  ipcMain.handle('set-channel-quick', (_e, login: unknown, data: unknown) => {
    const l = typeof login === 'string' ? normalizeLogin(login) : null;
    if (!l) return null;
    const q = sanitizeChannelQuick(data);
    if (q) store.config.channelQuick[l] = q;
    else delete store.config.channelQuick[l];
    saveAndPush(false);
    return store.config.channelQuick[l] ?? null;
  });

  ipcMain.handle('drops-notify', (_e, title: unknown, body: unknown) => {
    if (typeof title !== 'string' || typeof body !== 'string' || !store.config.settings.dropsNotify || !Notification.isSupported()) return;
    const n = new Notification({ title: title.slice(0, 120), body: body.slice(0, 300), icon: iconPath() });
    n.on('click', () => {
      showWindow();
      win?.webContents.send('shortcut', 'drops');
    });
    n.show();
  });

  ipcMain.handle('translate', async (_e, text: unknown, from: unknown, to: unknown, detect: unknown, kind: unknown) => {
    if (typeof text !== 'string' || typeof from !== 'string' || typeof to !== 'string' || !/^[a-z]{2}$/.test(from) || !/^[a-z]{2}$/.test(to)) return { ok: false, error: tr('Ungültig.') };
    const s = store.config.settings;
    // Chat (eingehend) hat einen eigenen Dienst – außer er steht auf „wie bei der Eingabe“
    const own = kind === 'in' && s.translateInService !== 'same';
    const service = (own ? s.translateInService : s.translateService) as TranslateService;
    const key = own ? s.translateInKey : s.translateKey;
    return translateText(text.slice(0, 500), from, to, {
      service,
      key: service === 'deepl' ? key || s.deeplKey : key,
      url: own ? s.translateInUrl : s.translateUrl,
      model: own ? s.translateInModel : s.translateModel,
    }, detect === true);
  });
  ipcMain.handle('channel-language', async (_e, login: unknown) => {
    if (typeof login !== 'string' || !/^[a-z0-9_]{2,25}$/.test(login) || !authToken) return null;
    if (languages.has(login)) return languages.get(login);
    try {
      const m = await fetchLanguages(authToken, [login]);
      const l = m.get(login);
      if (l) { languages.set(login, l); pushState(); }
      return l ?? null;
    } catch { return null; }
  });

  ipcMain.handle('relation', async (_e, login: unknown) => {
    if (typeof login !== 'string' || !/^[a-z0-9_]{2,25}$/.test(login) || !authToken) return null;
    try {
      return await fetchRelation(authToken, login);
    } catch {
      return null;
    }
  });
  ipcMain.handle('set-follow', async (_e, id: unknown, follow: unknown) => {
    if (typeof id !== 'string' || !/^\d+$/.test(id) || typeof follow !== 'boolean' || !authToken) return { ok: false, fallback: true };
    return setFollow(authToken, id, follow);
  });

  ipcMain.handle('notifs-refresh', () => refreshNotifs());
  ipcMain.handle('notifs-seen', () => {
    const newest = Math.max(Date.now(), ...notifs.list.map((n) => n.at ?? 0));
    if (store.config.notifSeenAt < newest) {
      store.config.notifSeenAt = newest;
      store.save();
      pushState();
      updateTrayMenu();
    }
  });
  ipcMain.handle('notifs-open', (_e, id: unknown) => {
    const n = notifs.list.find((x) => x.id === id);
    if (n) openNotif(n);
  });

  ipcMain.handle('open-external', (_e, url: unknown) => {
    if (typeof url === 'string' && /^https:\/\//i.test(url)) void shell.openExternal(url);
  });
}
