# Kanalwache

🇩🇪 Deutsch · [🇬🇧 English](README.en.md)

> ⚠️ **Beta:** Kanalwache ist noch in der Beta. Es kann noch Fehler geben, und manches ändert sich von Version zu Version. Fehler bitte über **Einstellungen → Hilfe & Fehler melden** oder direkt unter [Issues](https://github.com/areadox/Kanalwache/issues) melden.

Ein eigener Twitch-Viewer für Windows: dein Kanal und deine Lieblingskanäle an einem Ort. Sobald einer live geht, meldet sich Kanalwache – und öffnet den Stream auf Wunsch automatisch mit deinem Twitch-Account, sodass du ganz normal als Zuschauer zählst, chatten kannst und Kanalpunkte sammelst.

> Die Oberfläche gibt es auf Deutsch und Englisch. Voreingestellt richtet sie sich nach Windows; umstellen geht unter **Einstellungen → Programm & Updates → Sprache / Language**.

## Funktionen

- **Mein Kanal** und **Lieblingskanäle** in der Seitenleiste, live zuerst (nach Zuschauerzahl sortiert), mit Spiel, Zuschauern und Laufzeit
- **Kanalliste verstellbar**: am rechten Rand der Liste ziehen macht sie breiter oder schmaler (Doppelklick: Standardbreite); der Pfeil oben neben „Kanalwache“ – oder ganz schmal ziehen – klappt sie auf die Kanalbilder ein. Breite und Zustand werden gemerkt.
- **Kanal-Einstellungen unter dem Kanal**: fährst du mit der Maus über einen Kanal, erscheinen seine Knöpfe (Glocke, Stern, Auge, ganze Seite, Mod-Ansicht, Reihenfolge, Entfernen) in einer eigenen Zeile darunter – Name und Spiel bleiben sichtbar. Eingeschaltete Glocke, Auge und Mod-Ansicht zeigt die Zeile als kleine Symbole an (bei schmaler Liste nur beim Drüberfahren).
- **Übersicht** mit Vorschaubildern aller Kanäle, die gerade live sind
- **Streams in Tabs** – nur Player und Chat nebeneinander (Chat-Breite verstellbar, Chat ausblendbar), mehrere Kanäle gleichzeitig; wahlweise die ganze Twitch-Seite
- **Einmal anmelden**, Login bleibt gespeichert
- Pro Kanal diese Schalter:
  - 🔔 **Benachrichtigen**, wenn der Kanal live geht (Klick auf die Benachrichtigung öffnet den Stream)
  - 👁 **Automatisch zuschauen**: Stream öffnet sich von selbst, wenn der Kanal live geht – auch beim Start der App, wenn er schon läuft
  - 🌐 **Ganze Twitch-Seite** nur für diesen Kanal statt Player und Chat – und mit einem weiteren Klick wieder zurück. Ein offener Tab des Kanals lädt beim Umschalten neu. Geht auch per Rechtsklick auf den Tab und bei Kick-Kanälen (ganze Kick-Seite).
- Automatisch geöffnete Streams starten stumm (abschaltbar) und schließen sich, wenn der Stream endet (abschaltbar)
- Läuft im **Infobereich** weiter, wenn das Fenster geschlossen wird; Tray-Menü zeigt, wer gerade live ist
- Optional **Autostart mit Windows** (startet versteckt im Infobereich)
- **Giveaway-Helfer**: erkennt Giveaways in deinen Lieblingskanälen und lässt dich mit einem Klick teilnehmen, mit selbst festlegbaren Erkennungswörtern (siehe unten)
- **Kanalpunkte**: zeigt den Kontostand und einen **Bonus abholen**-Knopf, sobald der Bonus bereitsteht (siehe unten)
- **Favoriten** ★ in einer eigenen Leiste unter den Tabs, mit Alt+1–9 und Alt+←/→ schnell durchschalten (siehe unten)
- **Gefolgte Kanäle übernehmen**: alle Kanäle, denen du folgst, mit einem Klick in die Liste – auf Wunsch laufend abgeglichen (siehe unten)
- **Kick**: Kick-Kanäle in einer eigenen Liste der Seitenleiste (Umschalter Twitch/Kick) – mit Live-Erkennung, Benachrichtigung, automatischem Zuschauen und Stream-Tab mit Player und Chat (siehe unten)
- **Clips**: Knopf **Clip** rechts in der zweiten Leiste (oder **Alt+X**) erstellt einen Clip vom laufenden Stream (siehe unten)
- **Aufnahme**: Streams als Video aufnehmen – nur in Kanälen, in denen du Mod bist (siehe unten)
- **Raids**: Raidet ein Kanal am Streamende, fragt Kanalwache mit einer Karte nach: mitraiden oder nicht (siehe unten)
- **Twitch-Startseite**: der Tab **Twitch** (oben neben *Drops*) zeigt twitch.tv selbst – mit Twitchs eigenen Empfehlungen, Kategorien und Suche. Klickst du dort einen Kanal an, öffnet er sich als Stream-Tab in Kanalwache, die Startseite bleibt stehen. Der Ton der Startseite ist stumm. Oben: Zurück, Startseite, Neu laden, im Browser öffnen.
- **Zuschauerserie**: 🔥 mit Zahl am Kanal = so viele Streams hast du dort in Folge geschaut (Twitchs „Watch Streak“). Wird alle 20 Minuten bei Twitch abgefragt; abschaltbar unter Einstellungen → *Zuschauerserie*. Twitch dokumentiert diese Angabe nicht – fehlt das 🔥, obwohl du eine Serie hast, liefert Twitch sie gerade nicht.
- **Drops**: zeigt dein Drop-Inventar, meldet fertige Drops und bietet einen **Drop abholen**-Knopf (siehe unten)
- **Twitch-Benachrichtigungen**: die Meldungen aus Twitchs Glocke direkt in Kanalwache (siehe unten)
- **Moderation**: erkennt, wo du Mod bist, und öffnet dort mit einem Klick Twitchs Mod-Ansicht – für deinen eigenen Kanal den Stream-Manager (siehe unten)

## Giveaway-Helfer

Solange einer deiner Lieblingskanäle live ist, liest Kanalwache dessen Chat mit (dein eigener Kanal wird nicht mitgelesen).

- **Erkennung**: Ein Giveaway gilt als gestartet, wenn der Streamer, ein Mod oder ein bekannter Bot (StreamElements, Nightbot, Moobot, Fossabot, …) eine Verlosung ankündigt und dabei einen Befehl wie `!join` nennt – oder wenn mehrere Zuschauer kurz hintereinander denselben Teilnahme-Befehl schreiben (`!join`, `!enter`, `!ticket`, `!gw`, `!mitmachen`, …). Befehle wie `!lurk` oder `!discord` lösen nichts aus.
- **Benachrichtigung** bei jedem neuen Giveaway; Klick öffnet den Tab *Giveaways*. Laufende Giveaways sind außerdem in der Seitenleiste (🎁 am Kanalbild), in der Übersicht und im Tray-Menü markiert.
- **Teilnehmen** schreibt den Befehl mit deinem Twitch-Account in den Chat. Der Befehl kann vorher angepasst werden (z. B. `!ticket 5`); erlaubt sind nur `!befehl` plus bis zu zwei kurze Wörter. Kanalwache wartet auf Twitchs Bestätigung und zeigt an, wenn die Nachricht abgelehnt wurde (z. B. Follower-only, Slow-Mode, Timeout).
- **Gewinner-Alarm**: Nennen Streamer, Mod oder Bot deinen Namen zusammen mit „Gewinner“, „gewonnen“, „congrats“ o. Ä., meldet sich Kanalwache sofort, holt das Fenster nach vorn und öffnet den Stream – damit du dich rechtzeitig im Chat meldest.
- **Gewinner anzeigen**: Sagen Streamer, Mod oder Bot den Gewinner im Chat an („Der Gewinner ist …“, „Congrats @…“, „… hat gewonnen“), steht er auf der Giveaway-Karte – samt der Ansage. Kanalwache gleicht die Namen mit den Leuten ab, die beim Giveaway mitgemacht haben, damit kein falsches Wort als Name durchgeht. Auch eine Ansage kurz nach dem Teilnahmeschluss wird noch zugeordnet. Hast du mitgemacht und jemand anderes gewinnt, gibt es eine leise Benachrichtigung. Giveaways mit Gewinner bleiben 2 Stunden im Bereich *Vorbei* stehen.
- Kanalwache nimmt **nie von selbst** teil – das bleibt deine Entscheidung, so wie es die Regeln der meisten Giveaways verlangen.

Ein- und ausschalten lässt sich der Helfer (und die Benachrichtigung) in den Einstellungen.

### Erkennungswörter selbst festlegen

Im Tab *Giveaways* (oder in den Einstellungen) über **Erkennungswörter bearbeiten** lassen sich alle Listen anpassen:

| Liste | Wirkung |
|---|---|
| Giveaway-Wörter | Schreibt Streamer, Mod oder Bot eins davon zusammen mit einem Befehl, startet ein Giveaway |
| Teilnahme-Befehle | Werden in Ankündigungen bevorzugt; schreiben viele Zuschauer einen davon, wird ein Giveaway auch ohne Ankündigung erkannt |
| Ignorierte Befehle | Gelten nie als Teilnahme-Befehl |
| Ende-Wörter | Beenden ein laufendes Giveaway |
| Gewinner-Wörter | Lösen zusammen mit deinem Namen den Gewinner-Alarm aus |
| Bots | Accounts, die wie Streamer und Mods Giveaways ankündigen dürfen |

Dazu die Zahl, ab wie vielen Leuten (innerhalb von 30 Sekunden) ein Giveaway ohne Ankündigung erkannt wird.

- Groß-/Kleinschreibung ist egal, es zählen nur ganze Wörter. Wortgruppen wie `free key` gehen auch.
- `*` steht für beliebige weitere Buchstaben: `verlos*` findet „verlost“, „Verlosung“, „verlosen“.
- Befehle gehen mit oder ohne `!`. Mehrere Einträge auf einmal mit Komma trennen; Rücktaste im leeren Feld entfernt den letzten Eintrag.
- **Standard** setzt eine Liste auf die mitgelieferten Werte zurück.
- Im Feld **Testen** eine echte Chat-Nachricht einfügen – Kanalwache zeigt sofort, was sie daraus erkennen würde, auch erkannte Gewinner-Namen.

**In der Leiste unter dem Stream:** Offene Giveaways aller Kanäle stehen auch in der Leiste über Ton und Chat-Befehlen – als Knopf „Giveaway: Kanal · !befehl“, der Kanal des aktuellen Tabs zuerst. Ein Klick schreibt den erkannten Befehl in den Chat dieses Kanals, du musst also nicht erst zur Giveaway-Übersicht. Ist ein Versuch schiefgegangen, hat der Knopf einen gelben Rand; Klick versucht es nochmal.

## Kanalpunkte

In jedem offenen Stream-Tab schaut Kanalwache alle 15 Sekunden nach, ob der Bonus bereitsteht. Ist er da, erscheint über der Schnellleiste (Ton, Chat-Befehle) eine **Abhol-Leiste** mit einem Knopf **Bonus: Kanalname** – ein Klick, fertig. Die Leiste zeigt in jedem Stream die Boni **aller** offenen Streams (der gerade angezeigte zuerst, die anderen etwas blasser), du musst also nicht durch die Tabs klicken. Die Leiste ist nur zu sehen, wenn es etwas abzuholen gibt. Der aktuelle Kontostand steht im Tab (🪙); wurde in dieser Sitzung schon ein Bonus abgeholt, ist die Zahl farbig, der Tooltip zeigt wie oft.

- Funktioniert nur, wenn du angemeldet bist. Der Bonus wird im Chat neben dem Player abgeholt – auch wenn der Chat ausgeblendet ist.
- Punkte gibt es nur für Streams, die in Kanalwache offen sind – am einfachsten mit dem Augen-Symbol (automatisch zuschauen). Dein eigener Kanal wird übersprungen.
- **Automatisch abholen** gibt es weiterhin (Einstellungen → *Kanalpunkte*), ist aber **standardmäßig aus** – und wurde beim Update auf 0.0.11 einmalig ausgeschaltet.
- **Warum aus?** Twitchs Nutzungsbedingungen verbieten, den Dienst „automatisiert“ zu nutzen („robot … or other automated means“). Automatisches Abholen von Bonus oder Drops fällt darunter. Bekannte Sperrwellen dafür gab es bisher nicht, erlaubt ist es trotzdem nicht – auf dem Spiel stünde dein Twitch-Konto. Der Abholen-Knopf (du klickst selbst) ist dagegen ganz normales Zuschauen.

### Kontostand und Belohnungen

Rechts in der zweiten Leiste steht dein **Kanalpunkte-Kontostand** im aktiven Kanal (🪙), ebenso im Tab. Belohnungen löst du über Twitchs eigenen Kanalpunkte-Knopf im Chat ein.

## Favoriten

Mit dem **Stern ☆** machst du einen Kanal zum Favoriten: in der Kanalliste beim Drüberfahren, per Rechtsklick auf einen Tab oder mit **Strg+D** im gerade offenen Stream. Favoriten haben in der Liste einen kleinen gelben Stern.

Alle Favoriten stehen in der **Favoritenleiste** – der zweiten Leiste direkt unter den Tabs –, nummeriert und mit Live-Punkt:

- **Klick** öffnet den Stream bzw. wechselt zum Tab, **Mittelklick** schließt den offenen Tab.
- **Ziehen** ändert die Reihenfolge (und damit die Nummern), **Rechtsklick**: nach links/rechts, Tab schließen, aus den Favoriten entfernen.
- **Alt+1 … Alt+9** springt direkt zum Favoriten Nr. 1–9 (öffnet ihn auch, wenn er offline ist).
- **Alt+→ / Alt+←** schaltet nur zwischen den Favoriten durch, die gerade live sind oder schon als Tab offen sind.
- Vorne steht, wie viele Favoriten gerade live sind.
- Ausblenden lässt sich die Leiste in den Einstellungen (*Favoritenleiste unter den Tabs anzeigen*).

Rechts in derselben Leiste stehen die Werkzeuge des aktiven Tabs (Zuschauer/Mod-Ansicht, Kanalpunkte-Kontostand, Chat ein/aus, Aufnehmen, neu laden, im Browser öffnen) – so bleibt die Tab-Leiste oben ganz für die Tabs frei. Bei schmalerem Fenster werden sie zu Symbolen.

## Drops

Nach der Anmeldung gibt es oben neben *Giveaways* den Tab **Drops**. Er zeigt Twitchs Drop-Inventar (twitch.tv/drops/inventory) mit dem Fortschritt deiner laufenden Kampagnen.

- Kanalwache prüft das Inventar im Hintergrund jede Minute (und lädt es alle 10 Minuten neu). Ist ein Drop fertig, steht die Zahl am Tab, oben in der Leiste steht, welcher es ist, und es kommt eine Meldung.
- Ist ein Drop fertig, erscheint in jedem offenen Stream über der Schnellleiste der Knopf **Drop abholen: …** – ein Klick holt ihn ab. Alternativ im Tab *Drops* mit Twitchs eigenem **Abholen**-Knopf.
- **Automatisch abholen** (Standard: aus, gegen Twitchs Regeln – siehe *Kanalpunkte*) klickt fertige Drops selbst ab.
- Fortschritt sammelst du wie auf Twitch: Stream eines Kanals mit aktiven Drops in Kanalwache schauen (angemeldet, Player läuft). Ob ein Spiel/Kampagne mit dem Konto verknüpft sein muss, siehst du im Inventar.
- Einstellungen → *Drops*: Prüfung, automatisches Abholen und Windows-Meldungen einzeln abschaltbar.

## Twitch-Benachrichtigungen

Nach der Anmeldung holt Kanalwache alle 2 Minuten die Benachrichtigungen deines Twitch-Kontos – dieselben, die auf twitch.tv unter der Glocke oben rechts stehen (Live-Meldungen, Clips, Abos, Hinweise von Twitch …).

- Die **Glocke** oben rechts neben der Tab-Liste (oder **Strg+B**) öffnet die Liste; die rote Zahl zeigt, wie viele neu sind. Neue sind farbig hinterlegt und haben einen Punkt – nach dem Öffnen gelten sie als gesehen.
- **Klick** auf eine Benachrichtigung: Geht es um einen Kanal, öffnet sich sein Stream in Kanalwache; alles andere (z. B. ein Clip) öffnet sich im Browser.
- Neue Benachrichtigungen stehen auch im Tray-Menü.
- Einstellungen → *Twitch-Benachrichtigungen*: Abruf ein/aus und, wenn du willst, neue zusätzlich als **Windows-Meldung** (standardmäßig aus, weil Kanalwache bei Live-Gängen schon selbst meldet).
- Twitch dokumentiert diese Schnittstelle nicht. Ändert Twitch etwas daran, steht in der Liste ein Hinweis – über **Auf twitch.tv** siehst du die Benachrichtigungen dann im Browser.

## Chat-Übersetzer

**Eingabe übersetzen:** Schreibst du auf Deutsch in einem Kanal, dessen Sprache bei Twitch nicht Deutsch ist (z. B. Englisch), übersetzt Kanalwache deine Nachricht beim Senden und schreibt die Übersetzung in den Chat. Darunter erscheint kurz „Übersetzt (EN): …“.

- **Chat übersetzen** (getrennt einschaltbar, Einstellungen → *Übersetzer*): Fremdsprachige Nachrichten der anderen bekommen klein darunter eine deutsche Übersetzung (🌐 …). Nur im gerade sichtbaren Stream und höchstens 20 Übersetzungen pro Minute – bei schnellem Chat werden nur die neuesten übersetzt, damit das Kontingent des Dienstes reicht. Befehle, Emotes und sehr kurze Nachrichten werden übersprungen. Pro Kanal schaltbar über **EN→DE** in der Schnellleiste.
- **DE→EN** in der Schnellleiste zeigt, dass der Übersetzer in diesem Kanal aktiv ist; ein Klick schaltet ihn für den Kanal aus (durchgestrichen) und wieder an. Bei deutschsprachigen Kanälen ist der Knopf ausgeblendet.
- Befehle (`!join`, `/me` …) werden nie übersetzt. Nachrichten aus dem Chat-Verlauf (↑) werden beim erneuten Senden ebenfalls übersetzt.
- Klappt die Übersetzung nicht, steht deine Nachricht wieder im Eingabefeld – nichts geht unübersetzt raus.
- Einstellungen → *Übersetzer*: zwei Bereiche – **Eingabe** (deine Nachrichten: an/aus, Zielsprache, Dienst) und **Chat** (Nachrichten der anderen: an/aus, Dienst oder „Wie bei der Eingabe“). So kannst du z. B. deine Eingabe mit einer KI übersetzen und den viel häufigeren Chat kostenlos oder lokal – wegen der Kosten. Jeder Bereich hat einen **Testen**-Knopf. Dienste:

  | Dienst | Was du brauchst |
  |---|---|
  | MyMemory (Standard) | nichts – kostenlos, aber begrenzt (einige tausend Zeichen am Tag) und eher wörtlich |
  | DeepL | API-Schlüssel von deepl.com („DeepL API Free“ ist kostenlos) |
  | LibreTranslate | Adresse deines eigenen Servers, ggf. Schlüssel |
  | Lokale KI – Ollama | [Ollama](https://ollama.com) auf deinem PC + Modellname (z. B. `llama3.1`) – nichts verlässt den Rechner |
  | **Lokale KI – LM Studio** | [LM Studio](https://lmstudio.ai) auf deinem PC: links „Developer“ → Modell laden → „Start Server“. Adresse und Modell können leer bleiben (Standard `http://127.0.0.1:1234/v1`, nimmt das geladene Modell) |
  | KI-API – OpenAI-kompatibel | Adresse, Schlüssel, Modell – OpenAI, OpenRouter, Groq, Mistral … |
  | KI-API – Claude (Anthropic) | API-Schlüssel aus der Claude Console + Modellname |

  Außer bei Ollama/LM Studio auf deinem PC geht die Nachricht zum Übersetzen an den gewählten Dienst.

## Rechtsklick

In Player, Chat, Twitch-Seiten und im Kanalwache-Fenster selbst (z. B. Einstellungsfelder wie API-Schlüssel) gibt es ein Rechtsklick-Menü: im Eingabefeld Rückgängig, Ausschneiden, Kopieren, Einfügen, Löschen, Alles markieren (bei Tippfehlern mit Vorschlägen); bei markiertem Text Kopieren; bei Links „Im Browser öffnen“ und „Link kopieren“; bei Bildern „Bild kopieren“.

## Chat-Verlauf

Was du im Chat schreibst, merkt sich Kanalwache (die letzten 50 Nachrichten, über alle Kanäle). So schreibst du etwas nochmal, ohne es neu zu tippen:

- **↑** im leeren Eingabefeld des Chats – oder der kleine **↺**-Knopf oben rechts am Eingabefeld – öffnet die Liste, die neueste Nachricht steht oben.
- **Klick** auf eine Nachricht (oder **↑/↓** und **Enter**) sendet sie sofort nochmal in diesen Chat.
- **✎** (oder **Tab**/**→**) übernimmt sie ins Eingabefeld, damit du sie vorher ändern kannst. **Esc** schließt die Liste.
- **Leeren** löscht den Verlauf. Nachrichten über die Schnellleiste landen ebenfalls im Verlauf.
- Gilt für die Stream-Ansicht (Player + Chat). Der Verlauf liegt nur auf deinem PC.

## Schnellleiste unter dem Player

Unter jedem Stream (in der Ansicht „nur Player und Chat“) liegt eine Leiste mit:

- **Ton an / Stumm** – wie Strg+M, schaltet sofort um; bei „Ton nur aus einem Tab“ holt der Knopf an einem stummen Tab den Ton hierher. Kanalwache **merkt sich die Stummschaltung pro Kanal**: Hast du einen Kanal stumm geschaltet, startet er beim nächsten Öffnen wieder stumm – bis du den Ton dort wieder einschaltest.
- **Folgen / Gefolgt** – folgt dem Kanal mit einem Klick. Folgst du schon, ist der Knopf nur noch ein kleines Herz; ein Klick darauf entfolgt (mit Rückfrage). Lehnt Twitch das direkte Folgen ab, drückt Kanalwache unsichtbar den Folgen-Knopf auf der Kanalseite.
- **Abonnieren** – öffnet Twitchs Abo-Seite des Kanals in einem Fenster in Kanalwache (angemeldet): Abo abschließen, verlängern oder verschenken; bezahlt wird direkt bei Twitch. Hast du schon ein Abo, steht dort „Abonniert (Stufe …)“. Bei deinem eigenen Kanal fehlen beide Knöpfe.
- **Lautstärkeregler** – eine gemeinsame Lautstärke für alle Streams, die gemerkt wird. Kanalwache hält sie in jedem Player gleich, auch wenn Twitch die Lautstärke nach Werbung oder beim Neuladen zurücksetzt. Bewegst du im aktiven Stream Twitchs eigenen Regler, wird das die neue gemeinsame Lautstärke; Twitchs Stumm-Knopf schaltet wie Strg+M um.
- **Schnellnachrichten** – ein Klick schreibt die Nachricht mit deinem Account in den Chat des Kanals. Der Knopf wird kurz grün, wenn Twitch die Nachricht angenommen hat; lehnt Twitch ab (z. B. Follower-only, Slow-Mode, Timeout), steht der Grund in der Meldung.
- **Stift** – Schnellnachrichten bearbeiten (auch unter Einstellungen → *Schnellleiste*): Beschriftung und Text, Reihenfolge, bis zu 20 Stück. Platzhalter: `{kanal}` = Name des Kanals, `{ich}` = dein Name (auf Englisch auch `{channel}` und `{me}`). Befehle wie `!lurk` gehen, Twitch-Befehle mit `/` nicht.
- **Eigene Knöpfe pro Kanal** – im Stift-Dialog oben von *Alle Kanäle* auf *Nur für <Kanal>* umschalten. Diese Knöpfe erscheinen nur in der Schnellleiste dieses Kanals, vorne und lila umrandet, durch einen Strich von den Knöpfen für alle Kanäle getrennt. Mit dem Haken *Knöpfe für alle Kanäle … auch zeigen* blendest du die allgemeinen Knöpfe in diesem Kanal aus oder ein. Gut für kanalspezifische Befehle wie `!tangia` oder `!angeln`.

Wird das Fenster schmaler, rutschen die Schnellnachrichten in eine zweite Zeile statt aus dem Bild; bei sehr schmalem Player zeigt der Ton-Knopf nur noch das Symbol.

Für die Schnellnachrichten verbindet sich Kanalwache mit dem Chat jedes offenen Stream-Tabs (unabhängig vom Giveaway-Helfer).

## Tabs bedienen

Übersicht und Giveaways sind links fest angeheftet, daneben liegen die offenen Streams.

- **Viele Tabs:** Die Tabs werden schmaler, bis sie nicht mehr passen – dann mit dem **Mausrad** über der Leiste oder den Pfeilen **‹ ›** seitwärts scrollen. Der aktive Tab wird immer ins Bild geholt.
- **Liste aller Tabs:** Das Listen-Symbol rechts (mit Anzahl) oder **Strg+K** öffnet eine Liste aller offenen Tabs mit Suche. Mit ↑↓ wählen, **Enter** öffnen, **Entf** schließen; unten „Alle Tabs schließen“.
- **Umsortieren:** Tabs mit der Maus an eine andere Stelle ziehen.
- **Rechtsklick** auf einen Tab: neu laden, stumm schalten, im Browser öffnen, nach ganz links/rechts, schließen, andere schließen, rechts davon schließen, Offline-Streams schließen, alle schließen.
- **Mittelklick** schließt einen Tab.

### Streams im Hintergrund in niedriger Qualität

Jeder offene Stream wird voll abgespielt – auch in Tabs, die du gerade nicht ansiehst. Mit vielen offenen Tabs kostet das spürbar Grafikkarte, Prozessor und Internet. Einstellungen → *Streams & Ton* → **Streams im Hintergrund in niedriger Qualität** (standardmäßig aus):

- Twitch-Streams, die du gerade nicht ansiehst, laufen in der niedrigsten Bildqualität (meist 160p, nie „Nur Audio“). Du zählst weiter als Zuschauer und bekommst Kanalpunkte.
- Wechselst du in den Tab, stellt Kanalwache die vorherige Qualität wieder her – „Auto“ oder die Stufe, die du selbst gewählt hattest. Das Bild ist dabei ein paar Sekunden unscharf.
- Läuft eine Aufnahme, bleibt der Tab in voller Qualität. Kick-Tabs sind (noch) nicht dabei.
- Schaltest du die Einstellung aus, kehren alle Tabs zu ihrer vorherigen Qualität zurück.

### Ton nur aus einem Tab

Es ist immer nur **ein** Stream zu hören – der, den du gerade ansiehst. Alle anderen laufen stumm weiter (du zählst dort trotzdem als Zuschauer und sammelst Kanalpunkte).

- Wechselst du zu einem anderen Stream-Tab, wandert der Ton mit.
- Auf *Übersicht* oder *Giveaways* läuft der Ton des zuletzt angesehenen Streams weiter.
- Der hörbare Tab hat ein lila **Lautsprecher-Symbol** und ist unterstrichen. **Strg+M** schaltet ihn stumm; beim nächsten Tab-Wechsel ist der Ton wieder da.
- Lautsprecher an einem anderen Tab (beim Drüberfahren) oder Rechtsklick → **Ton hierher holen**: Ton kommt aus diesem Tab, ohne dass du hinwechselst.
- Abschaltbar in den Einstellungen (*Ton nur aus einem Tab*) – dann hat wieder jeder Tab seinen eigenen Stumm-Schalter.

| Kürzel | Wirkung |
|---|---|
| Strg+Tab / Strg+Bild↓ | nächster Tab |
| Strg+Umschalt+Tab / Strg+Bild↑ | vorheriger Tab |
| Strg+1 … Strg+8 | Tab Nr. 1–8 (1 = Übersicht, 2 = Giveaways) |
| Strg+9 | letzter Tab |
| Strg+W | Tab schließen |
| Strg+Umschalt+T | zuletzt geschlossenen Tab wieder öffnen (an alter Stelle) |
| Strg+M | aktiven Stream stumm / laut (bzw. Ton hierher holen) |
| Strg+R / F5 | aktiven Tab neu laden |
| Strg+K / Strg+Umschalt+A | Liste aller Tabs |
| Strg+B | Twitch-Benachrichtigungen |
| Alt+1 … Alt+9 | Favorit Nr. 1–9 |
| Alt+→ / Alt+← | nächster / vorheriger Favorit (live oder offen) |
| Strg+D | aktiven Stream zum Favoriten machen / entfernen |
| Alt+X | Clip vom aktiven Stream erstellen |
| Strg+Umschalt+R | Aufnahme starten / beenden (nur Mod-Kanäle) |

Die Kürzel funktionieren auch, wenn gerade der Player oder Chat angeklickt ist.

## Stream-Ansicht

Ein Stream-Tab zeigt nur den **Twitch-Player** und rechts daneben den **Twitch-Chat** – ohne Menüs, Empfehlungen und Kanalinfos.

- Die Chat-Breite lässt sich am Trenner zwischen Player und Chat verstellen (Doppelklick: Standardbreite); sie gilt für alle Tabs.
- Das Sprechblasen-Symbol rechts in der zweiten Leiste blendet den Chat aus und wieder ein. Kanalpunkte werden auch bei ausgeblendetem Chat weiter abgeholt.
- Wer lieber die vollständige Twitch-Seite hat: Einstellungen → *Ganze Twitch-Seite statt Player und Chat*. Abhol-Leiste und Schnellleiste bleiben dabei unter der Seite stehen.
- Mod-Ansicht und Stream-Manager zeigen weiterhin die jeweilige Twitch-Seite.
- Chat und alle Twitch-Seiten in Kanalwache erscheinen immer im **Dark Mode**.
- **Als Zuschauer gezählt** wirst du, solange der Player läuft – er ist Twitchs eigener Popout-Player, angemeldet mit deinem Account. Stummschalten oder ein Tab im Hintergrund ändern daran nichts. Ist der Player pausiert, zeigt der Tab statt des roten Live-Punkts ein orangefarbenes **⏸**; ein Klick darauf setzt die Wiedergabe fort.

## Clips

Rechts in der zweiten Leiste steht im Stream-Tab der Knopf **Clip** (bei schmalem Fenster nur das Symbol). Ein Klick – oder **Alt+X**, oder Rechtsklick auf den Tab → *Clip erstellen* – drückt Twitchs eigenen Clip-Knopf im Player.

- Twitch erstellt den Clip mit deinem Account und öffnet seinen **Clip-Editor** in einem eigenen Fenster (angemeldet wie in Kanalwache). Dort Ausschnitt und Titel festlegen und veröffentlichen.
- Geht nur, wenn du angemeldet bist und der Kanal live ist. Hat der Kanal Clips eingeschränkt (z. B. nur Follower/Abonnenten) oder abgeschaltet, sagt Kanalwache Bescheid bzw. zeigt Twitch den Hinweis.
- Funktioniert in jedem Kanal, nicht nur in Mod-Kanälen – auch in der Mod-Ansicht und mit ganzer Twitch-Seite.

## Kick

Über der Kanalliste in der Seitenleiste schaltest du mit den Knöpfen **Twitch** und **Kick** zwischen deinen Twitch- und Kick-Kanälen um. Die roten Zahlen auf den Knöpfen zeigen, wie viele Kanäle dort gerade live sind; Kanalwache merkt sich die zuletzt gewählte Liste. In der Kick-Liste fügst du Kick-Kanäle mit Namen oder Link hinzu (`kick.com/name`). Eine kick.com-Adresse im normalen Twitch-Feld landet ebenfalls hier.

- **Live-Erkennung** wie bei Twitch: Kick-Kanäle werden im selben Takt geprüft, live zuerst, mit Kategorie, Zuschauern und Laufzeit. Live-Kanäle stehen auch in der **Übersicht** (mit grünem **KICK**-Abzeichen) und im Tray-Menü.
- Pro Kanal 🔔 **Benachrichtigen** und 👁 **Automatisch zuschauen** – genau wie bei Twitch. Automatisch geöffnete Streams schließen sich, wenn der Stream endet (abschaltbar).
- **Stream-Tab** mit Kicks Player und Chat nebeneinander (Chat-Breite verstellbar, Chat ausblendbar), oder die ganze Kick-Seite, wenn *Ganze Twitch-Seite statt Player und Chat* an ist. Kick-Tabs haben ein grünes **K**.
- **Kick-Seite zeigen** (rechts in der zweiten Leiste) blendet kurz die ganze Kick-Seite ein – z. B. um den Cookie-Hinweis oder eine Altersabfrage wegzuklicken, die sonst hinter dem Player liegen. **Nur Player** holt den Player wieder nach vorn.
- Ton und Lautstärke laufen wie bei Twitch-Tabs: Ton nur aus einem Tab, gemeinsame Lautstärke, Strg+M.
- **Bei Kick anmelden** (unten im Abschnitt Kick) öffnet kick.com – oben rechts anmelden, Kanalwache merkt sich die Anmeldung. Dann kannst du im Kick-Chat schreiben und zählst als eingeloggter Zuschauer. Die Twitch-Abmeldung lässt die Kick-Anmeldung stehen.
- Die Twitch-Extras – Kanalpunkte, Drops, Giveaway-Helfer, Raids, Favoritenleiste, Clips, Aufnahme, Chat-Übersetzer, Schnellleiste – gibt es für Kick (noch) nicht.
- Kick hat keine offene Schnittstelle. Kanalwache fragt den Status so ab wie die Kick-Webseite selbst. Blockt Kicks Schutz (Cloudflare) die Abfrage, lädt Kanalwache sie kurz in einem unsichtbaren Fenster. Steht unten „Kick: …“ als Fehler, hilft es oft, einmal einen Kick-Tab zu öffnen.

## Aufnahme (nur Mod-Kanäle)

In Kanälen, in denen du **Moderator** bist, gibt es rechts in der zweiten Leiste den Knopf **● Aufnehmen**. In allen anderen Kanälen (und in deinem eigenen) gibt es ihn nicht – Kanalwache prüft den Mod-Status auch beim Start der Aufnahme noch einmal.

- Aufgenommen werden Bild und Ton des Players (bis 1080p, 30 Bilder/s) als **MP4 (H.264)**. Die Datei wird laufend geschrieben, auch sehr lange Aufnahmen belegen keinen Arbeitsspeicher.
- Während der Aufnahme zeigt der Knopf Laufzeit und Dateigröße, der Tab ein rotes **REC**. Ein Klick (oder **Strg+Umschalt+R**, oder Rechtsklick → *Aufnahme beenden*) beendet und speichert; die Meldung danach hat einen Knopf **Im Ordner zeigen**.
- Die Aufnahme läuft weiter, wenn du andere Tabs ansiehst, der Tab stumm ist (Ton kommt trotzdem mit) oder das Fenster im Infobereich liegt.
- Sie endet automatisch und wird gespeichert, wenn der Stream offline geht, du den Tab schließt (mit Rückfrage), in die Mod-Ansicht wechselst oder Kanalwache beendest.
- Mehrere Kanäle gleichzeitig aufnehmen geht – kostet aber entsprechend Rechenleistung und Platz.
- **Einstellungen → Aufnahmen**: Zielordner (Standard: `Videos\Kanalwache`) und Qualität (Hoch 8 Mbit/s ≈ 3,6 GB/Std., Mittel 5 Mbit/s, Niedrig 2,5 Mbit/s).
- Dateiname: `kanal_JJJJ-MM-TT_hh-mm-ss.mp4`.
- Aufgenommen wird, was im Player zu sehen ist – also auch eingeblendete Player-Bedienelemente, wenn die Maus gerade darüber ist.
- Die Inhalte gehören dem Streamer: Aufnahmen nur mit seinem Einverständnis nutzen oder veröffentlichen.

## Simulat-Streamer

Betreibst du einen [Simulat-Streamer](https://github.com/areadox/simulat-streamer), kann Kanalwache ihm melden, wenn ein ausgewählter Kanal live geht (Twitch und Kick). Dort löst das eine Action aus, z. B. eine Nachricht im Chat oder in Discord. Ohne Server ändert sich an Kanalwache nichts.

1. **Einstellungen → Simulat-Streamer**: Adresse (`ws://<server>:8080/u/<name>`) und WebSocket-Passwort eintragen, dann einschalten. Beides steht im Server unter *Dienste → Kanalwache → Verbinden*.
2. In der Kanalliste beim Kanal das **Funk-Symbol** anklicken, oder in den Einstellungen **Alle** bzw. **Keine** wählen. Von selbst wird kein Kanal gemeldet.
3. Im Server eine Action mit dem Trigger *Kanalwache: Lieblingskanal ist live* anlegen.

- Die Einstellungen von Kanalwache (Kanäle, Ton, Übersetzer, Erkennungswörter …) kannst du auch im Server ändern, unter *Dienste → Kanalwache* (ab 0.0.49). Aus Sicherheitsgründen (ab 0.0.51), weil Kanalwache nicht prüfen kann, ob der Server echt ist: Änderst du im Server die Schnellnachrichten, fragt Kanalwache in einem eigenen Fenster nach und übernimmt sie erst nach **Übernehmen**. Automatisches Abholen von Kanalpunkten und Drops und der Autostart lassen sich nur in Kanalwache selbst ändern.
- Zum Server gehen Name, Titel, Spiel und Zuschauerzahl der gemeldeten Kanäle und diese Einstellungen samt deiner Kanalliste. Dein Twitch-Login und alle Schlüssel bleiben in Kanalwache.
- Kanäle, die beim Start von Kanalwache schon live sind, werden nicht gemeldet.
- Ist der Server kurz weg, reicht Kanalwache Meldungen bis zu 5 Minuten nach.

## Gefolgte Kanäle

Nach der Anmeldung holt **Gefolgte Kanäle übernehmen …** (unter der Kanalliste, im Willkommensbildschirm oder in den Einstellungen) die Liste aller Kanäle, denen du auf Twitch folgst.

- Alle neuen Kanäle sind vorausgewählt; mit Suche, **Alle** und **Keine** stellst du die Auswahl zusammen. Kanäle, die schon in deiner Liste sind, bleiben unverändert.
- Für die übernommenen Kanäle legst du fest, ob du benachrichtigt wirst (Standard: ja) und ob automatisch zugeschaut wird (Standard: nein – sonst gehen bei vielen Follows sehr viele Tabs auf). Pro Kanal lässt sich das danach wie gewohnt mit Glocke und Auge ändern.
- **Automatisch abgleichen** (Standard: an): Alle 10 Minuten kommen neue Follows dazu, und Kanäle, denen du nicht mehr folgst, verschwinden wieder – aber nur die, die über den Abgleich gekommen sind. Selbst hinzugefügte Kanäle bleiben immer.
- Kanäle, die du beim Übernehmen abwählst oder später entfernst, merkt sich der Abgleich und fügt sie nicht wieder hinzu. Fügst du so einen Kanal von Hand hinzu, ist er wieder normal dabei.
- Bei vielen Kanälen erscheint über der Liste ein **Filterfeld**, und die Offline-Kanäle lassen sich mit **Offline · N** einklappen. In der Übersicht werden zuerst 30 Offline-Kanäle gezeigt.

## Raids

Raidet einer deiner Kanäle am Streamende einen anderen, blendet Kanalwache unten rechts eine **Raid-Karte** ein – „PixelPaula raidet KanalEins“ – mit zwei Knöpfen:

- **Mitraiden**: Kanalwache sagt Twitch Bescheid (Knopf im Raid-Banner) und **wartet, bis der Raid durch ist**: Erst wenn der Raid wirklich ausgeführt ist, öffnet sich der geraidete Kanal als neuer Tab (mit Ton) und der Tab des Raiders schließt sich. Als „ausgeführt“ gilt das Erste, was zutrifft – unabhängig vom genauen Wortlaut und von der sich ändernden Zuschauerzahl: Twitchs Raid-Banner im alten Chat verschwindet nach dem Countdown, eine Abschluss-Zeile mit dem Ziel-Kanal erscheint („geraidet“, „weitergeleitet“ …), der Player ist schon beim Ziel oder der Raider ist offline. Wird der Raid abgebrochen, bleibt der Tab offen und es kommt ein Hinweis. Hast du mitgeraidet, kommt zu diesem Raid keine weitere Abfrage mehr (z. B. beim Streamende des Raiders) – nur wenn der Raid nicht geklappt hat. Bis dahin steht auf der Karte „Mitraiden zugesagt“ mit **Jetzt wechseln** und **Abbrechen**. Wird der Abschluss nicht erkannt, wechselt Kanalwache spätestens nach 2½ Minuten oder sobald der Tab des Raiders zugeht. Ist der Raid beim Klick schon durch (Karte *Raid abgeschlossen*), wird sofort gewechselt.
- **Nicht mitraiden**: Karte schließen; gibt es im Raid-Banner einen „Verlassen“-Knopf, wird er gedrückt.

Die Karte bleibt **3 Minuten** stehen (beim Drüberfahren hält der Balken an) – ist das Fenster gerade nicht im Vordergrund, kommt zusätzlich eine Windows-Benachrichtigung.

Erkannt wird ein Raid auf drei Wegen:

1. **Raid-Banner im Chat** eines offenen Streams: Twitch zeigt beim Raid ein Banner mit Zielkanal und Countdown – Kanalwache schaut alle 2,5 Sekunden danach.
2. **Abschluss-Zeile im Chat**: Ist der Raid durch, schreibt Twitch eine Zeile in den Chatverlauf („PixelPaula hat KanalEins mit 87 Zuschauern geraidet“, „… has raided …“, „Ihr werdet zu … weitergeleitet“). Dann erscheint die Karte als *Raid abgeschlossen*. Twitchs Ansage „PixelPaula raidet jetzt KanalEins …“ zählt dagegen noch nicht als Abschluss – dann kommt die normale Raid-Karte. Berücksichtigt werden nur Systemzeilen von Twitch ohne Absender – schreibt ein Zuschauer „Raid zu X“, passiert nichts; eingehende Raids („NachtEule raidet mit 12 Zuschauern“) werden ebenfalls ignoriert.
3. **Ansage im Chat**: Schreiben Streamer, Mod oder Bot etwa „Wir raiden jetzt @kanal“ und geht der Kanal danach offline, erscheint die Karte als *Raid (vermutlich)*. Das funktioniert auch für Lieblingskanäle ohne offenen Tab, solange der Giveaway-Helfer den Chat mitliest. Danksagungen für eingehende Raids („Danke für den Raid!“) werden ignoriert.

Abschalten lässt sich das in den Einstellungen unter *Raids*.

## Moderation

Kanalwache erkennt automatisch, auf welchen deiner Kanäle du Moderator bist – über deinen Twitch-Login und zusätzlich über den Chat, sobald der Kanal live ist.

- In der Seitenleiste steht bei diesen Kanälen ein grünes **🛡 Mod**, in der Übersicht hat die Live-Karte einen **Mod**-Knopf.
- Rechts in der zweiten Leiste schaltet **Zuschauer | Mod-Ansicht** um. Die Mod-Ansicht ist Twitchs eigene Moderator-Oberfläche mit Chat, Mod-Aktionen, Nutzer-Infos, AutoMod-Warteschlange und Aktivitäts-Feed – alle Moderations-Werkzeuge, die Twitch bietet.
- Mit dem **Schild-Symbol** am Kanal (erscheint beim Drüberfahren) legst du fest, dass der Kanal beim Live-Gehen gleich in der Mod-Ansicht geöffnet wird – zusammen mit dem Augen-Symbol.
- Für deinen **eigenen Kanal** (wenn du mit diesem Account angemeldet bist) gibt es statt der Mod-Ansicht **Zuschauer | Stream-Manager**.
- Wird ein Mod-Status nicht erkannt, hilft es meist, den Kanal einmal zu öffnen, während er live ist.

## Benutzung

1. Unter [Releases](https://github.com/areadox/Kanalwache/releases) die neueste Version herunterladen: `Kanalwache-x.y.z-portable.exe` einfach starten (keine Installation nötig) oder `Kanalwache-Setup-x.y.z.exe` installieren.
2. Oben links **Bei Twitch anmelden**.
3. Unter *Mein Kanal* deinen Kanalnamen festlegen, darunter Lieblingskanäle hinzufügen – Name, `@Name` oder `twitch.tv/…`-Link funktionieren – oder mit **Gefolgte Kanäle übernehmen …** alle Follows auf einmal holen.
4. Beim Auge-Symbol festlegen, bei welchen Kanälen du automatisch zuschauen willst.

Einstellungen und Login liegen unter `%APPDATA%\Kanalwache`.

## Updates

Kanalwache sucht beim Start und danach alle 6 Stunden auf GitHub nach einer neuen Version (abschaltbar unter Einstellungen → *Updates*, dort auch **Jetzt nach Updates suchen** und die aktuelle Versionsnummer).

- **Installierte Version** (`Kanalwache-Setup-x.y.z.exe`): Das Update wird im Hintergrund geladen; links unten erscheint **„Update x.y.z ist bereit – Jetzt neu starten“**. Ohne Klick wird es beim nächsten Beenden installiert. Im Infobereich-Menü gibt es dafür ebenfalls einen Eintrag.
- **Portable Version**: Eine laufende `.exe` kann sich nicht selbst ersetzen. Links unten erscheint **„Kanalwache x.y.z ist da – Herunterladen“**; der Knopf lädt die neue portable `.exe` über den Browser.
- **Was ist neu?** öffnet die Release-Seite mit allen Änderungen.

Die Update-Funktion gibt es ab Version 0.0.8 – ältere Versionen müssen einmal von Hand aktualisiert werden.

## Einstellungen

Das Zahnrad unten links öffnet die Einstellungen: links die Bereiche (Streams & Ton, Chat & Schnellleiste, Giveaways & Raids, Kanalpunkte & Drops, Benachrichtigungen & Anzeige, Konto & Kanäle, Simulat-Streamer, Aufnahmen, Programm & Updates), rechts die Einstellungen als Schalter mit kurzer Erklärung. Klick auf einen Bereich springt dorthin; das Suchfeld oben filtert nach Stichwort (z. B. „Drops“, „Tray“, „stumm“).

**Mit Windows starten:** Kanalwache öffnet beim Windows-Start ganz normal sein Fenster. Nur wenn zusätzlich „Versteckt im Infobereich starten“ an ist, startet es unsichtbar im Infobereich.

## Hilfe & Fehler melden

Unter **Einstellungen → Hilfe & Fehler melden**:

- **Fehler melden** öffnet ein Formular auf GitHub, in dem Version, System und Einstellungen schon eingetragen sind – du beschreibst nur, was passiert ist. Dafür brauchst du ein kostenloses GitHub-Konto.
- **Vorschlag senden** für Ideen und Wünsche.
- **Infos zum System kopieren** legt Version, System und Einstellungen in die Zwischenablage (ohne Anmeldedaten, Kanalnamen oder Ordnerpfade) – praktisch, wenn du den Fehler anders meldest.
- **Bekannte Fehler** zeigt die schon gemeldeten Fehler und Wünsche, **Anleitung** öffnet diese Seite.

## Hinweise

- Der Live-Status kommt über dieselbe Schnittstelle, die auch twitch.tv selbst nutzt – dafür ist kein eigener API-Schlüssel nötig. Fällt sie aus, wertet Kanalwache die Kanalseite direkt aus.
- Jeder Kanal wird von dir genau einmal mit deinem echten Account angeschaut. Kanalwache erzeugt keine zusätzlichen Zuschauer.
- Für den Chat nutzt Kanalwache deinen Twitch-Login aus der App. Wird er dafür nicht angenommen, liest Kanalwache anonym weiter mit; Teilnehmen geht dann erst nach Ab- und wieder Anmelden.
- „Mit Google anmelden“ (bei Twitch und Kick) blockiert Google in eingebetteten Fenstern oft („Dieser Browser oder diese App ist unter Umständen nicht sicher“). Melde dich deshalb mit Benutzername/E-Mail und Passwort an. Oder du meldest dich **mit dem externen Browser** an: Einstellungen → *Konto & Kanäle* → bei Twitch- oder Kick-Konto **Mit externem Browser …**. Dort im normalen Browser anmelden (da geht auch Google), dann mit F12 unter Cookies den Wert von `auth-token` (Twitch) bzw. `session_token` (Kick) kopieren und in Kanalwache einfügen. Kanalwache prüft ihn und ist danach angemeldet. Der Wert ist dein Login – gib ihn niemandem weiter.
- Zeigt die Taskleiste statt des Kanalwache-Symbols das Standard-Symbol von Windows, oder heißt Kanalwache im Rechtsklick-Menü der Taskleiste „Electron“, hilft ab v0.0.47 das Update (danach Kanalwache einmal ganz beenden und neu starten). Ursache war eine verwaiste Verknüpfung „Electron.lnk“ im Startmenü aus einer frühen portablen Version – Kanalwache entfernt solche Verknüpfungen jetzt selbst. Kommt beim Klick auf das Taskleisten-Symbol „Verknüpfungsproblem“, ist das eine alte, angeheftete Verknüpfung: mit **Ja** löschen und Kanalwache neu über das Startmenü anheften.
- Kick-Anmeldung: Kanalwache fragt Kick alle 30 Minuten, ob die Sitzung noch gilt, und zeigt sonst „Kick-Anmeldung abgelaufen“. Meldest du dich im normalen Browser bei Kick ab, endet auch die von dort übernommene Sitzung. Nach dem Übernehmen einer Anmeldung aus dem externen Browser leert Kanalwache den kopierten Wert aus der Zwischenablage.
- Schlüssel der Übersetzungsdienste und das Server-Passwort liegen ab 0.0.51 verschlüsselt in `kanalwache.json` (an dein Windows-Konto gebunden). Kopierst du die Datei auf einen anderen PC, trägst du sie dort neu ein.
- Die Programme sind nicht digital signiert (ein Zertifikat kostet jährlich Geld) – deshalb warnt Windows SmartScreen beim ersten Start des Installers („Weitere Informationen“ → „Trotzdem ausführen“).
- Ist eine Anmeldung schiefgegangen, startet ein erneuter Klick auf **Anmelden** sie von vorn. Hängt die Kick-Anmeldung (z. B. öffnet sich „Mit Google anmelden“ nicht mehr), hilft Einstellungen → *Konto & Kanäle* → Kick-Konto → **Zurücksetzen**: Das löscht alle Kick- und Google-Anmeldedaten in Kanalwache (Twitch bleibt angemeldet). Hast du kein Passwort, weil das Konto über Google angelegt wurde, kannst du auf der Seite über „Passwort vergessen“ eins festlegen.

## Releases

Releases entstehen nur auf Ansage: Der Workflow `.github/workflows/release.yml` läuft, wenn `main` auf den Branch `release` übernommen wird (oder von Hand über **Actions → Release → Run workflow**). Er prüft, ob die Version aus `package.json` schon als Tag existiert; ist sie neu, baut GitHub Actions unter Windows den Installer und die portable `.exe` und veröffentlicht sie als Release `vX.Y.Z` (dazu `latest.yml` und `.blockmap` für die Update-Funktion der installierten Version) – mit der Commit-Nachricht als Beschreibung. Normale Pushes auf `main` veröffentlichen nichts.

### Release-Meldung an Discord

Nach jedem neuen Release postet der Workflow eine Meldung in einen Discord-Kanal: Version, Änderungen (aus der Commit-Nachricht) und direkte Download-Links für die portable `.exe` und den Installer.

Einrichten (einmalig):

1. In Discord: **Servereinstellungen → Integrationen → Webhooks → Neuer Webhook**, Kanal wählen, **Webhook-URL kopieren**.
2. Auf GitHub im Repo: **Settings → Secrets and variables → Actions → New repository secret**, Name `DISCORD_WEBHOOK_URL`, als Wert die kopierte URL.

Ohne dieses Secret wird einfach keine Meldung gesendet. Zum Ausprobieren oder um eine Meldung erneut zu schicken: **Actions → Release → Run workflow**, Haken bei *Nur die Discord-Meldung für die aktuelle Version (erneut) senden*.

## Selbst bauen

Voraussetzung: Node.js 20 oder neuer.

```bash
npm install
npm start          # kompilieren und starten
npm run dist:win   # Installer + portable .exe nach release/ (unter Windows)
```

Aufbau:

| Datei | Inhalt |
|---|---|
| `src/main.ts` | Hauptprozess: Fenster, Tray, Abfrage-Schleife, Benachrichtigungen, Login-Erkennung |
| `src/twitch.ts` | Live-Status, Mod-Status und gefolgte Kanäle abfragen |
| `src/chat.ts` | Twitch-Chat (IRC über WebSocket): mitlesen, schreiben, Rückmeldungen |
| `src/giveaway.ts` | Giveaway-Erkennung (Start, Teilnehmer, Ende, Gewinner) |
| `src/raid.ts` | Raid-Ansagen im Chat erkennen |
| `src/rules.ts` | Erkennungswörter: Standardlisten, Prüfung, Umwandlung in Suchmuster |
| `src/updater.ts` | Update-Funktion (Installer: electron-updater, portabel: Prüfen + Download-Link) |
| `src/server.ts` | Verbindung zum Simulat-Streamer (Live-Gänge melden, Einstellungen ändern) |
| `src/remoteSettings.ts` | Einstellungen, die der Server zeigen und ändern darf |
| `src/recorder.ts` | Aufnahmen stückweise auf die Platte schreiben |
| `src/notifications.ts` | Twitch-Benachrichtigungen (Glocke) abrufen |
| `src/store.ts` | Einstellungen und Kanalliste (JSON) |
| `src/preload.ts` | Brücke zwischen Oberfläche und Hauptprozess |
| `src/renderer/` | Oberfläche (Seitenleiste, Übersicht, Giveaways, Erkennungswörter, Tabs mit Mod-Ansicht, Kanalpunkte, Einstellungen) |

## Unterstützen

Wenn dir das Programm hilft, freue ich mich über einen Kaffee: [ko-fi.com/areadox](https://ko-fi.com/areadox) – freiwillig und ohne Gegenleistung.

## Lizenz

Copyright © 2026 areadox

Kanalwache ist freie Software: Du kannst sie unter den Bedingungen der **GNU General Public License, Version 3** oder (nach deiner Wahl) jeder späteren Version, wie von der Free Software Foundation veröffentlicht, weitergeben und/oder verändern. Wer eine veränderte Version weitergibt, muss sie ebenfalls unter der GPL samt Quellcode weitergeben.

Kanalwache wird in der Hoffnung verbreitet, dass es nützlich ist, aber **ohne jede Gewährleistung** – sogar ohne die implizite Gewährleistung der Marktfähigkeit oder Eignung für einen bestimmten Zweck. Den vollständigen Lizenztext findest du in der Datei [`LICENSE`](LICENSE).

Kanalwache ist ein privates Projekt und steht in keiner Verbindung zu Twitch; „Twitch“ ist eine Marke von Twitch Interactive, Inc.
