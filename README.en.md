# Kanalwache (channel watch)

[🇩🇪 Deutsch](README.md) · 🇬🇧 English

> ⚠️ **Beta:** Kanalwache is still in beta. There may still be bugs, and some things change from version to version. Please report bugs via **Settings → Help & bug reports** or directly under [Issues](https://github.com/areadox/Kanalwache/issues).

Your own Twitch viewer for Windows: your channel and your favourite channels in one place. As soon as one goes live, Kanalwache lets you know – and, if you like, opens the stream automatically with your Twitch account, so that you count as a normal viewer, can chat and collect channel points.

> The interface is available in German and English. By default it follows the Windows language; you can change it under **Settings → Program & updates → Sprache / Language**.

## Features

- **My channel** and **Favourite channels** in the sidebar, live ones first (sorted by viewer count), with game, viewers and uptime
- **Adjustable channel list**: drag the right edge of the list to make it wider or narrower (double-click: default width); the arrow at the top next to "Kanalwache" – or dragging it very narrow – collapses it to the channel pictures. Width and state are remembered.
- **Channel settings below the channel**: when you move the mouse over a channel, its buttons (bell, star, eye, whole page, mod view, order, remove) appear in a separate line below it – name and game stay visible. If bell, eye or mod view are switched on, the line shows them as small icons (with a narrow list only when hovering).
- **Overview** with preview images of all channels that are currently live
- **Streams in tabs** – just player and chat side by side (chat width adjustable, chat can be hidden), several channels at once; or the whole Twitch page if you prefer
- **Sign in once**, the login is remembered
- These switches per channel:
  - 🔔 **Notify** when the channel goes live (clicking the notification opens the stream)
  - 👁 **Watch automatically**: the stream opens by itself when the channel goes live – also when the app starts, if it is already running
  - 🌐 **Whole Twitch page** for this channel only instead of player and chat – and back with another click. An open tab of the channel reloads when you switch. Also available by right-clicking the tab and for Kick channels (whole Kick page).
- Automatically opened streams start muted (can be switched off) and close when the stream ends (can be switched off)
- Keeps running in the **notification area** when the window is closed; the tray menu shows who is live
- Optional **autostart with Windows** (starts hidden in the notification area)
- **Giveaway helper**: detects giveaways in your favourite channels and lets you take part with one click, with detection words you can define yourself (see below)
- **Channel points**: shows the balance and a **Bonus: …** button as soon as the bonus is available (see below)
- **Favourites** ★ in their own bar below the tabs, quick switching with Alt+1–9 and Alt+←/→ (see below)
- **Import followed channels**: all the channels you follow, added to the list with one click – kept in sync if you like (see below)
- **Kick**: Kick channels in their own list in the sidebar (Twitch/Kick switch) – with live detection, notifications, automatic watching and a stream tab with player and chat (see below)
- **Clips**: the **Clip** button on the right of the second bar (or **Alt+X**) creates a clip of the running stream (see below)
- **Recording**: record streams as video – only in channels where you are a mod (see below)
- **Raids**: if a channel raids at the end of its stream, Kanalwache asks you with a card whether you want to join the raid (see below)
- **Twitch home page**: the **Twitch** tab (at the top next to *Drops*) shows twitch.tv itself – with Twitch's own recommendations, categories and search. If you click a channel there, it opens as a stream tab in Kanalwache and the home page stays where it is. The home page is muted. At the top: back, home, reload, open in browser.
- **Watch streak**: 🔥 with a number on the channel = how many streams in a row you have watched there (Twitch's "Watch Streak"). Queried from Twitch every 20 minutes; can be switched off under Settings → *Show watch streak*. Twitch does not document this information – if the 🔥 is missing although you have a streak, Twitch is currently not supplying it.
- **Drops**: shows your drops inventory, reports finished drops and offers a **Claim drop** button (see below)
- **Twitch notifications**: the messages from Twitch's bell directly in Kanalwache (see below)
- **Moderation**: detects where you are a mod and opens Twitch's mod view there with one click – for your own channel, the Stream Manager (see below)

## Giveaway helper

As long as one of your favourite channels is live, Kanalwache reads its chat (your own channel is not read).

- **Detection**: A giveaway counts as started when the streamer, a mod or a known bot (StreamElements, Nightbot, Moobot, Fossabot, …) announces a draw and mentions a command such as `!join` – or when several viewers write the same entry command within a short time (`!join`, `!enter`, `!ticket`, `!gw`, `!mitmachen`, …). Commands such as `!lurk` or `!discord` do not trigger anything.
- **Notification** for every new giveaway; a click opens the *Giveaways* tab. Running giveaways are also marked in the sidebar (🎁 on the channel picture), in the overview and in the tray menu.
- **Enter** writes the command to the chat with your Twitch account. The command can be adjusted beforehand (e.g. `!ticket 5`); only `!command` plus up to two short words is allowed. Kanalwache waits for Twitch's confirmation and shows if the message was rejected (e.g. follower-only, slow mode, timeout).
- **Winner alert**: If the streamer, a mod or a bot mentions your name together with "Gewinner", "gewonnen", "congrats" or similar, Kanalwache alerts you immediately, brings the window to the front and opens the stream – so that you can respond in chat in time.
- **Show winners**: If the streamer, a mod or a bot announces the winner in chat ("Der Gewinner ist …", "Congrats @…", "… hat gewonnen"), the name is shown on the giveaway card – together with the announcement. Kanalwache compares the names with the people who took part in the giveaway, so that no wrong word is mistaken for a name. An announcement shortly after the entry deadline is still matched. If you took part and someone else wins, you get a quiet notification. Giveaways with a winner stay in the *Over* section for 2 hours.
- Kanalwache **never** takes part by itself – that remains your decision, as the rules of most giveaways require.

The helper (and the notification) can be switched on and off in the settings.

### Defining your own detection words

In the *Giveaways* tab (or in the settings), **Edit detection words** lets you adjust all lists:

| List | Effect |
|---|---|
| Giveaway words | If the streamer, a mod or a bot writes one of them together with a command, a giveaway starts |
| Entry commands | Preferred in announcements; if many viewers write one of them, a giveaway is detected even without an announcement |
| Ignored commands | Never count as an entry command |
| End words | End a running giveaway |
| Winner words | Trigger the winner alert together with your name |
| Bots | Accounts that may announce giveaways just like streamers and mods |

You can also set the number of people (within 30 seconds) from which a giveaway is detected without an announcement.

- Upper and lower case do not matter; only whole words count. Phrases such as `free key` work too.
- `*` stands for any further letters: `verlos*` finds "verlost", "Verlosung", "verlosen".
- Commands work with or without `!`. Separate several entries with commas; backspace in the empty field removes the last entry.
- **Default** resets a list to the supplied values.
- Paste a real chat message into the **Test** field – Kanalwache immediately shows what it would detect in it, including detected winner names.

**In the bar below the stream:** Open giveaways of all channels are also shown in the bar above the sound and chat commands – as a button "Giveaway: channel · !command", with the current tab's channel first. One click writes the detected command to that channel's chat, so you do not have to go to the giveaway overview first. If an attempt failed, the button has a yellow border; clicking tries again.

## Channel points

In every open stream tab, Kanalwache checks every 15 seconds whether the bonus is available. If it is, a **claim bar** with a button **Bonus: channel name** appears above the quick bar (sound, chat commands) – one click and you are done. In every stream the bar shows the bonuses of **all** open streams (the one currently displayed first, the others slightly paler), so you do not have to click through the tabs. The bar is only visible when there is something to claim. The current balance is shown in the tab (🪙); if a bonus has already been claimed in this session, the number is coloured, and the tooltip shows how often.

- Only works if you are signed in. The bonus is claimed in the chat next to the player – even if the chat is hidden.
- You only get points for streams that are open in Kanalwache – most easily with the eye icon (watch automatically). Your own channel is skipped.
- **Claim automatically** still exists (Settings → *Channel points & drops*), but is **off by default** – and was switched off once with the update to 0.0.11.
- **Why off?** Twitch's terms of service prohibit using the service by automated means ("robot … or other automated means"). Automatically claiming bonuses or drops falls under this. There have been no known waves of bans for it so far, but it is still not allowed – your Twitch account would be at stake. The claim button (you click it yourself), on the other hand, is perfectly normal watching.

### Balance and rewards

Your **channel points balance** in the active channel is shown on the right of the second bar (🪙) and also in the tab. You redeem rewards using Twitch's own channel points button in the chat.

## Favourites

The **star ☆** makes a channel a favourite: in the channel list when hovering, by right-clicking a tab or with **Ctrl+D** in the stream that is currently open. Favourites have a small yellow star in the list.

All favourites are in the **favourites bar** – the second bar directly below the tabs –, numbered and with a live dot:

- **Click** opens the stream or switches to its tab, **middle click** closes the open tab.
- **Dragging** changes the order (and thus the numbers), **right click**: to the left/right, close tab, remove from favourites.
- **Alt+1 … Alt+9** jumps straight to favourite no. 1–9 (also opens it if it is offline).
- **Alt+→ / Alt+←** only cycles through the favourites that are live or already open as a tab.
- At the front you see how many favourites are live.
- The bar can be hidden in the settings (*Favourites bar below the tabs*).

On the right of the same bar are the tools of the active tab (viewer/mod view, channel points balance, chat on/off, record, reload, open in browser) – this leaves the tab bar at the top entirely free for the tabs. In a narrower window they turn into icons.

## Drops

After signing in, there is a **Drops** tab at the top next to *Giveaways*. It shows Twitch's drops inventory (twitch.tv/drops/inventory) with the progress of your current campaigns.

- Kanalwache checks the inventory in the background every minute (and reloads it every 10 minutes). When a drop is finished, the number is shown on the tab, the bar at the top says which one it is, and you get a message.
- When a drop is finished, the button **Claim drop: …** appears above the quick bar in every open stream – one click claims it. Alternatively, use Twitch's own claim button in the *Drops* tab.
- **Claim automatically** (default: off, against Twitch's rules – see *Channel points*) clicks finished drops by itself.
- You collect progress as on Twitch: watch the stream of a channel with active drops in Kanalwache (signed in, player running). The inventory shows whether a game/campaign has to be linked to the account.
- Settings → *Channel points & drops*: checking, automatic claiming and Windows messages can be switched off individually.

## Twitch notifications

After signing in, Kanalwache fetches the notifications of your Twitch account every 2 minutes – the same ones that appear under the bell at the top right of twitch.tv (live messages, clips, subscriptions, notices from Twitch …).

- The **bell** at the top right next to the tab list (or **Ctrl+B**) opens the list; the red number shows how many are new. New ones are highlighted and have a dot – once opened they count as seen.
- **Click** on a notification: if it is about a channel, its stream opens in Kanalwache; everything else (e.g. a clip) opens in the browser.
- New notifications are also shown in the tray menu.
- Settings → *Notifications & display*: fetching on/off and, if you want, new ones additionally as a **Windows message** (off by default, because Kanalwache already reports channels going live itself).
- Twitch does not document this interface. If Twitch changes something, a notice appears in the list – **On twitch.tv** then shows you the notifications in the browser.

## Chat translator

**Translating your input:** If you write in German in a channel whose language on Twitch is not German (e.g. English), Kanalwache translates your message when you send it and writes the translation to the chat. "Translated (EN): …" appears briefly below.

- **Translate chat** (can be switched on separately, Settings → *Translator*): messages from others in a foreign language get a small German translation below them (🌐 …). Only in the stream currently visible and at most 20 translations per minute – in a fast chat only the latest ones are translated, so that the service's quota lasts. Commands, emotes and very short messages are skipped. Can be switched per channel via **EN→DE** in the quick bar.
- **DE→EN** in the quick bar shows that the translator is active in this channel; a click switches it off for the channel (struck through) and on again. For German-language channels the button is hidden.
- Commands (`!join`, `/me` …) are never translated. Messages from the chat history (↑) are also translated when sent again.
- If the translation fails, your message is put back into the input field – nothing goes out untranslated.
- Settings → *Translator*: two sections – **Input** (your messages: on/off, target language, service) and **Chat** (messages from others: on/off, service or "Same as for input"). This way you can, for example, translate your input with an AI and the much more frequent chat for free or locally – because of the cost. Each section has a **Test** button. Services:

  | Service | What you need |
  |---|---|
  | MyMemory (default) | nothing – free, but limited (a few thousand characters a day) and rather literal |
  | DeepL | API key from deepl.com ("DeepL API Free" is free of charge) |
  | LibreTranslate | address of your own server, key if required |
  | Local AI – Ollama | [Ollama](https://ollama.com) on your PC + model name (e.g. `llama3.1`) – nothing leaves the computer |
  | **Local AI – LM Studio** | [LM Studio](https://lmstudio.ai) on your PC: "Developer" on the left → load a model → "Start Server". Address and model can be left empty (default `http://127.0.0.1:1234/v1`, uses the loaded model) |
  | AI API – OpenAI-compatible | address, key, model – OpenAI, OpenRouter, Groq, Mistral … |
  | AI API – Claude (Anthropic) | API key from the Claude Console + model name |

  Except with Ollama/LM Studio on your PC, the message is sent to the chosen service for translation.

## Right click

There is a right-click menu in the player, the chat, Twitch pages and the Kanalwache window itself (e.g. settings fields such as API keys): in input fields undo, cut, copy, paste, delete, select all (with suggestions for typos); for selected text copy; for links "Open in browser" and "Copy link"; for images "Copy image".

## Chat history

Kanalwache remembers what you write in chat (the last 50 messages, across all channels). This lets you write something again without retyping it:

- **↑** in the empty chat input field – or the small **↺** button at the top right of the input field – opens the list, with the latest message at the top.
- **Clicking** a message (or **↑/↓** and **Enter**) immediately sends it again to this chat.
- **✎** (or **Tab**/**→**) puts it into the input field so that you can change it first. **Esc** closes the list.
- **Clear** deletes the history. Messages sent via the quick bar are also added to the history.
- Applies to the stream view (player + chat). The history is stored on your PC only.

## Quick bar below the player

Below every stream (in the "player and chat only" view) there is a bar with:

- **Sound on / Muted** – like Ctrl+M, switches immediately; with "sound from one tab only", the button on a muted tab brings the sound here. Kanalwache **remembers the mute state per channel**: if you have muted a channel, it starts muted again the next time you open it – until you switch the sound back on there.
- **Follow** – follows the channel with one click. If you already follow it, the button is just a small heart; clicking it unfollows (after confirmation). If Twitch rejects following directly, Kanalwache invisibly presses the follow button on the channel page.
- **Subscribe** – opens the channel's Twitch subscription page in a window inside Kanalwache (signed in): take out, renew or gift a subscription; payment is made directly with Twitch. If you already have a subscription, it says "Subscribed (tier …)". Both buttons are missing on your own channel.
- **Volume slider** – one shared volume for all streams, which is remembered. Kanalwache keeps it the same in every player, even if Twitch resets the volume after adverts or on reload. If you move Twitch's own slider in the active stream, that becomes the new shared volume; Twitch's mute button toggles like Ctrl+M.
- **Quick messages** – one click writes the message to the channel's chat with your account. The button briefly turns green when Twitch has accepted the message; if Twitch rejects it (e.g. follower-only, slow mode, timeout), the reason is given in the message.
- **Pencil** – edit quick messages (also under Settings → *Chat & quick bar*): label and text, order, up to 20 of them. Placeholders: `{channel}` = name of the channel, `{me}` = your name (the German `{kanal}` and `{ich}` work too). Commands such as `!lurk` work, Twitch commands with `/` do not.
- **Buttons per channel** – in the pencil dialog, switch from *All channels* to *Only for <channel>* at the top. These buttons only appear in that channel's quick bar, at the front with a purple outline and separated by a line from the buttons for all channels. The checkbox *Also show the buttons for all channels for …* hides or shows the general buttons in that channel. Handy for channel-specific commands such as `!tangia` or `!angeln`.

If the window gets narrower, the quick messages move to a second line instead of disappearing; with a very narrow player the sound button shows only the icon.

For the quick messages, Kanalwache connects to the chat of every open stream tab (independently of the giveaway helper).

## Using tabs

Overview and giveaways are pinned on the left, with the open streams next to them.

- **Many tabs:** The tabs get narrower until they no longer fit – then scroll sideways with the **mouse wheel** over the bar or the arrows **‹ ›**. The active tab is always brought into view.
- **List of all tabs:** The list icon on the right (with the count) or **Ctrl+K** opens a searchable list of all open tabs. Choose with ↑↓, open with **Enter**, close with **Delete**; at the bottom "Close all tabs".
- **Reordering:** Drag tabs to another position with the mouse.
- **Right click** on a tab: reload, mute, open in browser, to the far left/right, close, close others, close those to the right, close offline streams, close all.
- **Middle click** closes a tab.

### Background streams in low quality

Every open stream is played in full – even in tabs you are not looking at. With many tabs open, this noticeably costs graphics card, processor and internet. Settings → *Streams & sound* → **Background streams in low quality** (off by default):

- Twitch streams you are not looking at run at the lowest picture quality (usually 160p, never "Audio only"). You still count as a viewer and earn channel points.
- When you switch to the tab, Kanalwache restores the previous quality – "Auto" or the level you chose yourself. The picture is blurry for a few seconds.
- During a recording, the tab stays at full quality. Kick tabs are not included (yet).
- If you switch the setting off, all tabs return to their previous quality.

### Sound from one tab only

You only ever hear **one** stream – the one you are watching. All others keep running muted (you still count as a viewer there and collect channel points).

- If you switch to another stream tab, the sound moves with you.
- On *Overview* or *Giveaways*, the sound of the stream last watched continues.
- The audible tab has a purple **speaker icon** and is underlined. **Ctrl+M** mutes it; the sound is back at the next tab change.
- The speaker on another tab (when hovering) or right click → **Bring the sound here**: the sound comes from that tab without you switching to it.
- Can be switched off in the settings (*Sound from one tab only*) – then every tab has its own mute switch again.

| Shortcut | Effect |
|---|---|
| Ctrl+Tab / Ctrl+Page Down | next tab |
| Ctrl+Shift+Tab / Ctrl+Page Up | previous tab |
| Ctrl+1 … Ctrl+8 | tab no. 1–8 (1 = overview, 2 = giveaways) |
| Ctrl+9 | last tab |
| Ctrl+W | close tab |
| Ctrl+Shift+T | reopen the last closed tab (in its old position) |
| Ctrl+M | mute / unmute the active stream (or bring the sound here) |
| Ctrl+R / F5 | reload the active tab |
| Ctrl+K / Ctrl+Shift+A | list of all tabs |
| Ctrl+B | Twitch notifications |
| Alt+1 … Alt+9 | favourite no. 1–9 |
| Alt+→ / Alt+← | next / previous favourite (live or open) |
| Ctrl+D | make the active stream a favourite / remove it |
| Alt+X | create a clip of the active stream |
| Ctrl+Shift+R | start / stop recording (mod channels only) |

The shortcuts also work when the player or chat has the focus.

## Stream view

A stream tab shows only the **Twitch player** and, to its right, the **Twitch chat** – without menus, recommendations and channel info.

- The chat width can be adjusted at the divider between player and chat (double-click: default width); it applies to all tabs.
- The speech bubble icon on the right of the second bar hides and shows the chat. Channel points can still be claimed when the chat is hidden.
- If you prefer the full Twitch page: Settings → *Full Twitch page instead of player and chat*. The claim bar and quick bar stay below the page.
- Mod view and Stream Manager still show the respective Twitch page.
- Chat and all Twitch pages in Kanalwache always appear in **dark mode**.
- You are **counted as a viewer** as long as the player is running – it is Twitch's own popout player, signed in with your account. Muting or having the tab in the background does not change that. If the player is paused, the tab shows an orange **⏸** instead of the red live dot; clicking it resumes playback.

## Clips

In a stream tab, the **Clip** button is on the right of the second bar (only the icon in a narrow window). One click – or **Alt+X**, or right click on the tab → *Create clip* – presses Twitch's own clip button in the player.

- Twitch creates the clip with your account and opens its **clip editor** in a separate window (signed in as in Kanalwache). Choose the section and title there and publish it.
- Only works if you are signed in and the channel is live. If the channel has restricted clips (e.g. followers/subscribers only) or switched them off, Kanalwache tells you or Twitch shows the notice.
- Works in every channel, not just mod channels – also in mod view and with the whole Twitch page.

## Kick

Above the channel list in the sidebar, the **Twitch** and **Kick** buttons switch between your Twitch and Kick channels. The red numbers on the buttons show how many channels are live there right now; Kanalwache remembers the list you chose last. In the Kick list, add Kick channels there by name or link (`kick.com/name`). A kick.com address typed into the normal Twitch field ends up here too.

- **Live detection** as with Twitch: Kick channels are checked at the same interval, live ones first, with category, viewers and uptime. Live channels also appear in the **Overview** (with a green **KICK** badge) and in the tray menu.
- Per channel 🔔 **Notify** and 👁 **Watch automatically** – just like Twitch. Automatically opened streams close when the stream ends (can be turned off).
- **Stream tab** with Kick's player and chat side by side (adjustable chat width, chat can be hidden), or the whole Kick page if *Full Twitch page instead of player and chat* is on. Kick tabs have a green **K**.
- **Show Kick page** (on the right of the second bar) briefly shows the whole Kick page – e.g. to dismiss the cookie notice or an age check that would otherwise sit behind the player. **Player only** brings the player back to the front.
- Sound and volume work like Twitch tabs: sound from one tab only, shared volume, Ctrl+M.
- **Log in to Kick** (at the bottom of the Kick section) opens kick.com – log in at the top right, Kanalwache remembers it. Then you can write in Kick chat and count as a logged-in viewer. Logging out of Twitch keeps the Kick login.
- The Twitch extras – channel points, drops, giveaway helper, raids, favourites bar, clips, recording, chat translator, quick bar – are not available for Kick (yet).
- Kick has no open API. Kanalwache asks for the status the same way the Kick website does. If Kick's protection (Cloudflare) blocks the request, Kanalwache briefly loads it in an invisible window. If "Kick: …" shows up as an error at the bottom, opening a Kick tab once often helps.

## Recording (mod channels only)

In channels where you are a **moderator**, there is a **● Record** button on the right of the second bar. It does not exist in any other channel (or in your own) – Kanalwache checks the mod status again when the recording starts.

- The picture and sound of the player are recorded (up to 1080p, 30 frames/s) as **MP4 (H.264)**. The file is written continuously, so even very long recordings do not take up memory.
- During recording the button shows the running time and file size, and the tab a red **REC**. One click (or **Ctrl+Shift+R**, or right click → *Stop recording*) stops and saves; the message afterwards has a button **Show in folder**.
- Recording continues when you watch other tabs, the tab is muted (the sound is recorded anyway) or the window is in the notification area.
- It stops automatically and is saved when the stream goes offline, you close the tab (after confirmation), switch to mod view or quit Kanalwache.
- You can record several channels at once – but this takes a corresponding amount of computing power and space.
- **Settings → Recordings**: target folder (default: `Videos\Kanalwache`) and quality (high 8 Mbit/s ≈ 3.6 GB/h, medium 5 Mbit/s, low 2.5 Mbit/s).
- File name: `channel_YYYY-MM-DD_hh-mm-ss.mp4`.
- What is recorded is what can be seen in the player – including displayed player controls if the mouse is over it.
- The content belongs to the streamer: use or publish recordings only with their consent.

## Simulat-Streamer

If you run a [Simulat-Streamer](https://github.com/areadox/simulat-streamer), Kanalwache can tell it when a selected channel goes live (Twitch and Kick). There it triggers an action, e.g. a message in chat or on Discord. Without a server, nothing changes in Kanalwache.

1. **Settings → Simulat-Streamer**: enter the address (`ws://<server>:8080/u/<name>`) and the WebSocket password, then switch it on. You find both on the server under *Services → Kanalwache → Connect*.
2. Click the **broadcast icon** of the channel in the channel list, or choose **All** or **None** in the settings. No channel is reported unless you select it.
3. On the server, create an action with the trigger *Kanalwache: favourite channel is live*.

- You can also change Kanalwache's settings (channels, sound, translator, detection words …) on the server, under *Services → Kanalwache* (0.0.49 and later). For security reasons (0.0.51 and later), because Kanalwache cannot verify that the server is genuine: if you change the quick messages on the server, Kanalwache asks in its own window and only applies them after **Accept**. Automatic claiming of channel points and drops and autostart can only be changed in Kanalwache itself.
- The server receives name, title, game and viewer count of the reported channels, plus these settings including your channel list. Your Twitch login and all keys stay in Kanalwache.
- Channels that are already live when Kanalwache starts are not reported.
- If the server is briefly unavailable, Kanalwache delivers reports up to 5 minutes later.

## Followed channels

After signing in, **Import followed channels …** (below the channel list, on the welcome screen or in the settings) fetches the list of all channels you follow on Twitch.

- All new channels are preselected; use the search, **All** and **None** to put together your selection. Channels already in your list remain unchanged.
- For the channels taken over, you decide whether you are notified (default: yes) and whether they are watched automatically (default: no – otherwise a great many tabs open if you follow many channels). You can change this per channel afterwards with the bell and the eye as usual.
- **Sync automatically** (default: on): every 10 minutes new follows are added, and channels you no longer follow disappear again – but only those that came from the sync. Channels you added yourself always stay.
- The sync remembers channels you deselect when taking over or remove later, and does not add them again. If you add such a channel by hand, it is a normal part of the list again.
- If there are many channels, a **filter field** appears above the list, and the offline channels can be collapsed with **Offline · N**. The overview initially shows 30 offline channels.

## Raids

If one of your channels raids another at the end of its stream, Kanalwache shows a **raid card** at the bottom right – "PixelPaula is raiding KanalEins" – with two buttons:

- **Join raid**: Kanalwache tells Twitch (button in the raid banner) and **waits until the raid is complete**: only when the raid has really been carried out does the raided channel open as a new tab (with sound) and the raider's tab close. It counts as "carried out" as soon as the first of the following applies – regardless of the exact wording and the changing viewer count: Twitch's raid banner in the old chat disappears after the countdown, a closing line with the target channel appears ("geraidet", "weitergeleitet" …), the player is already at the target or the raider is offline. If the raid is cancelled, the tab stays open and you get a notice. If you joined the raid, you will not be asked about this raid again (e.g. when the raider's stream ends) – only if the raid failed. Until then the card says "Joining the raid" with **Switch now** and **Cancel**. If completion is not detected, Kanalwache switches after 2½ minutes at the latest or as soon as the raider's tab closes. If the raid is already complete when you click (card *Raid complete*), it switches immediately.
- **Don't join**: closes the card; if the raid banner has a "Leave" button, it is pressed.

The card stays for **3 minutes** (the bar pauses while you hover over it) – if the window is not in the foreground, you also get a Windows notification.

A raid is detected in three ways:

1. **Raid banner in the chat** of an open stream: during a raid, Twitch shows a banner with target channel and countdown – Kanalwache looks for it every 2.5 seconds.
2. **Closing line in the chat**: when the raid is complete, Twitch writes a line to the chat ("PixelPaula hat KanalEins mit 87 Zuschauern geraidet", "… has raided …", "Ihr werdet zu … weitergeleitet"). The card then appears as *Raid complete*. Twitch's announcement "PixelPaula raidet jetzt KanalEins …" (is now raiding), on the other hand, does not yet count as completion – then the normal raid card appears. Only system lines from Twitch without a sender are considered – if a viewer writes "Raid zu X", nothing happens; incoming raids ("NachtEule raidet mit 12 Zuschauern") are also ignored.
3. **Announcement in the chat**: if the streamer, a mod or a bot writes something like "Wir raiden jetzt @kanal" (We are now raiding) and the channel then goes offline, the card appears as *Raid (probably)*. This also works for favourite channels without an open tab, as long as the giveaway helper is reading the chat. Thanks for incoming raids ("Danke für den Raid!") are ignored.

You can switch this off in the settings under *Raids*.

## Moderation

Kanalwache automatically detects on which of your channels you are a moderator – via your Twitch login and additionally via the chat as soon as the channel is live.

- In the sidebar these channels have a green **🛡 Mod**, and in the overview the live card has a **Mod** button.
- On the right of the second bar, **Viewer | Mod view** switches between the two. The mod view is Twitch's own moderator interface with chat, mod actions, user info, AutoMod queue and activity feed – all the moderation tools Twitch offers.
- With the **shield icon** on the channel (appears when hovering) you specify that the channel is opened straight in mod view when it goes live – together with the eye icon.
- For your **own channel** (if you are signed in with that account) there is **Zuschauer | Stream-Manager** instead of the mod view.
- If a mod status is not detected, it usually helps to open the channel once while it is live.

## Usage

1. Download the latest version under [Releases](https://github.com/areadox/Kanalwache/releases): simply start `Kanalwache-x.y.z-portable.exe` (no installation needed) or install `Kanalwache-Setup-x.y.z.exe`.
2. At the top left, click **Log in to Twitch**.
3. Set your channel name under *My channel* and add favourite channels below it – name, `@Name` or a `twitch.tv/…` link all work – or fetch all your follows at once with **Import followed channels …**.
4. Use the eye icon to choose which channels you want to watch automatically.

Settings and login are stored under `%APPDATA%\Kanalwache`.

## Updates

Kanalwache looks for a new version on GitHub at start-up and every 6 hours after that (can be switched off under Settings → *Program & updates*, where you will also find **Check for updates** and the current version number).

- **Installed version** (`Kanalwache-Setup-x.y.z.exe`): the update is downloaded in the background; at the bottom left **"Update x.y.z ist bereit – Jetzt neu starten"** (Update is ready – Restart now) appears. Without a click it is installed the next time you quit. There is also an entry for it in the notification area menu.
- **Portable version**: a running `.exe` cannot replace itself. **"Kanalwache x.y.z ist da – Herunterladen"** (is here – Download) appears at the bottom left; the button downloads the new portable `.exe` via the browser.
- **What's new?** opens the release page with all changes.

The update function has been available since version 0.0.8 – older versions have to be updated by hand once.

## Settings

The cogwheel at the bottom left opens the settings: the sections on the left (Streams & sound, Chat & quick bar, Translator, Giveaways & Raids, Channel points & drops, Notifications & display, Account & channels, Simulat-Streamer, Recordings, Program & updates), the settings on the right as switches with a short explanation. Clicking a section jumps to it; the search field at the top filters by keyword (e.g. "Drops", "Tray", "stumm").

**Starting with Windows:** Kanalwache opens its window quite normally when Windows starts. Only if "Start hidden in the notification area" is also on does it start invisibly in the notification area.

## Help & bug reports

Under **Settings → Help & bug reports**:

- **Report a bug** opens a form on GitHub with version, system and settings already filled in – you only describe what happened. You need a free GitHub account for this.
- **Send suggestion** for ideas and wishes.
- **Copy system info** puts version, system and settings on the clipboard (without login data, channel names or folder paths) – handy if you report the bug another way.
- **Known bugs** shows the bugs and wishes already reported, **Manual** opens this page.

## Notes

- The live status comes from the same interface that twitch.tv itself uses – no API key of your own is needed. If it fails, Kanalwache evaluates the channel page directly.
- You watch each channel exactly once, with your real account. Kanalwache does not generate any additional viewers.
- For the chat, Kanalwache uses your Twitch login from the app. If it is not accepted for this, Kanalwache keeps reading anonymously; taking part is then only possible after signing out and in again.
- Google often blocks "Sign in with Google" (on Twitch and Kick) in embedded windows ("This browser or app may not be secure"). So sign in with user name/e-mail and password. Or log in **with the external browser**: Settings → *Account & channels* → **With external browser …** next to the Twitch or Kick account. Log in in your normal browser there (Google works there), then press F12, copy the value of `auth-token` (Twitch) or `session_token` (Kick) under Cookies and paste it into Kanalwache. Kanalwache checks it and is then logged in. The value is your login – never give it to anyone.
- If the taskbar shows the Windows default icon instead of the Kanalwache icon, or if Kanalwache is called "Electron" in the taskbar's right-click menu, the update from v0.0.47 fixes it (quit Kanalwache completely once and restart it afterwards). The cause was an orphaned "Electron.lnk" shortcut in the Start menu from an early portable version – Kanalwache now removes such shortcuts itself. If clicking the taskbar icon shows "Problem with shortcut", it is an old pinned shortcut: delete it with **Yes** and pin Kanalwache again via the Start menu.
- Kick login: Kanalwache asks Kick every 30 minutes whether the session is still valid and shows "Kick login expired" if not. Logging out of Kick in your normal browser also ends the session taken over from it. After taking over a login from the external browser, Kanalwache clears the copied value from the clipboard.
- From 0.0.51 the keys of the translation services and the server password are stored encrypted in `kanalwache.json` (bound to your Windows account). If you copy the file to another PC, enter them again there.
- The programs are not digitally signed (a certificate costs money every year) – that is why Windows SmartScreen warns when the installer is first started ("More info" → "Run anyway").
- If a login went wrong, clicking **Log in** again starts it over. If the Kick login is stuck (e.g. "Sign in with Google" no longer opens), use Settings → *Account & channels* → Kick account → **Reset**: it deletes all Kick and Google login data in Kanalwache (Twitch stays logged in). If you have no password because the account was created via Google, you can set one on the site via "Forgot password".

## Releases

Releases are only created on request: the workflow `.github/workflows/release.yml` runs when `main` is carried over to the `release` branch (or by hand via **Actions → Release → Run workflow**). It checks whether the version from `package.json` already exists as a tag; if it is new, GitHub Actions builds the installer and the portable `.exe` on Windows and publishes them as release `vX.Y.Z` (plus `latest.yml` and `.blockmap` for the update function of the installed version) – with the commit message as the description. Normal pushes to `main` do not publish anything.

### Release message to Discord

After every new release, the workflow posts a message to a Discord channel: version, changes (from the commit message) and direct download links for the portable `.exe` and the installer.

Setting it up (once):

1. In Discord: **Server Settings → Integrations → Webhooks → New Webhook**, choose the channel, **Copy Webhook URL**.
2. On GitHub in the repo: **Settings → Secrets and variables → Actions → New repository secret**, name `DISCORD_WEBHOOK_URL`, with the copied URL as the value.

Without this secret, simply no message is sent. To try it out or send a message again: **Actions → Release → Run workflow**, tick *Nur die Discord-Meldung für die aktuelle Version (erneut) senden* (Only (re)send the Discord message for the current version).

## Building it yourself

Requirement: Node.js 20 or newer.

```bash
npm install
npm start          # compile and start
npm run dist:win   # installer + portable .exe to release/ (on Windows)
```

Structure:

| File | Content |
|---|---|
| `src/main.ts` | Main process: window, tray, polling loop, notifications, login detection |
| `src/twitch.ts` | Query live status, mod status and followed channels |
| `src/chat.ts` | Twitch chat (IRC over WebSocket): reading, writing, feedback |
| `src/giveaway.ts` | Giveaway detection (start, participants, end, winner) |
| `src/raid.ts` | Detect raid announcements in chat |
| `src/rules.ts` | Detection words: default lists, validation, conversion to search patterns |
| `src/updater.ts` | Update function (installer: electron-updater, portable: check + download link) |
| `src/server.ts` | Connection to Simulat-Streamer (reports channels going live, changes settings) |
| `src/remoteSettings.ts` | Settings the server may show and change |
| `src/recorder.ts` | Write recordings to disk piece by piece |
| `src/notifications.ts` | Fetch Twitch notifications (bell) |
| `src/store.ts` | Settings and channel list (JSON) |
| `src/preload.ts` | Bridge between interface and main process |
| `src/renderer/` | Interface (sidebar, overview, giveaways, detection words, tabs with mod view, channel points, settings) |

## Support

If the program helps you, I'd appreciate a coffee: [ko-fi.com/areadox](https://ko-fi.com/areadox) – voluntary, no strings attached.

## Licence

Copyright © 2026 areadox

Kanalwache is free software: you may redistribute it and/or modify it under the terms of the **GNU General Public License, version 3** or (at your option) any later version, as published by the Free Software Foundation. Anyone who distributes a modified version must also distribute it under the GPL together with its source code.

Kanalwache is distributed in the hope that it will be useful, but **without any warranty** – without even the implied warranty of merchantability or fitness for a particular purpose. You will find the full licence text in the file [`LICENSE`](LICENSE).

Kanalwache is a private project and is not affiliated with Twitch; "Twitch" is a trademark of Twitch Interactive, Inc.
