import { GiveawayRules, normalizeRuleItem, RULE_LIST_KEYS, RuleListKey, sanitizeRules } from './rules';
import { ChannelConfig, Config, QuickMessage, sanitizeQuickMessages, Settings } from './store';

/**
 * Einstellungen, die man im Simulat-Streamer ändern kann (Dienste → Kanalwache). Nur was hier steht, geht zum
 * Server, und nur das nimmt Kanalwache von dort an. Anmeldungen, Schlüssel, Passwörter, Adressen von Diensten,
 * der Aufnahme-Ordner und die Verbindung zum Server selbst bleiben in Kanalwache.
 */
interface Text { de: string; en: string }
interface Entry { id: string; name: Text | string }
type Matrix = Record<string, Record<string, boolean>>;

export interface RemoteField {
  id: string;
  name: Text;
  art: 'text' | 'mehrzeilig' | 'zahl' | 'schalter' | 'auswahl' | 'matrix' | 'geheim';
  wert?: string | number | boolean | Matrix;
  hilfe?: Text;
  min?: number;
  max?: number;
  einheit?: string;
  gesetzt?: boolean;
  optionen?: Entry[];
  zeilen?: Entry[];
  spalten?: Entry[];
}

export interface RemoteGroup {
  titel: Text;
  hilfe?: Text;
  felder: RemoteField[];
}

export interface RemoteChanges {
  settings: Partial<Settings>;
  rules: GiveawayRules | null;
  quickMessages: QuickMessage[] | null;
  /** nur geänderte Schalter je Kanal */
  channels: { kick: boolean; login: string; patch: Partial<Pick<ChannelConfig, 'autoOpen' | 'notify' | 'server'>> }[];
}

const t = (de: string, en: string): Text => ({ de, en });
const RISK = t(
  'Gegen Twitch-Regeln: Twitch verbietet in seinen Nutzungsbedingungen, den Dienst automatisiert zu nutzen. Gefährdet wäre dein Konto.',
  'Against Twitch rules: Twitch’s terms of service forbid automated use of the service. Your account would be at risk.',
);
const SERVICES: Entry[] = [
  { id: 'mymemory', name: t('MyMemory (kostenlos)', 'MyMemory (free)') },
  { id: 'deepl', name: 'DeepL' },
  { id: 'libre', name: 'LibreTranslate' },
  { id: 'lmstudio', name: t('Lokale KI (LM Studio)', 'Local AI (LM Studio)') },
  { id: 'ollama', name: t('Lokale KI (Ollama)', 'Local AI (Ollama)') },
  { id: 'openai', name: t('KI-API (OpenAI-kompatibel)', 'AI API (OpenAI-compatible)') },
  { id: 'anthropic', name: t('KI-API (Claude)', 'AI API (Claude)') },
];
const LANGUAGES: Entry[] = [
  { id: 'auto', name: t('Sprache des Kanals', 'Channel language') },
  { id: 'en', name: t('Englisch', 'English') },
  { id: 'es', name: t('Spanisch', 'Spanish') },
  { id: 'fr', name: t('Französisch', 'French') },
  { id: 'it', name: t('Italienisch', 'Italian') },
  { id: 'nl', name: t('Niederländisch', 'Dutch') },
  { id: 'pl', name: t('Polnisch', 'Polish') },
  { id: 'pt', name: t('Portugiesisch', 'Portuguese') },
  { id: 'tr', name: t('Türkisch', 'Turkish') },
  { id: 'ru', name: t('Russisch', 'Russian') },
  { id: 'ja', name: t('Japanisch', 'Japanese') },
];
const RULES: Record<RuleListKey, [Text, Text]> = {
  announceWords: [t('Giveaway-Wörter', 'Giveaway words'), t('Ein Eintrag je Zeile, * steht für beliebige Buchstaben. Schreibt Streamer, Mod oder Bot eins davon zusammen mit einem Befehl, gilt das als Giveaway-Start.', 'One entry per line, * stands for any letters. If the streamer, a mod or a bot writes one of these together with a command, it counts as a giveaway start.')],
  entryCommands: [t('Teilnahme-Befehle', 'Entry commands'), t('Ein Befehl je Zeile.', 'One command per line.')],
  ignoreCommands: [t('Ignorierte Befehle', 'Ignored commands'), t('Gelten nie als Teilnahme-Befehl.', 'Never count as an entry command.')],
  endWords: [t('Ende-Wörter', 'End words'), t('Beenden ein laufendes Giveaway im Kanal.', 'End a running giveaway in the channel.')],
  winWords: [t('Gewinner-Wörter', 'Winner words'), t('Zusammen mit deinem Namen lösen sie den Gewinner-Alarm aus.', 'Together with your name they trigger the winner alert.')],
  bots: [t('Bots', 'Bots'), t('Diese Accounts dürfen Giveaways ankündigen wie Streamer und Mods.', 'These accounts may announce giveaways like streamers and mods.')],
};
const COLUMNS: { id: 'autoOpen' | 'notify' | 'server'; name: Text }[] = [
  { id: 'autoOpen', name: t('automatisch zuschauen', 'watch automatically') },
  { id: 'notify', name: t('Windows-Meldung', 'Windows notification') },
  { id: 'server', name: t('hier melden', 'report here') },
];

