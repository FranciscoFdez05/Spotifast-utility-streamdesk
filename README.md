<p align="center">
	<b>Español</b> · <a href="README.en.md"><img src="https://img.shields.io/badge/README-English-3DDC97" alt="Read in English" /></a>
</p>

<p align="center">
	<img src="assets/logo.svg" alt="Logo de Spotifast Utility" width="140" />
</p>

<h1 align="center">Spotifast-utility-streamdesk</h1>

<p align="center">
	<a href="https://github.com/FranciscoFdez05/Spotifast-utility-streamdesk/releases/latest"><img src="https://img.shields.io/badge/versi%C3%B3n-1.0.0-3DDC97" alt="Versión 1.0.0" /></a>
	<img src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078D4" alt="Windows 10 y 11" />
	<img src="https://img.shields.io/badge/Stream%20Deck-7.1%2B-14181D" alt="Stream Deck 7.1 o superior" />
	<img src="https://img.shields.io/badge/OpenDeck-compatible-3DDC97" alt="Compatible con OpenDeck" />
	<img src="https://img.shields.io/badge/licencia-MIT-blue" alt="Licencia MIT" />
</p>

Plugin para controlar [Spotifast](https://spotifast.rocks) desde un Stream Deck, tanto con el software oficial de Elgato como con [OpenDeck](https://github.com/nekename/OpenDeck). Usa la línea de comandos de Spotifast: no pide credenciales ni se conecta a la Web API de Spotify.

<p align="center">
	<img src="assets/preview.png" alt="Teclas del plugin" width="700" />
</p>

## ✨ Características ✨

| Acción | Qué hace | Qué muestra |
| --- | --- | --- |
| Play / Pausa | Alterna la reproducción, o fuerza reproducir o pausar | Portada, título y estado actual |
| Siguiente | Pasa a la canción siguiente | Portada y título de la canción siguiente |
| Anterior | Vuelve a la canción anterior | Portada y título de la canción anterior |
| Canción en cola | Salta hasta la canción de la posición elegida, de la 1 a la 10 | Portada, título y posición |
| Lista de cola | Abre Spotifast | Títulos de las tres canciones siguientes |
| Progreso | Alterna la reproducción | Tiempo transcurrido o restante y barra |
| Dato de la canción | Alterna la reproducción | Álbum, artista, título, duración o dispositivo |
| Avanzar o retroceder | Salta de 5 a 60 segundos dentro de la canción | Segundos del salto |
| Reiniciar canción | Vuelve al principio de la canción actual | Icono |
| Aleatorio | Lo alterna, activa o desactiva | Estado actual |
| Repetir | Cambia de modo o fija uno | Modo actual |
| Silenciar | Silencia o recupera el volumen | Volumen o silencio |
| Subir y Bajar volumen | Cambian el volumen con un paso de 1 a 25 % | Volumen actual |
| Volumen (dial) | Girar ajusta, pulsar silencia, tocar la pantalla alterna la reproducción | Canción, volumen y barra |
| Me gusta | Añade o quita la canción de favoritos | Corazón relleno o vacío |
| Buscar y reproducir | Busca una canción, álbum, artista o lista y reproduce el mejor resultado | Texto buscado |
| Sonando ahora | Al pulsar alterna la reproducción | Título y artista |
| Abrir Spotifast | Lo abre o trae su ventana al frente | Icono |

- Los textos que no caben se desplazan como una marquesina, que se puede desactivar.
- Todas las teclas comparten una sola consulta de estado, que se detiene si no hay teclas visibles y se espacia hasta 30 segundos si Spotifast está cerrado.
- La tecla indica el motivo de los fallos: `Sin ejecutable`, `Cerrado`, `Sin respuesta` o `Error`.

## 🖥 Requisitos

- Windows 10 u 11.
- [Spotifast](https://spotifast.rocks) instalado y con la sesión iniciada. Probado con la versión 0.18.0.
- Uno de estos dos programas:

| Programa | Versión | Requisito extra |
| --- | --- | --- |
| Elgato Stream Deck | 7.1 o superior | Ninguno: incluye su propio Node.js |
| OpenDeck | Basado en la 2.14.3 | [Node.js](https://nodejs.org) 20 o superior instalado en el sistema y en el PATH (recomendado el 24) |

## 📦 Guía de instalación ⚙

### Forma rápida

1. Descarga `com.franciscofdez05.spotifast-utility-streamdesk.streamDeckPlugin` de la [última release](https://github.com/FranciscoFdez05/Spotifast-utility-streamdesk/releases/latest).
2. Elgato Stream Deck: haz doble clic en el archivo y confirma la instalación.
3. OpenDeck: abre **Plugins**, pulsa el botón de instalar desde archivo y elige el archivo descargado. Necesita Node.js (ver [OpenDeck](#opendeck)).

No hace falta compilar nada.

### Con el instalador

1. Instala [Node.js 24](https://nodejs.org) y descarga este proyecto.
2. Haz doble clic en `instalar.cmd`.
3. Escribe `1` para Elgato Stream Deck o `2` para OpenDeck.
4. Sigue la última indicación de la ventana: confirmar la instalación o reiniciar el programa.

Si prefieres hacerlo a mano, sigue los pasos de tu programa.

### Elgato Stream Deck

1. Descarga el archivo `.streamDeckPlugin` de la [última release](https://github.com/FranciscoFdez05/Spotifast-utility-streamdesk/releases/latest) o genéralo tú (ver [Compilar desde el código](#compilar-desde-el-código)).
2. Haz doble clic en él y confirma la instalación.
3. Busca la categoría **Spotifast Utility** en la lista de acciones.

### OpenDeck

1. Instala Node.js y comprueba en una terminal nueva que `node --version` responde con la 20 o superior.
2. Reinicia OpenDeck por completo, también desde la bandeja, para que detecte Node.js.
3. Abre **Plugins**, pulsa el botón de instalar desde archivo y elige el mismo `.streamDeckPlugin`.
4. Busca la categoría **Spotifast Utility** en la lista de acciones.

Si el plugin aparece con un aviso amarillo, no ha arrancado. Casi siempre es porque OpenDeck no encuentra Node.js. Los registros están en `%APPDATA%\opendeck\logs\`.

### Compilar desde el código

Necesitas Node.js 24.

```bash
npm install
npm run pack
```

El archivo queda en `dist/`. Otros comandos:

| Comando | Para qué sirve |
| --- | --- |
| `npm run build` | Compila el plugin |
| `npm run watch` | Compila al guardar y reinicia el plugin en el software de Elgato |
| `npm run link` | Enlaza la carpeta con el software de Elgato; reinícialo después |
| `npm test` | Compila y ejecuta los tests |
| `npm run lint` | Revisa el estilo |
| `npm run icons` | Regenera los iconos SVG |

### Publicar una versión

1. Sube la versión en `package.json`, en `Version` de `manifest.json` (con cuatro números, por ejemplo `1.2.0.0`) y en la insignia de versión de los dos README.
2. Describe los cambios en una sección nueva de [CHANGELOG.md](CHANGELOG.md): será la descripción de la release.
3. Crea y sube la etiqueta: `git tag v1.2.0` y `git push origin v1.2.0`.
4. GitHub Actions pasa el lint y los tests, y crea una release en borrador con el `.streamDeckPlugin` y `SHA256SUMS`. Falla si la etiqueta no coincide con la versión de `package.json` o si falta su sección en `CHANGELOG.md`.
5. Revisa el borrador y publícalo.

## 📋 Guía de uso 🕹

1. Arrastra una acción a una tecla, o **Volumen (dial)** a un dial.
2. Selecciónala para ver sus ajustes.

| Ajuste | Se aplica a | Valor por defecto |
| --- | --- | --- |
| Al pulsar | Play / Pausa | Alternar |
| Al pulsar | Aleatorio, Repetir | Alternar, siguiente modo |
| Portada | Play / Pausa, Siguiente, Anterior | Mostrar |
| Título | Play / Pausa, Siguiente, Anterior, Canción en cola | Mostrar |
| Posición | Canción en cola | 1 |
| Tiempo | Progreso | Transcurrido |
| Dato | Dato de la canción | Álbum |
| Salto | Avanzar o retroceder | Avanzar 10 s |
| Paso | Acciones de volumen | 5 % |
| Buscar y Tipo | Buscar y reproducir | Vacío, canción |
| Spotifast.exe | Todas las teclas | Detección automática |
| Actualizar cada | Todas las teclas | 2 segundos |
| Textos largos | Todas las teclas | Desplazar |

La portada se descarga de la dirección que facilita Spotifast, en los servidores de imágenes de Spotify. Si desactivas **Portada**, esas teclas no descargan nada.

La cola se lee del archivo `session.json` de Spotifast, sin modificarlo, porque su línea de comandos no la ofrece.

La detección automática busca en `%LOCALAPPDATA%\Programs\Spotifast` y en el PATH. Si usas la versión portable u otra carpeta, escribe la ruta en **Spotifast.exe**. La versión portable solo responde a su propio ejecutable.

### Diferencias entre los dos programas

| Tema | Elgato Stream Deck | OpenDeck |
| --- | --- | --- |
| Multiacciones | Usa **Al pulsar: Reproducir** o **Pausar** para fijar el estado | Igual. OpenDeck no envía el estado deseado, por eso se configura en la acción |
| Marquesina | Sin efectos secundarios | Cada cambio de imagen hace que guarde el perfil en disco, como mucho cada 30 segundos. Desactívala si te importa |
| Ruta del ejecutable | Campo de texto | Campo de texto. Se evita el selector de archivos porque ahí no devuelve la ruta real |

### Limitaciones

- **Me gusta** no está disponible en multiacciones, porque Spotifast solo permite alternarlo.
- Spotifast guarda la cola cada 30 segundos mientras suena música: los cambios, como añadir una canción o activar el aleatorio, pueden tardar ese tiempo en verse. Mientras no se conoce la cola, la tecla muestra `Esperando`.
- El formato de `session.json` es interno de Spotifast y una versión futura podría cambiarlo. Solo afectaría a las teclas de la cola.
- **Anterior** reinicia la canción si ya han pasado más de tres segundos, como hace Spotifast; al pulsar otra vez vuelve a la de la portada.
- La canción anterior la deduce el plugin de lo que va sonando y, al arrancar, del historial de Spotifast (`history.json`), que solo incluye las canciones escuchadas al menos 30 segundos.
- **Canción en cola** pasa las canciones de una en una hasta llegar a la elegida, para no perder el resto de la cola.
- Si una búsqueda no encuentra nada, Spotifast lo avisa en su ventana y la tecla no puede saberlo.
- La interfaz del plugin está solo en español.

### Mejoras futuras

- Usar la Web API de Spotify para funciones que la línea de comandos no ofrece. Requiere Premium, un Client ID propio e inicio de sesión con OAuth.

## 🤝 Contribuciones 🤝

Las incidencias y los pull requests son bienvenidos. Antes de enviar cambios, ejecuta `npm run lint` y `npm test`, y repasa la [checklist de pruebas manuales](docs/checklist-pruebas.md) en el programa que uses.

Los tests incluyen un anfitrión simulado que arranca el plugin compilado con el protocolo de OpenDeck.

## 📜 Licencia

[MIT](LICENSE). Incluye [sdpi-components](https://sdpi-components.dev) (MIT) e iconos basados en [Material Icons](https://github.com/google/material-design-icons) (Apache 2.0). El plugin instalado lleva todas las licencias en `THIRD-PARTY-NOTICES.txt`.

Proyecto independiente, sin relación con Spotify, Elgato, OpenDeck ni los autores de Spotifast.

---

<p align="center">Developed with ❤ by <a href="https://github.com/FranciscoFdez05">Francisco</a></p>
