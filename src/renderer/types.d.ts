interface ChannelStatus {
  login: string;
  displayName: string;
  avatar: string | null;
  live: boolean;
  title: string | null;
  game: string | null;
  viewers: number | null;
  startedAt: string | null;
  exists: boolean;
  /** Nur Kick: Vorschaubild des laufenden Streams */
  thumbnail?: string | null;
}

interface ChannelView {
  login: string;
  autoOpen: boolean;
  notify: boolean;
  openAsMod: boolean;
  /** Dem Simulat-Streamer melden, wenn der Kanal live geht */
  server: boolean;
  fromFollows: boolean;
  /** Ganze Seite statt Player und Chat nur für diesen Kanal (null/fehlt = wie in den Einstellungen) */
  fullPage?: boolean | null;
  status: ChannelStatus | null;
}

interface AppSettings {
  pollSeconds: number;
  closeToTray: boolean;
  startInTray: boolean;
  autostart: boolean;
  language: 'auto' | 'de' | 'en';
  muteAutoOpened: boolean;
  bgLowQuality: boolean;
  closeTabWhenOffline: boolean;
  giveawayHelper: boolean;
  giveawayNotify: boolean;
  autoClaimPoints: boolean;
  syncFollows: boolean;
  fullPage: boolean;
  singleAudio: boolean;
  showFavBar: boolean;
  raidPrompt: boolean;
  autoUpdate: boolean;
  recordDir: string;
  recordQuality: 'high' | 'medium' | 'low';
  followNotify: boolean;
  followAutoOpen: boolean;
  twitchNotifs: boolean;
  twitchNotifPopup: boolean;
  dropsCheck: boolean;
  autoClaimDrops: boolean;
  dropsNotify: boolean;
  showStreaks: boolean;
  translateChat: boolean;
  translateIncoming: boolean;
  translateTo: string;
  deeplKey: string;
  translateService: string;
  translateUrl: string;
  translateKey: string;
  translateModel: string;
  translateInService: string;
  translateInUrl: string;
  translateInKey: string;
  translateInModel: string;
  serverOn: boolean;
  serverUrl: string;
  serverPassword: string;
}

interface QuickMessage {
  label: string;
  text: string;
}

interface ChannelQuick {
  messages: QuickMessage[];
  hideGeneral: boolean;
}

interface FollowedChannel {
  login: string;
  displayName: string;
  avatar: string | null;
  live: boolean;
  followedAt: string | null;
}

interface GiveawayRules {
  announceWords: string[];
  entryCommands: string[];
  ignoreCommands: string[];
  endWords: string[];
  winWords: string[];
  bots: string[];
  crowdMinUsers: number;
}

type TestResult =
  | {
      privileged: true;
      me: string | null;
      start: string | null;
      end: boolean;
      win: boolean;
      noCommand: boolean;
      winners: string[];
      hits: { announce: string | null; end: string | null; win: string | null };
    }
  | { privileged: false; me: string | null; entryCommand: string | null; ignored: boolean; crowdMinUsers: number };

interface Giveaway {
  id: string;
  channel: string;
  entry: string;
  source: 'announcement' | 'crowd';
  sourceName: string | null;
  message: string | null;
  participants: number;
  detectedAt: number;
  lastActivity: number;
  state: 'open' | 'sending' | 'joined' | 'failed' | 'ended';
  error: string | null;
  won: boolean;
  joined: boolean;
  winners: string[];
  winnerMessage: string | null;
  winnerBy: string | null;
  winnerAt: number | null;
}

interface AppState {
  own: ChannelView | null;
  favorites: ChannelView[];
  /** Kick-Kanäle (login = Kanalname bei Kick) */
  kick: ChannelView[];
  /** Bei Kick angemeldet (Cookie vorhanden) */
  kickAuth: boolean;
  /** Kick-Sitzung abgelaufen – neu anmelden */
  kickExpired?: boolean;
  /** Verbindung zum Simulat-Streamer */
  server: { state: 'off' | 'connecting' | 'connected' | 'error'; message: string | null };
  settings: AppSettings;
  auth: { loggedIn: boolean; user: string | null };
  lastCheck: number | null;
  lastError: string | null;
  checking: boolean;
  giveaways: Giveaway[];
  chat: { connected: boolean; canSend: boolean; authProblem: boolean };
  giveawayRules: GiveawayRules;
  defaultRules: GiveawayRules;
  /** Kanäle, auf denen du Moderator bist */
  mods: string[];
  /** Favoriten in deiner Reihenfolge */
  starred: string[];
  quickMessages: QuickMessage[];
  /** Eigene Schnellnachrichten pro Kanal */
  channelQuick: Record<string, ChannelQuick>;
  /** Dein eigener Kanal, wenn du mit diesem Account angemeldet bist */
  broadcaster: string | null;
  /** Sprache, die „Automatisch“ ergibt */
  systemLanguage: 'de' | 'en';
  update: { state: UpdateState; version: string; portable: boolean; supported: boolean };
  streaks: Record<string, number>;
  languages: Record<string, string>;
  notifs: { list: TwitchNotification[]; error: string | null; loading: boolean; at: number | null; unread: number; seenAt: number };
}

interface ChannelRelation {
  login: string;
  id: string | null;
  following: boolean | null;
  subTier: string | null | undefined;
}

interface TwitchNotification {
  id: string;
  text: string;
  at: number | null;
  read: boolean;
  thumbnail: string | null;
  url: string | null;
  login: string | null;
  category: string | null;
}