export function remoteGroups(c: Config): RemoteGroup[] {
  const s = c.settings;
  const on = (id: keyof Settings, name: Text, hilfe?: Text): RemoteField => ({ id, name, art: 'schalter', wert: s[id] as boolean, hilfe });
  const pick = (id: keyof Settings, name: Text, optionen: Entry[], hilfe?: Text): RemoteField => ({ id, name, art: 'auswahl', wert: s[id] as string, optionen, hilfe });
  const model = (id: keyof Settings): RemoteField => ({ id, name: t('Modell', 'Model'), art: 'text', wert: s[id] as string, hilfe: t('Nur für KI-Dienste.', 'Only for AI services.') });
  const secret = (id: string, name: Text, gesetzt: boolean): RemoteField => ({ id, name, art: 'geheim', gesetzt });
  const rows = [...c.favorites.map((f) => ({ id: f.login, name: f.login, cfg: f })), ...c.kick.map((k) => ({ id: `kick:${k.login}`, name: `${k.login} (Kick)`, cfg: k }))];
  return [
    {
      titel: t('Kanäle', 'Channels'),
      hilfe: t('Kanäle fügst du in Kanalwache hinzu und entfernst sie dort.', 'Channels are added and removed in Kanalwache.'),
      felder: rows.length
        ? [{
            id: 'channels', name: t('Wenn ein Kanal live geht', 'When a channel goes live'), art: 'matrix',
            wert: Object.fromEntries(rows.map((r) => [r.id, { autoOpen: r.cfg.autoOpen, notify: r.cfg.notify, server: r.cfg.server }])),
            zeilen: rows.map(({ id, name }) => ({ id, name })), spalten: COLUMNS,
          }]
        : [],
    },
    {
      titel: t('Streams & Ton', 'Streams & sound'),
      felder: [
        on('singleAudio', t('Ton nur aus einem Tab', 'Sound from one tab only'), t('Nur der Stream, den du gerade ansiehst, ist zu hören.', 'Only the stream you are currently watching can be heard.')),
        on('muteAutoOpened', t('Automatisch geöffnete Streams stumm starten', 'Start automatically opened streams muted')),
        on('bgLowQuality', t('Streams im Hintergrund in niedriger Qualität', 'Background streams in low quality'), t('Spart Grafikkarte, Prozessor und Internet.', 'Saves graphics card, processor and internet.')),
        on('closeTabWhenOffline', t('Tabs schließen, wenn der Stream endet', 'Close tabs when the stream ends'), t('Nur für automatisch geöffnete Tabs.', 'Only for automatically opened tabs.')),
        on('fullPage', t('Ganze Twitch-Seite statt Player und Chat', 'Full Twitch page instead of player and chat')),
        on('showFavBar', t('Favoritenleiste unter den Tabs', 'Favorites bar below the tabs')),
        { id: 'pollSeconds', name: t('Live-Status prüfen alle', 'Check live status every'), art: 'zahl', wert: s.pollSeconds, min: 30, max: 900, einheit: 's' },
        pick('recordQuality', t('Qualität der Aufnahmen', 'Recording quality'), [
          { id: 'high', name: t('Hoch · 8 Mbit/s', 'High · 8 Mbit/s') },
          { id: 'medium', name: t('Mittel · 5 Mbit/s', 'Medium · 5 Mbit/s') },
          { id: 'low', name: t('Niedrig · 2,5 Mbit/s', 'Low · 2.5 Mbit/s') },
        ]),
      ],
    },
    {
      titel: t('Schnellnachrichten', 'Quick messages'),
      felder: [{
        id: 'quickMessages', name: t('Knöpfe unter dem Player', 'Buttons below the player'), art: 'mehrzeilig',
        wert: c.quickMessages.map((q) => `${q.label} | ${q.text}`).join('\n'),
        hilfe: t('Je Zeile: Beschriftung | Nachricht. {kanal} und {ich} werden ersetzt, höchstens 20 Stück.', 'Per line: label | message. {channel} and {me} are replaced, 20 at most.'),
      }],
    },
    {
      titel: t('Übersetzer', 'Translator'),
      hilfe: t('Adressen und Schlüssel der Dienste trägst du in Kanalwache ein.', 'Addresses and keys of the services are entered in Kanalwache.'),
      felder: [
        on('translateChat', t('Eingabe übersetzen', 'Translate input')),
        pick('translateTo', t('Übersetzen in', 'Translate to'), LANGUAGES),
        pick('translateService', t('Übersetzungsdienst für die Eingabe', 'Translation service for input'), SERVICES),
        model('translateModel'),
        secret('translateKey', t('Schlüssel für die Eingabe', 'Key for input'), !!(s.translateKey || s.deeplKey)),
        on('translateIncoming', t('Chat übersetzen', 'Translate chat'), t('Bis zu 20 Nachrichten pro Minute. Bei bezahlten Diensten auf die Kosten achten.', 'Up to 20 messages per minute. Mind the costs with paid services.')),
        pick('translateInService', t('Übersetzungsdienst für den Chat', 'Translation service for chat'), [{ id: 'same', name: t('Wie bei der Eingabe', 'Same as input') }, ...SERVICES]),
        model('translateInModel'),
        secret('translateInKey', t('Schlüssel für den Chat', 'Key for chat'), !!s.translateInKey),
      ],
    },
    {
      titel: t('Giveaways & Raids', 'Giveaways & Raids'),
      felder: [
        on('giveawayHelper', t('Giveaways erkennen', 'Detect giveaways'), t('Liest den Chat der Live-Kanäle mit und zeigt Giveaways mit Teilnehmen-Knopf.', 'Reads the chat of live channels and shows giveaways with a join button.')),
        on('giveawayNotify', t('Bei neuen Giveaways benachrichtigen', 'Notify about new giveaways')),
        on('raidPrompt', t('Bei Raids nachfragen', 'Ask on raids')),
      ],
    },
    {
      titel: t('Erkennungswörter für Giveaways', 'Giveaway detection words'),
      felder: [
        ...RULE_LIST_KEYS.map((key): RemoteField => ({ id: `rules.${key}`, name: RULES[key][0], art: 'mehrzeilig', wert: c.giveawayRules[key].join('\n'), hilfe: RULES[key][1] })),
        {
          id: 'rules.crowdMinUsers', name: t('Giveaway ohne Ankündigung ab', 'Giveaway without announcement from'), art: 'zahl', wert: c.giveawayRules.crowdMinUsers, min: 2, max: 20,
          hilfe: t('So viele Leute müssen innerhalb von 30 Sekunden denselben Befehl schreiben.', 'That many people have to write the same command within 30 seconds.'),
        },
      ],
    },
    {
      titel: t('Kanalpunkte & Drops', 'Channel points & Drops'),
      felder: [
        on('dropsCheck', t('Drop-Inventar prüfen', 'Check drop inventory')),
        on('dropsNotify', t('Windows-Meldung bei Drops', 'Windows notification for drops')),
        on('autoClaimPoints', t('Kanalpunkte-Bonus automatisch abholen', 'Claim channel points bonus automatically'), RISK),
        on('autoClaimDrops', t('Fertige Drops automatisch abholen', 'Claim finished drops automatically'), RISK),
      ],
    },
    {
      titel: t('Benachrichtigungen & Anzeige', 'Notifications & display'),
      felder: [
        on('twitchNotifs', t('Twitch-Benachrichtigungen abrufen', 'Fetch Twitch notifications')),
        on('twitchNotifPopup', t('Neue auch als Windows-Meldung', 'Show new ones as Windows notifications too')),
        on('showStreaks', t('Zuschauerserie anzeigen', 'Show watch streak')),
        on('syncFollows', t('Gefolgte Kanäle abgleichen', 'Sync followed channels'), t('Neue Follows kommen automatisch dazu, entfolgte fallen raus.', 'New follows are added automatically, unfollowed ones are removed.')),
      ],
    },
    {
      titel: t('Programm', 'Program'),
      felder: [
        pick('language', t('Sprache', 'Language'), [{ id: 'auto', name: t('Automatisch (wie Windows)', 'Automatic (like Windows)') }, { id: 'de', name: 'Deutsch' }, { id: 'en', name: 'English' }], t('Gilt nach dem nächsten Start von Kanalwache.', 'Applies after the next start of Kanalwache.')),
        on('closeToTray', t('Beim Schließen im Infobereich weiterlaufen', 'Keep running in the notification area when closed')),
        on('startInTray', t('Versteckt im Infobereich starten', 'Start hidden in the notification area')),
        on('autostart', t('Mit Windows starten', 'Start with Windows')),
        on('autoUpdate', t('Automatisch nach Updates suchen', 'Check for updates automatically')),
      ],
    },
  ];
}

