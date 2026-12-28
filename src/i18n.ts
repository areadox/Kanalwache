/**
 * Zweisprachigkeit (Deutsch/Englisch) für den Hauptprozess: Meldungen, Infobereich, Menüs.
 * Der deutsche Text im Code ist zugleich der Schlüssel; fehlt eine Übersetzung, bleibt er deutsch.
 * Texte mit Werten: tr`{0} ist live` wird als tr`${name} ist live` geschrieben und hier mit {0}, {1} … nachgeschlagen.
 */
export type Language = 'auto' | 'de' | 'en';

let english = false;

/** systemLocale z. B. „de-DE“ – entscheidet bei „auto“: Deutsch auf deutschen Systemen, sonst Englisch. */
export function setLanguage(lang: Language, systemLocale: string): void {
  english = lang === 'en' || (lang === 'auto' && !systemLocale.toLowerCase().startsWith('de'));
}

export function currentLanguage(): 'de' | 'en' {
  return english ? 'en' : 'de';
}

/** Schreibweise für Zahlen und Uhrzeiten */
export function locale(): string {
  return english ? 'en-GB' : 'de-DE';
}

export function tr(text: string | TemplateStringsArray, ...values: unknown[]): string {
  const key = typeof text === 'string' ? text : text.reduce((s, part, i) => `${s}{${i - 1}}${part}`);
  const out = english ? EN[key] ?? key : key;
  return typeof text === 'string' ? out : out.replace(/\{(\d+)\}/g, (_m, i) => String(values[Number(i)]));
}