type UpdateState =
  | { kind: 'idle'; checkedAt: number | null }
  | { kind: 'checking' }
  | { kind: 'none'; checkedAt: number }
  | { kind: 'available'; version: string; url: string; download: string | null; portable: boolean }
  | { kind: 'downloading'; version: string; percent: number }
  | { kind: 'ready'; version: string }
  | { kind: 'error'; message: string };

type ViewMode = 'viewer' | 'mod' | 'manager';

interface OpenRequest {
  login: string;
  platform?: 'kick';
  auto: boolean;
  muted: boolean;
  mode: ViewMode;
}

interface Result {
  ok: boolean;
  error?: string;
}

interface KanalwacheApi {
  getState(): Promise<AppState>;
  onState(cb: (s: AppState) => void): void;
  onOpenChannel(cb: (p: OpenRequest) => void): void;
  onChannelOffline(cb: (login: string) => void): void;
  addChannel(login: string): Promise<Result>;
  kickAdd(input: string): Promise<Result>;
  kickRemove(slug: string): Promise<void>;
  kickUpdate(slug: string, patch: Partial<Pick<ChannelView, 'autoOpen' | 'notify' | 'server' | 'fullPage'>>): Promise<void>;
  kickMove(slug: string, dir: -1 | 1): Promise<void>;
  kickLogout(): Promise<void>;
  importLogin(platform: 'twitch' | 'kick', value: string): Promise<{ ok: boolean; error?: string; user?: string; unverified?: boolean }>;
  diagInfo(): Promise<Record<string, string>>;
  copyText(text: string): Promise<void>;
  removeChannel(login: string): Promise<void>;
  updateChannel(login: string, patch: Partial<Pick<ChannelView, 'autoOpen' | 'notify' | 'server' | 'openAsMod' | 'fullPage'>>): Promise<void>;
  moveChannel(login: string, dir: -1 | 1): Promise<void>;
  setOwn(login: string | null): Promise<Result>;
  updateSettings(patch: Partial<AppSettings>): Promise<void>;
  checkNow(): Promise<void>;
  logout(): Promise<void>;
  openExternal(url: string): Promise<void>;
  notifsRefresh(): Promise<void>;
  relation(login: string): Promise<ChannelRelation | null>;
  translate(text: string, from: string, to: string, detect?: boolean, kind?: 'out' | 'in'): Promise<{ ok: boolean; text?: string; service?: string; error?: string }>;
  channelLanguage(login: string): Promise<string | null>;
  setFollow(id: string, follow: boolean): Promise<{ ok: boolean; fallback?: boolean; error?: string }>;
  dropsNotify(title: string, body: string): Promise<void>;
  notifsSeen(): Promise<void>;
  notifsOpen(id: string): Promise<void>;
  onShowGiveaways(cb: () => void): void;
  joinGiveaway(id: string, entry: string): Promise<Result>;
  dismissGiveaway(id: string): Promise<void>;
  setGiveawayRules(rules: GiveawayRules): Promise<GiveawayRules>;
  getFollows(force: boolean): Promise<{ ok: boolean; list?: FollowedChannel[]; error?: string }>;
  importFollows(logins: string[], opts: { notify: boolean; autoOpen: boolean; sync: boolean }): Promise<{ ok: boolean; added?: number; error?: string }>;
  onToast(cb: (msg: string) => void): void;
  recSourceId(wcId: number, login: string): Promise<string>;
  recStart(login: string, ext: 'mp4' | 'webm'): Promise<{ ok: boolean; id?: string; file?: string; error?: string }>;
  recChunk(id: string, data: ArrayBuffer): Promise<number>;
  recStop(id: string): Promise<{ file: string; bytes: number; error: string | null } | null>;
  recAllStopped(): Promise<void>;
  recDir(): Promise<string>;
  recChooseDir(): Promise<string | null>;
  recOpenDir(): Promise<void>;
  recShowFile(file: string): Promise<void>;
  onRecError(cb: (id: string, msg: string) => void): void;
  onStopAllRecordings(cb: () => void): void;
  onShortcut(cb: (name: string) => void): void;
  setOpenChannels(list: string[]): Promise<void>;
  /** Fenster in der eingestellten Sprache neu laden; false = geht gerade nicht (Aufnahme läuft) */
  applyLanguage(): Promise<boolean>;
  updateCheck(): Promise<void>;
  updateDownload(): Promise<void>;
  updateInstall(): Promise<void>;
  updateNotes(): Promise<void>;
  chatSend(channel: string, text: string): Promise<Result>;
  setQuickMessages(list: QuickMessage[]): Promise<QuickMessage[]>;
  setChannelQuick(login: string, data: ChannelQuick): Promise<ChannelQuick | null>;
  raidNotify(source: string, target: string): Promise<void>;
  onRaid(cb: (r: { source: string; target: string; guessed: boolean; text: string }) => void): void;
  setStarred(list: string[]): Promise<void>;
  testGiveawayMessage(text: string, privileged: boolean): Promise<TestResult | null>;
}

interface Window {
  kanalwache: KanalwacheApi;
}

/** Die Teile des Electron-<webview>, die die Oberfläche benutzt. */
interface WebviewEl extends HTMLElement {
  setAudioMuted(muted: boolean): void;
  isAudioMuted(): boolean;
  reload(): void;
  focus(): void;
  sendInputEvent(ev: { type: string; keyCode: string; modifiers?: string[] }): void;
  insertText(text: string): Promise<void>;
  canGoBack(): boolean;
  goBack(): void;
  getURL(): string;
  executeJavaScript(code: string, userGesture?: boolean): Promise<unknown>;
  loadURL(url: string): Promise<void>;
  insertCSS(css: string): Promise<string>;
  getWebContentsId(): number;
}
