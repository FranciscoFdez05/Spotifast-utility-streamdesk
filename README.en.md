<p align="center">
	<a href="README.md"><img src="https://img.shields.io/badge/README-Espa%C3%B1ol-3DDC97" alt="Leer en español" /></a> · <b>English</b>
</p>

<p align="center">
	<img src="assets/logo.svg" alt="Spotifast Utility logo" width="140" />
</p>

<h1 align="center">Spotifast-utility-streamdesk</h1>

<p align="center">
	<a href="https://github.com/FranciscoFdez05/Spotifast-utility-streamdesk/releases/latest"><img src="https://img.shields.io/badge/version-1.0.0-3DDC97" alt="Version 1.0.0" /></a>
	<img src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078D4" alt="Windows 10 and 11" />
	<img src="https://img.shields.io/badge/Stream%20Deck-7.1%2B-14181D" alt="Stream Deck 7.1 or later" />
	<img src="https://img.shields.io/badge/OpenDeck-compatible-3DDC97" alt="OpenDeck compatible" />
	<img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license" />
</p>

A plugin to control [Spotifast](https://spotifast.rocks) from a Stream Deck, using either the official Elgato software or [OpenDeck](https://github.com/nekename/OpenDeck). It relies on Spotifast's command line: it asks for no credentials and does not connect to the Spotify Web API.

<p align="center">
	<img src="assets/preview.png" alt="Plugin keys" width="700" />
</p>

## ✨ Features ✨

The plugin interface is in Spanish only, so the name shown in the action list is given in brackets.

| Action | What it does | What it shows |
| --- | --- | --- |
| Play / Pause (Play / Pausa) | Toggles playback, or forces play or pause | Cover art, title and current state |
| Next (Siguiente) | Skips to the next track | Cover art and title of the next track |
| Previous (Anterior) | Returns to the previous track | Cover art and title of the previous track |
| Queued track (Canción en cola) | Skips to the track at the chosen position, from 1 to 10 | Cover art, title and position |
| Queue list (Lista de cola) | Opens Spotifast | Titles of the next three tracks |
| Progress (Progreso) | Toggles playback | Elapsed or remaining time and a bar |
| Track detail (Dato de la canción) | Toggles playback | Album, artist, title, duration or device |
| Seek (Avanzar o retroceder) | Jumps 5 to 60 seconds within the track | Seconds to jump |
| Restart track (Reiniciar canción) | Returns to the start of the current track | Icon |
| Shuffle (Aleatorio) | Toggles it, or turns it on or off | Current state |
| Repeat (Repetir) | Cycles the mode or sets one | Current mode |
| Mute (Silenciar) | Mutes or restores the volume | Volume or muted |
| Volume up and down (Subir volumen, Bajar volumen) | Change the volume in steps of 1 to 25% | Current volume |
| Volume dial (Volumen (dial)) | Rotate to adjust, press to mute, touch the screen to toggle playback | Track, volume and bar |
| Like (Me gusta) | Adds the track to your favourites or removes it | Filled or outlined heart |
| Search and play (Buscar y reproducir) | Searches for a track, album, artist or playlist and plays the best match | Search text |
| Now playing (Sonando ahora) | Toggles playback when pressed | Title and artist |
| Open Spotifast (Abrir Spotifast) | Opens it or brings its window to the front | Icon |

- Text that does not fit scrolls as a marquee, which can be turned off.
- All keys share a single status query. It stops when no keys are visible and slows down to every 30 seconds while Spotifast is closed.
- The key shows why something failed: `Sin ejecutable` (executable not found), `Cerrado` (closed), `Sin respuesta` (no response) or `Error`.

## 🖥 Requirements

- Windows 10 or 11.
- [Spotifast](https://spotifast.rocks) installed and signed in. Tested with version 0.18.0.
- One of these two programs:

| Program | Version | Extra requirement |
| --- | --- | --- |
| Elgato Stream Deck | 7.1 or later | None: it bundles its own Node.js |
| OpenDeck | Based on 2.14.3 | [Node.js](https://nodejs.org) 20 or later installed system-wide and in the PATH (24 recommended) |

## 📦 Installation guide ⚙

### Quick way

1. Download `com.franciscofdez05.spotifast-utility-streamdesk.streamDeckPlugin` from the [latest release](https://github.com/FranciscoFdez05/Spotifast-utility-streamdesk/releases/latest).
2. Elgato Stream Deck: double-click the file and confirm the installation.
3. OpenDeck: open **Plugins**, use the install from file button and pick the downloaded file. It needs Node.js (see [OpenDeck](#opendeck)).

Nothing needs to be built.

### With the installer

1. Install [Node.js 24](https://nodejs.org) and download this project.
2. Double-click `instalar.cmd`.
3. Type `1` for Elgato Stream Deck or `2` for OpenDeck.
4. Follow the last message in the window (in Spanish): confirm the installation or restart the program.

To do it by hand, follow the steps for your program.

### Elgato Stream Deck

1. Download the `.streamDeckPlugin` file from the [latest release](https://github.com/FranciscoFdez05/Spotifast-utility-streamdesk/releases/latest) or build it yourself (see [Building from source](#building-from-source)).
2. Double-click it and confirm the installation.
3. Look for the **Spotifast Utility** category in the action list.

### OpenDeck

1. Install Node.js and check in a new terminal that `node --version` reports 20 or later.
2. Restart OpenDeck completely, including from the tray, so that it detects Node.js.
3. Open **Plugins**, use the install from file button and pick the same `.streamDeckPlugin`.
4. Look for the **Spotifast Utility** category in the action list.

A yellow warning next to the plugin means it did not start, almost always because OpenDeck cannot find Node.js. Logs are in `%APPDATA%\opendeck\logs\`.

### Building from source

You need Node.js 24.

```bash
npm install
npm run pack
```

The file is written to `dist/`. Other commands:

| Command | Purpose |
| --- | --- |
| `npm run build` | Builds the plugin |
| `npm run watch` | Builds on save and restarts the plugin in the Elgato software |
| `npm run link` | Links the folder to the Elgato software; restart it afterwards |
| `npm test` | Builds and runs the tests |
| `npm run lint` | Checks the code style |
| `npm run icons` | Regenerates the SVG icons |

### Publishing a version

1. Bump the version in `package.json`, in `Version` in `manifest.json` (four numbers, for example `1.2.0.0`) and in the version badge of both READMEs.
2. Describe the changes, in Spanish, in a new section of [CHANGELOG.md](CHANGELOG.md): it becomes the release description.
3. Create and push the tag: `git tag v1.2.0` and `git push origin v1.2.0`.
4. GitHub Actions runs the lint and the tests, and creates a draft release with the `.streamDeckPlugin` and `SHA256SUMS`. It fails if the tag does not match the version in `package.json` or if `CHANGELOG.md` has no section for it.
5. Review the draft and publish it.

## 📋 Usage guide 🕹

1. Drag an action onto a key, or **Volumen (dial)** onto a dial.
2. Select it to see its settings.

| Setting | Applies to | Default |
| --- | --- | --- |
| On press (Al pulsar) | Play / Pause | Toggle |
| On press (Al pulsar) | Shuffle, Repeat | Toggle, next mode |
| Cover art (Portada) | Play / Pause, Next, Previous | Show |
| Title (Título) | Play / Pause, Next, Previous, Queued track | Show |
| Position (Posición) | Queued track | 1 |
| Time (Tiempo) | Progress | Elapsed |
| Detail (Dato) | Track detail | Album |
| Jump (Salto) | Seek | Forward 10 s |
| Step (Paso) | Volume actions | 5% |
| Search and Type (Buscar, Tipo) | Search and play | Empty, track |
| Spotifast.exe | All keys | Automatic detection |
| Update every (Actualizar cada) | All keys | 2 seconds |
| Long text (Textos largos) | All keys | Scroll |

Automatic detection looks in `%LOCALAPPDATA%\Programs\Spotifast` and in the PATH. If you use the portable version or another folder, type the path in **Spotifast.exe**. The portable version only answers to its own executable.

The cover art is downloaded from the address Spotifast provides, on Spotify's image servers. If you turn off **Portada**, those keys download nothing.

The queue is read from Spotifast's `session.json` file, without modifying it, because its command line does not offer it.

### Differences between the two programs

| Topic | Elgato Stream Deck | OpenDeck |
| --- | --- | --- |
| Multi actions | Set **Al pulsar** to **Reproducir** (play) or **Pausar** (pause) to force a state | Same. OpenDeck does not send the desired state, so it is configured in the action |
| Marquee | No side effects | Every image change makes it save the profile to disk, at most every 30 seconds. Turn the marquee off if that matters to you |
| Executable path | Text field | Text field. The file picker is avoided because it does not return the real path there |

### Limitations

- **Like** is not available in multi actions, because Spotifast can only toggle it.
- Spotifast saves the queue every 30 seconds while music plays, so changes such as adding a track or turning on shuffle can take that long to appear. While the queue is unknown, the key shows `Esperando` (waiting).
- The format of `session.json` is internal to Spotifast and a future version could change it. Only the queue keys would be affected.
- **Previous** restarts the track once more than three seconds have played, as Spotifast does; press again to reach the one on the cover.
- The plugin works out the previous track from what it sees playing and, when it starts, from Spotifast's history (`history.json`), which only includes tracks played for at least 30 seconds.
- **Queued track** skips one track at a time until it reaches the chosen one, so the rest of the queue is kept.
- When a search finds nothing, Spotifast says so in its window and the key cannot tell.
- The plugin interface is in Spanish only.

### Future improvements

- Use the Spotify Web API for features the command line does not offer. It requires Premium, your own Client ID and an OAuth sign-in.

## 🤝 Contributing 🤝

Issues and pull requests are welcome. Before submitting changes, run `npm run lint` and `npm test`, and go through the [manual test checklist](docs/checklist-pruebas.md) (in Spanish) on the program you use.

The tests include a simulated host that starts the built plugin using OpenDeck's protocol.

## 📜 License

[MIT](LICENSE). Includes [sdpi-components](https://sdpi-components.dev) (MIT) and icons based on [Material Icons](https://github.com/google/material-design-icons) (Apache 2.0). The installed plugin carries all the licences in `THIRD-PARTY-NOTICES.txt`.

Independent project, not affiliated with Spotify, Elgato, OpenDeck or the authors of Spotifast.

---

<p align="center">Developed with ❤ by <a href="https://github.com/FranciscoFdez05">Francisco</a></p>