const EN: Record<string, string> = {
  'Ungültige Einstellung: {0}': 'Invalid setting: {0}',
  '{0} ist live auf Kick': '{0} is live on Kick',
  'Bitte nur den Wert des Cookies einfügen.': 'Please paste only the value of the cookie.',
  'Twitch nimmt diesen Wert nicht an – richtigen Cookie (auth-token) kopiert?': 'Twitch does not accept this value – did you copy the right cookie (auth-token)?',
  'Kick nimmt diesen Wert nicht an – richtigen Cookie (session_token) kopiert?': 'Kick does not accept this value – did you copy the right cookie (session_token)?',
  'Kick: {0}': 'Kick: {0}',
  'Das sieht nicht nach einem Kick-Kanalnamen aus.': 'That does not look like a Kick channel name.',
  'Diesen Kanal gibt es bei Kick nicht.': 'This channel does not exist on Kick.',
  'Kick antwortet nicht (Cloudflare-Prüfung)': 'Kick is not responding (Cloudflare check)',
  'Dafür musst du bei Twitch angemeldet sein.': 'You need to be logged in to Twitch for this.',
  '{0} neue{1} hinzugefügt': '{0} new followed {1} added',
  'r gefolgter Kanal': 'channel',
  ' gefolgte Kanäle': 'channels',
  '{0} entfolgte{1} entfernt': '{0} unfollowed {1} removed',
  'r Kanal': 'channel',
  ' Kanäle': 'channels',
  '🎁 Giveaway bei {0}': '🎁 Giveaway at {0}',
  'Teilnahme mit {0}{1}. Klicken zum Teilnehmen.': 'Enter with {0}{1}. Click to enter.',
  ' – angekündigt von {0}': ' – announced by {0}',
  'Giveaway bei {0} ist ausgelost': 'Giveaway at {0} has been drawn',
  'Gewonnen {0} {1} – diesmal leider nicht du.': 'Won by {1} – not you this time, sadly.',
  '🏆 Du hast bei {0} gewonnen!': '🏆 You won at {0}!',
  'Leere Nachricht.': 'Empty message.',
  'Befehle mit / oder . gehen über die Schnellleiste nicht – nur normale Nachrichten und !befehle.': 'Commands with / or . do not work from the quick bar – only normal messages and !commands.',
  'Zum Schreiben musst du bei Twitch angemeldet sein.': 'You need to be logged in to Twitch to write.',
  'Die letzte Nachricht wird noch gesendet.': 'The last message is still being sent.',
  'Nicht so schnell – kurz warten.': 'Not so fast – wait a moment.',
  'Twitch nimmt den Login für den Chat nicht an. In den Einstellungen ab- und wieder anmelden.': 'Twitch does not accept the login for chat. Log out and back in under Settings.',
  'Der Chat ist gerade nicht verbunden – gleich nochmal versuchen.': 'Chat is not connected right now – try again in a moment.',
  'Senden ging nicht – Chat noch nicht bereit.': 'Could not send – chat is not ready yet.',
  'In diesem Chat dürfen nur Follower schreiben.': 'Only followers may write in this chat.',
  'In diesem Chat dürfen nur Abonnenten schreiben.': 'Only subscribers may write in this chat.',
  'Der Chat ist im Emote-Modus.': 'Chat is in emote-only mode.',
  'Dieselbe Nachricht wurde gerade schon gesendet – kurz warten.': 'The same message was just sent – wait a moment.',
  'Slow-Mode – bitte kurz warten und nochmal.': 'Slow mode – please wait a moment and try again.',
  'Du bist in diesem Kanal gebannt.': 'You are banned in this channel.',
  'Du hast gerade einen Timeout in diesem Kanal.': 'You are currently timed out in this channel.',
  'Der Kanal verlangt eine bestätigte E-Mail oder Telefonnummer.': 'The channel requires a verified e-mail address or phone number.',
  'Twitch hat die Nachricht abgelehnt.': 'Twitch rejected the message.',
  'Das Giveaway ist schon vorbei.': 'The giveaway is already over.',
  'Nur Befehle wie „!join“ oder „!ticket 5“ sind erlaubt.': 'Only commands such as “!join” or “!ticket 5” are allowed.',
  'Zum Teilnehmen musst du bei Twitch angemeldet sein.': 'You need to be logged in to Twitch to enter.',
  'Twitch nimmt den Login für den Chat nicht an. Melde dich in den Einstellungen ab und wieder an.': 'Twitch does not accept the login for chat. Log out and back in under Settings.',
  'In diesem Kanal wird gerade schon gesendet.': 'Something is already being sent in this channel.',
  'Kanalwache läuft weiter': 'Kanalwache keeps running',
  'Die App wartet im Infobereich auf Live-Kanäle. Beenden über das Symbol unten rechts.': 'The app is waiting for live channels in the notification area. Quit via the icon at the bottom right.',
  'Rückgängig': 'Undo',
  'Wiederholen': 'Redo',
  'Ausschneiden': 'Cut',
  'Kopieren': 'Copy',
  'Einfügen': 'Paste',
  'Löschen': 'Delete',
  'Alles markieren': 'Select all',
  'Link im Browser öffnen': 'Open link in browser',
  'Link kopieren': 'Copy link',
  'Bild kopieren': 'Copy image',
  'Gerade live': 'Live now',
  '🎁 {0} offenes Giveaway': '🎁 {0} open giveaway',
  '🎁 {0} offene Giveaways': '🎁 {0} open giveaways',
  '🔔 {0} neue Twitch-Benachrichtigung': '🔔 {0} new Twitch notification',
  '🔔 {0} neue Twitch-Benachrichtigungen': '🔔 {0} new Twitch notifications',
  '⬆ Update auf {0} installieren': '⬆ Install update to {0}',
  'Kanalwache öffnen': 'Open Kanalwache',
  'Jetzt prüfen': 'Check now',
  'Beenden': 'Quit',
  'Kanalwache – {0} live': 'Kanalwache – {0} live',
  'Kanalwache – niemand live': 'Kanalwache – nobody live',
  '{0} ist live': '{0} is live',
  'Jetzt reinschauen': 'Tune in now',
  'Das sieht nicht nach einem Twitch-Kanalnamen aus.': 'That does not look like a Twitch channel name.',
  'Das ist schon dein eigener Kanal.': 'That is already your own channel.',
  'Der Kanal ist schon in der Liste.': 'The channel is already in the list.',
  'Ungültige Anfrage.': 'Invalid request.',
  'Aufnehmen geht nur in Kanälen, in denen du Mod bist.': 'Recording only works in channels where you are a mod.',
  'Player nicht gefunden.': 'Player not found.',
  'Datei konnte nicht angelegt werden: {0}': 'File could not be created: {0}',
  'Ordner für Aufnahmen wählen': 'Choose a folder for recordings',
  '⚔ {0} raidet {1}': '⚔ {0} is raiding {1}',
  'Klicken, um mitzuraiden oder abzulehnen.': 'Click to join the raid or decline.',
  'Ungültig.': 'Invalid.',
  'Twitch-Login abgelaufen – bitte ab- und wieder anmelden.': 'Twitch login expired – please log out and back in.',
  'Twitch-Login abgelaufen – bitte neu anmelden.': 'Twitch login expired – please log in again.',
  'Twitch antwortet mit HTTP {0}': 'Twitch responded with HTTP {0}',
  'Twitch stellt die Benachrichtigungen gerade nicht bereit.': 'Twitch is not providing notifications right now.',
  'Nicht angemeldet.': 'Not logged in.',
  '👋 Hallo': '👋 Hello',
  'Hallo {kanal} 👋': 'Hello {channel} 👋',
  '❤️ Danke': '❤️ Thanks',
  'Danke für den Stream, {kanal}! ❤️': 'Thanks for the stream, {channel}! ❤️',
  '{0}: kein Modell geladen – in {1} ein Modell laden oder den Modellnamen eintragen.': '{0}: no model loaded – load a model in {1} or enter the model name.',
  '{0} hat nichts zurückgegeben.': '{0} returned nothing.',
  '{0}: Schlüssel ungültig oder keine Berechtigung.': '{0}: key invalid or no permission.',
  '{0}: zu viele Anfragen – kurz warten.': '{0}: too many requests – wait a moment.',
  '{0} antwortet mit HTTP {1}{2}': '{0} responded with HTTP {1}{2}',
  'DeepL: kein Schlüssel eingetragen.': 'DeepL: no key entered.',
  'DeepL hat nichts zurückgegeben.': 'DeepL returned nothing.',
  'LibreTranslate hat nichts zurückgegeben.': 'LibreTranslate returned nothing.',
  'Ollama: kein Modell eingetragen (z. B. „llama3.1“).': 'Ollama: no model entered (e.g. “llama3.1”).',
  'Ollama hat nichts zurückgegeben.': 'Ollama returned nothing.',
  'Kein Modell eingetragen.': 'No model entered.',
  'Claude: kein API-Schlüssel eingetragen.': 'Claude: no API key entered.',
  'Claude: kein Modell eingetragen.': 'Claude: no model entered.',
  'Claude hat nichts zurückgegeben.': 'Claude returned nothing.',
  'Tageskontingent von MyMemory aufgebraucht – in den Einstellungen kannst du einen anderen Dienst wählen.': 'MyMemory\'s daily quota is used up – you can choose another service in the settings.',
  'Übersetzung fehlgeschlagen.': 'Translation failed.',
  'Keine Verbindung zu LM Studio ({0}). In LM Studio links „Developer“ öffnen, ein Modell laden und „Start Server“ einschalten.': 'No connection to LM Studio ({0}). In LM Studio open “Developer” on the left, load a model and switch on “Start Server”.',
  'Keine Verbindung zu Ollama ({0}) – läuft Ollama?': 'No connection to Ollama ({0}) – is Ollama running?',
  'Keine Verbindung zu {0} – läuft er?': 'No connection to {0} – is it running?',
  'dem Dienst': 'the service',
  'Kanalseite antwortet mit HTTP {0}': 'Channel page responded with HTTP {0}',
  'Twitch hat keine Follow-Liste geliefert.': 'Twitch did not return a follow list.',
  'Updates gibt es nur in der fertigen App (nicht beim Entwickeln).': 'Updates are only available in the packaged app (not during development).',
  'GitHub antwortet mit HTTP {0}': 'GitHub responded with HTTP {0}',
  'Keine Verbindung zu GitHub.': 'No connection to GitHub.',
  'Kein Release gefunden.': 'No release found.',
  'meldet 1 Kanal': 'reports 1 channel',
  'meldet {0} Kanäle': 'reports {0} channels',
  'Die Adresse ist ungültig.': 'The address is not valid.',
  'Bitte die Adresse des Servers eintragen.': 'Please enter the address of the server.',
  'Der Server antwortet nicht.': 'The server is not responding.',
  'Die Verbindung wurde getrennt.': 'The connection was closed.',
  'Der Server ist nicht erreichbar.': 'The server cannot be reached.',
  'Der Server verlangt das WebSocket-Passwort.': 'The server requires the WebSocket password.',
  'Das WebSocket-Passwort stimmt nicht.': 'The WebSocket password is wrong.',
  'Der Server hat die Verbindung abgelehnt.': 'The server refused the connection.',
  'Der Server nimmt die Meldung nicht an. Bitte den Simulat-Streamer aktualisieren.': 'The server does not accept the report. Please update Simulat-Streamer.',
};