/** Werte vom Server prüfen; wirft bei allem, was nicht in der gemeldeten Liste steht */
export function readRemoteChanges(c: Config, werte: unknown): RemoteChanges {
  const out: RemoteChanges = { settings: {}, rules: null, quickMessages: null, channels: [] };
  const fields = new Map(remoteGroups(c).flatMap((g) => g.felder).map((f) => [f.id, f]));
  const rules: Record<string, unknown> = {};
  for (const [id, v] of Object.entries(werte && typeof werte === 'object' ? werte : {})) {
    const f = fields.get(id);
    if (!f || f.art === 'geheim' || typeof v !== typeof f.wert) throw new Error(id);
    if (f.art === 'auswahl' && !f.optionen!.some((o) => o.id === v)) throw new Error(id);
    if (id === 'channels') {
      for (const [row, cells] of Object.entries(v as Matrix)) {
        if (!f.zeilen!.some((z) => z.id === row)) throw new Error(row);
        const kick = row.startsWith('kick:');
        const patch = Object.fromEntries(COLUMNS.filter((k) => typeof cells?.[k.id] === 'boolean').map((k) => [k.id, cells[k.id]]));
        out.channels.push({ kick, login: kick ? row.slice(5) : row, patch });
      }
    } else if (id === 'quickMessages') {
      out.quickMessages = sanitizeQuickMessages(String(v).split('\n').map((line) => {
        const i = line.indexOf('|');
        return i < 0 ? { text: line } : { label: line.slice(0, i), text: line.slice(i + 1) };
      }));
    } else if (id === 'rules.crowdMinUsers') {
      rules.crowdMinUsers = v;
    } else if (id.startsWith('rules.')) {
      const key = id.slice(6) as RuleListKey;
      const list = String(v).split('\n').map((x) => x.trim()).filter(Boolean);
      const bad = list.find((x) => normalizeRuleItem(key, x) === null);
      if (bad) throw new Error(bad);
      rules[key] = list;
    } else {
      (out.settings as Record<string, unknown>)[id] = v;
    }
  }
  if (Object.keys(rules).length) out.rules = sanitizeRules({ ...c.giveawayRules, ...rules });
  return out;
}
